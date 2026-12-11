---
name: shopify-admin-graphql
description: Use when the user is writing or reviewing Shopify Admin GraphQL queries or mutations, hits THROTTLED errors, needs to page through or export large data sets, or is upgrading the API version. Produces lean queries with pagination, cost handling, bulk operations and userErrors checks.
---
# Shopify Admin GraphQL

Write Admin API calls that are cheap, complete and safe. The Admin GraphQL API is rate limited by calculated query cost, so the shape of each query matters as much as the data it returns.

## Steps

1. **Pin the API version.** Use an explicit version in the URL (`/admin/api/<version>/graphql.json`) or the client config. Never `unstable` in production. Keep the version in one config value and note when it leaves support.
2. **Check the schema before writing.** Confirm field and argument names against the pinned version (Shopify dev docs, the GraphiQL explorer in `shopify app dev`, or a schema introspection). Fields get deprecated and renamed between versions.
3. **Request only what you use.** Every connection multiplies cost by its `first`/`last` size. Drop unused fields, avoid nested connections where a second query is cheaper, and use fragments to keep repeated shapes consistent.
4. **Paginate with cursors.**
   - Use `first: N, after: $cursor` and `pageInfo { hasNextPage endCursor }`.
   - Keep `N` as large as the cost allows, but no larger than needed for the screen or job.
   - Filter on the server with `query:` (for example `updated_at:>'2026-01-01'`) and sort with `sortKey` instead of fetching everything and filtering in code.
5. **Read the cost and throttle data.** Every response has `extensions.cost` with `requestedQueryCost`, `actualQueryCost` and `throttleStatus { maximumAvailable currentlyAvailable restoreRate }`.
   - Log requested vs actual cost while developing. A large gap means `first` is oversized.
   - Before the next call, if `currentlyAvailable` is below the next query's expected cost, wait `(needed - available) / restoreRate` seconds.
   - On an error with `extensions.code == "THROTTLED"`, back off using the same numbers and retry. Do not retry blindly in a tight loop.
6. **Use bulk operations for big reads.** For full catalog, order or customer exports, use `bulkOperationRunQuery` instead of paging.
   - Submit the query, then wait for completion through the `bulk_operations/finish` webhook or by polling the operation status.
   - Download the JSONL from the result `url`. Nested children come as separate lines with `__parentId`. Stream the file, do not load it into memory.
   - Only one bulk query runs per shop per app at a time in many versions, so queue requests per shop. Check the docs for your version.
   - For large writes, look at `bulkOperationRunMutation` with a staged upload.
7. **Write mutations defensively.**
   - Always select `userErrors { field message }` (or the mutation's typed errors) and treat a non-empty list as a failure, even with HTTP 200.
   - Check top-level `errors` too (syntax, access, throttling).
   - Pass input through variables, never string interpolation.
   - Make retries safe: look up before creating, or use an idempotency key where the mutation supports one.
8. **Handle scopes and access errors.** An `ACCESS_DENIED` means a missing scope or a protected field. Report which scope, do not silently drop the field.
9. **Test against a real dev store** with realistic data volume. Costs and pagination bugs show up only with many records.

## Output

Produce the query or mutation, the variables, and the calling code with pagination and throttle handling. When reviewing, list findings as:

```
| Query | Issue | Cost now | Fix | Cost after |
|-------|-------|----------|-----|------------|
| ProductsList | variants(first: 250) unused | ~1,100 | Remove variants | ~60 |
```

Use cost numbers from real `extensions.cost` output when available. Otherwise say "not measured".

## Example

```graphql
query RecentOrders($cursor: String, $q: String!) {
  orders(first: 100, after: $cursor, query: $q, sortKey: UPDATED_AT) {
    pageInfo { hasNextPage endCursor }
    nodes { id name updatedAt totalPriceSet { shopMoney { amount currencyCode } } }
  }
}
```

```ts
let cursor: string | null = null;
do {
  const res = await admin.graphql(RECENT_ORDERS, { variables: { cursor, q: "updated_at:>'2026-11-01'" } });
  const { data, errors, extensions } = await res.json();
  if (errors?.some((e: any) => e.extensions?.code === 'THROTTLED')) { await waitFor(extensions.cost); continue; }
  if (errors) throw new Error(JSON.stringify(errors));
  await save(data.orders.nodes);
  cursor = data.orders.pageInfo.hasNextPage ? data.orders.pageInfo.endCursor : null;
  await waitIfLow(extensions.cost, 200);
} while (cursor);
```

Mutation with error check:

```graphql
mutation SetTags($id: ID!, $tags: [String!]!) {
  tagsAdd(id: $id, tags: $tags) { node { id } userErrors { field message } }
}
```

## Notes / pitfalls

- Requested cost is charged up front and refunded down to actual cost, so an oversized `first` still blocks you even if few records come back.
- `nodes` is shorter than `edges { node }` and works the same, unless you need per-edge cursors.
- Do not mix REST and GraphQL limits in your head: they are separate buckets.
- Plus shops can have higher limits. Read `maximumAvailable` and `restoreRate` from the response instead of hardcoding them.
- IDs are global GIDs (`gid://shopify/Order/123`). Store them as strings.
- If unsure about a field or limit for the pinned version, check the docs rather than guessing.
