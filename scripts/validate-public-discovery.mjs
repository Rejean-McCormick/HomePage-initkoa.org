// Read-only checks of public editorial topics and the existing AI projection.
import assert from "node:assert/strict";
import fs from "node:fs";
import { getAiAssetConfig } from "./ai-assets/config.mjs";
import { walkRoutes } from "./ai-assets/route-walker.mjs";
import { buildAiAssetState } from "./ai-assets/pipeline.mjs";
import { buildLlmsTxt, buildAiSitemapPayload, buildMdManifestPayload } from "./ai-assets/generators/index.mjs";
const data = JSON.parse(fs.readFileSync("content/discovery-themes.v1.json", "utf8"));
assert.equal(data.format, "koa.public-discovery-themes.v1");
assert.equal(data.classification, "editorial_public_navigation_not_deployment_evidence");
const expectedSlugs = ["semantic-sovereignty", "multilingual-knowledge", "democratic-expertise", "decision-to-action", "institutional-non-domination", "digital-autonomy", "learning-cultural-transmission", "renewable-computing"];
assert.deepEqual(data.topics.map(x => x.slug), expectedSlugs);
const cfg = { ...getAiAssetConfig(), baseUrl: "https://initkoa.org", maxCharsPerPage: 0 };
const { candidates, warnings } = walkRoutes(cfg);
const candidateByRoute = new Map(candidates.map(x => [x.route, x]));
const architecture = JSON.parse(fs.readFileSync("content/final-system/public-architecture.v1.json", "utf8"));
const chainIds = new Set(architecture.chains.map(x => x.id));
const routeFor = (locale, slug) => (locale === "fr" ? "/fr" : "") + "/topics" + (slug ? "/" + slug : "");
const expectedRoutes = new Set();
const expectText = (x, label) => assert.ok(typeof x === "string" && x.trim().length > 0, label);
let sourceOccurrences = 0;
for (const locale of ["en", "fr"]) {
  for (const [key, value] of Object.entries(data.index[locale])) expectText(value, "index field " + key);
  expectedRoutes.add(routeFor(locale));
  for (const item of data.topics) {
    expectedRoutes.add(routeFor(locale, item.slug));
    const v = item[locale];
    for (const key of ["title", "description", "question", "intro", "example", "status"]) expectText(v[key], item.slug + " " + key);
    assert.ok(v.description.length >= 50 && v.description.length <= 260, "Metadata description length: " + item.slug);
    assert.equal(v.mechanisms.length, 3, item.slug + " mechanisms");
    v.mechanisms.forEach(m => { expectText(m.title, "mechanism title"); expectText(m.body, "mechanism body"); });
    assert.ok(v.sources.length >= 3 && v.sources.length <= 6);
    assert.equal(new Set(v.sources.map(s => s.href)).size, v.sources.length, "Duplicate source paths");
    for (const s of v.sources) {
      expectText(s.label, "source label");
      assert.ok(s.href.startsWith("/") && !s.href.startsWith("//"), "Not an internal path");
      const url = new URL(s.href, cfg.baseUrl);
      assert.equal(url.origin, cfg.baseUrl);
      assert.ok(!["/admin", "/api", "/private", "/reading/test-reading-document"].some(p => url.pathname === p || url.pathname.startsWith(p + "/")), "Restricted source destination");
      assert.ok(!cfg.excludePrefixes.some(p => url.pathname === p || url.pathname.startsWith(p + "/")), "Source excluded by AI policy: " + s.href);
      const chain = /^\/(?:fr\/)?ecosystem\/functional-chains\/(FC-\d+)$/.exec(url.pathname);
      assert.ok(candidateByRoute.has(url.pathname) || (chain && chainIds.has(chain[1])), "Unresolved source route: " + s.href);
      if (url.hash) {
        const candidate = candidateByRoute.get(url.pathname);
        assert.ok(candidate && fs.readFileSync(candidate.fileAbsPath, "utf8").includes(`id="${url.hash.slice(1)}"`), "Unresolved source anchor: " + s.href);
      }
      if (locale === "fr" && !url.pathname.startsWith("/fr")) assert.match(s.label, /\bEN\b/, "Unlabeled English fallback: " + s.href);
      sourceOccurrences++;
    }
  }
}
const found = candidates.filter(c => /^\/(?:fr\/)?topics(?:\/|$)/.test(c.route));
assert.deepEqual(found.map(c => c.route).sort(), [...expectedRoutes].sort(), "Static topic routes missing or unexpected");
for (const candidate of found) {
  const raw = fs.readFileSync(candidate.fileAbsPath, "utf8");
  const locale = candidate.route.startsWith("/fr/") ? "fr" : "en";
  const slug = candidate.route.split("/topics/")[1];
  assert.ok(raw.includes(`discoveryMetadata("${locale}"${slug ? `, "${slug}"` : ""})`), "Incorrect metadata locale or slug");
}
const state = buildAiAssetState({ config: cfg, candidates: found, warnings });
assert.deepEqual(state.pages.map(p => p.route).sort(), [...expectedRoutes].sort(), "Projection dropped topic route");
for (const page of state.pages) {
  const locale = page.route.startsWith("/fr/") ? "fr" : "en";
  const slug = page.route.split("/topics/")[1];
  const labels = data.index[locale];
  assert.equal(page.sourceRel, "content/discovery-themes.v1.json");
  const v = slug ? data.topics.find(t => t.slug === slug)[locale] : labels;
  assert.equal(page.title, v.title);
  assert.equal(page.summary, v.description);
  assert.ok(page.cleaned.includes(v.intro) && page.cleaned.includes(labels.scopeNote));
  if (slug) {
    for (const field of ["question", "example", "status"]) assert.ok(page.cleaned.includes(v[field]), "Omitted " + field);
    v.mechanisms.forEach(m => assert.ok(page.cleaned.includes(m.title) && page.cleaned.includes(m.body)));
    v.sources.forEach(s => assert.ok(page.cleaned.includes(new URL(s.href, cfg.baseUrl).href), "Source projection omitted " + s.href));
    assert.ok(page.cleaned.includes(labels.statusTitle) && page.cleaned.includes(labels.exampleTitle));
  } else {
    for (const theme of data.topics) assert.ok(page.cleaned.includes(new URL(routeFor(locale, theme.slug), cfg.baseUrl).href));
  }
  assert.ok(page.cleaned.includes(new URL(routeFor(locale === "en" ? "fr" : "en", slug), cfg.baseUrl).href));
}
for (const result of [buildAiSitemapPayload(state), buildMdManifestPayload(state)]) {
  assert.deepEqual(result.map(p => p.route).sort(), [...expectedRoutes].sort());
}
const llms = buildLlmsTxt(state);
assert.match(llms, /## Discover work by question/);
for (const locale of ["en", "fr"]) assert.ok(llms.includes(new URL(routeFor(locale), cfg.baseUrl).href));
const sitemap = fs.readFileSync("app/sitemap.ts", "utf8");
assert.match(sitemap, /topicLanguages \? \{ alternates: \{ languages: topicLanguages \} \}/);
assert.match(fs.readFileSync("lib/discovery-themes.ts", "utf8"), /languages: \{ en: topicPath\("en", slug\), fr: topicPath\("fr", slug\) \}/);
for (const locale of ["en", "fr"]) {
  const about = fs.readFileSync(locale === "fr" ? "app/fr/about/page.js" : "app/about/page.js", "utf8");
  assert.ok(about.includes(`href="${routeFor(locale)}"`));
}
console.log(`PASS: ${expectedRoutes.size} localized thematic routes, ${data.topics.length} topics, ${sourceOccurrences} verified internal link occurrences, source-backed statuses and in-memory AI projections.`);
