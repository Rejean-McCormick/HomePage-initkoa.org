// A public Reading document is selected by publication status, never by
// an editorial tag. The P03 catalogue owns the theme slugs and titles.
export const PUBLIC_READING_STATUS = "published";
export const READING_TEST_FIXTURE_SLUG = "test-reading-document";
export const PUBLIC_READING_EXCLUDED_SLUGS = new Set([READING_TEST_FIXTURE_SLUG]);

export function isPublicReadingRow(row) {
  return row?.status === PUBLIC_READING_STATUS &&
    typeof row.slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug) &&
    !PUBLIC_READING_EXCLUDED_SLUGS.has(row.slug);
}

// A reserved, explicit editorial opt-in. Ordinary topics, titles, authors,
// project names, and document text are deliberately not classification inputs.
export function readingDiscoveryTag(slug) {
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Invalid editorial theme slug: " + slug);
  }
  return "discovery_" + slug.replaceAll("-", "_");
}

export function readingDiscoveryPath(slug) {
  return "/reading?topic=" + encodeURIComponent(readingDiscoveryTag(slug));
}

export function findReadingThemeForTag(tag, themes) {
  return themes.find((theme) => readingDiscoveryTag(theme.slug) === tag);
}

export function deriveReadingThemeRelations(tags, themes) {
  const assignedTags = new Set(Array.isArray(tags) ? tags : []);
  return themes.flatMap(({ slug }) => {
    const matched_topic = readingDiscoveryTag(slug);
    if (!assignedTags.has(matched_topic)) return [];
    return [{
      slug,
      matched_topic,
      relation: "editorial_topic",
      paths: { en: "/topics/" + slug, fr: "/fr/topics/" + slug },
    }];
  });
}
