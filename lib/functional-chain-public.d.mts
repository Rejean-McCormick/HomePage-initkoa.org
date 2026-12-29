export type PublicChainLocale = "en" | "fr";
export type PublicChainArchitecture = {
  format: string;
  classification: string;
  status: string;
  as_of: string;
  chains: Array<{id: string; title: string; outcome: string; owners: string; state: string; source_path: string}>;
  repositories: Array<{repository: string; role: string}>;
};
type Pair = Record<PublicChainLocale, string>;
export type PublicChainTranslations = {
  chains: Record<string, {title: Pair; description: Pair}>;
  repositories?: Record<string, Pair>;
};
export type PublicChainView = {
  id: string;
  title: string;
  description: string;
  owners: string;
  ownerReferences: Array<{repository: string; role: string; roleLanguage: PublicChainLocale; href: string}>;
  state: "target_design_not_qualified";
  statusLabel: string;
  asOf: string;
  sourcePath: string;
  documentationUrl: string;
  href: string;
  languages: Pair;
  scopeNote: string;
  provenanceNote: string;
  relatedHeading: string;
  relatedNote: string;
  relatedLinks: Array<{href: string; label: string}>;
};
export type PublicChainIndex = {
  title: string;
  description: string;
  heading: string;
  intro: string;
  scopeNote: string;
  provenanceNote: string;
  statusLabel: string;
  href: string;
  languages: Pair;
  asOf: string;
  chains: PublicChainView[];
};
export function publicChainHref(id: string, locale: PublicChainLocale): string;
export function buildPublicChainView(architecture: PublicChainArchitecture, translations: PublicChainTranslations, id: string, locale: PublicChainLocale): PublicChainView | undefined;
export function buildPublicChainIndex(architecture: PublicChainArchitecture, translations: PublicChainTranslations, locale: PublicChainLocale): PublicChainIndex;
