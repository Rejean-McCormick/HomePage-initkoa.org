// Source regression checks for P06 route metadata. No network or dependency install.
// Add --check-generated after a production-URL Next.js build to verify prerendered HTML.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import * as nodeModule from "node:module";
import vm from "node:vm";
import { buildPublicChainIndex, buildPublicChainView } from "../lib/functional-chain-public.mjs";

const origin = "https://initkoa.org";
const read = p => fs.readFileSync(p, "utf8");
const json = p => JSON.parse(read(p));
const architecture = json("content/final-system/public-architecture.v1.json");
const translations = json("lib/koa-connections-localization.v1.json");
const expectedRoutes = new Map();

function checkMetadata(metadata, route, locale, languagePaths) {
  const message = route + ": ";
  assert.equal(metadata.alternates?.canonical, route, message + "self-canonical");
  if (languagePaths) assert.deepEqual(metadata.alternates.languages, languagePaths, message + "FR/EN alternates");
  assert.ok(metadata.title?.trim(), message + "page title");
  assert.ok(metadata.description?.trim(), message + "page description");
  assert.equal(metadata.openGraph?.type, "website", message + "OG type");
  assert.equal(metadata.openGraph?.url, route, message + "OG URL must not point to the homepage");
  assert.equal(metadata.openGraph?.title, metadata.title, message + "OG page title");
  assert.equal(metadata.openGraph?.description, metadata.description, message + "OG page description");
  assert.equal(metadata.openGraph?.locale, locale + "_CA", message + "OG locale");
  if (languagePaths) assert.deepEqual(metadata.openGraph.alternateLocale, [locale === "en" ? "fr_CA" : "en_CA"], message + "OG alternate locale");
  assert.ok(!expectedRoutes.has(route), message + "duplicate route");
  expectedRoutes.set(route, { metadata, locale, languagePaths });
}

// Execute the actual pure metadata helpers with the reviewed local JSON instead
// of a Next.js loader. This exercises all 48 detail routes and both indexes.
assert.equal(typeof nodeModule.stripTypeScriptTypes, "function", "Node 22.13+ with built-in TypeScript stripping is required for this test (use Node 24).");
const helper = read("lib/koa-current-architecture.ts")
  .replace('import translations from "@/lib/koa-connections-localization.v1.json";', "const translations = " + JSON.stringify(translations) + ";")
  .replace('import { finalArchitecture } from "@/lib/final-system";', "const finalArchitecture = " + JSON.stringify(architecture) + ";")
  .replace('from "@/lib/functional-chain-public.mjs";', "from " + JSON.stringify(pathToFileURL(path.resolve("lib/functional-chain-public.mjs")).href) + ";");
const helperJs = nodeModule.stripTypeScriptTypes(helper, { mode: "strip" });
const { publicChainMetadata, publicChainIndexMetadata } = await import("data:text/javascript;base64," + Buffer.from(helperJs).toString("base64"));
for (const locale of ["en", "fr"]) {
  const index = buildPublicChainIndex(architecture, translations, locale);
  const indexMetadata = publicChainIndexMetadata(locale);
  assert.equal(indexMetadata.title, index.title);
  assert.equal(indexMetadata.description, index.description);
  checkMetadata(indexMetadata, index.href, locale, index.languages);
  for (const row of architecture.chains) {
    const chain = buildPublicChainView(architecture, translations, row.id, locale);
    const metadata = publicChainMetadata(row.id, locale);
    assert.equal(metadata.description, chain.description + " — " + chain.statusLabel + ".");
    assert.ok(metadata.title.includes(chain.title));
    checkMetadata(metadata, chain.href, locale, chain.languages);
  }
  assert.equal(publicChainMetadata("FC-99", locale).robots?.index, false, "Unknown chain remains noindex");
}
assert.equal(expectedRoutes.size, 50);

// Kristal pages publish static metadata objects; evaluate only the top-level
// object in an isolated VM (never execute MDX content or component rendering).
const kristal = [
  ["", "tsx"], ["distribution-and-versioning", "mdx"], ["integrations", "mdx"],
  ["overview", "mdx"], ["portability-and-offline", "mdx"],
  ["trust-and-provenance", "mdx"], ["what-it-does", "mdx"],
];
for (const [slug, extension] of kristal) {
  const route = "/technology/kristal" + (slug ? "/" + slug : "");
  const file = "app" + route + "/page." + extension;
  const source = read(file).replace(/\r\n/g, "\n");
  const literal = source.match(/^export const metadata(?:\s*:\s*Metadata)?\s*=\s*(\{[\s\S]*?^\});/m)?.[1];
  assert.ok(literal, file + ": missing static metadata object");
  const metadata = JSON.parse(JSON.stringify(vm.runInNewContext("(" + literal + ")", Object.create(null), { timeout: 200 })));
  checkMetadata(metadata, route, "en");
}
assert.equal(expectedRoutes.size, 57);
console.log("PASS: 57 page-specific canonical/OG metadata sets (50 localized chain routes, 7 Kristal pages), reciprocal FR/EN alternates preserved.");

if (process.argv.includes("--check-generated")) {
  // Read prerendered HTML directly, not emitted JS payloads or cached AI mirrors.
  const tags = (html, type) => [...html.matchAll(new RegExp("<" + type + "\\b[^>]*>", "gi"))]
    .map(([tag]) => Object.fromEntries([...tag.matchAll(/([a-zA-Z:-]+)\s*=\s*["']([^"']*)["']/g)].map(m => [m[1].toLowerCase(), m[2]])));
  for (const [route, { locale, languagePaths }] of expectedRoutes) {
    const file = path.join(".next", "server", "app", route.slice(1) + ".html");
    assert.ok(fs.existsSync(file), route + ": missing prerendered HTML " + file);
    const body = read(file).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    const links = tags(body, "link");
    const metas = tags(body, "meta");
    const canonical = links.filter(a => a.rel === "canonical").map(a => a.href);
    const og = property => metas.filter(a => a.property === property).map(a => a.content);
    assert.deepEqual(canonical, [origin + route], route + ": built canonical URL");
    assert.deepEqual(og("og:url"), [origin + route], route + ": built OG URL");
    assert.deepEqual(og("og:locale"), [locale + "_CA"], route + ": built OG locale");
    assert.equal(og("og:title").length, 1, route + ": built OG title");
    assert.equal(og("og:description").length, 1, route + ": built OG description");
    if (languagePaths) {
      const alternates = Object.fromEntries(links.filter(a => a.rel === "alternate" && a.hreflang).map(a => [a.hreflang, a.href]));
      for (const [language, target] of Object.entries(languagePaths)) assert.equal(alternates[language], origin + target, route + ": built hreflang " + language);
      assert.deepEqual(og("og:locale:alternate"), [locale === "en" ? "fr_CA" : "en_CA"], route + ": built alternate OG locale");
    }
  }
  console.log("PASS: 57 prerendered HTML route canonical/OG URLs use https://initkoa.org, with localized alternates preserved.");
}
