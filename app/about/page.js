import Link from "next/link";
import { FacetSurface } from "@/app/design/Facet";
import { publicContact, publicProfileLinks, serializePublicProfile } from "@/lib/public-profile";

const description =
  "Réjean McCormick — socio-technical architect, independent researcher and creator. Explore work on collective intelligence, knowledge infrastructure, digital sovereignty, institutional proposals, resilient infrastructure and cultural transmission.";

export const metadata = {
  title: "About — Réjean McCormick",
  description,
  alternates: {
    canonical: "/about",
    languages: { en: "/about", fr: "/fr/about" },
  },
  openGraph: {
    type: "profile",
    url: "/about",
    title: "Réjean McCormick — Research, architecture and creative work",
    description,
    locale: "en_CA",
  },
};

export default function AboutPage() {
  return (
    <main lang="en" className="gateway-subpage not-prose">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializePublicProfile("en", description) }} />
      <header className="gateway-heading">
        <h1>Réjean McCormick</h1>
        <p><strong>Socio-technical architect, independent researcher and creator.</strong></p>
        <p>My work explores how people and institutions can build lasting collective capacity without giving up individual freedom, organizational autonomy or control over their knowledge. The <Link href="/initiative">kOA Initiative</Link> brings together research and engineering, political and institutional proposals, and creative work.</p>
        <p>These are related but distinct contributions. The links below provide a starting point for each area, rather than an exhaustive account of my work.</p>
        <div className="facet-actions">
          <Link className="facet-action" data-primary href="/topics">Explore by question</Link>
          <Link className="facet-action" href="/fr/about" lang="fr">Français</Link>
          <Link className="facet-action" href="/links">Links and publications</Link>
        </div>
      </header>

      <section aria-labelledby="areas">
        <div className="gateway-heading">
          <h2 id="areas">Explore the work by area</h2>
          <p>Start with a problem, a research question, an application or a published contribution.</p>
        </div>
        <div className="gateway-transmission">
          <FacetSurface className="gateway-channel">
            <h3>Socio-technical architecture and engineering</h3>
            <p>Modular, local and offline-capable systems; explicit boundaries of authority; coordination from knowledge and decisions to action and memory.</p>
            <Link className="gateway-link" href="/ecosystem">Explore the digital ecosystem</Link>
            <Link className="gateway-link" href="/portfolio">Systems and projects atlas</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Knowledge, sovereignty and research</h3>
            <p>Epistemology and knowledge as infrastructure: explicit provenance, governed reuse, semantic identity, multilingual communication and cumulative human capacity.</p>
            <Link className="gateway-link" href="/research">Research programme and dossiers</Link>
            <Link className="gateway-link" href="/technology/kristal">Kristal knowledge infrastructure</Link>
            <Link className="gateway-link" href="/reading">Reading library</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Collective intelligence and coordinated action</h3>
            <p>Contextual expertise, transparent deliberation, human-governed decisions and operational responsibility. Konnaxion and Orgo address distinct parts of this cycle.</p>
            <Link className="gateway-link" href="/platforms/konnaxion">Konnaxion and collective intelligence</Link>
            <Link className="gateway-link" href="/platforms/orgo">Orgo and operational work</Link>
            <Link className="gateway-link" href="/ecosystem/functional-chains/FC-07">Decision workflow</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Political and institutional proposals</h3>
            <p>Questions of political philosophy, public governance, civic participation, institutional accountability and the organisation of shared resources. These proposals are distinct from the apolitical technical architecture.</p>
            <Link className="gateway-link" href="/initiatives">Public initiatives</Link>
            <Link className="gateway-link" href="/initiatives/civic-governance">Civic governance proposal</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Energy and resilient infrastructure</h3>
            <p>Physical and technical conditions for durable autonomy, including proposals for energy, local computation and resilient infrastructure.</p>
            <Link className="gateway-link" href="/infrastructures">Infrastructure projects</Link>
            <Link className="gateway-link" href="/infrastructures/kristal-farms">Kristal Farms</Link>
          </FacetSurface>
          <FacetSurface className="gateway-channel">
            <h3>Learning, culture and transmission</h3>
            <p>Educational environments, publishing, multilingual expression, and artistic, narrative and cultural work, including the King Klown Universe.</p>
            <Link className="gateway-link" href="/learning-and-culture">Learning and culture</Link>
            <Link className="gateway-link" href="/play">Public media</Link>
          </FacetSurface>
        </div>
      </section>

      <FacetSurface className="gateway-channel" aria-labelledby="status">
        <h2 id="status">Sources, evidence and status</h2>
        <p>Specifications, research questions, proposals, prototypes, tests and deployed services are different forms of evidence. The existence of a project or a publication does not establish that all of its intended capabilities have been implemented or independently validated.</p>
        <div className="facet-actions">
          <Link className="facet-action" href="/evidence">Evidence and qualification</Link>
          <Link className="facet-action" href="/technology/context-packs">Context Packs</Link>
          <Link className="facet-action" href="/why">Why the Digital Ecosystem?</Link>
        </div>
      </FacetSurface>

      <section aria-labelledby="profiles" className="gateway-heading">
        <h2 id="profiles">Public profiles and contact</h2>
        <p>Professional, research, publishing and code profiles linked to this identity. Other public channels remain in the links directory.</p>
        <ul className="grid gap-2 sm:grid-cols-2 list-none p-0">
          {publicProfileLinks.map((entry) => (
            <li key={entry.id}><a className="gateway-link" href={entry.url} target="_blank" rel="noopener noreferrer">{entry.title.en}</a></li>
          ))}
        </ul>
        <p><strong>Email:</strong>{" "}<a href={"mailto:" + publicContact}>{publicContact}</a></p>
        <Link className="facet-action" href="/links">Full web presence and publications</Link>
      </section>
    </main>
  );
}
