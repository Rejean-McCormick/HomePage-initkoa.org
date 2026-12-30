import { FacetHero, FacetHeroCopy, FacetEyebrow, FacetTileIcon, FacetSurface } from "@/app/design/Facet";
import SiteLink from "@/components/SiteLink";
import KsmWorldHighlights from "@/components/KsmWorldHighlights";
import GatewayPortfolio from "@/components/GatewayPortfolio";
import impactStyles from "@/components/HomeImpactTeaser.module.css";
import { KING_KLOWN_SHOWCASE_URL } from "@/lib/site-navigation";
import { BookOpen, Gem, Workflow, ShieldCheck, WifiOff, Users, Cpu, GraduationCap, Building2, Globe, Layers } from "lucide-react";

export const metadata={
 title:"kOA — La connaissance en commun",description:"Découvrir l’écosystème numérique kOA, ses usages et l’ensemble de l’initiative.",
 alternates:{canonical:"/fr",languages:{fr:"/fr",en:"/"}},
};
export default function FrenchOverview(){
 return <main lang="fr" className="koa-home koa-public-gateway not-prose">
  <FacetHero className="gateway-hero" aria-labelledby="home-title">
   <FacetHeroCopy><FacetEyebrow>L’initiative kOA</FacetEyebrow><h1 id="home-title" className="facet-display">La connaissance en commun.</h1><p className="gateway-subtitle">kOA Digital Ecosystem</p><p className="facet-lead">Une infrastructure sociotechnique apolitique, modulaire, multilingue et polycentrique conçue pour accroître notre capacité collective tout en préservant la liberté individuelle et l’autonomie des organisations.</p><div className="facet-actions"><SiteLink className="facet-action" data-primary href="/fr/ecosystem">Explorer l’écosystème →</SiteLink><a href="#capabilities" className="facet-action">Comment ça fonctionne ↓</a></div><p className="gateway-independence"><ShieldCheck size={19} aria-hidden="true"/><span><strong>Ce n’est pas une IA.</strong> Le cœur est conçu pour fonctionner sans IA, avec des déploiements locaux, hors ligne selon les composants, et sous autorité humaine.</span></p></FacetHeroCopy>
   <div className="gateway-loop" aria-labelledby="loop-title"><div className="gateway-loop-heading"><FacetEyebrow>Le cycle de la capacité collective</FacetEyebrow><h2 id="loop-title">De la compréhension à l’action.</h2></div>
    <ol className="gateway-loop-list">
     <li><FacetTileIcon><Gem size={23} aria-hidden="true"/></FacetTileIcon><div><strong>Connaître.</strong><p>Expliciter les sources, le contexte et l’incertitude.</p></div></li>
     <li><FacetTileIcon><Users size={23} aria-hidden="true"/></FacetTileIcon><div><strong>Choisir.</strong><p>Délibérer et décider selon des règles visibles.</p></div></li>
     <li><FacetTileIcon><Workflow size={23} aria-hidden="true"/></FacetTileIcon><div><strong>Agir.</strong><p>Coordonner les responsabilités, les tâches et les résultats.</p></div></li>
     <li><FacetTileIcon><BookOpen size={23} aria-hidden="true"/></FacetTileIcon><div><strong>Se souvenir.</strong><p>Conserver ce qui a été fait et ce qu’on a appris.</p></div></li>
    </ol><p className="gateway-loop-return">↺ Ce que nous apprenons éclaire le cycle suivant.</p></div>
  </FacetHero>
  <FacetSurface id="multiplier" className="gateway-applications" lang="fr" aria-labelledby="multiplier-title">
   <div className="gateway-heading">
    <h2 id="multiplier-title">L’effet multiplicateur de kOA</h2>
    <p>L’expertise humaine est déjà répartie entre les organisations et les communautés. kOA est conçu pour la rendre accessible, combiner des contributions complémentaires et réutiliser les acquis, afin que chaque cycle renforce le suivant. À grande échelle, cette dynamique pourrait multiplier la capacité collective de l’humanité.</p>
   </div>
   <ol className={impactStyles.stages} role="list">
    <li className="gateway-channel"><h3>Activer</h3><p>Mobiliser les compétences pertinentes, souvent méconnues, là où elles peuvent faire une différence.</p></li>
    <li className="gateway-channel"><h3>Composer</h3><p>Relier les connaissances et les contributions de personnes et d’organisations, par-delà les langues, sans centraliser l’autorité.</p></li>
    <li className="gateway-channel"><h3>Accumuler</h3><p>Préserver les résultats, leur statut de validation et les enseignements pour que les efforts futurs bénéficient des acquis.</p></li>
   </ol>
   <div className="facet-actions">
    <SiteLink className="facet-action" data-primary href="/fr/impact">Explorer son impact potentiel <span aria-hidden="true">→</span></SiteLink>
   </div>
  </FacetSurface>
  <KsmWorldHighlights locale="fr"/>
  <GatewayPortfolio locale="fr"/>
  <section id="capabilities" className="koa-home-section" aria-labelledby="capabilities-title">
   <div className="gateway-heading"><h2 id="capabilities-title">Quatre capacités complémentaires</h2><p>La mémoire les relie ; les infrastructures les soutiennent.</p></div>
   <div className="gateway-pillars">
    <FacetSurface id="understand" className="gateway-pillar"><FacetTileIcon><Gem size={24} aria-hidden="true"/></FacetTileIcon><h3>Structurer la connaissance</h3><p>Préserver les sources, les relations, les incertitudes et les corrections avec les connaissances, pour pouvoir les examiner et les réutiliser.</p><p className="gateway-systems">Kristal · Skope · Médiathèque · Konstellation</p><SiteLink href="/fr/portfolio?group=knowledge" className="gateway-link">Explorer les systèmes →</SiteLink></FacetSurface>
    <FacetSurface id="choose" className="gateway-pillar"><FacetTileIcon><Users size={24} aria-hidden="true"/></FacetTileIcon><h3>Délibérer et choisir</h3><p>Faire émerger les expertises et confronter des perspectives selon des règles transparentes, sans remplacer la décision humaine légitime.</p><p className="gateway-systems">Konnaxion · ethiKos · EkoH · SmartVote</p><SiteLink href="/fr/ecosystem/functional-chains/FC-07" className="gateway-link">Décision collective →</SiteLink></FacetSurface>
    <FacetSurface id="act" className="gateway-pillar"><FacetTileIcon><Workflow size={24} aria-hidden="true"/></FacetTileIcon><h3>Organiser et agir</h3><p>Transformer les décisions en responsabilités et en tâches, suivre les résultats et gérer les imprévus sans effacer la mémoire du travail.</p><p className="gateway-systems">Orgo · Interaction Kernel · Kor</p><SiteLink id="respond" href="/fr/ecosystem/functional-chains/FC-08" className="gateway-link">Coordination opérationnelle →</SiteLink></FacetSurface>
    <FacetSurface id="publish" className="gateway-pillar"><FacetTileIcon><GraduationCap size={24} aria-hidden="true"/></FacetTileIcon><h3>Apprendre et transmettre</h3><p>Donner aux connaissances des formes accessibles pour apprendre, enseigner, créer et publier en plusieurs langues.</p><p className="gateway-systems">Ékole · SemantiK Architect · Spek · BoKristal</p><SiteLink id="learn" href="/fr/portfolio?group=transmission" className="gateway-link">Systèmes de transmission →</SiteLink></FacetSurface>
   </div>
  </section>
  <FacetSurface id="autonomy" className="gateway-autonomy" aria-labelledby="autonomy-title"><div className="gateway-heading"><h2 id="autonomy-title">Autonomie et autorité humaine.</h2><p>Les modèles d’IA peuvent assister les personnes, mais ils ne sont pas la source de vérité ni l’autorité du système.</p></div>
   <div className="gateway-principles">
    <div><Cpu size={22} aria-hidden="true"/><h3>Indépendance de l’IA</h3><p>Des structures et des règles utilisables sans modèle génératif.</p></div>
    <div><WifiOff size={22} aria-hidden="true"/><h3>Local et hors ligne</h3><p>Capacité selon le composant, la version et le profil de déploiement.</p></div>
    <div><ShieldCheck size={22} aria-hidden="true"/><h3>Autorité humaine</h3><p>Les permissions et les décisions restent sous la responsabilité de leurs propriétaires.</p></div>
    <div><Layers size={22} aria-hidden="true"/><h3>Modulaire et portable</h3><p>Des interfaces partagées, des états séparés et des connaissances réutilisables.</p></div>
   </div><p className="gateway-note"><SiteLink href="/go/validations?lang=fr">Consulter les observations et validations →</SiteLink></p>
  </FacetSurface>
  <FacetSurface id="applications" className="gateway-applications" aria-labelledby="applications-title"><div className="gateway-heading"><h2 id="applications-title">Des contextes différents, des principes communs.</h2><p>Découvrir des scénarios concrets, sans confondre simulation et déploiement institutionnel.</p></div>
   <div className="gateway-contexts"><div><Users size={22} aria-hidden="true"/><h3>Communautés</h3><p>Agir autour d’objectifs communs et transmettre l’expérience.</p></div><div><Building2 size={22} aria-hidden="true"/><h3>Organisations</h3><p>Coordonner les responsabilités et préserver l’expertise.</p></div><div><Workflow size={22} aria-hidden="true"/><h3>Recherche et institutions</h3><p>Relier sources, décisions, résultats et mémoire.</p></div><div><Globe size={22} aria-hidden="true"/><h3>Éducation et culture</h3><p>Faciliter la participation, l’apprentissage et la création.</p></div></div>
   <div className="facet-actions">
    <SiteLink id="create" className="facet-action" data-primary href="/fr/connections?type=worlds">Voir la mosaïque des 13 Worlds →</SiteLink>
    <SiteLink className="facet-action" href={KING_KLOWN_SHOWCASE_URL}>Découvrir kOA avec King Klown <span aria-hidden="true">↗</span></SiteLink>
    <SiteLink className="facet-action" href="/fr/connections">Connexions</SiteLink>
   </div>
   <details id="exemple" className="gateway-example"><summary>Exemple : un jardin de quartier</summary><p>Des voisins comparent leurs observations du terrain et la proposition d’un jardin. Les relevés, leurs sources et la question de l’humidité en août restent consultables dans un Kristal. La décision et les tâches sont distinguées.</p></details>
  </FacetSurface>
  <section className="koa-home-section" aria-labelledby="initiative-title"><div className="gateway-heading"><h2 id="initiative-title">L’initiative au-delà de la technologie</h2><p>Recherche, propositions institutionnelles, création et infrastructures.</p></div><div className="gateway-branches">
   <SiteLink className="facet-destination" href="/fr/ecosystem"><h3>Écosystème numérique</h3><p>Architecture et responsabilités.</p><span className="facet-destination-foot">Explorer →</span></SiteLink>
   <SiteLink className="facet-destination" href="/initiatives#politics"><h3>Initiatives politiques</h3><p>Gouvernance et propositions civiques.</p><span className="facet-destination-foot">Documentation (EN) →</span></SiteLink>
   <SiteLink className="facet-destination" href="/learning-and-culture#kreature"><h3>Univers King Klown</h3><p>Récits, culture et création.</p><span className="facet-destination-foot">Documentation (EN) →</span></SiteLink>
   <SiteLink className="facet-destination" href="/infrastructures"><h3>Infrastructures</h3><p>Calcul, territoire et énergie.</p><span className="facet-destination-foot">Documentation (EN) →</span></SiteLink>
  </div></section>
  <FacetSurface className="gateway-evidence"><div className="gateway-heading"><h2>Vérifier plutôt que supposer.</h2><p>Des preuves datées, limitées à leur périmètre, et des documents attribués à leurs propriétaires.</p></div><div className="facet-actions"><SiteLink className="facet-action" data-primary href="/go/graph?lang=fr">kOA Graph ↗</SiteLink><SiteLink className="facet-action" href="/fr/portfolio">Atlas complet</SiteLink><SiteLink className="facet-action" href="/reading">Bibliothèque de lecture</SiteLink></div><p className="gateway-note">Les pages et documents non encore traduits restent disponibles dans leur langue d’origine.</p></FacetSurface>
 </main>;
}
