---
name: inbox-friendly-email
description: Use when the user asks to write a marketing, newsletter, product update, onboarding or other lifecycle email and wants it to read like a real person wrote it and land in the inbox rather than spam or promotions.
---
# Inbox-friendly email

Writes marketing and lifecycle emails that people open, read and act on: plain human tone, short paragraphs, one clear call to action, a plain-text version, and a deliverability checklist. Copy alone does not decide inbox placement (sender reputation and authentication matter more), but spam-shaped copy makes things worse and human copy makes replies and engagement more likely.

## Steps

1. **Get the brief.** Confirm: who receives it (new signups, active customers, lapsed users), why they are getting it, the one thing you want them to do, the sender name and address, and any facts or links that must be included. If the goal has more than one action, ask which one matters most.
2. **Pick the format.** Default to a light HTML email that looks like a normal personal email: text, maybe one small logo or a single image, one link or button. Avoid heavy templates for lifecycle and founder-style emails.
3. **Write 5 subject line options.**
   - Under about 50 characters, specific to the content.
   - Sentence case, no ALL CAPS, at most one question mark, no exclamation marks in a row.
   - No fake "Re:" or "Fwd:", no fake urgency, no clickbait the body does not deliver.
   - Add a preview text line (40-90 characters) that continues the subject rather than repeating it.
4. **Write the body.**
   - Open with why they are getting this, in one sentence.
   - Paragraphs of 1-3 sentences. Plain words. Write to one person ("you").
   - One call to action, stated in words and as one link or button. Repeat it at most once (for example after a P.S.).
   - Sign off with a real name if the sender is a person.
   - Keep it short: most lifecycle emails work at 60-200 words.
5. **Remove spam-shaped patterns.**
   - No ALL CAPS words, no strings of "!!!" or "$$$", no "100% free", "act now", "risk-free", "guaranteed", "limited time only" unless literally true and needed.
   - No image-only emails. Every key message must also be in live text. Images need alt text.
   - No URL shorteners from public services. Link to your own domain, and make the visible link text match where it goes.
   - Not too many links. One main link plus the footer is a good default.
   - No attachments in bulk sends.
6. **Write the plain-text version.** Same words, links written out in full, no formatting reliance. Many senders skip this; include it.
7. **Add the footer.** Physical mailing address if the sender's local law requires it for commercial email, a working one-click unsubscribe link, and a short line on why they are receiving it. Remind the user that the sending platform must honour unsubscribes and that bulk senders should send the list-unsubscribe header.
8. **Run the deliverability checklist** (below) and flag anything the user should check on their side. Do not claim the email "will land in the inbox"; say what was done to help.

## Deliverability checklist (for the user to confirm)

- [ ] SPF record on the sending domain includes the email provider.
- [ ] DKIM signing is on for the sending domain (not only the provider's shared domain).
- [ ] DMARC record exists (start with `p=none` and reports, tighten later) and the From domain aligns with SPF or DKIM.
- [ ] Sending from a real domain the recipients know, with a consistent From name.
- [ ] Reply-to goes to a monitored inbox. Replies help reputation.
- [ ] List is opt-in and recently engaged. Remove hard bounces and long-inactive contacts.
- [ ] New domain or IP: warm up with small, engaged segments first.
- [ ] One-click unsubscribe works and is honoured quickly.
- [ ] Test send to a few real inboxes (different providers) and check placement and rendering.

## Output

```
**Subject options**
1. ...
2. ...
(5 total)
**Preview text:** ...

**HTML body (as it reads)**
<email text with [Button: label -> URL]>

**Plain-text version**
<same email, links written out>

**Footer**
<reason for receiving, address, unsubscribe>

**Checks done**
- Spam-pattern scan: <clean / what was changed>
- Links: <count>, all on <domain>
- Word count: <n>

**For you to confirm**
- <deliverability items not verifiable from here>
```

## Example

Brief: tell trial users their trial ends in 3 days, goal is to pick a plan.

```
**Subject options**
1. Your trial ends on Friday
2. 3 days left on your trial
3. Keep your projects after Friday
4. A quick note before your trial ends
5. What happens to your data on Friday
**Preview text:** Here is what changes and how to keep everything.

Hi Priya,

Your free trial ends this Friday, 14 March.

If you pick a plan before then, nothing changes. Your projects, settings and team stay exactly as they are.

If you do not, your account switches to read-only. You can still export everything for 30 days.

[Button: Choose a plan -> https://example.com/billing]

If you are not sure which plan fits, just reply to this email and I will help.

Sam
Customer team, Example
```

## Notes and pitfalls

- Copy is one factor. Authentication, list quality and engagement history usually decide placement. Say so rather than over-promising.
- Testing words in subject lines for "spam score" tools gives noisy results. Prefer real seed-inbox tests.
- Personalisation tokens need fallbacks ("Hi there" when the first name is empty). Never send "Hi {first_name}".
- Do not hide the unsubscribe link or make it hard to read. People who cannot unsubscribe mark the email as spam.
- Dates, prices and deadlines in the copy must be confirmed with the user; never guess them.
- If the user wants a heavy designed newsletter, still keep the key message and call to action in live text and provide the plain-text version.
