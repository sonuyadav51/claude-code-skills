---
name: model-swap-check
description: Use when the user is switching an AI feature, agent or chatbot to a different LLM (a model is being retired, a cheaper or newer model, another provider) and wants to know what will change before it reaches users. Finds every decision the model makes, the code shortcuts that decide when it is called, re-runs real past inputs on both models, compares behaviour (language, length, format, skips, refusals, tool calls) and not only answer quality, and produces a go/no-go report with the decisions to move into code.
---
# Model swap check

A model swap is a behaviour change, not a version bump. A new model can pass every accuracy test and still reply in the wrong language, skip messages the old one answered, call tools differently or ignore a rule it used to follow. Worse, the old model may have been quietly covering for a bug in your own code. This skill finds those changes before customers do.

## Steps

1. **Pin down the swap.** Ask for: the feature or agent, the old and new model ids and providers, every place the model is called (jobs, endpoints, background tasks), and the date the old model stops working if it is being retired. If the user cannot list the call sites, search the code for the client calls and the model id or config key, and list them.
2. **List every decision the model makes.** Read each prompt and the code around each call. Write down every instruction that has one right answer, written or implied:
   - which language to reply in
   - whether to answer, skip, hold or hand over (spam, "not a customer", out of scope)
   - which tool to call and with what arguments
   - numbers: prices, dates, totals, stock, limits
   - format: JSON shape, length, sign-off, markdown or plain text
   - safety rules: never promise X, never share Y
   Mark each one: **should be code** (one right answer, same every time) or **model judgement** (needs understanding or wording).
3. **Find the shortcuts that decide whether the model is called at all.** Regexes, length checks, "if plain ASCII then English", caches keyed on input, early returns. For each one, test it with real inputs from every channel that reaches it (chat, email, forms, API). A shortcut written for one channel and reused for another is a common hidden bug: the old model may have been answering correctly on inputs the shortcut was meant to skip.
   - Check: line breaks, quoted replies, signatures, curly quotes, emoji, non-Latin text, very short and very long inputs.
4. **Build the replay set from real traffic.** 50-200 real past inputs per call site, not invented ones. Include the edge cases from step 3 and every past incident. Remove or mask personal data before sending anything to a new provider. If the user has an eval set already, use it and add behaviour cases.
5. **Run both models, several times each.** Same prompts, same settings that production uses (temperature, max tokens, tools, system prompt). Run each input 3-5 times per model: a behaviour that appears 2 times in 5 is real, and one run hides it. Record the full output, tool calls, latency, tokens and cost.
6. **Compare behaviour, not only quality.** Per input, flag any difference in:
   - language of the reply versus the language of the input
   - skipped, held or refused where the other model answered (and the reverse)
   - tool called, tool arguments, number of tool calls
   - format: valid JSON, required fields, length (flag over 30% longer or shorter), sign-off, markdown
   - numbers or names not present in the input or the tool results (made-up details)
   - rule breaks from the step 2 list
   Use code checks for anything exact. Use a grader model only for meaning, with pass/fail per criterion.
7. **Explain each difference before fixing it.** For every flagged case, find out why: the new model reads an instruction differently, a shortcut sent an input it should not have, a format default changed, a tool description is ambiguous. Fix causes in this order:
   - a decision with one right answer: move it into code (detect the language in code, decide skip/answer in one triage step, compute numbers in code). This makes the next swap safe too.
   - a shortcut bug: fix the shortcut and add a test with the real input that broke it.
   - a wording problem: tighten the prompt, then re-run only the affected cases.
8. **Add a last check for the mistakes users notice first.** Right before anything is sent or saved: wrong language for this user, another customer's details, a price or date not in the source data. On a mismatch, rewrite, hold for a person, or fall back. Default for "not sure" is change nothing.
9. **Roll out one call site at a time.** Switch the lowest-risk job first, read real outputs for a day, then the next. Keep the old model id in config so a rollback is one change, until the old model is retired.

## Output

A report, `model-swap-report.md`:

```
# Model swap: <old model> -> <new model>, <feature>
Verdict: GO / GO AFTER FIXES / NO-GO

## Call sites (n)
| Call site | What the model decides | Shortcut before it | Risk |

## Decisions found
| Decision | Where | Should be code? | Moved? |

## Replay results (<n> inputs x <runs> runs per model)
| Check | Old model | New model | Example input id |
| Wrong language | 0/600 | 4/600 | email-112 |
| Skipped a real request | ... | ... | ... |
| Invalid JSON | ... | ... | ... |
| Cost per 1,000 calls | ... | ... | |

## Differences explained
- <input id>: <what changed>, cause: <cause>, fix: <fix>, status: fixed / open

## Rollout plan
1. <call site> on <date>, rollback: <config key>
```

Plus the replay files (`replay/inputs.jsonl`, `replay/results-old.jsonl`, `replay/results-new.jsonl`) and any new tests.

## Example

A support assistant moves its background jobs from a retiring small model to its replacement. Step 3 finds a language shortcut that skips the model when a message is "printable ASCII", meant for one-line chat messages but reused for email. Emails contain line breaks, so every email reached the model. Replay with 5 runs each: old model translated 0 of 5 English emails, new model translated 2 of 5 into Spanish. Verdict: GO AFTER FIXES. Fixes: language decided in code with yes / no / not sure, the model only translates when code says the text is clearly another language, and a last check holds any non-English reply to an English customer.

## Notes and pitfalls

- Never compare one run per input. Rare behaviours are the ones that hurt.
- Passing accuracy evals does not mean the behaviour is the same. Test the decisions, not only the answers.
- Do not send real customer data to a new provider before checking its data terms; mask it.
- Prompt caching, token counts and context limits differ between models. Check cost and truncation, not only output.
- If the user cannot run the replay (no access to logs), say which results are unverified and give them the runner outline to run themselves.
