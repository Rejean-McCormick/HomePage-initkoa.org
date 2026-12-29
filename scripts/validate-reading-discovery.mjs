// Offline: exercise the same policy, catalogue bridge and AI index builder.
// Optional --check-generated: validate the existing build output, without DB access.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  PUBLIC_READING_STATUS,
  READING_TEST_FIXTURE_SLUG,
  isPublicReadingRow,
  readingDiscoveryTag,
  readingDiscoveryPath,
  findReadingThemeForTag,
  deriveReadingThemeRelations,
} from "../lib/reading/public-discovery.mjs";
import { buildReadingAiIndex } from "./reading-ai-index-core.mjs";
import { projectDiscoveryTheme } from "./ai-assets/discovery-themes.mjs";
import { getAiAssetConfig } from "./ai-assets/config.mjs";
import { buildLlmsTxt } from "./ai-assets/generators/index.mjs";

const read = (file) => fs.readFileSync(file, "utf8");
const catalogue = JSON.parse(read("content/discovery-themes.v1.json"));
assert.equal(catalogue.format, "koa.public-discovery-themes.v1");
assert.equal(catalogue.classification, "editorial_public_navigation_not_deployment_evidence");
const themes = catalogue.topics;
const tags = themes.map(({ slug }) => readingDiscoveryTag(slug));
assert.equal(themes.length, 8);
assert.equal(new Set(tags).size, 8);
const origin = "https://initkoa.org";
const config = { ...getAiAssetConfig(), baseUrl: origin };

for (const [i, theme] of themes.entries()) {
  const tag = tags[i];
  assert.equal(tag, "discovery_" + theme.slug.replaceAll("-", "_"));
  assert.equal(findReadingThemeForTag(tag, themes), theme);
  assert.equal(findReadingThemeForTag(theme.slug.replaceAll("-", "_"), themes), undefined);
  assert.equal(deriveReadingThemeRelations([tag, tag], themes).length, 1);
  const relation = deriveReadingThemeRelations([tag], themes)[0];
  assert.deepEqual(relation, {
    slug: theme.slug, matched_topic: tag, relation: "editorial_topic",
    paths: { en: "/topics/" + theme.slug, fr: "/fr/topics/" + theme.slug },
  });
  for (const route of Object.values(relation.paths)) {
    assert.ok(fs.existsSync("app" + route + "/page.tsx"));
    const page = projectDiscoveryTheme(route, config);
    assert.ok(page.body.includes(origin + readingDiscoveryPath(theme.slug)), route + " must point to the existing Reading filter");
  }
}
for (const route of ["/topics", "/fr/topics"]) {
  assert.ok(projectDiscoveryTheme(route, config).body.includes(origin + "/reading)"));
}
assert.deepEqual(deriveReadingThemeRelations([
  "semantic_sovereignty", "governance", "konnaxion", "discovery_unknown_theme",
  tags[0].toUpperCase(), tags[0].replaceAll("_", "-"),
], themes), [], "No inferred, unprefixed, unknown or noncanonical tag relation");
assert.deepEqual(deriveReadingThemeRelations([], themes), []);
assert.throws(() => readingDiscoveryTag("../../private"));

const generatedAt = "2026-12-29T00:00:00.000Z";
const row = (slug, status = PUBLIC_READING_STATUS) => ({
  id: slug, slug, title: "Synthetic public reading test", description: "Synthetic description",
  source: "manual", canonical_url: "https://example.org/source", author: "Synthetic author",
  language: "fr", status, published_at: generatedAt, updated_at: generatedAt,
  body_text: "Synthetic full text should not be serialized as a corpus.",
  body_markdown: "PRIVATE_METADATA_SENTINEL", metadata: { secret: "PRIVATE_METADATA_SENTINEL" },
});
const rows = [
  row("explicit-document"), row("unrelated-document"), row("draft-document", "draft"),
  row("archived-document", "archived"), row(READING_TEST_FIXTURE_SLUG), row("../private"),
  row("missing-status", null),
];
const topicsByDocumentId = new Map([
  ["explicit-document", [tags[1], tags[0], tags[0], "governance"]],
  ["unrelated-document", ["semantic_sovereignty", "konnaxion", "discovery_unknown_theme"]],
  ...rows.slice(2).map(d => [d.id, tags]),
]);
const index = buildReadingAiIndex({ documents: rows, topicsByDocumentId, themes, generatedAt });
assert.deepEqual(index.documents.map(d => d.slug), ["explicit-document", "unrelated-document"]);
assert.equal(index.documents[0].canonical_url, "https://example.org/source");
assert.equal(index.documents[0].language, "fr");
assert.equal(index.documents[0].summary, "Synthetic description");
assert.match(index.documents[0].content_hash, /^[a-f0-9]{64}$/);
assert.deepEqual(index.documents[0].related_themes.map(t => t.matched_topic), tags.slice(0, 2));
assert.deepEqual(index.documents[1].related_themes, []);
assert.deepEqual(index, buildReadingAiIndex({ documents: rows, topicsByDocumentId, themes, generatedAt }));
assert.ok(!JSON.stringify(index).includes("PRIVATE_METADATA_SENTINEL"));
assert.ok(!JSON.stringify(index).includes(READING_TEST_FIXTURE_SLUG));

