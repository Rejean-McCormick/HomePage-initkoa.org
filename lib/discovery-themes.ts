// Editorial navigation over existing public sources, not an authority on systems.
import type { Metadata } from "next";
import data from "@/content/discovery-themes.v1.json";
export type DiscoveryLocale = "en" | "fr";
type SourceLink = { label: string; href: string };
type LocalizedTheme = {
  title: string; description: string; question: string; intro: string;
  mechanisms: { title: string; body: string }[];
  example: string; status: string; sources: SourceLink[];
};
type Topic = { slug: string; en: LocalizedTheme; fr: LocalizedTheme };
export const discoveryTopics: Topic[] = data.topics;
export const discoveryIndex = data.index;
export const topicPath = (locale: DiscoveryLocale, slug?: string) =>
  (locale === "fr" ? "/fr" : "") + "/topics" + (slug ? "/" + slug : "");
export function findDiscoveryTopic(slug: string): Topic {
  const topic = discoveryTopics.find((entry) => entry.slug === slug);
  if (!topic) throw new Error("Unknown editorial topic: " + slug);
  return topic;
}
export function discoveryMetadata(locale: DiscoveryLocale, slug?: string): Metadata {
  const content = slug ? findDiscoveryTopic(slug)[locale] : discoveryIndex[locale];
  const title = content.title + " — kOA";
  const canonical = topicPath(locale, slug);
  return {
    title, description: content.description,
    alternates: { canonical, languages: { en: topicPath("en", slug), fr: topicPath("fr", slug) } },
    openGraph: {
      type: "website", title, description: content.description, url: canonical,
      locale: locale === "fr" ? "fr_CA" : "en_CA",
    },
  };
}
