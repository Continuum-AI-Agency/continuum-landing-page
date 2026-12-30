// Run after the static build with bun scripts/landing.check.ts [output directory].
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const page = readFileSync(join(process.argv[2] ?? "dist", "index.html"), "utf8");
assert.match(page, /<h1[^>]*aria-label="Continuum"/);
assert.match(page, /<img[^>]*src="\/assets\/hero\/black-hole.webp"/);
for (const size of ["phone", "tablet", "wide"]) {
  assert.ok(page.includes(`/assets/hero/horizon-${size}.avif`), `Missing ${size} horizon`);
}
const cards = page.slice(page.indexOf('id="product"'), page.indexOf('id="playthroughs"'));
assert.equal(cards.match(/<canvas\b/g)?.length, 6, "Expected two dot layers per card");
for (const chapter of ["organic", "performance", "automation"]) {
  assert.equal(page.split(`href="#${chapter}"`).length, 3, `Missing card or tab for ${chapter}`);
  const article = page.match(new RegExp(`<article[^>]+id="${chapter}"[^>]*>`));
  assert.ok(article?.[0].includes('tabindex="-1"'), `Cannot focus ${chapter}`);
  assert.equal(page.split(`id="${chapter}"`).length, 2, `Expected one ${chapter} chapter`);
}
for (const route of ["", "organic/calendar", "performance/optimizer", "forge/overview"]) {
  assert.ok(page.includes(`href="https://docs.trycontinuum.ai/${route}"`), `Missing guide /${route}`);
}
const videos = page.match(/<video\b[^>]*>/g) ?? [];
assert.ok(videos.length > 0);
for (const tag of videos) {
  assert.match(tag, /preload="none"/);
  assert.doesNotMatch(tag, /\bautoplay\b/);
}
assert.doesNotMatch(page, /HeroStage\.|starfield-vgpu|trackingthum\.ai/);
console.log(`3 chapter links, 4 docs routes and ${videos.length} on-demand videos checked`);
