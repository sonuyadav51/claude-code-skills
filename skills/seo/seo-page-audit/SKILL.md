---
name: seo-page-audit
description: Use when the user asks to audit, review or check the SEO of a single URL or a local HTML page or template, covering titles, headings, links, canonical, indexability, structured data, images, performance hints and search intent.
---
# SEO page audit

Audits one page and returns a prioritised list of fixes. Works on a live URL (fetched with curl or a fetch tool) or a local file or template in the repo. It reports what it actually found in the HTML and response headers, and marks anything it could not check.

## Steps

1. **Get the page.**
   - Live URL: fetch headers and HTML.
     ```bash
     curl -sIL -A "Mozilla/5.0 (compatible; seo-audit)" "$URL"        # status, redirects, X-Robots-Tag, canonical Link header
     curl -sL  -A "Mozilla/5.0 (compatible; seo-audit)" "$URL" -o page.html
     curl -sL "$(echo "$URL" | sed -E 's#(https?://[^/]+).*#\1#')/robots.txt"
     ```
     Save fetched files in a temporary folder, not in the project.
   - Local page: read the file or the template plus its layout/head component.
   - If the page is rendered by JavaScript, note that the raw HTML may differ from what search engines render. Check whether the key content and tags are in the initial HTML; if a headless browser is available, compare.
2. **Ask for the target.** The main query or topic the page should rank for, and the page type (product, article, category, landing, docs). If the user does not know, infer it from the title and H1 and say so.
3. **Check status and indexability.**
   - Final status is 200; redirect chain is at most one hop; HTTP goes to HTTPS.
   - No `noindex` in meta robots or `X-Robots-Tag`.
   - robots.txt does not block the path (and does not block CSS/JS needed to render).
   - Canonical: exactly one, absolute URL, self-referencing unless intentionally pointing elsewhere, and the canonical target returns 200 and is indexable.
   - Page is in the sitemap if one exists (check `/sitemap.xml` or the sitemap listed in robots.txt).
4. **Check title and meta description.** One `<title>`, unique, describes the page, main topic near the start, roughly 50-60 characters so it is not cut off. One meta description, roughly 140-160 characters, specific, matches the content. Note duplicates with other pages if the user gives a list.
5. **Check headings.** One H1 that matches the page's topic. H2/H3 in a logical order and descriptive (not "More" or "Section 2"). No headings used just for styling.
6. **Check content against intent.** Does the page give what someone searching the target query wants (a guide, a comparison, a product to buy, a quick answer)? Is the main answer near the top? Is there thin, duplicated or boilerplate-heavy content?
7. **Check links.**
   - Internal links: count them, check anchor text is descriptive, spot important related pages that are not linked.
   - Broken links: test internal links with `curl -s -o /dev/null -w "%{http_code}"` (limit to a reasonable number).
   - External links: `rel="nofollow"` or `rel="sponsored"` where links are paid or untrusted.
8. **Check structured data.** Extract `application/ld+json` blocks, confirm they parse as JSON, match the visible content, and use a type that fits the page. Recommend testing with the Rich Results Test and the Schema.org validator.
9. **Check images.** Meaningful images have descriptive `alt`; decorative ones have `alt=""`. Large images have `width` and `height` (reduces layout shift), modern formats where possible, `loading="lazy"` below the fold but not on the main hero image.
10. **Performance hints (Core Web Vitals).** From the HTML only, flag likely issues: render-blocking scripts in `<head>` without `defer`/`async`, many third-party scripts, huge hero images, web fonts without `font-display`, missing image dimensions, heavy client-side rendering. Say clearly these are hints; real numbers need PageSpeed Insights, Lighthouse or field data from the user's analytics.
11. **Other basics.** `<html lang>`, viewport meta, Open Graph/Twitter tags for sharing, `hreflang` correctness if the site is multilingual, mixed content on HTTPS.
12. **Prioritise.** High: blocks indexing or ranking (noindex, wrong canonical, 4xx/5xx, blocked by robots, missing or wrong intent). Medium: weak title/H1, missing internal links, invalid structured data, slow-load causes. Low: polish (alt text gaps, meta length, OG tags).

## Output

```
## SEO audit: <URL or file>
Target query: <query> (given / inferred)
Fetched: <date>, status <code>, <n> redirects

| # | Priority | Area | Finding (evidence) | Fix |
|---|----------|------|--------------------|-----|
| 1 | High | Indexability | `<meta name="robots" content="noindex">` in head | Remove noindex from the template for this page type |
| ... |

### What is fine
- <short list>

### Not checked
- <items needing tools or access, e.g. field Core Web Vitals, Search Console coverage>
```

If the page is a local file in a repo, include the file path and line for each finding and offer to apply the fixes.

## Example

```
| # | Priority | Area | Finding (evidence) | Fix |
|---|----------|------|--------------------|-----|
| 1 | High | Canonical | Canonical points to `http://example.com/shoes/` (HTTP, different path) | Self-referencing HTTPS canonical: `https://example.com/shoes/trail-runners/` |
| 2 | Medium | Title | `<title>Home</title>` (4 chars) | "Trail Running Shoes for Rocky Terrain - Example" |
| 3 | Medium | Intent | Query "best trail running shoes" expects a comparison; page is one product | Target a product query instead, or link to a comparison guide |
| 4 | Low | Images | 6 of 9 product images have no alt | Describe colour and angle, e.g. "Trail runner in grey, side view" |
```

## Notes and pitfalls

- Report evidence (the actual tag or header) for each finding. Do not report a problem you did not see.
- Character limits for titles and descriptions are approximate; search engines cut by pixel width and may rewrite them anyway. Treat lengths as guidance, not errors.
- A missing meta description is a low priority; a wrong canonical or noindex is a high one. Keep that order.
- Some sites block unknown user agents or bots; if the fetch returns 403 or a challenge page, say so and ask for the HTML or a local copy.
- Do not recommend keyword density targets. Recommend clarity and covering what the searcher needs.
- One page audit is not a site audit. Mention site-wide issues you notice (template-level noindex, duplicate titles) but do not claim to have checked the whole site.
