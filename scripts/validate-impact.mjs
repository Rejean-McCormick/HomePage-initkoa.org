// Read-only checks for the public, localized kOA Multiplier pages.
import assert from "node:assert/strict";
import fs from "node:fs";
import { getAiAssetConfig } from "./ai-assets/config.mjs";
import { walkRoutes } from "./ai-assets/route-walker.mjs";
import { buildAiAssetState } from "./ai-assets/pipeline.mjs";
import { buildLlmsTxt } from "./ai-assets/generators/index.mjs";

const config = getAiAssetConfig();
const { candidates, warnings } = walkRoutes(config);
const routeSet = new Set(candidates.map((candidate) => candidate.route));
const state = buildAiAssetState({ config, candidates, warnings });
const llms = buildLlmsTxt(state);

for (const { locale, route, other, home, title } of [
  { locale: "en", route: "/impact", other: "/fr/impact", home: "app/page.tsx", title: "The kOA Multiplier" },
  { locale: "fr", route: "/fr/impact", other: "/impact", home: "app/fr/page.tsx", title: "L’effet multiplicateur de kOA" },
]) {
  assert.ok(routeSet.has(route), `Missing route: ${route}`);
  const source = fs.readFileSync(`app${route}/page.tsx`, "utf8");
  assert.ok(source.includes(`canonical: "${route}"`), `Missing canonical: ${route}`);
  assert.ok(source.includes('languages: { en: "/impact", fr: "/fr/impact" }'), `Missing hreflang: ${route}`);
  assert.ok(source.includes(`<main lang="${locale}"`), `Missing locale: ${route}`);
  assert.ok(source.includes(`href="${other}"`), `Missing language switch: ${route}`);
  assert.ok(source.includes('src="/images/koa-multiplier.png"'));
  const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `Duplicate ids: ${route}`);
  for (const match of source.matchAll(/\bhref="([^"]+)"/g)) {
    const href = match[1];
    if (href.startsWith("#")) {
      assert.ok(ids.includes(href.slice(1)), `Missing anchor ${route}${href}`);
    } else if (href.startsWith("/")) {
      assert.ok(routeSet.has(new URL(href, config.baseUrl).pathname), `Broken internal link: ${href}`);
    }
  }

  const homepage = fs.readFileSync(home, "utf8");
  const heroEnd = homepage.indexOf("</FacetHero>");
  const teaserStart = homepage.indexOf('id="multiplier"');
  assert.ok(heroEnd >= 0 && teaserStart > heroEnd, `Incorrect teaser placement: ${home}`);
  assert.ok(homepage.slice(teaserStart).includes(`href="${route}"`), `Missing homepage CTA: ${home}`);
  const page = state.byRoute.get(route);
  assert.ok(page && page.title === title && page.cleaned.includes(title), `Missing localized AI projection: ${route}`);
  assert.ok(state.byRoute.get(locale === "en" ? "/" : "/fr")?.cleaned.includes(title), `Missing homepage AI projection: ${home}`);
  assert.ok(llms.includes(route), `Missing compact AI discovery route: ${route}`);
}
assert.ok(fs.existsSync("public/images/koa-multiplier.png"), "Missing visual asset");
console.log("PASS: bilingual multiplier routes, metadata, homepage CTAs, internal links, cover asset and AI projections.");
