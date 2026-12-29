import type { Metadata } from "next";
import Link from "next/link";
import { topicPath } from "@/lib/discovery-themes";
import { readingThemeForTag } from "@/lib/reading/discovery-links";

import { ReadingCard } from "@/components/reading/ReadingCard";
import { ReadingEmptyState } from "@/components/reading/ReadingEmptyState";
import { ReadingFilters } from "@/components/reading/ReadingFilters";
import { ReadingPagination } from "@/components/reading/ReadingPagination";
import {
  getPublishedReadingDocuments,
  getReadingTopics,
} from "@/lib/reading/queries";

const PAGE_SIZE = 20;

type TopicPageProps = {
  params: Promise<{
    topic: string;
  }>;
  searchParams?: Promise<{
    q?: string;
    source?: string;
    language?: string;
    page?: string;
  }>;
};

function normalizeTopicParam(topic: string) {
  return decodeURIComponent(topic).trim().toLowerCase();
}

function formatTopicLabel(topic: string) {
  return topic
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function parsePage(value?: string) {
  const page = Number(value);

  if (!Number.isFinite(page) || page < 1) {
    return 1;
  }

  return Math.floor(page);
}

export async function generateMetadata({
  params,
}: TopicPageProps): Promise<Metadata> {
  const topic = normalizeTopicParam((await params).topic);
  const theme = readingThemeForTag(topic);
  const label = theme?.en.title ?? formatTopicLabel(topic);

  if (theme) {
    // This existing route remains usable, but the index filter is the
    // preferred navigation target for editorial theme assignments.
    return {
      title: `${label} | Reading | kOA`,
      description: `Published reading documents explicitly assigned to ${label}.`,
      robots: { index: false, follow: true },
      alternates: { canonical: "/reading" },
    };
  }

  return {
    title: `${label} | Reading | kOA`,
    description: `Published reading documents about ${label}.`,
    alternates: { canonical: `/reading/topic/${encodeURIComponent(topic)}` },
  };
}

export default async function ReadingTopicPage({
  params,
  searchParams: searchParamsPromise,
}: TopicPageProps) {
  const searchParams = await searchParamsPromise;
  const topic = normalizeTopicParam((await params).topic);
  const theme = readingThemeForTag(topic);
  const topicLabel = theme?.en.title ?? formatTopicLabel(topic);

  const query = searchParams?.q?.trim() || "";
  const source = searchParams?.source?.trim() || "";
  const language = searchParams?.language?.trim() || "";
  const page = parsePage(searchParams?.page);

  const [result, topicCounts] = await Promise.all([
    getPublishedReadingDocuments({
      topic,
      query,
      source,
      language,
      page,
      pageSize: PAGE_SIZE,
    }),
    getReadingTopics(),
  ]);

  const documents = result.items;
  const total = result.total;
  const totalPages = result.totalPages;

  const topicOptions = topicCounts.map((item) => ({
    value: item.topic,
    label: item.label,
    count: item.count,
  }));

  return (
    <section className="space-y-10">
      <header className="space-y-4">
        <div className="text-sm">
          <Link href="/reading" className="text-slate-500 hover:text-slate-900">
            Reading
          </Link>
          <span className="mx-2 text-slate-400">/</span>
          <span className="text-slate-900">{topicLabel}</span>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
            Topic
          </p>

          <h1 className="text-4xl font-semibold tracking-tight text-slate-950">
            {topicLabel}
          </h1>

          <p className="max-w-2xl text-base leading-7 text-slate-600">
            {theme ? (
              <>Published reading documents explicitly assigned to this editorial theme.</>
            ) : (
              <>
                Published reading documents assigned to the{" "}
                <span className="font-medium text-slate-900">{topic}</span> topic.
              </>
            )}
          </p>
          {theme ? (
            <p className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
              <Link href={topicPath("en", theme.slug)} className="font-medium text-[#1e6864] underline-offset-4 hover:underline">
                Explore the theme
              </Link>
              <Link href={topicPath("fr", theme.slug)} lang="fr" className="font-medium text-[#1e6864] underline-offset-4 hover:underline">
                Explorer la thématique
              </Link>
            </p>
          ) : null}
        </div>
      </header>

      <ReadingFilters
        query={query}
        source={source}
        language={language}
        topic={topic}
        topics={topicOptions}
        action={`/reading/topic/${encodeURIComponent(topic)}`}
        showTopic={false}
      />

      {documents.length > 0 ? (
        <div className="space-y-6">
          <div className="text-sm text-slate-500">
            {total === 1 ? "1 document" : `${total} documents`}
          </div>

          <div className="grid gap-5">
            {documents.map((document) => (
              <ReadingCard
                key={document.id}
                title={document.title}
                description={document.description}
                href={`/reading/${document.slug}`}
                source={document.source}
                language={document.language}
                publishedAt={document.publishedAt}
                topics={document.topics}
              />
            ))}
          </div>

          <ReadingPagination
            currentPage={page}
            totalPages={totalPages}
            basePath={`/reading/topic/${encodeURIComponent(topic)}`}
            searchParams={{
              q: query,
              source,
              language,
            }}
          />
        </div>
      ) : (
        <ReadingEmptyState
          title={`No documents found for ${topicLabel}`}
          description={
            query || source || language
              ? "Try changing the search or filters."
              : "No published documents are currently assigned to this topic."
          }
          actionHref="/reading"
          actionLabel="Back to Reading"
        />
      )}
    </section>
  );
}