import Link from "next/link";
import {
  discoveryTopicLabel,
  readingDiscoveryPath,
  readingThemeRelations,
} from "@/lib/reading/discovery-links";

type ReadingThemeLinksProps = {
  topics: string[];
  language?: string | null;
};

export function ReadingThemeLinks({ topics, language }: ReadingThemeLinksProps) {
  const relations = readingThemeRelations(topics);
  if (relations.length === 0) return null;

  const locale = /^fr(?:[-_]|$)/i.test(language ?? "") ? "fr" : "en";
  const fr = locale === "fr";

  return (
    <nav
      lang={locale}
      aria-label={fr ? "Thématiques éditoriales" : "Editorial themes"}
      className="mt-4 space-y-2 text-sm"
    >
      <p className="font-medium text-[var(--koa-muted)]">
        {fr ? "Thématiques éditoriales" : "Editorial themes"}
      </p>
      <ul className="space-y-2">
        {relations.map((relation) => {
          const title = discoveryTopicLabel(relation.matched_topic, locale);
          return (
            <li key={relation.slug} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <Link
                href={relation.paths[locale]}
                className="font-medium text-[var(--koa-text)] underline underline-offset-4 hover:text-[var(--koa-focus)]"
              >
                {title}
              </Link>
              <Link
                href={readingDiscoveryPath(relation.slug)}
                hrefLang="en"
                aria-label={(fr ? "Lectures associées : " : "Tagged reading: ") + title}
                className="text-xs text-[var(--koa-muted)] underline-offset-4 hover:underline"
              >
                {fr ? "Lectures associées (EN)" : "Tagged reading"}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
