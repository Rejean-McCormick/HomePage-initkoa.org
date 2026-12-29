// Pure public metadata projection; no database, environment or file access.
import crypto from "node:crypto";
import { DEFAULT_BASE_URL } from "./ai-assets/constants.mjs";
import {
  PUBLIC_READING_STATUS,
  isPublicReadingRow,
  deriveReadingThemeRelations,
} from "../lib/reading/public-discovery.mjs";

/**
 * Derive the version-1 Reading discovery index from fetched rows.
 * Supply a deterministic timestamp and the existing P03 editorial theme array.
 * Inputs are not mutated. This is metadata, not a full-text corpus.
 */
export function buildReadingAiIndex({
  documents,
  topicsByDocumentId = new Map(),
  themes,
  generatedAt,
}) {
  if (!Array.isArray(themes)) {
    throw new Error("A public editorial theme array is required");
  }
  if (typeof generatedAt !== "string" || !Number.isFinite(Date.parse(generatedAt))) {
    throw new Error("A generation timestamp is required");
  }

  // Defense in depth: only public, non-fixture documents are serialized,
  // even if a caller supplies a wider set of rows.
  const records = documents.filter(isPublicReadingRow).map((document) =>
    serializeDocument(document, topicsByDocumentId.get(document.id) || [], themes),
  );

  return {
    schema: "initkoa.reading.ai-index.v1",
    generated_at: generatedAt,
    source: "supabase.documents",
    visibility: "public",
    policy: {
      includes: "published documents only",
      excludes: ["draft", "archived"],
      excludes_test_fixtures: true,
      full_text_location: "/reading/[slug]",
      note: "This index is for discovery and metadata. It is not the canonical full-text corpus.",
      related_themes: "Explicit stored discovery_* topic keys matched against the public thematic catalogue. Editorial navigation only; not verification of a claim, attribution of authorship or evidence of deployment.",
    },
    routes: {
      reading_index: withSiteUrl("/reading"),
      document_pattern: withSiteUrl("/reading/[slug]"),
      discovery_themes_en: withSiteUrl("/topics"),
      discovery_themes_fr: withSiteUrl("/fr/topics"),
    },
    counts: {
      documents: records.length,
      topics: countUniqueTopics(records),
      sources: countUniqueSources(records),
      languages: countUniqueLanguages(records),
      related_themes: new Set(records.flatMap((record) => record.related_themes.map((relation) => relation.slug))).size,
      theme_relations: records.reduce((count, record) => count + record.related_themes.length, 0),
      documents_with_related_themes: records.filter((record) => record.related_themes.length > 0).length,
    },
    documents: records,
  };
}

function serializeDocument(document, topics, themes) {
  const bodyText = normalizeText(document.body_text || "");
  const internalPath = `/reading/${document.slug}`;
  const wordCount = countWords(bodyText);

  return {
    id: document.id,
    slug: document.slug,
    title: document.title,
    description: nullIfEmpty(document.description),
    summary: buildSummary(document.description, bodyText),
    source: document.source,
    language: document.language || "en",
    author: nullIfEmpty(document.author),
    topics: normalizeTopics(topics),
    related_themes: deriveReadingThemeRelations(topics, themes),
    status: PUBLIC_READING_STATUS,
    internal_path: internalPath,
    url: withSiteUrl(internalPath),
    canonical_url: nullIfEmpty(document.canonical_url),
    published_at: document.published_at,
    updated_at: document.updated_at,
    word_count: wordCount,
    reading_time_minutes: estimateReadingTimeMinutes(wordCount),
    content_hash: hashText(bodyText),
  };
}

function buildSummary(description, bodyText) {
  const cleanDescription = normalizeText(description || "");

  if (cleanDescription) {
    return truncate(cleanDescription, 320);
  }

  return truncate(bodyText, 320);
}

function normalizeTopics(topics) {
  return Array.from(
    new Set(
      topics
        .map((topic) => String(topic || "").trim().toLowerCase())
        .filter(Boolean),
    ),
  ).sort();
}

function normalizeText(value) {
  return String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value, maxLength) {
  const text = normalizeText(value);

  if (text.length <= maxLength) {
    return text || null;
  }

  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

function countWords(value) {
  const text = normalizeText(value);

  if (!text) {
    return 0;
  }

  return text.split(/\s+/).filter(Boolean).length;
}

function estimateReadingTimeMinutes(wordCount) {
  if (!wordCount) {
    return null;
  }

  return Math.max(1, Math.ceil(wordCount / 225));
}

function hashText(value) {
  const text = normalizeText(value);

  if (!text) {
    return null;
  }

  return crypto.createHash("sha256").update(text).digest("hex");
}

function nullIfEmpty(value) {
  const text = normalizeText(value || "");
  return text || null;
}

function withSiteUrl(route) {
  return `${DEFAULT_BASE_URL}${route}`;
}

function countUniqueTopics(records) {
  return new Set(records.flatMap((record) => record.topics)).size;
}

function countUniqueSources(records) {
  return new Set(records.map((record) => record.source).filter(Boolean)).size;
}

function countUniqueLanguages(records) {
  return new Set(records.map((record) => record.language).filter(Boolean)).size;
}
