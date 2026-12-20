import { FacetSurface, FacetTileIcon } from "@/app/design/Facet";
import { Smartphone, ClipboardList, GraduationCap, HeartPulse, Palette, Network } from "lucide-react";
import SiteLink from "@/components/SiteLink";
import { portfolioHref } from "@/lib/koa-portfolio";
import type { Locale } from "@/lib/ksm-world-connections";
const featured=[
 {id:"Kor",Icon:Smartphone,fr:"Les bonnes informations et tâches, au bon moment sur le téléphone.",en:"The right information and tasks at the right moment on your phone."},
 {id:"Katalyse",Icon:Network,fr:"Approfondir une recherche collective et conserver des résultats étayés.",en:"Deepen collective research and preserve evidence-linked results."},
 {id:"Inkuisite",Icon:GraduationCap,fr:"Créer des examens, corriger et fournir une rétroaction utile.",en:"Compose assessments, evaluate answers and offer useful feedback."},
 {id:"KeyFlow",Icon:ClipboardList,fr:"Créer des formulaires réutilisables en plusieurs langues.",en:"Build reusable forms in multiple languages."},
 {id:"Klinik",Icon:HeartPulse,fr:"Explorer le raisonnement clinique dans un prototype d’ingénierie non autorisé pour les soins.",en:"Explore clinical reasoning in an engineering prototype not authorized for patient care."},
 {id:"Iconik",Icon:Palette,fr:"Concevoir, réviser et approuver des ressources visuelles.",en:"Design, review and approve visual assets."},
];
export default function GatewayPortfolio({locale}:{locale:Locale}){
 const fr=locale==="fr";
 return <section className="koa-home-section" aria-labelledby="portfolio-home-title">
  <div className="gateway-heading"><h2 id="portfolio-home-title">{fr?"Des outils qui prennent forme":"Tools taking shape"}</h2><p>{fr?"De l’usage quotidien à la recherche spécialisée, des applications autonomes avec des rôles distincts.":"From everyday use to specialized research, independent applications with distinct roles."}</p></div>
  <div className="kportfolio-featured">{featured.map(({id,Icon,fr:f,en:e})=><FacetSurface key={id} className="gateway-channel"><FacetTileIcon><Icon size={22} aria-hidden="true"/></FacetTileIcon><h3>{id}</h3><p>{fr?f:e}</p><SiteLink className="gateway-link" href={portfolioHref(locale,{q:id})}>{fr?"Découvrir le projet":"Explore the project"} →</SiteLink></FacetSurface>)}</div>
  <div className="facet-actions kportfolio-more"><SiteLink data-primary className="facet-action" href={portfolioHref(locale)}>{fr?"Explorer les 103 projets publics":"Explore 103 public projects"} →</SiteLink><SiteLink className="facet-action" href={locale==="fr"?"/fr/ecosystem":"/ecosystem"}>{fr?"Comprendre l’architecture":"Understand the architecture"} →</SiteLink></div>
 </section>;
}
