#!/usr/bin/env node

/**
 * Generate public Reading AI index.
 *
 * Output:
 *   public/reading/ai-index.json
 *
 * Purpose:
 *   Lightweight discovery artifact for published Reading documents.
 *
 * This does NOT generate a full-text corpus.
 * Full document text should remain available at:
 *   /reading/[slug]
 */

import { config as loadDotEnv } from "dotenv";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { buildReadingAiIndex } from "./reading-ai-index-core.mjs";
import {
  READING_TEST_FIXTURE_SLUG,
  PUBLIC_READING_STATUS,
  isPublicReadingRow,
} from "../lib/reading/public-discovery.mjs";

const ROOT_DIR = process.cwd();

loadDotEnv({
  path: path.join(ROOT_DIR, ".env.local"),
  override: false,
});

loadDotEnv({
  path: path.join(ROOT_DIR, ".env"),
  override: false,
});

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const OUTPUT_PATH =
  process.env.READING_AI_INDEX_PATH || "public/reading/ai-index.json";

const PAGE_SIZE = 500;
const THEME_SOURCE = new URL("../content/discovery-themes.v1.json", import.meta.url);

if (!SUPABASE_URL) {
  fail("Missing NEXT_PUBLIC_SUPABASE_URL");
}

if (!SUPABASE_SERVICE_ROLE_KEY) {
  fail("Missing SUPABASE_SERVICE_ROLE_KEY");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

async function main() {
  const documents = await fetchPublishedDocuments();
  const topicsByDocumentId = await fetchTopicsForDocuments(
    documents.map((document) => document.id),
  );

  const catalogue = JSON.parse(await readFile(THEME_SOURCE, "utf8"));
  if (catalogue.format !== "koa.public-discovery-themes.v1" || !Array.isArray(catalogue.topics)) {
    throw new Error("Invalid public editorial discovery source");
  }

  const index = buildReadingAiIndex({
    documents,
    topicsByDocumentId,
    themes: catalogue.topics,
    generatedAt: new Date().toISOString(),
  });

  await writeJsonFile(OUTPUT_PATH, index);

  console.log(
    `Generated ${OUTPUT_PATH} with ${index.counts.documents} published document(s).`,
  );
}

async function fetchPublishedDocuments() {
  const rows = [];
  let from = 0;

  while (true) {
    const to = from + PAGE_SIZE - 1;

    const { data, error, count } = await supabase
      .from("documents")
      .select(
        [
          "id",
          "slug",
          "title",
          "description",
          "source",
          "canonical_url",
          "author",
          "language",
          "status",
          "published_at",
          "updated_at",
          "body_text",
        ].join(","),
        { count: "exact" },
      )
      .eq("status", PUBLIC_READING_STATUS)
      .neq("slug", READING_TEST_FIXTURE_SLUG)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("updated_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, to);

    if (error) {
      fail(`Failed to fetch published documents: ${error.message}`);
    }

    if (!data || data.length === 0) {
      break;
    }

    rows.push(...data.filter(isPublicReadingRow));

    // Advance by actual returned rows, allowing for a lower API row cap.
    // Exact counts avoid requesting an unsatisfiable range beyond the last row.
    from += data.length;
    if (count === null || count === undefined) {
      fail("Missing exact count for published reading documents");
    }
    if (from >= count) break;
  }

  return rows;
}

async function fetchTopicsForDocuments(documentIds) {
  const topicsByDocumentId = new Map();

  if (documentIds.length === 0) {
    return topicsByDocumentId;
  }

  for (const batch of chunkArray(documentIds, 200)) {
    const allowedIds = new Set(batch);
    let from = 0;
    while (true) {
      const { data, error, count } = await supabase
        .from("document_topics")
        .select("document_id, topic", { count: "exact" })
        .in("document_id", batch)
        .order("document_id", { ascending: true })
        .order("topic", { ascending: true })
        .range(from, from + PAGE_SIZE - 1);

      if (error) {
        fail(`Failed to fetch document topics: ${error.message}`);
      }

      if (!data || data.length === 0) {
        break;
      }

      for (const row of data) {
        if (!allowedIds.has(row.document_id)) continue;
        if (!topicsByDocumentId.has(row.document_id)) {
          topicsByDocumentId.set(row.document_id, []);
        }
        topicsByDocumentId.get(row.document_id).push(row.topic);
      }
      from += data.length;
      if (count === null || count === undefined) {
        fail("Missing exact count for document topics");
      }
      if (from >= count) break;
    }
  }

  return topicsByDocumentId;
}

function chunkArray(array, size) {
  const chunks = [];

  for (let index = 0; index < array.length; index += size) {
    chunks.push(array.slice(index, index + size));
  }

  return chunks;
}

async function writeJsonFile(outputPath, data) {
  const absolutePath = path.resolve(process.cwd(), outputPath);
  const directory = path.dirname(absolutePath);
  const tempPath = `${absolutePath}.tmp`;

  await mkdir(directory, { recursive: true });
  await writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await rename(tempPath, absolutePath);
}

function fail(message) {
  console.error(`generate-reading-ai-index: ${message}`);
  process.exit(1);
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});