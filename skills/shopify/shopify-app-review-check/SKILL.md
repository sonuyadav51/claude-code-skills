---
name: shopify-app-review-check
description: Use when the user wants to check a Shopify app codebase against App Store review requirements before submitting or resubmitting it, or asks "will this pass review?". Produces a pass/fail table with file references and concrete fixes.
---
# Shopify app review check

Audit a Shopify app repo the way an App Store reviewer would, before you submit. Most rejections come from a short list of repeat issues: broken install or auth, missing compliance webhooks, charging outside the Billing API, an embedded app that does not behave like one, and scopes that do not match the listing. This skill finds those in code and says how to fix each one.

It reads code and config. It does not replace a real install test on a fresh development store, which you should still do.

## Steps

1. **Map the app.** Find `shopify.app.toml` (and any `shopify.app.*.toml`), the web framework (Remix/React Router, Laravel, Express, Rails), the auth/session code, the webhook routes, the billing code and any extensions. Note the API version in config.
2. **Install and auth.**
   - Install starts from Shopify (admin or App Store link) and goes straight into OAuth or managed install. No sign-up form, email gate or "enter your shop domain" page before install.
   - Embedded apps authenticate requests with App Bridge session tokens (JWT in the `Authorization` header), verified server side with the app secret, checking `exp`, `nbf`, `aud` (your API key) and `dest`. No reliance on third-party cookies.
   - Token exchange or authorization code grant is implemented fully. The `state`/nonce and the HMAC on the OAuth callback are checked.
   - Reinstall after uninstall works: old tokens are replaced, not reused.
3. **Mandatory compliance webhooks.** Confirm all three exist and are registered (usually `[webhooks]` `compliance_topics` in the TOML):
   - `customers/data_request`, `customers/redact`, `shop/redact`.
   - Each handler verifies the HMAC and returns 401 on a bad signature, 200 on success.
   - The redact handlers actually delete or anonymise the data you store (customers, orders, chat logs, uploads, backups policy noted). An empty 200 handler is a finding if the app stores customer data.
   - `app/uninstalled` is handled: stop jobs, mark the shop inactive, revoke stored tokens.
4. **Billing.** Any charge for app features goes through the Shopify Billing API (`appSubscriptionCreate`, `appPurchaseOneTimeCreate`, usage records) or Managed Pricing. Flag Stripe, PayPal or external checkout for app fees. Check that plan upgrades and downgrades work, that the merchant is sent to the returned `confirmationUrl`, and that `test: true` is not hardcoded for production.
5. **Embedded app UX.**
   - App Bridge is loaded and the app renders inside the admin. Navigation uses the App Bridge nav menu, not a home-made top bar that duplicates the admin.
   - No pop-up windows or full-page redirects out of the admin for core flows.
   - Pages work on a narrow admin viewport, show loading states and handle empty states.
   - UI uses Polaris (web components or React) or matches its look.
6. **Performance.**
   - Admin pages: look for large bundles, blocking requests on first load, and N+1 API calls per page view. Note anything likely to hurt Web Vitals (LCP, CLS, INP).
   - Storefront: script tags or theme code must not noticeably slow the store. Prefer theme app extensions, defer scripts, no render-blocking assets.
7. **Scopes and listing.** List every scope requested. For each, find the code that uses it. Flag unused scopes and protected scopes (for example customer data or `read_all_orders`) with no matching feature or approval note. Check the listing text, if present in the repo, promises nothing the code does not do.
8. **Other common rejects.** Search for: hardcoded shop domains or tokens, `console.log` of tokens, `ScriptTag` use where an extension fits, admin links that 404, missing privacy policy URL, and errors swallowed on install.
9. **Write the report** in the shape below. Mark anything you could not verify from code as `Check manually`.

## Output

```
## Review readiness: <app name> (API <version>)

| # | Area | Check | Result | Evidence | Fix |
|---|------|-------|--------|----------|-----|
| 1 | Auth | Session tokens verified | Pass | app/auth/session.ts:42 | - |
| 2 | Compliance | shop/redact deletes data | Fail | routes/webhooks.php:88 returns 200 only | Delete shop rows + files, queue job |

### Blockers (fix before submitting)
1. ...
### Should fix
1. ...
### Check manually on a dev store
- Fresh install, uninstall, reinstall
- Upgrade and downgrade plan
```

Results are `Pass`, `Fail`, `Partial` or `Check manually`. Every `Fail` has a file:line and a fix someone can act on.

## Example

> "Check if our Laravel app is ready for review."

Findings: `shopify.app.toml` lists `customers/data_request` and `customers/redact` but not `shop/redact` (Fail, add the topic and a handler that deletes the shop's rows when it arrives, which Shopify sends some time after uninstall). `BillingController@subscribe` creates a Stripe Checkout session (Fail, move to `appSubscriptionCreate`). `read_customers` requested but only `customer.id` is used from order webhooks (Partial, drop the scope if order payloads are enough). Session token middleware checks signature but not `aud` (Partial, compare to the API key).

## Notes / pitfalls

- Review rules change. If the user's question depends on a current rule or threshold, confirm it in Shopify's current App Store requirements instead of trusting memory.
- Returning 200 to compliance webhooks without doing anything passes an automated check but fails the actual requirement. Say so.
- Development stores and test charges hide billing bugs. Ask whether production config overrides `test`.
- Do not mark something `Pass` because a library is installed. Find where it is called.
- Keep the report about review readiness. General code quality notes belong in a separate review.
