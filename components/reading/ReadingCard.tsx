// components/reading/ReadingCard.tsx

import Link from "next/link";
import { ReadingThemeLinks } from "./ReadingThemeLinks";
import { readingThemeForTag } from "@/lib/reading/discovery-links";

export type ReadingCardProps = {
  title: string;
  description?: string | null;
  href: string;
  source?: string | null;
  language?: string | null;
  publishedAt?: string | null;
  topics?: string[];
  readingTimeMinutes?: number | null;
  wordCount?: number | null;
};

function formatDate(value?: string | null) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatSource(value?: string | null) {
  if (!value) return null;

  return value
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function ReadingCard({
  title,
  description,
  href,
  source,
  language,
  publishedAt,
  topics = [],
  readingTimeMinutes,
  wordCount,
}: ReadingCardProps) {
  const formattedDate = formatDate(publishedAt);
  const formattedSource = formatSource(source);
  const ordinaryTopics = topics.filter((topic) => !readingThemeForTag(topic));

  return (
    <article className="koa-reference-card">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[var(--koa-muted)]">
        {formattedSource ? (
          <span className="rounded-full bg-[var(--koa-raised)] px-2.5 py-1 font-medium text-[var(--koa-text)]">
            {formattedSource}
          </span>
        ) : null}

        {language ? (
          <span className="rounded-full bg-[var(--koa-raised)] px-2.5 py-1 uppercase text-[var(--koa-muted)]">
            {language}
          </span>
        ) : null}

        {formattedDate ? <span>{formattedDate}</span> : null}

        {readingTimeMinutes ? (
          <span>
            {readingTimeMinutes} min read
          </span>
        ) : null}

        {!readingTimeMinutes && wordCount ? (
          <span>
            {wordCount.toLocaleString()} words
          </span>
        ) : null}
      </div>

      <h2 className="text-xl font-semibold tracking-tight text-[var(--koa-text)]">
        <Link href={href} className="hover:text-[var(--koa-focus)]">
          {title}
        </Link>
      </h2>

      {description ? (
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--koa-muted)]">
          {description}
        </p>
      ) : null}

      {ordinaryTopics.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {ordinaryTopics.map((topic) => (
            <li key={topic}>
              <Link
                href={`/reading/topic/${encodeURIComponent(topic)}`}
                className="rounded-full border border-[var(--koa-line)] px-2.5 py-1 text-xs text-[var(--koa-muted)] hover:border-[var(--koa-control-line)] hover:text-[var(--koa-text)]"
              >
                {topic.replaceAll("_", " ")}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <ReadingThemeLinks topics={topics} language={language} />
    </article>
  );
}

export default ReadingCard;