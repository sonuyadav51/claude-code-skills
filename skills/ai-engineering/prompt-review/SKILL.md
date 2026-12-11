---
name: prompt-review
description: Use when the user asks to review, improve, debug or tighten a system prompt, agent prompt or prompt template for an LLM app. Checks structure, caching order, output format, examples, edge cases and contradictions, then returns a rewritten prompt and a change list.
---
# Prompt review

Review a system or agent prompt the way you would review code: find what is unclear, wrong, contradictory or in the wrong place, then give a rewritten version and a list of every change with its reason.

## Steps

1. **Collect context.** Get the full prompt, plus anything that is sent with it: tool definitions, retrieved documents, few-shot messages, the user message template. Ask (once) what model it runs on, what a good reply looks like and what has been going wrong, if the user has not said.
   - Check: you know which parts are fixed and which are filled in per request (variables like `{customer_name}`, `{docs}`).
2. **Role and task.** Is it clear who the model is, who it is talking to and what success means? A role without a task ("You are a helpful assistant") is not enough. The task should fit in one or two sentences near the top.
3. **Order for caching.** Prompt caching works on an exact prefix. Put stable content first and changing content last: role and rules, then tool definitions, then long static reference material, then per-user or per-request data (names, dates, retrieved docs, the question). Flag anything dynamic near the top, such as a timestamp or user name in the first line, because it breaks the cache for everything after it.
4. **Output format.** Is the format explicit (JSON schema, fixed headings, length limit, language, tone)? If code parses the output, recommend structured outputs or tool calling over "reply in JSON" instructions, and say what the code should do on invalid output.
5. **Examples.** Are there 1-3 examples of good output? Do they cover different cases, or are they so alike the model will copy them word for word? Are they wrapped so the model can tell example from instruction (for example in `<example>` tags)?
6. **Edge cases and the "I don't know" path.** What should the model do when: the answer is not in the provided data, the request is out of scope, input is empty or in another language, the user is abusive, or a tool fails? A prompt with no allowed way to say "I don't know" invites made-up answers.
7. **Rules that belong in code.** Move anything that must always hold into code, not prose: permission checks, price or limit calculations, input validation, rate limits, PII redaction, output length caps, picking a language. The prompt can explain the rule; the code must enforce it.
8. **Contradictions and noise.** Find rules that conflict ("be concise" and "always explain in detail"), rules repeated in different words, ALL CAPS shouting and "NEVER EVER" stacking (state it once with a reason), vague words ("appropriate", "relevant") with no definition, and instructions for features that no longer exist.
9. **Reasons.** Add a short "because" to rules that look arbitrary. Models follow rules better, and generalise them better, when they know why.
10. **Rewrite.** Keep the author's intent and domain wording. Use clear sections (tags or headings). Do not add new behaviour the user did not ask for; list ideas separately as suggestions.
11. **Check the rewrite.** Re-read the change list against the new prompt: every item is reflected, nothing from the original was dropped by accident, variables still have the same names.

## Output

```
## Summary
<2-3 lines: biggest problems and expected effect>

## Issues found
| # | Severity | Issue | Where | Fix |
|---|----------|-------|-------|-----|
| 1 | High | No path when docs lack the answer | whole prompt | Added "say you don't know and offer X" |

## Move to code
- <rule> -> <where in code and how>

## Rewritten prompt
<full prompt in a code block, variables unchanged>

## Change list
1. <change> - <reason>

## Suggestions (not applied)
- ...
```

Severity: High (wrong or unsafe output likely), Medium (inconsistent output, cost or cache loss), Low (clarity, style).

## Example

Original first lines:
```
Today is {date}. The customer is {name}.
You are a support bot. NEVER give refunds!!! Be brief but explain everything fully.
Answer from the docs below. Reply in JSON.
{docs}
```

Issues: `{date}` and `{name}` at the top break caching (High); "be brief" vs "explain fully" (Medium); refund rule has no reason and no alternative action (Medium); "Reply in JSON" with no schema while code parses it (High); no path when docs lack the answer (High).

Rewritten start:
```
You are the support assistant for an online store. You answer customer questions using only the help articles provided.

<rules>
- Keep replies under 120 words. Use steps only for how-to answers.
- You cannot issue refunds, because refunds need a human check. If asked, explain the refund policy from the articles and offer to hand over to a person.
- If the articles do not answer the question, say so and offer a handover. Do not guess.
</rules>
<articles>{docs}</articles>
<customer name="{name}" date="{date}">{message}</customer>
```
Move to code: JSON shape via structured output; the refund block enforced by not giving the model a refund tool.

## Notes and pitfalls

- Shorter is not always better. Cut repetition, keep the reasons and examples.
- Do not test only the happy path. Suggest 5-10 test inputs (including edge cases from step 6) the user can run before and after.
- If the prompt is a template used by many tenants, check what changes per tenant and keep it at the end.
- Tool descriptions are part of the prompt. Review them too, or point to the `mcp-tool-design` skill.
- Do not change the model's persona or brand voice unless it causes a real problem.
