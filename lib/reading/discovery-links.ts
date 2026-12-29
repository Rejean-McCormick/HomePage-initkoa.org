// Next.js adapter: use the same catalogue and matching rules as the AI index.
import { discoveryTopics } from "@/lib/discovery-themes";
import {
  deriveReadingThemeRelations,
  findReadingThemeForTag,
  readingDiscoveryPath,
  readingDiscoveryTag,
  type ReadingThemeRelation,
} from "./public-discovery.mjs";

export { readingDiscoveryPath, readingDiscoveryTag };
export type { ReadingThemeRelation };

export function readingThemeRelations(topics: readonly string[]) {
  return deriveReadingThemeRelations(topics, discoveryTopics);
}

export function readingThemeForTag(tag: string) {
  return findReadingThemeForTag(tag, discoveryTopics);
}

export function discoveryTopicLabel(tag: string, locale: "en" | "fr" = "en") {
  return readingThemeForTag(tag)?.[locale].title ?? tag;
}
