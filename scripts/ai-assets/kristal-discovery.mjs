// Preserve the shared editorial qualification block for the Kristal hub.
// Distinguish immutable historical reports from the independently refreshed context pack.
// Link the public references; never copy the pack into this corpus.
import fs from "node:fs";
import path from "node:path";
import { stripBalancedExportObject } from "./cleaners/index.mjs";

export const KRISTAL_DISCOVERY_SOURCE_REL = "content/kristal-discovery.v1.json";
const KRISTAL_HUB = "/technology/kristal";
const KRISTAL_MDX = /^\/technology\/kristal\/(overview|integrations|trust-and-provenance|what-it-does|portability-and-offline|distribution-and-versioning)$/;
const PACK_LINK = "/context-packs/kristal-framework-context-pack.txt";
const OWNER_LINK = "https://github.com/Rejean-McCormick/Kristal-Framework";
const PINNED_REPORT_LINKS = new Set([
  "https://github.com/Rejean-McCormick/Kristal-Framework/blob/8571087483eafa157df1c9a2fbb2d73f727d1bc9/docs/status/2026-09-17-v5.0.0-rc.2-final-local-conformance.md",
  "https://github.com/Rejean-McCormick/Kristal-Framework/blob/8571087483eafa157df1c9a2fbb2d73f727d1bc9/docs/status/2026-09-17-kristal-ecosystem-e2e-qualification-plan-TODO.md",
]);
const ORIENTATION_CHAIN = /^\/ecosystem\/functional-chains\/FC-(04|05|06|22)$/;

function blocked(pathname, config) {
  return ["/admin", "/api", "/private", "/reading/test-reading-document", ...(config.excludePrefixes || [])]
    .some(raw => {
      const prefix = String(raw || "").replace(/\/+$/, "");
      return prefix && (pathname === prefix || pathname.startsWith(prefix + "/"));
    });
}

function link(label, href, config) {
  const url = new URL(href, config.baseUrl);
  if (href === OWNER_LINK || PINNED_REPORT_LINKS.has(href)) {
    return `- [${label}](${href})`;
  }
  if (!href.startsWith("/") || href.startsWith("//") || url.origin !== new URL(config.baseUrl).origin) {
    throw new Error("Unexpected Kristal discovery destination");
  }
  if (href !== PACK_LINK && !ORIENTATION_CHAIN.test(href) && !KRISTAL_MDX.test(href)) {
    throw new Error("Unreviewed Kristal orientation destination");
  }
  // Context packs are static reference downloads: linking the approved pack
  // does not duplicate it into the corpus.
  if (href !== PACK_LINK && blocked(url.pathname, config)) return "";
  return `- [${label}](${url.href})`;
}

export function prepareKristalSource(route, raw, ext, config) {
  // Targeted MDX fix: don't leak metadata syntax or lose the visible title.
  if (ext === ".mdx" && KRISTAL_MDX.test(route)) {
    return stripBalancedExportObject(raw.replace(/\r\n?/g, "\n"), "metadata")
      // Keep the qualification/provenance prose even if an internal technical
      // link is suppressed by a custom AI route exclusion.
      .replace(/\[([^\]]+)\]\((\/[A-Za-z0-9/_.-]+)\)/g,
        (all, label, href) => href !== PACK_LINK && blocked(href, config) ? label : all);
  }
  return raw;
}

export function kristalMdxTitle(route, text) {
  if (!KRISTAL_MDX.test(route)) return null;
  // In particular, '# Kristal (Overview)' is the source H1 even though
  // the generic heuristic rejects headings containing parentheses.
  const title = text.match(/^#\s+([^\n]+)$/m)?.[1]?.trim();
  return title && title.length <= 100 && !/[{}\[\]=<>]/.test(title) ? title : null;
}

export function projectKristalHub(raw, route, config) {
  if (route !== KRISTAL_HUB) return null;
  const data = JSON.parse(fs.readFileSync(path.join(config.rootDir, KRISTAL_DISCOVERY_SOURCE_REL), "utf8"));
  if (
    data.format !== "koa.kristal-discovery.v1" ||
    data.classification !== "editorial_reference_not_qualification" ||
    !data.heading || !data.scopeNote || !data.historicalNote ||
    !Array.isArray(data.links) || !data.capabilitiesHeading || !Array.isArray(data.capabilities)
  ) throw new Error("Invalid public Kristal discovery source");

  // The JSX cleaner drops hrefs and props of the hub's NavTile elements. Keep
  // their literal navigation titles and approved sibling destinations.
  const tiles = [...raw.matchAll(/<NavTile\b([\s\S]*?)\/>/g)].flatMap(match => {
    const href = match[1].match(/\bhref="([^"]+)"/)?.[1];
    const title = match[1].match(/\btitle="([^"]+)"/)?.[1];
    const description = match[1].match(/\bdesc="([^"]+)"/)?.[1];
    if (!href || !title || !KRISTAL_MDX.test(href)) return [];
    const destination = link(title, href, config);
    return destination ? [destination + (description ? " — " + description : "")] : [];
  }).filter(Boolean);

  return {
    title: "Kristal",
    body: [
      `## ${data.heading}`,
      data.scopeNote,
      data.historicalNote,
      ...data.links.map(item => link(item.label, item.href, config)),
      `## ${data.capabilitiesHeading}`,
      ...data.capabilities.map(item => `- **${item.title}**: ${item.body}`),
      ...(tiles.length ? ["## Explore Kristal", ...tiles] : []),
    ].filter(Boolean).join("\n\n"),
  };
}
