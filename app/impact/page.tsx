import type { Metadata } from "next";
import Image from "next/image";
import SiteLink from "@/components/SiteLink";
import { FacetHero, FacetHeroCopy, FacetSurface } from "@/app/design/Facet";
import styles from "./impact.module.css";

export const metadata: Metadata = {
  title: "The kOA Multiplier — From Human Potential to Civilizational Capacity",
  description: "How kOA aims to activate distributed human expertise, compose autonomous collaboration and accumulate the results as reusable collective capacity across organizations.",
  alternates: {
    canonical: "/impact",
    languages: { en: "/impact", fr: "/fr/impact" },
  },
  openGraph: {
    type: "article",
    title: "The kOA Multiplier",
    description: "From Human Potential to Civilizational Capacity",
    url: "/impact",
    locale: "en_CA",
    alternateLocale: ["fr_CA"],
    images: [{ url: "/images/koa-multiplier.png", width: 1672, height: 941, alt: "An illustration of people sharing expertise across connected communities." }],
  },
};

export default function ImpactPage() {
  return (
    <main lang="en" className={`gateway-subpage not-prose ${styles.page}`}>
      <nav aria-label="Page navigation" className={`facet-meta ${styles.breadcrumb}`}>
        <SiteLink href="/">Home</SiteLink><span aria-hidden="true">·</span><SiteLink href="/fr/impact" lang="fr" hrefLang="fr">Français</SiteLink>
      </nav>

      <FacetHero className="gateway-hero" aria-labelledby="impact-title">
        <FacetHeroCopy>
          <h1 className="facet-display" id="impact-title">The kOA Multiplier</h1>
          <p className={styles.subhead}>From Human Potential to Civilizational Capacity</p>
          <p className="facet-lead">Humanity already possesses immense intelligence, experience and creativity. Much of that potential remains invisible, disconnected or lost after use. kOA is designed to make it discoverable, composable and cumulative—without taking power away from the people and institutions that produce it.</p>
          <div className="facet-actions">
            <SiteLink className="facet-action" data-primary href="#multiplier">Discover the mechanism <span aria-hidden="true">↓</span></SiteLink>
            <SiteLink className="facet-action" href="/ecosystem">Explore the architecture <span aria-hidden="true">→</span></SiteLink>
          </div>
        </FacetHeroCopy>
        <figure className={styles.heroImage}>
          <Image src="/images/koa-multiplier.png" width={1672} height={941} sizes="(max-width: 800px) 100vw, 560px" alt="An illustration of diverse groups collaborating and exchanging knowledge across connected communities." priority />
        </figure>
      </FacetHero>

      <section className={styles.section} aria-labelledby="lost-potential">
        <div className="gateway-heading">
          <h2 id="lost-potential">The potential that never becomes reality</h2>
          <p>The objective is not simply to increase the amount of information people receive. It is to reduce two losses that occur before collective action can succeed.</p>
        </div>
        <div className="gateway-pillars">
          <FacetSurface className="gateway-pillar">
            <h3>The recognition wedge</h3>
            <p>Useful expertise exists, but the people who need it cannot identify, reach or recognize it at the right moment. A person’s relevant experience is often more important than their title or visibility.</p>
          </FacetSurface>
          <FacetSurface className="gateway-pillar">
            <h3>The coordination wedge</h3>
            <p>People, knowledge, resources and needs exist, but fail to meet under workable rules and at the right time. The result is value that could have been created but never was.</p>
          </FacetSurface>
        </div>
        <p>Reducing both wedges lets existing human capacity accomplish more—not by extracting more labor, but by enabling better connections and composition.</p>
      </section>

      <section id="multiplier" className={styles.section} aria-labelledby="multiplier-title">
        <div className="gateway-heading">
          <h2 id="multiplier-title">A cumulative multiplier, not just a network</h2>
          <p>The kOA cycle—Know → Choose → Act → Remember—supports three mutually reinforcing mechanisms.</p>
        </div>
        <ol className={styles.loop}>
          <li>
            <strong>01 · Activate</strong>
            <h3>Recognize distributed expertise</h3>
            <p>Make knowledge, capabilities and contributions discoverable and understandable in context, including those outside established institutions.</p>
          </li>
          <li>
            <strong>02 · Compose</strong>
            <h3>Turn expertise into shared action</h3>
            <p>Connect complementary contributions to deliberation, legitimate decisions and accountable work. Cooperation does not require one party to own or control the others.</p>
          </li>
          <li>
            <strong>03 · Accumulate</strong>
            <h3>Make each result reusable</h3>
            <p>Preserve validated findings, methods, decisions and lessons. Transform them into knowledge, tools and learning resources that can support the next group.</p>
          </li>
        </ol>
        <p className={styles.feedback}>The next cycle starts with the knowledge and capabilities produced by the previous one. Each mechanism can strengthen the others over time.</p>
        <p>When separate organizations share reusable results voluntarily, a local gain can become a resource for others. Recognition encourages further contributions; successful collaboration produces new knowledge; training expands the pool of people able to contribute. This is a proposed cumulative effect, not a measured numerical multiplier.</p>
      </section>

      <FacetSurface className={`gateway-channel ${styles.section}`} aria-labelledby="example-title">
        <h2 id="example-title">One contribution, many possible beneficiaries</h2>
        <p>Imagine a retired electromechanical technician in a small Québec town who notices a recurring equipment failure. Elsewhere, an engineering team is investigating a similar problem, a cooperative needs a reliable repair, and a vocational school wants a relevant teaching example. They do not yet know about one another.</p>
        <ol className={styles.sequence}>
          <li>Her account is recorded. <SiteLink href="/technology/sentient">SenTient</SiteLink> could propose a semantic structure, preserving unanswered questions; a <SiteLink href="/technology/kristal">Kristal</SiteLink> carries provenance and validation status.</li>
          <li>Relevant practitioners discover the contribution, review it and test a possible solution. Supported multilingual representations can help bridge language barriers.</li>
          <li>Konnaxion could record a governed decision; Orgo could coordinate tests, tasks and closure in the organizations involved.</li>
          <li>The verified result becomes a reusable resource for maintenance teams, other cooperatives and educational programmes, with its scope and limitations attached.</li>
        </ol>
        <p>A contribution that might have remained local can become shared capacity. This is a hypothetical illustration of the intended workflow, not a reported deployment.</p>
      </FacetSurface>

      <section className={styles.section} aria-labelledby="conditions-title">
        <div className="gateway-heading">
          <h2 id="conditions-title">Designed to cross the usual barriers</h2>
          <p>Several elements of kOA matter together because the multiplier depends on who can participate, what can be reused and who retains authority.</p>
        </div>
        <div className="gateway-pillars">
          <FacetSurface className="gateway-pillar">
            <h3>Beyond language barriers</h3>
            <p>SenTient explores the extraction of candidate semantic structures from expression. Kristal preserves knowledge identity, sources, uncertainty and validation scope. SemantiK Architect explores realization in supported languages. Translation does not remove the need for human interpretation or validation.</p>
            <SiteLink className="gateway-link" href="/topics/multilingual-knowledge">Multilingual knowledge <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
          <FacetSurface className="gateway-pillar">
            <h3>Local autonomy and low overhead</h3>
            <p>Text-centered portable artifacts, modular deployment, offline-capable core operation and optional AI assistance are intended to reduce infrastructure requirements and dependence on a central service. Free access, reproducible deterministic components and local replication lower barriers; actual operating, security and integration costs depend on each deployment.</p>
            <SiteLink className="gateway-link" href="/topics/digital-autonomy">Digital autonomy <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
          <FacetSurface className="gateway-pillar">
            <h3>Education turns results into capability</h3>
            <p>Ékole and the learning ecosystem help transform knowledge and practical experience into learning pathways. As more people understand, use and teach what has been learned, the pool of usable human expertise can grow.</p>
            <SiteLink className="gateway-link" href="/learning-and-culture">Learning and cultural transmission <span aria-hidden="true">→</span></SiteLink>
            <SiteLink className="gateway-link" href="https://uckk.org/">King Klown Univers-City <span aria-hidden="true">↗</span></SiteLink>
          </FacetSurface>
          <FacetSurface className="gateway-pillar">
            <h3>Governance without domination</h3>
            <p>EkoH is designed to recognize expertise in context. SmartVote explores how to make relevant expertise visible alongside equal baseline participation, rather than replacing legitimate authority with a universal score. Independent governance centers can cooperate or federate voluntarily while retaining their own rules, responsibilities and right of exit.</p>
            <SiteLink className="gateway-link" href="/topics/democratic-expertise">Democratic expertise <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="scale-title">
        <div className="gateway-heading">
          <h2 id="scale-title">Why the effect could reach civilization itself</h2>
          <p>Nearly every human organization depends on knowing, choosing, acting and remembering. Improvements in these shared functions could compound across distinct domains rather than remain confined to a single application.</p>
        </div>
        <div className="gateway-contexts">
          <div>
            <h3>Public institutions</h3>
            <p>More discoverable expertise and traceable public deliberation could support better-informed decisions and stronger accountability. If participation is broad and expert deliberation earns public trust, governments could find it politically harder to disregard well-founded recommendations without explanation. Following them could also give decision-makers a transparent basis for defending their choices. Elected and legitimate authorities remain responsible for choices and their implementation.</p>
          </div>
          <div>
            <h3>Enterprises and cooperatives</h3>
            <p>Skills, decisions and lessons could connect across teams, reduce duplicated work and improve continuity even as personnel change.</p>
          </div>
          <div>
            <h3>Research and education</h3>
            <p>Sources, methods and validated findings could become more portable and accessible, making each contribution easier to examine, teach and build upon.</p>
          </div>
          <div>
            <h3>Communities and humanitarian networks</h3>
            <p>Local capabilities could be mobilized around shared needs, with participants able to cooperate across language, geography and infrastructure constraints.</p>
          </div>
        </div>
        <p className={styles.feedback}>The ambition is civilizational coherence without uniformity: increasing collective power without diminishing individual freedom or organizational autonomy.</p>
      </section>

      <FacetSurface className={`gateway-channel ${styles.section}`} aria-labelledby="evidence-title">
        <h2 id="evidence-title">From potential to evidence</h2>
        <p>The civilizational proposition is a research hypothesis. It depends on real adoption, reliable recognition of expertise, fair governance, accessible interfaces and demonstrable results. Engineering qualifications for a component or functional chain establish only the scope that was tested—not proof of ecosystem-wide effectiveness.</p>
        <p>Useful pilot measures include whether relevant expertise becomes easier to find, whether decisions reach accountable execution, whether validated results are reused and whether knowledge remains accessible across organizations and languages without compromising autonomy.</p>
        <div className="facet-actions">
          <SiteLink className="facet-action" data-primary href="/research">Cumulative Human Capacity Research Programme <span aria-hidden="true">→</span></SiteLink>
          <SiteLink className="facet-action" href="/evidence">Evidence and documentation <span aria-hidden="true">→</span></SiteLink>
        </div>
      </FacetSurface>
    </main>
  );
}
