import Link from "next/link";
import { FacetSurface } from "@/app/design/Facet";
import { discoveryIndex, discoveryTopics, findDiscoveryTopic, topicPath, type DiscoveryLocale } from "@/lib/discovery-themes";
import { readingDiscoveryPath } from "@/lib/reading/discovery-links";

function ThemeNavigation({ locale, slug }: { locale: DiscoveryLocale; slug?: string }) {
  const fr = locale === "fr";
  const otherLocale = fr ? "en" : "fr";
  const labels = discoveryIndex[locale];
  return (
    <nav className="facet-actions" aria-label={labels.navigationLabel}>
      {slug && <Link className="facet-action" href={topicPath(locale)}>{labels.indexLink}</Link>}
      <Link className="facet-action" href={fr ? "/fr/about" : "/about"}>{labels.aboutLink}</Link>
      <Link className="facet-action" href={topicPath(otherLocale, slug)} lang={otherLocale}>{labels.switchLanguage}</Link>
    </nav>
  );
}
export function DiscoveryThemesIndex({ locale }: { locale: DiscoveryLocale }) {
  const labels = discoveryIndex[locale];
  return (
    <main lang={locale} className="gateway-subpage not-prose">
      <header className="gateway-heading">
        <h1>{labels.title}</h1>
        <p>{labels.intro}</p>
        <ThemeNavigation locale={locale} />
        <Link className="gateway-link" href="/reading" hrefLang="en">
          {locale === "fr" ? "Consulter les lectures publiées (interface EN)" : "Browse published reading"}
        </Link>
      </header>
      <div className="gateway-transmission">
        {discoveryTopics.map((topic) => (
          <FacetSurface className="gateway-channel" key={topic.slug}>
            <h2 className="text-xl font-semibold"><Link className="gateway-link" href={topicPath(locale, topic.slug)}>{topic[locale].title}</Link></h2>
            <p>{topic[locale].question}</p>
            <p>{topic[locale].description}</p>
          </FacetSurface>
        ))}
      </div>
      <p className="gateway-note">{labels.scopeNote}</p>
    </main>
  );
}
export function DiscoveryThemePage({ locale, slug }: { locale: DiscoveryLocale; slug: string }) {
  const topic = findDiscoveryTopic(slug)[locale];
  const labels = discoveryIndex[locale];
  return (
    <main lang={locale} className="gateway-subpage not-prose">
      <header className="gateway-heading">
        <h1>{topic.title}</h1>
        <p><strong>{topic.question}</strong></p>
        <p>{topic.intro}</p>
        <ThemeNavigation locale={locale} slug={slug} />
      </header>
      <section aria-labelledby="mechanisms-title" className="grid gap-4">
        <h2 id="mechanisms-title" className="text-2xl font-semibold">{labels.mechanismsTitle}</h2>
        <div className="grid gap-4">
          {topic.mechanisms.map((mechanism) => (
            <FacetSurface className="gateway-channel" key={mechanism.title}>
              <h3>{mechanism.title}</h3>
              <p>{mechanism.body}</p>
            </FacetSurface>
          ))}
        </div>
      </section>
      <FacetSurface className="gateway-channel" aria-labelledby="example-title">
        <h2 id="example-title" className="text-2xl font-semibold">{labels.exampleTitle}</h2>
        <p>{topic.example}</p>
      </FacetSurface>
      <FacetSurface className="gateway-channel" aria-labelledby="status-title">
        <h2 id="status-title" className="text-2xl font-semibold">{labels.statusTitle}</h2>
        <p>{topic.status}</p>
      </FacetSurface>
      <FacetSurface className="gateway-channel" aria-labelledby="reading-title">
        <h2 id="reading-title" className="text-2xl font-semibold">
          {locale === "fr" ? "Lectures associées" : "Related reading"}
        </h2>
        <p>
          {locale === "fr"
            ? "Consulter les documents publiés explicitement associés à cette thématique. La sélection peut être vide; cette association éditoriale ne constitue pas une validation des documents."
            : "Browse published documents explicitly assigned to this theme. The selection may be empty; this editorial association does not validate the documents."}
        </p>
        <Link className="gateway-link" href={readingDiscoveryPath(slug)} hrefLang="en">
          {locale === "fr" ? "Voir les lectures (interface EN)" : "Browse tagged reading"}
        </Link>
      </FacetSurface>
      <FacetSurface className="gateway-channel" aria-labelledby="sources-title">
        <h2 id="sources-title" className="text-2xl font-semibold">{labels.sourcesTitle}</h2>
        <ul className="grid gap-2 pl-0 list-none">
          {topic.sources.map((source) => (<li key={source.href}><Link className="gateway-link" href={source.href}>{source.label}</Link></li>))}
        </ul>
        <p className="gateway-note">{labels.scopeNote}</p>
      </FacetSurface>
    </main>
  );
}
