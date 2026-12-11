---
name: customer-reply-drafts
description: Use when the user asks to draft replies to customer emails, support tickets, reviews, social comments or DMs, in the brand's tone, without sending anything and while flagging messages that need a human decision.
---
# Customer reply drafts

Drafts replies to customer messages (support or social) that answer the real question in the brand's tone. Output is always a draft for a person to review and send. The skill never sends, never promises what has not been confirmed, and flags anything that needs a human: refunds, legal, safety, or an angry customer.

## Steps

1. **Collect the inputs.** For each message: the text, the channel (email, ticket, public comment, DM, review), the customer's name if given, and any order or account details the user provides. Also get the brand's tone notes, help docs, policies (returns, shipping, warranty) and past replies if available. If there is no tone guide, ask for 2-3 past replies the user liked.
2. **Classify each message.** Label it: question, problem/complaint, request (refund, cancel, change), feedback/praise, spam or abuse. Note the mood: calm, confused, frustrated, angry.
3. **Find the actual question.** Write it in one line. If there are several, list them all. Many bad replies answer the first sentence and miss the real ask at the end.
4. **Check what is known.** Answer only from the material provided: policies, docs, order details. For anything not covered, do not guess. Put a placeholder like `[CONFIRM: delivery date for order 1234]` and list it under "Needs checking".
5. **Flag for a human** (draft a holding reply, do not resolve) when the message involves:
   - refunds, credits, chargebacks or compensation beyond written policy
   - legal threats, data or privacy requests, regulator mentions
   - safety issues, injuries, allergic reactions, product hazards
   - a very angry or distressed customer, or a public complaint likely to escalate
   - anything about a named staff member, or press and influencer requests
6. **Write the draft.**
   - First line: acknowledge the specific issue in plain words (not "We apologize for any inconvenience").
   - Then the answer or next step, concrete and short.
   - Say what happens next and when, only if confirmed.
   - Close with an easy way to continue (reply here, a link to the right doc).
   - Length: email 50-150 words; DM 1-4 short sentences; public comment 1-3 sentences, and move private details to DM or email.
7. **Match the tone.** Mirror the brand's level of formality and the customer's language. Use the customer's name if known. No emoji unless the brand uses them.
8. **Run the safety check** on every draft:
   - No promises of refunds, dates, fixes or features that are not confirmed.
   - No admission of fault or liability in legal or safety cases; keep those drafts to acknowledgement and escalation.
   - No personal or order data in public replies.
   - No blaming the customer, no arguing in public.
9. **Hand back drafts only.** Never send, post or publish. If a tool could send, create a draft or stop and ask.

## Output

```
### Message <n>: <channel>, <customer name or handle>
Type: <question / complaint / request / feedback / spam>
Mood: <calm / confused / frustrated / angry>
Real question: <one line>
Flag: <none / HUMAN NEEDED: reason>

Draft:
<reply text>

Needs checking:
- [CONFIRM: ...]
```

End with a short summary table: message, type, flag, status (ready / needs checking / human needed).

## Example

Message (email): "I ordered the blue kettle two weeks ago and it still says processing. I needed it as a gift for Saturday. Can you send it express or should I just cancel?"

```
### Message 1: email, Dana
Type: request
Mood: frustrated
Real question: Can it arrive by Saturday with express shipping, or should she cancel?
Flag: none (no refund requested yet)

Draft:
Hi Dana,

Sorry your kettle is still showing "processing" after two weeks, that is longer than it should be, especially with a gift deadline.

I am checking with our warehouse now whether we can ship it express in time for Saturday. [CONFIRM: can order 4821 ship express and arrive by Saturday?] I will reply by [CONFIRM: time today] with a clear yes or no.

If it cannot make it, you can cancel for a full refund and I will handle that for you straight away. Just let me know which you prefer.

Best,
[Agent name]

Needs checking:
- [CONFIRM: express shipping possible and arrival by Saturday]
- [CONFIRM: reply time]
- [CONFIRM: cancellation before shipping gets a full refund under current policy]
```

## Notes and pitfalls

- Placeholders must be impossible to miss. Use `[CONFIRM: ...]` in square brackets so a reviewer cannot send by accident without noticing.
- "We take this very seriously" and "Thank you for your patience" read as canned. Say something specific instead.
- For reviews, reply to the substance and keep it short. Thank praise briefly; for negative reviews, acknowledge, give one fact, and offer a private channel.
- Spam and abuse: suggest no reply, hide or report, rather than drafting one.
- Keep a consistent sign-off. Ask the user which name or team name to use.
- If the user's policies conflict with what the customer wants, the draft follows the policy and flags it, rather than bending it.