function validateIndex(data) {
  assert.equal(data.schema, "initkoa.reading.ai-index.v1");
  assert.equal(data.visibility, "public");
  assert.equal(data.source, "supabase.documents");
  assert.ok(Number.isFinite(Date.parse(data.generated_at)));
  assert.equal(data.policy.excludes_test_fixtures, true, "Run the updated generator first");
  assert.deepEqual(data.routes, {
    reading_index: origin + "/reading", document_pattern: origin + "/reading/[slug]",
    discovery_themes_en: origin + "/topics", discovery_themes_fr: origin + "/fr/topics",
  });
  const slugs = new Set();
  const distinctThemes = new Set();
  let edges = 0;
  let documentsWithThemes = 0;
  for (const doc of data.documents) {
    assert.ok(isPublicReadingRow(doc), "Non-public or invalid document in index");
    assert.ok(!slugs.has(doc.slug), "Duplicate public document");
    slugs.add(doc.slug);
    assert.equal(doc.internal_path, "/reading/" + doc.slug);
    assert.equal(doc.url, origin + doc.internal_path);
    for (const key of ["body_text", "body_markdown", "metadata", "frontmatter", "chunks"]) {
      assert.ok(!Object.hasOwn(doc, key), "Unexpected field " + key);
    }
    assert.deepEqual(doc.related_themes, deriveReadingThemeRelations(doc.topics, themes), "Relations must equal explicit canonical assignments");
    for (const r of doc.related_themes) distinctThemes.add(r.slug);
    edges += doc.related_themes.length;
    if (doc.related_themes.length) documentsWithThemes++;
  }
  assert.equal(data.counts.documents, slugs.size);
  assert.equal(data.counts.related_themes, distinctThemes.size);
  assert.equal(data.counts.theme_relations, edges);
  assert.equal(data.counts.documents_with_related_themes, documentsWithThemes);
  assert.equal(data.counts.topics, new Set(data.documents.flatMap(d => d.topics)).size);
  return { documents: slugs.size, distinctThemes: distinctThemes.size, edges };
}
validateIndex(index);
validateIndex(buildReadingAiIndex({ documents: [], themes, generatedAt }));

// Structural checks supplement (not replace) a Next.js build and live PostgREST smoke test.
const query = read("lib/reading/queries.ts");
assert.match(query, /matched_topic:document_topics!inner\(topic\)/);
assert.match(query, /\.eq\("matched_topic\.topic", topic\)/);
assert.match(query, /document_topics\(topic\)/);
assert.match(query, /\.neq\("slug", READING_TEST_FIXTURE_SLUG\)/);
const generator = read("scripts/generate-reading-ai-index.mjs");
assert.match(generator, /\.eq\("status", PUBLIC_READING_STATUS\)/);
assert.match(generator, /\.neq\("slug", READING_TEST_FIXTURE_SLUG\)/);
assert.match(generator, /buildReadingAiIndex\(/);
const staticTheme = read("components/DiscoveryThemes.tsx");
assert.match(staticTheme, /readingDiscoveryPath\(slug\)/);
assert.doesNotMatch(staticTheme, /supabase|reading\/queries/);
const themeLinks = read("components/reading/ReadingThemeLinks.tsx");
assert.match(themeLinks, /readingThemeRelations\(topics\)/);
assert.match(read("components/reading/ReadingCard.tsx"), /<ReadingThemeLinks/);
assert.match(read("components/reading/ReadingMetadata.tsx"), /<ReadingThemeLinks/);
assert.match(read("app/reading/topic/[topic]/page.tsx"), /robots:\s*\{\s*index:\s*false,\s*follow:\s*true\s*\}/);
const llms = buildLlmsTxt({ config, pages: [], generatedAt });
assert.ok(llms.includes(origin + "/reading/ai-index.json"), "Main AI entrypoint must reference Reading metadata");

console.log("PASS: 8 exact opt-in topics, 16 thematic reverse links, 2 public synthetic documents/2 relations; draft, archived, fixture and malformed slugs excluded; empty result supported; shared AI projection.");
if (process.argv.includes("--check-generated")) {
  const generated = JSON.parse(read("public/reading/ai-index.json"));
  const result = validateIndex(generated);
  const llmsGenerated = read(path.join(config.publicDir, config.artifactNames.llms));
  assert.ok(llmsGenerated.includes("/reading/ai-index.json"), "Generated llms entrypoint is stale");
  console.log(`PASS: generated public Reading index — ${result.documents} documents, ${result.distinctThemes} linked themes, ${result.edges} relations; production URLs; no excluded records.`);
}
