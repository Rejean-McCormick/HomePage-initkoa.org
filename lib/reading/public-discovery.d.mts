export const PUBLIC_READING_STATUS: "published";
export const READING_TEST_FIXTURE_SLUG: "test-reading-document";
export const PUBLIC_READING_EXCLUDED_SLUGS: ReadonlySet<string>;
export function isPublicReadingRow(row: unknown): boolean;
export function readingDiscoveryTag(slug: string): string;
export function readingDiscoveryPath(slug: string): string;
export function findReadingThemeForTag<T extends { slug: string }>(
  tag: string, themes: readonly T[]
): T | undefined;
export type ReadingThemeRelation = {
  slug: string;
  matched_topic: string;
  relation: "editorial_topic";
  paths: { en: string; fr: string };
};
export function deriveReadingThemeRelations(
  tags: readonly string[], themes: readonly { slug: string }[]
): ReadingThemeRelation[];
