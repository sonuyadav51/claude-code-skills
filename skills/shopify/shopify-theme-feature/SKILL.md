---
name: shopify-theme-feature
description: Use when the user wants to add something to a Shopify storefront (a widget, badge, banner, product section, chat button, size chart) from an app or for a merchant, or asks whether to edit theme Liquid or use a theme app extension. Builds it with app blocks or app embeds, merchant-editable content and performance and accessibility checks.
---
# Shopify theme feature

Add a storefront feature in a way that survives theme updates and theme changes. For apps, that means a theme app extension, not code pasted into the merchant's theme. For a merchant's own store, it means sections and blocks with settings, not hardcoded markup.

## Steps

1. **Pick the right surface.**
   - **App block** (`target: "section"`): visible content the merchant places in the theme editor, such as a product badge or a reviews list. Needs an Online Store 2.0 theme with JSON templates.
   - **App embed** (`target: "body"` or `"head"`): floating or global things, such as a chat button, tracking script or announcement overlay. The merchant turns it on in Theme settings, App embeds.
   - **Theme code edit**: only for a merchant's own theme, or when the theme is vintage and the merchant accepts the upkeep. Never have an app write into theme files.
   - **Checkout or customer account** features are not theme features. Use the matching UI extension.
2. **Scaffold.** `shopify app generate extension` and choose theme app extension. Files live in `extensions/<name>/` with `blocks/`, `snippets/`, `assets/` and `locales/`.
3. **Design the settings.** Put merchant choices in the block `{% schema %}` settings (text, color, range, product, collection). Keep defaults that look right on first add. Add `"enabled_on"` / `"disabled_on"` to limit templates where it makes sense.
4. **Store merchant content in metafields or metaobjects.**
   - Per-product or per-collection data (size chart, care notes): a metafield with a definition so it is editable in the admin.
   - Reusable structured content (FAQs, store locations): a metaobject definition.
   - App-owned config: app-reserved namespace (`$app`) metafields, read in Liquid through `app.metafields` or the resource.
   - Use a `metafield` or dynamic source setting so the merchant can connect content without code.
5. **Write the Liquid and assets.**
   - Render server side in Liquid where possible. JS only for interaction.
   - Load JS with `defer` and CSS with the `asset_url` filter from the extension's `assets/`. No third-party CDNs for core code.
   - Scope CSS under a unique class so the theme's styles and yours do not fight. Use CSS custom properties from settings.
   - No jQuery or framework assumptions about the theme.
6. **Performance checks.**
   - Measure a product page with and without the feature (Lighthouse or WebPageTest, mobile profile). The app should not noticeably lower the score.
   - No render-blocking scripts, no layout shift when the block loads (reserve space), lazy-load images below the fold with `image_url` and `image_tag` for responsive sizes.
   - Avoid extra storefront API calls on page load if the data can come from Liquid.
7. **Accessibility checks.** Real buttons and links, visible focus, labels on inputs, `aria-live` for dynamic messages, colour contrast at least WCAG AA, works with keyboard only, respects `prefers-reduced-motion`.
8. **Theme compatibility.** Test on the current default theme and at least one other popular theme, on mobile and desktop, with the theme editor open (`request.design_mode`) and closed. Confirm uninstalling the app leaves no broken markup.
9. **Translate.** Put visible strings in `locales/en.default.json` and use `t` filters. Do not hardcode English.
10. **Deploy.** `shopify app deploy` creates a version. Tell merchants how to add the block or turn on the embed, or deep link them to the theme editor.

## Output

1. One line saying which surface was chosen and why.
2. The file tree of the extension.
3. Each file in full (block Liquid with schema, CSS, JS, locale).
4. Metafield or metaobject definitions needed, with namespace, key and type.
5. A short check list with results: performance before/after, accessibility, themes tested.
6. Merchant setup steps in plain language.

## Example

> "Add a 'Ships in 2 days' badge under the price, editable per product."

Surface: app block on product pages, so the merchant can place it under the price. Content: product metafield `custom.shipping_note` (single line text), plus a block setting for default text and colour.

```liquid
{% assign note = block.settings.product.metafields.custom.shipping_note.value | default: block.settings.default_text %}
{% if note != blank %}
  <p class="ext-ship-badge" style="--ext-badge-bg: {{ block.settings.bg }}">{{ note | escape }}</p>
{% endif %}
{{ 'ship-badge.css' | asset_url | stylesheet_tag }}
{% schema %}
{ "name": "Shipping badge", "target": "section", "enabled_on": { "templates": ["product"] },
  "settings": [
    { "type": "product", "id": "product", "label": "Product", "autofill": true },
    { "type": "text", "id": "default_text", "label": "Default text", "default": "Ships in 2 days" },
    { "type": "color", "id": "bg", "label": "Background", "default": "#F1F8F5" } ] }
{% endschema %}
```

## Notes / pitfalls

- Vintage themes do not support app blocks. Offer an app embed or clear manual steps, and detect this in onboarding.
- `ScriptTag` is a legacy route for storefront scripts. Use an app embed instead.
- Extensions have size limits on Liquid and assets. Check the current docs if the bundle grows.
- Escape every merchant or customer value in Liquid with `escape`.
- Do not query the Admin API from the storefront. Use Liquid data, metafields, or an app proxy with signature checks.
