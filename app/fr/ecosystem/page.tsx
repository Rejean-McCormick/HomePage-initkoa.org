import SiteLink from "@/components/SiteLink";
import { FacetSurface } from "@/app/design/Facet";
import { finalArchitecture } from "@/lib/final-system";
import { currentChainText } from "@/lib/koa-current-architecture";
export const metadata={title:"Architecture de l’écosystème numérique kOA",description:"55 rôles propriétaires, 24 chaînes fonctionnelles et 26 frontières cibles.",alternates:{canonical:"/fr/ecosystem",languages:{fr:"/fr/ecosystem",en:"/ecosystem"}}};
const groups=[
 {title:"Connaissance, sources et sémantique",ids:["FC-01","FC-02","FC-03","FC-04","FC-05","FC-06"]},
 {title:"Décision et travail",ids:["FC-07","FC-08","FC-09"]},
 {title:"Apprendre, créer et transmettre",ids:["FC-10","FC-11","FC-12","FC-13","FC-21"]},
 {title:"Confiance, plateforme et gouvernance",ids:["FC-14","FC-15","FC-16","FC-17","FC-18","FC-19","FC-22","FC-23","FC-24"]},
 {title:"Connaissances médicales",ids:["FC-20"]},
];
export default function EcosystemFR(){return <main lang="fr" className="gateway-subpage not-prose">
 <header className="gateway-heading"><p className="facet-meta"><SiteLink href="/fr">Accueil</SiteLink> · <SiteLink href="/ecosystem" lang="en">English</SiteLink></p><h1>Une architecture de systèmes autonomes</h1><p>Le cycle Connaître → Choisir → Agir → Se souvenir relie les systèmes sans transférer implicitement leurs responsabilités. L’architecture cible est celle du {finalArchitecture.as_of}.</p></header>
 <FacetSurface className="kportfolio-summary"><div><strong>{finalArchitecture.scope.repository_count}</strong><span>rôles propriétaires C0</span></div><div><strong>{finalArchitecture.scope.chain_count}</strong><span>chaînes fonctionnelles</span></div><div><strong>{finalArchitecture.scope.boundary_count}</strong><span>frontières cibles</span></div></FacetSurface>
 <div className="facet-actions"><SiteLink className="facet-action" data-primary href="/fr/portfolio?scope=core">Tous les rôles C0 →</SiteLink><SiteLink className="facet-action" href="/fr/connections">Connexions et Worlds →</SiteLink><SiteLink className="facet-action" href="/go/graph?lang=fr">kOA Graph ↗</SiteLink></div>
 <p className="gateway-note">Il s’agit d’une architecture de conception. Les validations d’un dépôt ou d’un contrat n’attestent pas automatiquement un déploiement global. Le graphe et les connexions conservent leur propre référence figée.</p>
 <section><div className="gateway-heading"><h2>Les 24 chaînes fonctionnelles</h2></div><div className="gateway-transmission">{groups.map(g=><FacetSurface className="gateway-channel" key={g.title}><h3>{g.title}</h3><ul>{g.ids.map(id=><li key={id}><SiteLink className="gateway-link" href={"/fr/ecosystem/functional-chains/"+id}>{id} — {currentChainText(id,"fr").title}</SiteLink></li>)}</ul></FacetSurface>)}</div></section>
 <FacetSurface className="gateway-channel"><h2>Les frontières d’autorité</h2><p>Konnaxion conserve les décisions et la reddition de comptes ; Orgo possède les dossiers et les tâches. Médiathèque préserve les sources, Kristal Framework définit l’identité sémantique ; les projections et publications sont des étapes distinctes. Ékole compose les parcours, tandis que les instances éducatives gardent leur autorité. Klinik reste un prototype sans autorisation clinique.</p><p><a href="https://github.com/Rejean-McCormick/kOA-Digital-Ecosystem">Sources C0 (documentation technique) ↗</a></p></FacetSurface>
 </main>;}
