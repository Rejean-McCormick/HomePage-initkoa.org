import Link from "next/link";
import { FacetSurface } from "@/app/design/Facet";
import { publicContact, publicProfileLinks, serializePublicProfile } from "@/lib/public-profile";

const description =
  "Réjean McCormick — architecte sociotechnique, chercheur indépendant et créateur. Explorer ses travaux sur l’intelligence collective, les infrastructures de connaissances, la souveraineté numérique, les propositions institutionnelles, les infrastructures résilientes et la transmission culturelle.";

export const metadata = {
  title: "À propos — Réjean McCormick",
  description,
  alternates: {
    canonical: "/fr/about",
    languages: { en: "/about", fr: "/fr/about" },
  },
  openGraph: {
    type: "profile",
    url: "/fr/about",
    title: "Réjean McCormick — Recherche, architecture et création",
    description,
    locale: "fr_CA",
  },
};

export default function AboutPage() {
  return (
    <main lang="fr" className="gateway-subpage not-prose">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializePublicProfile("fr", description) }} />
      <header className="gateway-heading">
        <h1>Réjean McCormick</h1>
        <p><strong>Architecte sociotechnique, chercheur indépendant et créateur.</strong></p>
        <p>Mes travaux explorent comment les personnes et les institutions peuvent accroître durablement leur capacité collective sans renoncer à la liberté individuelle, à l’autonomie des organisations ni à la maîtrise de leurs connaissances. <Link href="/initiative">L’initiative kOA (EN)</Link> réunit des travaux de recherche et d’ingénierie, des propositions politiques et institutionnelles et des créations.</p>
        <p>Il s’agit de contributions distinctes mais reliées. Les parcours ci-dessous offrent un point de départ pour chaque domaine plutôt qu’une présentation exhaustive de mes travaux.</p>
        <div className="facet-actions">
          <Link className="facet-action" data-primary href="/fr/topics">Explorer par question</Link>
          <Link className="facet-action" href="/about" lang="en">English</Link>
          <Link className="facet-action" href="/fr/links">Liens et publications</Link>
        </div>
      </header>

      <section aria-labelledby="areas">
        <div className="gateway-heading">
          <h2 id="areas">Explorer les travaux par domaine</h2>
          <p>Partir d’un problème, d’une question de recherche, d’une application ou d’une contribution publiée. Les ressources non encore traduites sont signalées (EN).</p>
        </div>
        <div className="gateway-transmission">
          <FacetSurface className="gateway-channel">
            <h3>Architecture et ingénierie sociotechniques</h3>
            <p>Systèmes modulaires, locaux et conçus pour fonctionner hors ligne ; frontières d’autorité explicites ; coordination de la connaissance et de la décision jusqu’à l’action et à la mémoire.</p>
            <Link className="gateway-link" href="/fr/ecosystem">Explorer l’écosystème numérique</Link>
            <Link className="gateway-link" href="/fr/portfolio">Atlas des systèmes et projets</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Connaissance, souveraineté et recherche</h3>
            <p>Épistémologie et connaissance comme infrastructure : provenance explicite, réutilisation gouvernée, identité sémantique, communication multilingue et capacité humaine cumulative.</p>
            <Link className="gateway-link" href="/research">Programme de recherche et dossiers (EN)</Link>
            <Link className="gateway-link" href="/technology/kristal">Infrastructure de connaissances Kristal (EN)</Link>
            <Link className="gateway-link" href="/reading">Bibliothèque de lecture (EN)</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Intelligence collective et action coordonnée</h3>
            <p>Expertise contextualisée, délibération transparente, décisions sous autorité humaine et responsabilité opérationnelle. Konnaxion et Orgo traitent de dimensions distinctes de ce cycle.</p>
            <Link className="gateway-link" href="/platforms/konnaxion">Konnaxion et intelligence collective (EN)</Link>
            <Link className="gateway-link" href="/platforms/orgo">Orgo et travail opérationnel (EN)</Link>
            <Link className="gateway-link" href="/fr/ecosystem/functional-chains/FC-07">Parcours de décision</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Propositions politiques et institutionnelles</h3>
            <p>Questions de philosophie politique, de gouvernance publique, de participation citoyenne, de responsabilité institutionnelle et d’organisation de ressources communes. Ces propositions sont distinctes de l’architecture technique apolitique.</p>
            <Link className="gateway-link" href="/initiatives">Initiatives publiques (EN)</Link>
            <Link className="gateway-link" href="/initiatives/civic-governance">Proposition de gouvernance civique (EN)</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Énergie et infrastructures résilientes</h3>
            <p>Conditions physiques et techniques d’une autonomie durable, dont des propositions relatives à l’énergie, au calcul local et à la résilience des infrastructures.</p>
            <Link className="gateway-link" href="/infrastructures">Projets d’infrastructure (EN)</Link>
            <Link className="gateway-link" href="/infrastructures/kristal-farms">Kristal Farms (EN)</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Apprentissage, culture et transmission</h3>
            <p>Environnements d’apprentissage, publication, expression multilingue et créations artistiques, narratives et culturelles, dont l’univers King Klown.</p>
            <Link className="gateway-link" href="/learning-and-culture">Apprentissage et culture (EN)</Link>
            <Link className="gateway-link" href="/play">Médias publics (EN)</Link>
          </FacetSurface>
        </div>
      </section>

      <FacetSurface className="gateway-channel" aria-labelledby="status">
        <h2 id="status">Sources, preuves et état des travaux</h2>
        <p>Les spécifications, les questions de recherche, les propositions, les prototypes, les essais et les services déployés constituent des formes de preuve distinctes. L’existence d’un projet ou d’une publication ne démontre pas que toutes les capacités prévues sont réalisées ou validées indépendamment.</p>
        <div className="facet-actions">
          <Link className="facet-action" href="/evidence">Preuves et qualification (EN)</Link>
          <Link className="facet-action" href="/technology/context-packs">Packs de contexte (EN)</Link>
          <Link className="facet-action" href="/why">Pourquoi l’écosystème numérique ? (EN)</Link>
        </div>
      </FacetSurface>

      <section aria-labelledby="profiles" className="gateway-heading">
        <h2 id="profiles">Profils publics et contact</h2>
        <p>Profils professionnels, de recherche, d’édition et de code reliés à cette identité. Les autres canaux publics restent accessibles dans le répertoire de liens.</p>
        <ul className="grid gap-2 sm:grid-cols-2 list-none p-0">
          {publicProfileLinks.map((entry) => (
            <li key={entry.id}><a className="gateway-link" href={entry.url} target="_blank" rel="noopener noreferrer">{entry.title.fr}</a></li>
          ))}
        </ul>
        <p><strong>Courriel :</strong>{" "}<a href={"mailto:" + publicContact}>{publicContact}</a></p>
        <Link className="facet-action" href="/fr/links">Présence Web et publications</Link>
      </section>
    </main>
  );
}
