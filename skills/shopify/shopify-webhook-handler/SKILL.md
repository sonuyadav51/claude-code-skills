---
name: shopify-webhook-handler
description: Use when the user is building, debugging or reviewing a Shopify webhook endpoint, or asks why webhooks fail HMAC checks, arrive twice, arrive out of order or get removed. Covers verification, fast responses with queued work, idempotency, retries and topic config, with Laravel and Node examples.
---
# Shopify webhook handler

Build or review an endpoint that receives Shopify webhooks safely. A good handler does four things: verifies the HMAC over the raw body, returns 200 quickly, hands the real work to a queue, and is safe to run twice for the same event.

## Steps

1. **Find the subscriptions.** Prefer app-specific subscriptions in `shopify.app.toml` (`[[webhooks.subscriptions]]` with `topics` and `uri`, plus `compliance_topics`). Shop-specific subscriptions made through `webhookSubscriptionCreate` are only needed for per-shop filters or dynamic topics. List every topic and its route.
2. **Verify the HMAC over the raw body.**
   - Read the body as raw bytes before any JSON parsing or middleware changes it.
   - Compute HMAC-SHA256 of the raw body with the app's client secret, base64 encode it, and compare to the `X-Shopify-Hmac-Sha256` header with a constant-time compare.
   - Return 401 on mismatch. Do not log the secret or the full payload of a failed request.
   - If the app has rotated its secret, accept either secret during the changeover.
3. **Respond fast.** Shopify expects a 2xx within a few seconds. Validate, store or enqueue, return 200. No API calls, emails or heavy DB work in the request.
4. **Make it idempotent.**
   - Read `X-Shopify-Webhook-Id` (stays the same across retries of one delivery) and `X-Shopify-Event-Id` (same for one underlying event, useful when several subscriptions fire for it).
   - Store the id with a unique index (or a cache key with a TTL) and skip if already seen. Insert first, then process, so two parallel deliveries cannot both pass.
   - Make the job itself safe to repeat: upserts keyed on the Shopify resource id, not blind inserts.
5. **Do not assume order.** Deliveries can arrive out of order or late. Compare the payload's `updated_at` (or `X-Shopify-Triggered-At`) with what you stored and ignore older updates. For important state, re-fetch the resource from the Admin API inside the job.
6. **Plan for retries and removal.** Non-2xx responses and timeouts are retried for a period, and subscriptions that keep failing can be removed. Alert on repeated failures. Run a reconciliation job (for example a daily query of recently updated orders) so a missed webhook is not lost data.
7. **Use the other headers.** `X-Shopify-Topic` to route, `X-Shopify-Shop-Domain` to find the shop (reject unknown or uninstalled shops with 200 and no work), `X-Shopify-API-Version` to catch payload shape changes.
8. **Test it.** `shopify app webhook trigger` for local delivery, a unit test with a known body and signature, a test that a tampered body gets 401, and a test that the same id twice runs the job once.

## Output

For a build: the route, verification code, job class and config entries, plus the tests. For a review:

```
| Check | Result | Where | Fix |
|-------|--------|-------|-----|
| HMAC over raw body | Fail | WebhookController.php:20 uses $request->all() | Use $request->getContent() |
| Responds before work | Pass | - | - |
```

Then a short list of fixes in priority order.

## Example

Laravel route and middleware:

```php
// app/Http/Middleware/VerifyShopifyWebhook.php
public function handle(Request $request, Closure $next)
{
    $hmac = (string) $request->header('X-Shopify-Hmac-Sha256');
    $calc = base64_encode(hash_hmac('sha256', $request->getContent(), config('shopify.secret'), true));
    abort_unless(hash_equals($calc, $hmac), 401);
    return $next($request);
}

// WebhookController
public function __invoke(Request $request)
{
    $id = $request->header('X-Shopify-Webhook-Id');
    $fresh = WebhookReceipt::query()->insertOrIgnore(['webhook_id' => $id, 'created_at' => now()]);
    if ($fresh) {
        ProcessShopifyWebhook::dispatch($request->header('X-Shopify-Topic'),
            $request->header('X-Shopify-Shop-Domain'), $request->getContent());
    }
    return response()->noContent(200);
}
```

Node (Express), raw body on this route only:

```js
app.post('/webhooks', express.raw({ type: 'application/json' }), async (req, res) => {
  const sent = Buffer.from(req.get('X-Shopify-Hmac-Sha256') || '', 'base64');
  const calc = crypto.createHmac('sha256', process.env.SHOPIFY_API_SECRET).update(req.body).digest();
  if (sent.length !== calc.length || !crypto.timingSafeEqual(sent, calc)) return res.sendStatus(401);
  const isNew = await receipts.insertIfAbsent(req.get('X-Shopify-Webhook-Id'));
  if (isNew) await queue.add('webhook', { topic: req.get('X-Shopify-Topic'),
    shop: req.get('X-Shopify-Shop-Domain'), body: req.body.toString('utf8') });
  res.sendStatus(200);
});
```

## Notes / pitfalls

- A global `express.json()` or a framework body parser before the webhook route is the most common cause of HMAC failures. Exclude the route or capture the raw body.
- Laravel: exclude the webhook route from CSRF verification.
- `insertOrIgnore` needs a unique index on `webhook_id`. Prune old receipts on a schedule.
- Return 200 for shops you no longer serve, or Shopify keeps retrying.
- Payloads follow the subscription's API version, not your latest code. Pin it and upgrade on purpose.
- Webhooks are a signal, not a source of truth. Re-read from the API when correctness matters.
