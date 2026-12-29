import type { Metadata } from "next";
import Image from "next/image";
import SiteLink from "@/components/SiteLink";
import { FacetHero, FacetHeroCopy, FacetSurface } from "@/app/design/Facet";
import styles from "@/app/impact/impact.module.css";

export const metadata: Metadata = {
  title: "L’effet multiplicateur de kOA — Du potentiel humain à la capacité civilisationnelle",
  description: "Comment kOA vise à mobiliser l’expertise humaine distribuée, à composer des collaborations autonomes et à accumuler leurs résultats en capacité collective réutilisable entre les organisations.",
  alternates: {
    canonical: "/fr/impact",
    languages: { en: "/impact", fr: "/fr/impact" },
  },
  openGraph: {
    type: "article",
    title: "L’effet multiplicateur de kOA",
    description: "Du potentiel humain à la capacité civilisationnelle",
    url: "/fr/impact",
    locale: "fr_CA",
    alternateLocale: ["en_CA"],
    images: [{ url: "/images/koa-multiplier.png", width: 1672, height: 941, alt: "Une illustration de personnes échangeant leur expertise entre des communautés reliées." }],
  },
};

export default function ImpactPageFR() {
  return (
    <main lang="fr" className={`gateway-subpage not-prose ${styles.page}`}>
      <nav aria-label="Navigation de la page" className={`facet-meta ${styles.breadcrumb}`}>
        <SiteLink href="/fr">Accueil</SiteLink><span aria-hidden="true">·</span><SiteLink href="/impact" lang="en" hrefLang="en">English</SiteLink>
      </nav>

      <FacetHero className="gateway-hero" aria-labelledby="impact-title">
        <FacetHeroCopy>
          <h1 className="facet-display" id="impact-title">L’effet multiplicateur de kOA</h1>
          <p className={styles.subhead}>Du potentiel humain à la capacité civilisationnelle</p>
          <p className="facet-lead">L’humanité possède déjà une immense intelligence, une expérience et une créativité considérables. Une grande partie de ce potentiel reste invisible, isolée ou se perd après usage. kOA est conçu pour le rendre repérable, combinable et cumulatif, sans retirer de pouvoir aux personnes et aux institutions qui le produisent.</p>
          <div className="facet-actions">
            <SiteLink className="facet-action" data-primary href="#multiplier">Découvrir le mécanisme <span aria-hidden="true">↓</span></SiteLink>
            <SiteLink className="facet-action" href="/fr/ecosystem">Explorer l’architecture <span aria-hidden="true">→</span></SiteLink>
          </div>
        </FacetHeroCopy>
        <figure className={styles.heroImage}>
          <Image src="/images/koa-multiplier.png" width={1672} height={941} sizes="(max-width: 800px) 100vw, 560px" alt="Une illustration de groupes diversifiés qui collaborent et échangent des connaissances entre des communautés reliées." priority />
        </figure>
      </FacetHero>

      <section className={styles.section} aria-labelledby="lost-potential">
        <div className="gateway-heading">
          <h2 id="lost-potential">Le potentiel qui ne se réalise jamais</h2>
          <p>L’objectif n’est pas simplement d’accroître le volume d’information disponible. Il est de réduire deux pertes qui surviennent avant même que l’action collective puisse aboutir.</p>
        </div>
        <div className="gateway-pillars">
          <FacetSurface className="gateway-pillar">
            <h3>L’écart de reconnaissance</h3>
            <p>Une expertise utile existe, mais ceux qui en ont besoin ne savent pas la repérer, y accéder ou la reconnaître au bon moment. L’expérience pertinente d’une personne compte souvent davantage que son titre ou sa visibilité.</p>
          </FacetSurface>
          <FacetSurface className="gateway-pillar">
            <h3>L’écart de coordination</h3>
            <p>Les personnes, les connaissances, les ressources et les besoins existent, mais ne se rencontrent pas au bon moment, selon des règles de collaboration viables. Il en résulte une valeur qui aurait pu être créée mais qui ne l’a jamais été.</p>
          </FacetSurface>
        </div>
        <p>Réduire conjointement ces deux écarts permet au potentiel humain existant de produire davantage, non par une intensification du travail, mais par de meilleures connexions et combinaisons de capacités.</p>
      </section>

      <section id="multiplier" className={styles.section} aria-labelledby="multiplier-title">
        <div className="gateway-heading">
          <h2 id="multiplier-title">Un multiplicateur cumulatif, pas un simple réseau</h2>
          <p>Le cycle kOA — Connaître → Choisir → Agir → Se souvenir — soutient trois mécanismes qui se renforcent mutuellement.</p>
        </div>
        <ol className={styles.loop}>
          <li>
            <strong>01 · Activer</strong>
            <h3>Reconnaître l’expertise distribuée</h3>
            <p>Rendre les connaissances, capacités et contributions repérables et compréhensibles dans leur contexte, y compris hors des institutions établies.</p>
          </li>
          <li>
            <strong>02 · Composer</strong>
            <h3>Transformer l’expertise en action commune</h3>
            <p>Relier les contributions complémentaires à une délibération, à des décisions légitimes et à un travail dont on peut rendre compte. La coopération ne suppose pas qu'une partie contrôle les autres.</p>
          </li>
          <li>
            <strong>03 · Accumuler</strong>
            <h3>Rendre chaque résultat réutilisable</h3>
            <p>Préserver les résultats validés, les méthodes, les décisions et les apprentissages. Les transformer en connaissances, outils et ressources de formation pour les groupes suivants.</p>
          </li>
        </ol>
        <p className={styles.feedback}>Le cycle suivant commence avec les connaissances et les capacités produites par le précédent. Chaque mécanisme peut renforcer les autres dans le temps.</p>
        <p>Lorsque des organisations autonomes partagent volontairement des résultats réutilisables, un gain local peut devenir une ressource pour d’autres. La reconnaissance encourage de nouvelles contributions; les collaborations réussies produisent de nouvelles connaissances; la formation élargit le bassin de personnes capables de contribuer. Il s’agit d’un effet cumulatif proposé, non d’un coefficient multiplicateur mesuré.</p>
      </section>

      <FacetSurface className={`gateway-channel ${styles.section}`} aria-labelledby="example-title">
        <h2 id="example-title">Une contribution, plusieurs bénéficiaires possibles</h2>
        <p>Imaginons une technicienne en électromécanique à la retraite, dans une petite ville du Québec, qui observe une panne récurrente. Ailleurs, une équipe d’ingénierie étudie un problème similaire, une coopérative cherche une réparation fiable et une école professionnelle souhaite un cas pratique pertinent. Ces personnes ne se connaissent pas encore.</p>
        <ol className={styles.sequence}>
          <li>Son témoignage est consigné. <SiteLink href="/technology/sentient" hrefLang="en">SenTient (EN)</SiteLink> pourrait en proposer une structure sémantique en préservant les questions ouvertes; un <SiteLink href="/technology/kristal" hrefLang="en">Kristal (EN)</SiteLink> conserve la provenance et l’état de validation.</li>
          <li>Les praticiens concernés découvrent cette contribution, l’examinent et testent une solution possible. Les représentations dans les langues prises en charge peuvent faciliter les échanges.</li>
          <li>Konnaxion pourrait consigner une décision gouvernée; Orgo pourrait coordonner les essais, les tâches et leur clôture dans les organisations concernées.</li>
          <li>Le résultat vérifié devient une ressource réutilisable pour les équipes de maintenance, d’autres coopératives et des programmes de formation, avec son périmètre et ses limites.</li>
        </ol>
        <p>Une contribution qui aurait pu rester locale devient potentiellement une capacité partagée. Ce scénario hypothétique illustre le fonctionnement visé; il ne constitue pas un déploiement attesté.</p>
      </FacetSurface>

      <section className={styles.section} aria-labelledby="conditions-title">
        <div className="gateway-heading">
          <h2 id="conditions-title">Franchir les barrières habituelles</h2>
          <p>Plusieurs composantes de kOA prennent leur sens ensemble, car l’effet multiplicateur dépend de qui peut participer, de ce qui peut être réutilisé et de qui conserve son autorité.</p>
        </div>
        <div className="gateway-pillars">
          <FacetSurface className="gateway-pillar">
            <h3>Au-delà des barrières linguistiques</h3>
            <p>SenTient explore l’extraction de structures sémantiques candidates à partir d’expressions. Kristal préserve l’identité des connaissances, leurs sources, leur incertitude et leur portée de validation. SemantiK Architect explore leur expression dans les langues prises en charge. La traduction ne supprime pas le besoin d’interprétation et de validation humaines.</p>
            <SiteLink className="gateway-link" href="/fr/topics/multilingual-knowledge">Connaissances multilingues <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
          <FacetSurface className="gateway-pillar">
            <h3>Autonomie locale et faibles coûts</h3>
            <p>Des artefacts textuels et portables, un déploiement modulaire, un fonctionnement de base hors ligne et une assistance IA facultative visent à limiter les besoins en infrastructure et la dépendance à un service central. L’accès gratuit, les composants déterministes reproductibles et la réplication locale abaissent les barrières; les coûts d’exploitation, de sécurité et d’intégration dépendent de chaque déploiement.</p>
            <SiteLink className="gateway-link" href="/fr/topics/digital-autonomy">Autonomie numérique <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
          <FacetSurface className="gateway-pillar">
            <h3>La formation transforme les résultats en capacités</h3>
            <p>Ékole et l’écosystème éducatif contribuent à transformer les connaissances et l’expérience pratique en parcours d’apprentissage. Plus les personnes comprennent, utilisent et transmettent ces acquis, plus le bassin d’expertise humaine mobilisable peut croître.</p>
            <SiteLink className="gateway-link" href="/fr/topics/learning-cultural-transmission">Apprentissage et transmission culturelle <span aria-hidden="true">→</span></SiteLink>
            <SiteLink className="gateway-link" href="https://uckk.org/">King Klown Univers-City <span aria-hidden="true">↗</span></SiteLink>
          </FacetSurface>
          <FacetSurface className="gateway-pillar">
            <h3>Une gouvernance sans domination</h3>
            <p>EkoH est conçu pour reconnaître l’expertise en contexte. SmartVote explore la possibilité de rendre l’expertise pertinente visible, en complément d’une participation de base égale, sans substituer un score universel à l’autorité légitime. Des centres de gouvernance indépendants peuvent coopérer ou se fédérer volontairement tout en conservant leurs règles, leurs responsabilités et leur droit de retrait.</p>
            <SiteLink className="gateway-link" href="/fr/topics/democratic-expertise">Expertise démocratique <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="scale-title">
        <div className="gateway-heading">
          <h2 id="scale-title">Pourquoi la portée pourrait être civilisationnelle</h2>
          <p>Presque toutes les organisations humaines doivent connaître, choisir, agir et se souvenir. Une amélioration de ces fonctions communes pourrait se cumuler entre des domaines distincts, plutôt que de rester confinée à une application.</p>
        </div>
        <div className="gateway-contexts">
          <div>
            <h3>Institutions publiques</h3>
            <p>Une expertise plus facile à repérer et une délibération publique traçable pourraient favoriser des décisions mieux éclairées et une reddition de comptes renforcée. Si la participation est élevée et que la délibération experte gagne la confiance de la population, il pourrait devenir politiquement difficile pour un gouvernement d’écarter des recommandations bien fondées sans les justifier. Les suivre lui donnerait aussi une base transparente pour défendre ses décisions. Les autorités élues et légitimes restent responsables des choix et de leur mise en œuvre.</p>
          </div>
          <div>
            <h3>Entreprises et coopératives</h3>
            <p>Les compétences, les décisions et les apprentissages pourraient circuler entre équipes, réduire le travail redondant et améliorer la continuité malgré les changements de personnel.</p>
          </div>
          <div>
            <h3>Recherche et éducation</h3>
            <p>Les sources, les méthodes et les résultats validés pourraient devenir plus portables et accessibles, facilitant l’examen, l’enseignement et le développement de chaque contribution.</p>
          </div>
          <div>
            <h3>Communautés et réseaux humanitaires</h3>
            <p>Les capacités locales pourraient être mobilisées autour de besoins communs, en permettant aux participants de coopérer malgré les contraintes de langue, de géographie et d’infrastructure.</p>
          </div>
        </div>
        <p className={styles.feedback}>L’ambition est une cohérence civilisationnelle sans uniformité : augmenter la puissance collective sans diminuer la liberté individuelle ni l’autonomie organisationnelle.</p>
      </section>

      <FacetSurface className={`gateway-channel ${styles.section}`} aria-labelledby="evidence-title">
        <h2 id="evidence-title">Du potentiel à la preuve</h2>
        <p>La proposition civilisationnelle est une hypothèse de recherche. Elle dépend de l’adoption réelle, de la fiabilité de la reconnaissance des compétences, d’une gouvernance équitable, d’interfaces accessibles et de résultats démontrables. Les qualifications techniques d’un composant ou d’une chaîne fonctionnelle établissent uniquement ce qui a été testé, non l’efficacité de l’ensemble de l’écosystème.</p>
        <p>Les projets pilotes pourraient notamment mesurer la facilité de repérer l’expertise pertinente, le passage des décisions à l’action traçable, la réutilisation des résultats validés et l’accessibilité des connaissances entre les organisations et les langues sans compromettre leur autonomie.</p>
        <div className="facet-actions">
          <SiteLink className="facet-action" data-primary href="/research" hrefLang="en">Programme de recherche sur la capacité humaine cumulative (EN) <span aria-hidden="true">→</span></SiteLink>
          <SiteLink className="facet-action" href="/evidence" hrefLang="en">Éléments de preuve et documentation (EN) <span aria-hidden="true">→</span></SiteLink>
        </div>
      </FacetSurface>
    </main>
  );
}
