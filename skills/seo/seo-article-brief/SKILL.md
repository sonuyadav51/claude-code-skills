---
name: seo-article-brief
description: Use when the user asks for an SEO content brief, article outline or writing plan for a target search query or keyword, before the article is written.
---
# SEO article brief

Builds a brief a writer can follow to produce an article that fully answers a target query: search intent, angle, outline with H2s and H3s, questions to answer, entities to cover, internal links, and title and meta options. The aim is the most useful page for that search, not a page stuffed with keywords.

## Steps

1. **Get the inputs.** Target query, site and audience, the business goal of the article (sign-ups, product discovery, support), and any existing pages on the same topic. Ask for the site's sitemap or a list of URLs for internal linking.
2. **Check for cannibalisation.** If the site already has a page targeting the same query, recommend updating that page instead of writing a new one, or give the new article a clearly different intent.
3. **Work out search intent.** Classify the query: informational (learn), commercial (compare before buying), transactional (buy or sign up), navigational (find a specific site). If web search is available, look at the current top results and note the format they share (list, how-to, comparison, definition, tool) and their typical depth. If not available, say the intent is inferred from the query wording.
4. **Choose the angle.** One sentence on what this article will do better or differently than what already ranks: first-hand experience, original data, a clearer step-by-step, a tool or template, a specific audience. If there is no real angle, say so.
5. **List the questions to answer.** The main question plus 5-10 related ones people ask (from "People also ask", forums, support tickets, sales calls if the user has them). Group them by where they fit in the outline.
6. **List entities and subtopics.** The concepts, tools, terms, people or standards a complete answer naturally mentions. These guide coverage; they are not keywords to repeat.
7. **Build the outline.**
   - H1 that matches the query's intent in natural words.
   - Answer the main question in the first 100-150 words.
   - H2s in the order a reader needs them; H3s for steps or sub-points.
   - For each section: 1-2 lines on what it must cover, plus any data, example, screenshot or table needed.
   - Mark which sections need first-hand input from the user (real numbers, screenshots, opinions).
8. **Plan internal links.** 3-6 links out to relevant existing pages with suggested anchor text, and 2-4 existing pages that should link in to the new article.
9. **Write title and meta options.** 3 title options (roughly 50-60 characters, query wording near the start, a reason to click) and 2 meta description options (roughly 140-160 characters).
10. **Set the spec.** Suggested length based on what the topic needs (give a range and why), format notes (table, checklist, FAQ section only if the questions are real), schema type to consider (Article, FAQPage only if there is a visible FAQ, HowTo-style steps as plain HTML), and a slug.
11. **Run the brief check.** No keyword-count targets; every H2 serves the reader; the angle is stated; claims that need sources are marked.

## Output

```
# Brief: <working title>
Target query: ...
Intent: <type> - <one line on what the searcher wants>
Audience: ...
Goal: ...
Angle: ...
Slug: /...
Length: <range> (<reason>)

## Title options
1. ...
## Meta description options
1. ...

## Outline
H1: ...
Intro: <answer the main question in ...>
H2: ...
  - covers: ...
  H3: ...
H2: ...

## Questions to answer
- ... (in section ...)

## Entities and subtopics
- ...

## Internal links
Out: <anchor> -> <URL>
In: <existing URL> should link with "<anchor>"

## Needs from you
- <first-hand data, screenshots, quotes>

## Sources to check
- <claims needing a citation>
```

## Example

```
# Brief: How to write a returns policy for an online store
Target query: how to write a returns policy
Intent: informational - wants clear steps and an example to copy
Angle: a fill-in template plus the five decisions to make first
Length: 1,400-1,900 words (needs template + examples, little more)

## Outline
H1: How to write a returns policy (with a free template)
Intro: the five decisions, then the template
H2: Decide these five things first
  H3: Return window
  H3: Condition of items
  H3: Refund, exchange or store credit
  H3: Who pays return shipping
  H3: Items you will not take back
H2: Returns policy template
H2: Where to show your returns policy
H2: Common mistakes
```

## Notes and pitfalls

- Do not set "use the keyword X times". Write the query naturally in the title, H1 and intro, then cover the topic well.
- Do not invent search volumes or difficulty scores. If the user has a keyword tool, ask for its numbers; otherwise leave them out.
- Legal, medical and financial topics need expert review and sources. Mark this in the brief.
- An FAQ section should hold real questions with short, direct answers, not repeated keywords.
- If the top results are all one format (for example tools or product pages), an article may not be what the searcher wants. Say so.
