---
name: schema-markup
description: Use when the user asks to add, generate, fix or validate structured data (JSON-LD schema markup) for a page, such as Article, Product, FAQPage, Organization, BreadcrumbList, SoftwareApplication or LocalBusiness.
---
# Schema markup (JSON-LD)

Generates JSON-LD structured data from a page's real content, validates it, and explains where to put it and how to test it. The rule that matters most: only mark up what a visitor can see on the page. Structured data describes the page; it does not add claims the page does not make.

## Steps

1. **Read the page.** Fetch the URL (`curl -sL`) or read the local file or template. Note the page type and the visible facts: headline, author, dates, price, availability, ratings, FAQ questions, address, hours, breadcrumbs.
2. **Find existing markup.** Extract all `<script type="application/ld+json">` blocks and any microdata or RDFa. Plan to fix or replace them rather than add duplicates that disagree.
3. **Pick the types.** Use the type that matches the main content, plus supporting types:
   - Article (or BlogPosting / NewsArticle): blog posts, guides, news.
   - Product (with Offer, and AggregateRating/Review only if shown on the page): product pages.
   - FAQPage: a visible list of questions with answers on the page, written by the site.
   - Organization: the site's about or home page, once per site is usually enough.
   - BreadcrumbList: when the page shows a breadcrumb trail.
   - SoftwareApplication (or WebApplication / MobileApplication): app and SaaS product pages.
   - LocalBusiness (or a more specific subtype such as Restaurant, Dentist): a physical business location page.
4. **Map visible content to properties.** Build a table: property, value, where it appears on the page. If a value is not visible, leave the property out. Never add ratings, reviews, prices or FAQ answers that are not on the page.
5. **Write the JSON-LD.**
   - `"@context": "https://schema.org"`; use `@graph` when there are several types on one page, linked with `@id` (for example `https://example.com/#organization`).
   - Absolute URLs. Dates in ISO 8601 (`2026-03-14` or with time and offset).
   - Prices as numbers in strings without currency symbols (`"49.00"`), with `priceCurrency` as an ISO 4217 code.
   - Availability as a schema.org URL (`https://schema.org/InStock`).
   - Keep text values identical to the page text.
6. **Validate locally.** Check it parses: `python3 -m json.tool < schema.json` or `node -e "JSON.parse(require('fs').readFileSync('schema.json','utf8'))"`. Check required and recommended properties for the chosen rich result type against the current search engine documentation if available; if not, say which properties you are unsure about.
7. **Say where to place it.** In the page's `<head>` or end of `<body>`, rendered in the server HTML where possible. For templated sites, put it in the template and fill values from the same data the page renders, so markup and content cannot drift. Give the exact file and spot if working in a repo.
8. **Explain how to test.**
   - Google Rich Results Test: shows which rich results the page is eligible for and errors or warnings.
   - Schema.org validator (validator.schema.org): checks general schema.org syntax for all types.
   - After deploy, watch the enhancement reports in the search console for the site.
9. **Set expectations.** Valid markup makes a page eligible for rich results; it does not guarantee them. Some rich result types are limited to certain kinds of sites. Do not promise ranking gains.

## Output

```
## Page: <URL or file>
Types: <list> (reason)

| Property | Value | Visible on page at |
|----------|-------|--------------------|

### JSON-LD
<script type="application/ld+json">
{ ... }
</script>

### Placement
<file and location, or instructions for the CMS>

### Validation
- JSON parses: yes/no
- Left out (not visible): <properties>
- To test: Rich Results Test, validator.schema.org

### Existing markup changes
- <removed / replaced / kept>
```

## Example

A product page shows: name "Trail Runner 2", price $129.00, in stock, brand "Example", image, SKU TR2-GRY, and no reviews.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Trail Runner 2",
  "image": "https://example.com/images/trail-runner-2-grey.jpg",
  "sku": "TR2-GRY",
  "brand": { "@type": "Brand", "name": "Example" },
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/products/trail-runner-2",
    "price": "129.00",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock"
  }
}
</script>
```

Left out: `aggregateRating` and `review` (none shown on the page), `gtin` (not shown, ask the user if they have it).

## Notes and pitfalls

- Markup that does not match the page (hidden FAQs, fake ratings, prices that differ from the visible price) can lead to manual actions or rich results being removed. Keep it honest.
- FAQPage is for questions and answers the site itself wrote. User forum threads fit QAPage instead.
- One Organization block per site, ideally with `logo`, `url` and `sameAs` links to official profiles; reference it by `@id` elsewhere.
- Breadcrumb `item` URLs must be real, crawlable pages, in the same order as the visible trail.
- When the page has several variants (sizes, colours), keep the markup consistent with the selected or default variant, or model variants properly; do not list a price range as one price.
- Plugins and themes often output their own JSON-LD. Check for duplicates before adding more.
