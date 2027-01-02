// Run after the static build with bun scripts/landing.check.ts [output directory].
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const page = readFileSync(join(process.argv[2] ?? "dist", "index.html"), "utf8");
assert.match(page, /<h1[^>]*aria-label="Continuum"/);
assert.match(page, /<img[^>]*src="\/assets\/hero\/black-hole\.webp"/);
for (const size of ["phone", "tablet", "wide"]) {
  assert.ok(page.includes(`/assets/hero/horizon-${size}.avif`), `Missing ${size} horizon`);
}

const chapters = [
  ["organic", "organic/calendar", 3],
  ["performance", "performance/optimizer", 2],
  ["automation", "forge/overview", 3],
] as const;

let previous = -1;
for (const id of ["logos", "showcase", "product", ...chapters.map(([id]) => id), "results", "pricing", "demo"]) {
  const marker = `id="${id}"`;
  const position = page.indexOf(marker);
  assert.ok(position > previous, `Missing or misplaced ${id}`);
  assert.equal(page.lastIndexOf(marker), position, `Duplicate ${id}`);
  previous = position;
}
for (const [id, route, count] of chapters) {
  const section = page.match(new RegExp(`<section[^>]*id="${id}"[^>]*>[\\s\\S]*?</section>`))?.[0];
  assert.ok(section && section.includes('tabindex="-1"'), `Missing focus target for ${id}`);
  assert.ok(section.includes(`data-shape="${id}"`));
  assert.equal(section.match(/<canvas\b/g)?.length, 2);
  assert.equal(section.match(/<button\b/g)?.length, count);
  assert.equal(section.match(/aria-pressed="true"/g)?.length, 1);
  assert.ok(section.includes(`href="https://docs.trycontinuum.ai/${route}"`));
  assert.ok(page.includes(`href="/#${id}"`), `Missing footer link for ${id}`);
  assert.doesNotMatch(section, /<astro-island|<article|<section[^>]*\bhidden/);
}
assert.ok(page.includes('href="https://docs.trycontinuum.ai/"'));
for (const route of ["privacy", "terms"]) assert.ok(page.includes(`href="https://app.trycontinuum.ai/${route}"`));
const videos = page.match(/<video\b[^>]*>/g) ?? [];
assert.ok(videos.length > 0);
for (const tag of videos) {
  assert.match(tag, /preload="none"/);
  assert.doesNotMatch(tag, /\bautoplay\b/);
}
assert.doesNotMatch(page, /HeroStage\.|starfield-vgpu|trackingthum\.ai|id="playthroughs"|class="chapters"|class="choices"/);
console.log(`3 product sections, 4 docs routes, legal links and ${videos.length} on-demand videos checked`);
