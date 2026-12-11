---
name: product-description-writer
description: Use when the user asks to write, rewrite or improve e-commerce product descriptions, product page copy, or SEO titles and meta descriptions for products, starting from product data such as specs, materials, sizing or a supplier sheet.
---
# Product description writer

Turns raw product data into a product description that sells honestly: a benefit-led opening, scannable details, an SEO title and meta description, and optional tone variants. Every fact in the output must come from the input. If a fact is missing, the description leaves it out or flags it; it never guesses.

## Steps

1. **Collect the source data.** Read whatever the user gives: a spec sheet, CSV row, supplier PDF, existing page, or a pasted list. If a file or URL is given, read it in full. Write down a fact list with one line per fact (material, dimensions, weight, care, sizing, what is in the box, compatibility, origin, certifications).
2. **Check for gaps.** Compare the fact list against what a buyer of this product type normally needs (for clothing: fit, fabric, care, size guide; for electronics: compatibility, battery, ports, warranty; for food: ingredients, allergens, storage). List the missing facts as questions. Do not fill them in.
3. **Find the buyer and the main benefit.** Ask or infer: who buys this, what problem it solves, and what makes it different from similar products. Tie each benefit to a fact ("merino wool" leads to "stays warm without feeling heavy"). If a benefit has no supporting fact, drop it.
4. **Write the opening line.** One or two sentences that say what the product is and the main benefit for the buyer. Lead with the buyer's outcome, not the brand's adjectives.
5. **Write the body.** A short paragraph (2-4 sentences) on use and feel, then a bullet list of key details. Each bullet starts with the feature and ends with why it matters. Keep bullets to one line where possible.
6. **Add the specs block.** A plain list of hard facts (dimensions, materials, care, what is included) copied exactly from the source, with units kept as given.
7. **Write the SEO title and meta description.**
   - Title: product type + key attribute + brand or model, about 50-60 characters, written for a person, no keyword lists.
   - Meta description: about 140-160 characters, states what it is and one concrete reason to click.
   - Use the words a shopper would search for (for example "waterproof hiking boots" rather than "all-terrain footwear solution").
8. **Write tone variants if asked** (or offer them): for example "plain and practical", "warm and lifestyle", "premium and minimal". Only the voice changes; the facts and claims stay the same.
9. **Run the honesty check** before handing over:
   - Every number, material and claim maps to a line in the fact list.
   - No health, safety, environmental or performance claims ("eco-friendly", "clinically proven", "waterproof", "hypoallergenic") unless the source states them. Prefer the exact source wording ("water-resistant to 3 ATM" not "waterproof").
   - No invented reviews, awards, ratings or "best-selling" claims.
   - No competitor comparisons unless the user supplies the facts.
10. **List open questions and assumptions** at the end so the user can fill gaps.

## Output

```
## <Product name>

**Opening:** <1-2 sentences, benefit first>

<Short paragraph, 2-4 sentences>

**Key details**
- <Feature> - <why it matters>
- ...

**Specs**
- Material: ...
- Dimensions: ...
- Care: ...
- In the box: ...

**SEO title** (<n> chars): ...
**Meta description** (<n> chars): ...

**Tone variants** (optional)
- Practical: <opening + paragraph>
- Lifestyle: <opening + paragraph>

**Missing or unclear facts**
- <question>
```

For bulk work (a CSV of many products), output one block per product or a CSV with columns `handle, opening, body_html, seo_title, meta_description, open_questions`, matching the user's import format if they have one.

## Example

Input: "Canvas tote. 12 oz cotton canvas, 40 x 38 x 12 cm, inner zip pocket, 60 cm handles, machine wash cold. Colours: natural, black."

```
## Everyday canvas tote

**Opening:** A roomy cotton canvas tote with long handles that sit comfortably on your shoulder, plus a zip pocket to keep keys and cards from sinking to the bottom.

Made from 12 oz cotton canvas, it is sturdy enough for groceries, a laptop sleeve or a day of errands. It goes in the washing machine on a cold cycle when it needs a refresh.

**Key details**
- 60 cm handles - carry it on your shoulder, not just in your hand
- Inner zip pocket - small things stay in one place
- 12 cm gusset - stands open and holds boxier items

**Specs**
- Material: 12 oz cotton canvas
- Dimensions: 40 x 38 x 12 cm
- Care: machine wash cold
- Colours: natural, black

**SEO title** (46 chars): Canvas Tote Bag with Zip Pocket - 12 oz Cotton
**Meta description** (134 chars): Sturdy 12 oz cotton canvas tote with 60 cm shoulder handles and an inner zip pocket. Machine washable. Available in natural and black.

**Missing or unclear facts**
- Weight limit or load tested? (not stated, so "holds heavy loads" was left out)
- Is the cotton organic or certified? (not claimed)
- Does colour bleed on first wash?
```

## Notes and pitfalls

- "Premium", "high quality" and "perfect for everyone" say nothing. Replace them with a fact or delete them.
- Keep units the way the source gives them. If the store sells in several regions, ask before converting, and round carefully.
- Sizing: never write "true to size" or "runs small" unless the source or reviews the user supplies say so.
- Avoid copying the manufacturer's text word for word across many stores. Rewrite it so the page has its own wording.
- Do not repeat the target keyword in every sentence. Write it once in the title, once near the top, then write naturally.
- Regulated categories (supplements, cosmetics, children's products, medical devices) have legal rules on claims. Keep to the exact source wording and tell the user to check claims with whoever handles compliance.
- If the user asks for something the data cannot support ("say it is the lightest on the market"), explain why it was left out and suggest a claim the data does support.
