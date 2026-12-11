---
name: mcp-tool-design
description: Use when the user is designing, building or reviewing tools for an MCP server (or any LLM tool or function-calling API), for example "design the tools for my MCP server" or "review these tool definitions". Covers tool count and naming, descriptions, input schemas, response shape, errors, read vs write, confirmations and OAuth scopes.
---
# MCP tool design

Design MCP tools for the model that calls them, not as a copy of your REST API. A model picks tools from their names and descriptions, fills inputs from the schema and reads every byte of the response, so each of those is part of the prompt.

## Steps

1. **List the jobs, not the endpoints.** Write the 5-15 things a user will ask the agent to do ("find an order and say where it is", "refund an item"). Each job should need one or two tool calls, not five.
   - Check: if a job needs a chain of low-level calls (`get_customer` then `list_orders` then `get_order`), consider one tool that does the job (`find_orders` with customer email as a filter).
2. **Keep the tool count small.** Every tool definition costs context on every request and adds a chance of picking the wrong one. Merge near-duplicates (`search_products_by_name`, `search_products_by_sku` become `search_products` with optional fields). Split only when read and write would otherwise share one tool.
3. **Name after the job.** `verb_noun`, snake_case, specific: `search_orders`, `get_order`, `refund_order_item`. Avoid generic names (`query`, `run`, `api_call`). If the server is used next to others, a short prefix helps (`crm_search_contacts`).
4. **Write descriptions that say when to use it.** Cover: what it does, when to use it, when not to (and which tool to use instead), what it returns, and limits. 2-5 sentences. Mention ids the model must get from another tool first.
5. **Type every input.** JSON Schema with `type`, `description`, `enum` for fixed choices, `format` (date, email), defaults, and `required` only for what is truly required. Put an example value in each description (`"Order number, e.g. 1042"`). Avoid free-form objects and SQL or query-language strings unless the model really needs that power.
6. **Return compact, useful responses.**
   - Return ids with every item so follow-up calls work.
   - Return the fields the model needs, not the whole database row. Offer a `detail` or `fields` option if some callers need more.
   - Paginate lists (`limit` with a sane default like 20, plus a cursor) and say in the response when there are more results.
   - Prefer short readable text or small JSON. Convert internal codes to words (`"status": "shipped"`, not `"status": 3`).
7. **Write errors that teach.** Return tool errors as a result with `isError: true` and a message that says what was wrong and how to fix the call: `"No order 1042 for this store. Use search_orders with the customer's email to find the right number."` Never return a raw stack trace.
8. **Separate read and write.** Read tools have no side effects and can be called freely. Write tools are separate, clearly named, and set annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`) so clients can treat them differently. Annotations are hints, so enforce permissions on the server too.
9. **Confirm destructive or external actions.** For deletes, refunds, sending messages or bulk changes: either a two-step design (`preview_refund` returns a summary and a token, `confirm_refund` takes the token) or ask the user through the client's confirmation or elicitation if available. Make writes idempotent with a client-supplied key where possible.
10. **Scope access.** With OAuth, ask for the smallest scopes per tool (`orders:read` for read tools, `orders:write` only for write tools). Check the token's scopes on every call and return a clear error naming the missing scope. Never take secrets or tokens as tool inputs.
11. **Test with a model.** Write 10-20 realistic user requests and run them against the tools. Watch for wrong tool picks, invented ids, oversized responses and retries after errors. Fix names and descriptions first, then schemas.

## Output

```
## Jobs
1. <job> -> <tool(s)>

## Tools
### <tool_name>  (read | write, destructive: yes/no)
Description: <text as it will ship>
Input schema: <JSON Schema>
Response example: <compact example>
Errors: <case> -> <message>
Scope: <oauth scope>

## Review findings (for an existing server)
| Tool | Problem | Fix |

## Test prompts
- "<user request>" -> expected tool and arguments
```

## Example

Before: `getOrders(params: object)`, description "Gets orders", returns the full order JSON (about 8 KB each, 50 per call).

After:
```json
{
  "name": "search_orders",
  "description": "Find a customer's orders by email, order number or date range. Use this before get_order or refund_order_item when you do not have the order id. Returns up to 20 orders, newest first, with id, number, date, status and total.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "email": {"type": "string", "format": "email", "description": "Customer email, e.g. sam@example.com"},
      "order_number": {"type": "string", "description": "Number shown to the customer, e.g. 1042"},
      "since": {"type": "string", "format": "date", "description": "Only orders on or after this date, e.g. 2026-01-31"},
      "limit": {"type": "integer", "minimum": 1, "maximum": 50, "default": 20}
    }
  },
  "annotations": {"readOnlyHint": true}
}
```
Response: `{"orders":[{"id":"ord_8f2","number":"1042","date":"2026-01-31","status":"shipped","total":"49.00 USD"}],"more":false}`

## Notes and pitfalls

- Do not mirror every REST endpoint as a tool. That gives the model a large menu and many ways to be wrong.
- Long descriptions are fine if they prevent wrong calls. Long responses are rarely fine.
- Dates and money: say the format and time zone, and return currency with amounts.
- If a tool can return a huge result (logs, files), truncate with a note and offer a narrower call.
- Keep tool names stable once shipped. Clients and saved prompts depend on them.
- Check the current MCP specification for annotation names and auth details before shipping, since the spec still changes.
