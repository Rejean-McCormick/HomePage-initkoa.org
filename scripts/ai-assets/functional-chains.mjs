// Concrete, public static parameter projection. The C0 catalogue is authoritative
// for architecture fields; localization and chain views are shared with HTML.
// No generic dynamic crawling is enabled.
import fs from "node:fs";
import path from "node:path";
import {
  publicChainHref,
  buildPublicChainView,
  buildPublicChainIndex,
} from "../../lib/functional-chain-public.mjs";

export const C0_SOURCE_REL = "content/final-system/public-architecture.v1.json";
const LOCALIZATION_REL = "lib/koa-connections-localization.v1.json";
const WORLDS_REL = "lib/koa-connections-public.json";
const CHAIN_ROUTE = /^\/(fr\/)?ecosystem\/functional-chains(?:\/(FC-[0-9]{2}))?$/;

function readJson(rootDir, relative) {
  return JSON.parse(fs.readFileSync(path.join(rootDir, relative), "utf8"));
}

function readArchitecture(config) {
  const a = readJson(config.rootDir, C0_SOURCE_REL);
  if (
    a.format !== "koa.public-architecture.v1" ||
    a.classification !== "PUBLIC_DESIGN_METADATA_ONLY" ||
    a.status !== "TARGET_DESIGN_NOT_DEPLOYMENT_EVIDENCE" ||
    !Array.isArray(a.chains) ||
    a.chains.length !== a.scope?.chain_count ||
    a.chains.some(c => !/^FC-[0-9]{2}$/.test(c.id) || c.state !== "target_design_not_qualified") ||
    new Set(a.chains.map(c => c.id)).size !== a.chains.length
  ) throw new Error("Invalid public C0 chain catalogue");
  return a;
}

/** These are the only parameterized routes expanded automatically. */
export function staticFunctionalChainCandidates(config) {
  const enabled = ["en", "fr"].map(locale => ({
    locale,
    fileAbsPath: path.join(
      config.appDir,
      ...(locale === "fr" ? ["fr"] : []),
      "ecosystem", "functional-chains", "[id]", "page.tsx"
    ),
  })).filter(({ fileAbsPath }) => fs.existsSync(fileAbsPath));
  if (!enabled.length) return [];
  const a = readArchitecture(config);
  return enabled.flatMap(({ locale, fileAbsPath }) =>
    a.chains.map(c => ({
      route: publicChainHref(c.id, locale),
      fileAbsPath,
      fileName: "page.tsx",
      sourceRel: path.relative(config.rootDir, fileAbsPath),
    }))
  );
}

/** Prevent the generic opt-in dynamic walker from duplicating this template. */
export function isFunctionalChainTemplate(route) {
  return /^\/(?:fr\/)?ecosystem\/functional-chains\/\[id\]$/.test(route);
}

function isExcluded(pathname, config) {
  return (config.excludePrefixes || []).some(raw => {
    const prefix = "/" + String(raw || "").replace(/^\/+|\/+$/g, "");
    return prefix === "/" || pathname === prefix || pathname.startsWith(prefix + "/");
  });
}

function link(label, href, config) {
  if (!href || !label) return "";
  if (href.startsWith("/") && !href.startsWith("//")) {
    const url = new URL(href, config.baseUrl);
    if (url.origin !== new URL(config.baseUrl).origin || isExcluded(url.pathname, config)) return "";
    return `[${label}](${url.href})`;
  }
  const url = new URL(href);
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Invalid chain source URL");
  return `[${label}](${url.href})`;
}

function bullet(label, href, config, suffix = "") {
  const value = link(label, href, config);
  return value ? `- ${value}${suffix}` : "";
}

function foreignLanguageLink(view, locale, config) {
  return link(locale === "fr" ? "English" : "Français", view.languages[locale === "fr" ? "en" : "fr"], config);
}

function worldLinks(id, locale, config) {
  // Same existing scenario-navigation source used by ChainWorldLinks in HTML;
  // no crosswalk upgrades a target chain to evidence.
  const worlds = readJson(config.rootDir, WORLDS_REL).worlds;
  const matching = worlds.filter(w => w.chains.includes(id));
  if (!matching.length) return [];
  const heading = locale === "fr" ? "## Scénarios associés" : "## Related scenarios";
  const disclaimer = locale === "fr"
    ? "Associations éditoriales proposées. Un scénario ne démontre pas que cette chaîne est qualifiée ou déployée."
    : "Proposed editorial associations. A scenario is not evidence that this functional chain is qualified or deployed.";
  const lines = [heading, disclaimer];
  for (const world of matching) {
    const dir = (locale === "fr" ? "/fr" : "") + "/connections?" +
      new URLSearchParams({ world: world.world_key, type: "worlds" }).toString();
    lines.push(bullet(world.title[locale], dir, config));
  }
  return lines;
}

export function projectFunctionalChain(route, config) {
  const match = CHAIN_ROUTE.exec(route);
  if (!match) return null;
  const locale = match[1] ? "fr" : "en";
  const fr = locale === "fr";
  const id = match[2];
  const architecture = readArchitecture(config);
  const translations = readJson(config.rootDir, LOCALIZATION_REL);
  if (!id) {
    const view = buildPublicChainIndex(architecture, translations, locale);
    const lines = [
      view.intro,
      `${fr ? "Architecture cible de référence au" : "Target design as of"}: ${view.asOf}.`,
      view.statusLabel,
      view.scopeNote,
      view.provenanceNote,
      foreignLanguageLink(view, locale, config),
      `## ${view.heading}`,
      ...view.chains.map(c => bullet(`${c.id} — ${c.title}`, c.href, config, ` — ${c.description}`)),
    ];
    return {
      title: view.title,
      summary: view.description,
      body: lines.filter(Boolean).join("\n\n"),
      sourceRel: C0_SOURCE_REL,
    };
  }
  const view = buildPublicChainView(architecture, translations, id, locale);
  if (!view) return null;
  const title = `${view.id} — ${view.title}`;
  const overview = link(fr ? "Toutes les chaînes fonctionnelles" : "All functional chains", publicChainHref("", locale), config);
  const lines = [
    overview,
    foreignLanguageLink(view, locale, config),
    `${fr ? "Architecture cible de référence au" : "Target design as of"}: ${view.asOf}.`,
    `${view.statusLabel} (${view.state}).`,
    view.scopeNote,
    view.provenanceNote,
    fr ? "## Résultat visé" : "## Intended outcome",
    view.description,
    fr ? "## Produits et propriétaires responsables" : "## Responsible products and owners",
    view.owners,
    ...view.ownerReferences.map(owner =>
      bullet(owner.repository, owner.href, config,
        ` — ${owner.role}${fr && owner.roleLanguage === "en" ? " (EN)" : ""}`)
    ),
    fr ? "## Spécification de référence" : "## Reference specification",
    `${fr ? "Chemin source" : "Source path"}: ${view.sourcePath}`,
    link(fr ? "Consulter la spécification technique de référence (EN)" : "Read the source-attributed specification",
      view.documentationUrl, config),
    ...(view.relatedLinks.length ? [
      `## ${view.relatedHeading}`,
      view.relatedNote,
      ...view.relatedLinks.map(item => bullet(item.label, item.href, config)),
    ] : []),
    ...worldLinks(id, locale, config),
  ];
  return {
    title,
    summary: view.description,
    body: lines.filter(Boolean).join("\n\n"),
    sourceRel: C0_SOURCE_REL,
  };
}
