---
name: content-repurposer
description: Use when the user asks to turn one long piece of content (a blog post, article, video or podcast transcript, talk notes) into social posts, an X thread, a LinkedIn post, a newsletter blurb or hooks, while keeping every fact the same.
---
# Content repurposer

Takes one long source and produces a LinkedIn post, an X thread, a short newsletter blurb and 3 hooks, each written the way people actually write on that platform. The facts, numbers and claims stay identical to the source. Nothing new is added.

## Steps

1. **Read the full source.** If it is a file or URL, read all of it. For a transcript, ignore filler and timestamps but keep the speaker's actual claims.
2. **Build a fact sheet.** List the core idea in one sentence, then every specific fact: numbers, names, steps, quotes, results, dates. Mark each with where it appears in the source. This sheet is the only material the outputs may use.
3. **Pick the angle per platform.** The same core idea, framed for each audience:
   - LinkedIn: a lesson, a decision, or a result, told from experience.
   - X: the sharpest single insight first, then supporting points.
   - Newsletter: why the reader should click through to the full piece.
4. **Write the LinkedIn post.**
   - First 1-2 lines must work alone (they show before "see more"). No "I am excited to share".
   - Short paragraphs, often one sentence each. A short list is fine.
   - 120-250 words. End with a question or a plain pointer to the full piece.
   - At most 3 relevant hashtags at the end, or none. Put the link in the post only if the user wants it there.
5. **Write the X thread.**
   - 4-8 posts, each under 280 characters (count them).
   - Post 1 is the hook and must make sense alone. Number posts only if the user likes that style.
   - One idea per post. Use the concrete facts from the sheet.
   - Last post: a summary line and the link to the source.
6. **Write the newsletter blurb.** 50-90 words: a one-line setup, what the reader will learn, a link line. Written to a subscriber who already knows the sender.
7. **Write 3 hooks.** Opening lines usable for any platform or a short video. Use different types: a surprising fact from the sheet, a common mistake, a specific result or question. Each must be true to the source.
8. **Run the fact check.** For each output, every number, name and claim must appear in the fact sheet. Remove anything that does not. Check that no claim got stronger in the rewrite ("helped some teams" must not become "transforms every team").
9. **Check native style.** No hashtags in the newsletter, no headings in social posts, no "Thread:" labels unless the user wants them, no emoji unless the user's own style uses them.

## Output

```
## Fact sheet
Core idea: ...
- <fact> (source: <section or timestamp>)

## LinkedIn post (<n> words)
...

## X thread (<n> posts)
1/ ... (<chars>)
2/ ... (<chars>)

## Newsletter blurb (<n> words)
...

## Hooks
1. <type>: ...
2. <type>: ...
3. <type>: ...

## Left out
- <anything from the source deliberately not used, and why>
```

## Example

Source: a blog post on cutting a web app's page load from 4.1 s to 1.6 s by removing an unused analytics script, lazy-loading images and caching API responses.

```
## X thread (5 posts)
1/ We cut our app's page load from 4.1 s to 1.6 s. No rewrite. Three changes, one afternoon each. (94)
2/ First: we removed an analytics script nobody had looked at in a year. It was the single biggest blocker on the page. (116)
3/ Second: images below the fold now load only when you scroll near them. The first screen stopped waiting for pictures you could not see. (135)
4/ Third: we cached the API responses that rarely change. Repeat visits stopped asking the server the same question. (113)
5/ Before adding a new performance tool, check what you can delete. Full write-up: <link> (86)

## Hooks
1. Result: "4.1 seconds to 1.6 seconds, and the biggest win was deleting something."
2. Mistake: "The slowest thing on our page was a script nobody used."
3. Question: "When did you last check which scripts your page still needs?"
```

## Notes and pitfalls

- Do not merge facts from different parts of the source into a new claim the author never made.
- Quotes stay word for word. If shortening a quote, use a paraphrase without quotation marks instead.
- Keep the author's voice. If the source is first person, the posts stay first person; ask before switching to "we" or a brand voice.
- Platform limits change. If unsure of a current limit, keep posts well under it and tell the user to check.
- If the source is thin (one idea, few facts), produce fewer posts rather than padding.
- Do not invent engagement bait ("Comment YES for the template") unless the user actually has the thing to send.
