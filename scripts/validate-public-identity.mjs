// Offline, read-only checks for the identity discovery projection.
// Run from the repository root: node scripts/validate-public-identity.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { getAiAssetConfig } from "./ai-assets/config.mjs";
import { walkRoutes } from "./ai-assets/route-walker.mjs";
import { buildAiAssetState } from "./ai-assets/pipeline.mjs";
import { buildAiSitemapPayload, buildMdManifestPayload, buildLlmsTxt, selectLlmsPages } from "./ai-assets/generators/index.mjs";

const registry = JSON.parse(fs.readFileSync("public/data/initkoa-links.v1.json", "utf8"));
assert.equal(registry.format, "koa.initkoa.published-links/1.0.0");
assert.ok(Array.isArray(registry.entries));
const ids = new Set();
const approved = new Set();
for (const entry of registry.entries) {
  assert.ok(entry.id && !ids.has(entry.id), "Missing or duplicate link ID");
  ids.add(entry.id);
  if (entry.profileRelation === undefined) continue;
  assert.equal(entry.profileRelation, "sameAs", "Unexpected identity relation");
  assert.notEqual(entry.category, "channels", "Cultural channels must not become personal identity aliases");
  const url = new URL(entry.url);
  assert.equal(url.protocol, "https:", "Identity profiles must be HTTPS URLs");
  assert.ok(!approved.has(url.href), "Duplicate identity URL");
  assert.ok(entry.title?.en && entry.title?.fr, "Missing bilingual identity labels");
  approved.add(url.href);
}
assert.ok(approved.has("https://orcid.org/0009-0001-2086-854X"), "ORCID anchor missing");
assert.ok([...approved].some(url => /https:\/\/github\.com\/Rejean-McCormick\/?$/i.test(url)), "GitHub anchor missing");

// Execute the actual projection helper without a Next.js alias resolver.
// Substitute only its public data import; the identity logic is unchanged.
const helperSource = fs.readFileSync("lib/public-profile.js", "utf8");
const runnableHelper = helperSource.replace(
  /^import published from "@\/public\/data\/initkoa-links\.v1\.json";\s*$/m,
  () => `const published = ${JSON.stringify(registry)};\n`
);
assert.notEqual(runnableHelper, helperSource, "Could not inject the existing public registry into the identity helper");
const { publicProfileJsonLd, serializePublicProfile } = await import(
  `data:text/javascript;base64,${Buffer.from(runnableHelper, "utf8").toString("base64")}`
);
for (const locale of ["en", "fr"]) {
  const pageUrl = "https://initkoa.org" + (locale === "fr" ? "/fr/about" : "/about");
  const jsonLd = publicProfileJsonLd(locale, "offline test description");
  assert.equal(jsonLd["@type"], "ProfilePage");
  assert.equal(jsonLd["@id"], pageUrl + "#profile");
  assert.equal(jsonLd.url, pageUrl);
  assert.equal(jsonLd.inLanguage, locale);
  assert.equal(jsonLd.mainEntity["@type"], "Person");
  assert.equal(jsonLd.mainEntity["@id"], "https://initkoa.org/about#rejean-mccormick");
  assert.equal(jsonLd.mainEntity.url, "https://initkoa.org/about");
  assert.equal(jsonLd.mainEntity.name, "Réjean McCormick");
  assert.equal(jsonLd.mainEntity.email, "mailto:" + registry.contact);
  assert.deepEqual(jsonLd.mainEntity.sameAs.map(url => new URL(url).href).sort(), [...approved].sort());
  assert.deepEqual(JSON.parse(serializePublicProfile(locale, "offline test description")), jsonLd);
  assert.ok(!serializePublicProfile(locale, "</script>").includes("<"), "JSON-LD script escape missing");
}

const routes = ["/about", "/fr/about"];
const config = { ...getAiAssetConfig(), baseUrl: "https://initkoa.org" };
const { candidates, warnings } = walkRoutes(config);
const pages = candidates.filter(c => routes.includes(c.route));
assert.deepEqual(pages.map(p => p.route).sort(), [...routes].sort(), "Missing identity routes");

for (const candidate of pages) {
  const raw = fs.readFileSync(candidate.fileAbsPath, "utf8");
  assert.match(raw, /<h1\b[^>]*>\s*Réjean McCormick\s*<\/h1>/, "Missing visible person heading");
  assert.match(raw, /alternates\s*:/, "Missing canonical/alternate metadata");
  const route = candidate.route;
  assert.match(raw, new RegExp(`canonical\\s*:\\s*["']${route}["']`), "Identity canonical does not match route");
  for (const [locale, pathname] of [["en", "/about"], ["fr", "/fr/about"]]) {
    assert.match(raw, new RegExp(`["']?${locale}["']?\\s*:\\s*["']${pathname}["']`), "Missing reciprocal language alternate");
  }
}

const state = buildAiAssetState({ config, candidates: pages, warnings });
assert.deepEqual(state.pages.map(page => page.route).sort(), [...routes].sort(), "AI generator dropped About route");
for (const page of state.pages) {
  assert.equal(page.title, "Réjean McCormick", "AI title must be the visible name rather than a route");
  assert.match(page.cleaned, /Réjean McCormick/);
  const marker = page.route === "/fr/about" ? "Profils publics de la même personne" : "Public profiles of the same person";
  const profiles = page.cleaned.split(marker + "\n");
  assert.equal(profiles.length, 2, "Generated identity link projection missing or repeated");
  const projected = new Set([...profiles[1].matchAll(/^- \[[^\n]+\]\((https:\/\/[^\n]+)\)$/gm)].map(match => match[1]));
  assert.deepEqual([...projected].sort(), [...approved].sort(), "AI projection differs from the explicitly approved identity registry");
  assert.match(page.cleaned, /https:\/\/initkoa\.org\/(?:fr\/)?portfolio\b/, "Project atlas missing from machine-readable page navigation");
}
assert.deepEqual(selectLlmsPages(state).map(page => page.route).sort(), [...routes].sort(), "Identity pages missing from compact AI entrypoint");
for (const payload of [buildAiSitemapPayload(state), buildMdManifestPayload(state)]) {
  assert.deepEqual(payload.map(page => page.route).sort(), [...routes].sort());
  assert.ok(payload.every(page => page.title === "Réjean McCormick"));
}
const llms = buildLlmsTxt(state);
assert.ok(llms.includes("## Réjean McCormick — public identity and work"), "Missing early identity orientation");
const identitySection = llms.split("## Réjean McCormick — public identity and work")[1].split("## Metadata")[0];
assert.ok(identitySection.includes("(https://initkoa.org/about)"));
assert.ok(identitySection.includes("(https://initkoa.org/fr/about)"));
for (const route of routes) {
  assert.match(llms, new RegExp(`^- Route: ${route}$`, "m"));
}

const sitemap = fs.readFileSync("app/sitemap.ts", "utf8");
assert.match(sitemap, /alternates:\s*\{\s*languages:\s*identityLanguages\s*\}/, "Missing sitemap language projection");
for (const route of routes) {
  assert.ok(sitemap.includes(`toCanonicalUrlFromPathname("${route}")`), "Missing identity sitemap alternate");
}

console.log(`Identity discovery verified: ${routes.length} localized pages, ${approved.size} explicitly approved profiles, in-memory AI artifacts.`);
