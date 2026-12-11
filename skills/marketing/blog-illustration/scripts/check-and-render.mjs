#!/usr/bin/env node
// Checks a blog illustration SVG and renders a PNG preview next to it.
// Usage: node check-and-render.mjs path/to/illustration.svg [more.svg ...]
// Needs `sharp` (npm i sharp) for the PNG preview; the checks run without it.
import { readFileSync, statSync } from 'node:fs';

let failed = false;
for (const file of process.argv.slice(2)) {
  const svg = readFileSync(file, 'utf8');
  const problems = [];
  if (!/^\s*<svg[\s>]/.test(svg)) problems.push('file must start with <svg');
  if (!/viewBox="0 0 1200 630"/.test(svg)) problems.push('viewBox must be "0 0 1200 630"');
  if (/<script|on\w+=|javascript:/i.test(svg)) problems.push('no scripts or event handlers');
  if (/(href|src)="(https?:)?\/\//i.test(svg)) problems.push('no external links or images');
  if (/<image\b/i.test(svg)) problems.push('no raster <image> elements, draw shapes instead');
  if (/<foreignObject/i.test(svg)) problems.push('no foreignObject');
  if (/<filter\b/i.test(svg)) problems.push('avoid filters: fake shadows with offset shapes');
  const words = [...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1].trim()).filter(Boolean);
  if (words.join(' ').split(/\s+/).filter(Boolean).length > 12) problems.push(`too much text (${words.length} labels): keep labels to 12 words total`);
  const kb = statSync(file).size / 1024;
  if (kb > 60) problems.push(`file is ${kb.toFixed(0)} KB, keep it under 60 KB`);
  if (problems.length) { failed = true; console.log(`FAIL ${file}\n  - ${problems.join('\n  - ')}`); }
  else console.log(`OK   ${file} (${kb.toFixed(1)} KB)`);

  try {
    const { default: sharp } = await import('sharp');
    const out = file.replace(/\.svg$/, '.preview.png');
    await sharp(Buffer.from(svg)).resize(1200, 630).png().toFile(out);
    console.log(`     preview: ${out}`);
  } catch {
    console.log('     (install sharp to get a PNG preview: npm i sharp)');
  }
}
process.exit(failed ? 1 : 0);
