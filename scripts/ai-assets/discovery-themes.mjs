// Explicitly public editorial topic routes; same data as the HTML pages.
import fs from "node:fs";
import path from "node:path";
import { readingDiscoveryPath, READING_TEST_FIXTURE_SLUG } from "../../lib/reading/public-discovery.mjs";
const CONTENT_FILE = "content/discovery-themes.v1.json";
const FORBIDDEN_PREFIXES = ["/private", "/admin", "/api", `/reading/${READING_TEST_FIXTURE_SLUG}`];
function blockedPath(pathname, prefixes = []) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"));
}
export function projectDiscoveryTheme(route, config) {
  const match = /^\/(fr\/)?topics(?:\/([a-z0-9-]+))?$/.exec(route);
  if (!match) return null;
  const locale = match[1] ? "fr" : "en";
  const slug = match[2];
  const source = JSON.parse(fs.readFileSync(path.join(config.rootDir, CONTENT_FILE), "utf8"));
  if (source.format !== "koa.public-discovery-themes.v1" || !Array.isArray(source.topics)) throw new Error("Invalid public editorial discovery source");
  const labels = source.index[locale];
  const topicPath = (lang, key) => (lang === "fr" ? "/fr" : "") + "/topics" + (key ? "/" + key : "");
  const link = (label, href) => {
    if (typeof href !== "string" || !href.startsWith("/") || href.startsWith("//")) throw new Error("Discovery source must be a public internal path: " + href);
    const url = new URL(href, config.baseUrl);
    if (url.origin !== new URL(config.baseUrl).origin || blockedPath(url.pathname, FORBIDDEN_PREFIXES)) throw new Error("Refusing unsafe discovery link: " + href);
    if (blockedPath(url.pathname, config.excludePrefixes || [])) return "";
    return "- [" + label + "](" + url.href + ")";
  };
  const navigation = [
    slug ? link(labels.indexLink, topicPath(locale)) : "",
    link(labels.aboutLink, locale === "fr" ? "/fr/about" : "/about"),
    link(
      locale === "fr"
        ? slug ? "Parcourir les lectures publiées associées (si disponibles ; interface EN)" : "Bibliothèque de lecture (interface EN)"
        : slug ? "Browse linked published reading (when available)" : "Reading library",
      slug ? readingDiscoveryPath(slug) : "/reading"
    ),
    link(labels.switchLanguage, topicPath(locale === "fr" ? "en" : "fr", slug)),
  ].filter(Boolean).join("\n");
  if (!slug) {
    const body = [
      labels.intro, navigation,
      ...source.topics.flatMap((entry) => {
        const view = entry[locale];
        const destination = link(view.title, topicPath(locale, entry.slug));
        return destination ? [destination, view.question, view.description] : [];
      }), labels.scopeNote,
    ].filter(Boolean).join("\n\n");
    return { title: labels.title, summary: labels.description, body, sourceRel: CONTENT_FILE };
  }
  const entry = source.topics.find((item) => item.slug === slug);
  if (!entry) throw new Error("Unknown public editorial topic route: " + route);
  const view = entry[locale];
  const body = [
    view.question, view.intro, navigation,
    "## " + labels.mechanismsTitle,
    ...view.mechanisms.flatMap((mechanism) => ["### " + mechanism.title, mechanism.body]),
    "## " + labels.exampleTitle, view.example,
    "## " + labels.statusTitle, view.status,
    "## " + labels.sourcesTitle, view.sources.map((item) => link(item.label, item.href)).filter(Boolean).join("\n"), labels.scopeNote,
  ].filter(Boolean).join("\n\n");
  return { title: view.title, summary: view.description, body, sourceRel: CONTENT_FILE };
}
