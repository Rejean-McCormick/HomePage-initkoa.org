import type { Metadata } from "next";
import translations from "@/lib/koa-connections-localization.v1.json";
import { finalArchitecture } from "@/lib/final-system";
import { buildPublicChainIndex, buildPublicChainView, type PublicChainLocale } from "@/lib/functional-chain-public.mjs";

export function getPublicChainView(id: string, locale: PublicChainLocale) {
  return buildPublicChainView(finalArchitecture, translations, id, locale);
}

export function getPublicChainIndex(locale: PublicChainLocale) {
  return buildPublicChainIndex(finalArchitecture, translations, locale);
}

/** Current architecture copy is deliberately separate from the frozen directory translation. */
export function currentChainText(id: string, locale: PublicChainLocale) {
  const chain = getPublicChainView(id, locale);
  if (!chain) throw new Error("Unknown functional chain: " + id);
  return { title: chain.title, description: chain.description };
}

export function publicChainMetadata(id: string, locale: PublicChainLocale): Metadata {
  const chain = getPublicChainView(id, locale);
  if (!chain) return {
    title: locale === "fr" ? "Chaîne fonctionnelle introuvable — kOA" : "Functional chain not found — kOA Digital Ecosystem",
    robots: { index: false, follow: true },
  };
  const title = locale === "fr" ? chain.id + " : " + chain.title + " — kOA" : chain.id + ": " + chain.title + " — kOA Digital Ecosystem";
  const description = chain.description + " — " + chain.statusLabel + ".";
  return {
    title,
    description,
    alternates: { canonical: chain.href, languages: chain.languages },
    openGraph: {
      type: "website",
      title,
      description,
      url: chain.href,
      locale: locale === "fr" ? "fr_CA" : "en_CA",
      alternateLocale: [locale === "fr" ? "en_CA" : "fr_CA"],
    },
  };
}

export function publicChainIndexMetadata(locale: PublicChainLocale): Metadata {
  const index = getPublicChainIndex(locale);
  return {
    title: index.title,
    description: index.description,
    alternates: { canonical: index.href, languages: index.languages },
    openGraph: {
      type: "website",
      title: index.title,
      description: index.description,
      url: index.href,
      locale: locale === "fr" ? "fr_CA" : "en_CA",
      alternateLocale: [locale === "fr" ? "en_CA" : "fr_CA"],
    },
  };
}
