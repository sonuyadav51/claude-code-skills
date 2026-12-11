---
name: blog-illustration
description: Use when the user wants a cover image, banner or hero illustration for a blog post or article, and it should show what the post is actually about. Reads the post, picks one clear visual idea, and draws a clean flat SVG illustration (1200x630) in the site's colours, then checks and previews it.
---
# Blog illustration

A good blog cover shows the idea of the post at a glance: the reader should be able to guess the topic from the picture alone. This skill turns a post into a flat, editorial SVG illustration that is small, sharp at every size and matches the site's colours. No stock photos, no AI image models, no generic gradient blobs.

## Steps

1. **Read the post and find the one idea.** Write one sentence: "This post is about ___, and the reader learns ___." If you cannot, read again. The picture shows that idea, not the whole post.
2. **Pick a concrete scene.** Turn the idea into real objects the reader recognises. List 3 options and pick the clearest. Good building blocks:
   - Screens: a browser window, a phone, a terminal, an admin panel, a code editor.
   - Commerce: product cards, a cart, a price tag, a checkout button, a parcel, a shelf.
   - Flow: nodes joined by lines, arrows between steps, a loop, a funnel, a queue of envelopes.
   - Control: a toggle, an approve button with a tick, a shield, a gate, a gauge, a checklist.
   - Data: bars, a line chart, stacked blocks, a coin stack, a token meter.
   Avoid clichés (robots, glowing brains, light bulbs, handshakes) unless the post is literally about them.
3. **Get the palette.** Ask for, or read from the site's CSS, 4 to 6 colours: a light background, a main colour, a dark ink, one accent, white. Use only those, plus lighter or darker tints of them.
4. **Sketch the layout in words first.** One focal object, large, slightly off centre (about two thirds across). Two or three supporting objects smaller and behind or beside it. Leave calm space on one side. Decide what sits in front.
5. **Draw the SVG.**
   - Root: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">`, background as the first `<rect>`.
   - Flat shapes: `rect` with rounded corners (`rx` 12 to 28), `circle`, `path`, `line`. Stroke width 3 to 6 for outlines and connectors.
   - Depth without filters: put a darker copy of a shape 8 to 14 px down and right behind it as a hard shadow.
   - Fake text with rounded bars (`rect` with `rx` equal to half the height) instead of real words. At most a few short labels (a price, a tick, "OK") and no more than 12 words in total.
   - Group parts with `<g>` and a short comment (`<!-- product card -->`) so the file is easy to edit.
   - No `<image>`, no external links, no fonts you cannot rely on, no `<filter>`, no scripts.
   - Keep it under 60 KB.
6. **Check and preview.** Run `node scripts/check-and-render.mjs cover.svg`. It checks the rules above and writes `cover.preview.png`. Open the preview and look at it at full size and at about 300 px wide (the size of a card). Fix anything that is cramped, unbalanced or unreadable when small.
7. **Write the alt text.** One sentence that describes the picture and its meaning, for example: "A browser window with a product page, connected to two other product cards by dotted lines."
8. **Logos.** If the post is about a real product (Shopify, Stripe, GitHub), do not redraw its logo. Leave a clear corner for the site to place the official logo, and follow that company's brand guidelines.

## Output

```
illustrations/<post-slug>.svg      the illustration
illustrations/<post-slug>.preview.png   preview from the check script (do not publish)
Alt text: <one sentence>
Idea: <the one-sentence idea from step 1>
```

## Example

Post: "How to show recommended products in Shopify". Idea: "Show shoppers related items next to the product they are looking at, so they buy more."
Scene: a large product page in a browser window on the right; below it a row of three smaller product cards joined to the main product by a curved dotted arrow; a small cart with a "+1" badge at the top left. Palette: background #FDF0D3, main #F0B43C, ink #1A2233, accent #2F45C8, white.

## Notes and pitfalls

- One idea per picture. Three ideas make a cluttered picture that shows nothing.
- Check the thumbnail. Covers are mostly seen small on cards and in social previews. Thin lines and tiny details disappear.
- Keep a consistent style across a blog: same corner radius, stroke width and shadow offset on every cover.
- Do not put the post title inside the illustration. The page and the card already show it, and it would not scale.
- If the post is abstract (prompting, cost, strategy), show the effect: a long messy scroll becoming a short tidy card, a tall coin stack shrinking, a tangle becoming a straight line.
