import { FacetSurface } from "@/app/design/Facet";
import PortfolioExplorer from "@/components/PortfolioExplorer";
import { portfolio, portfolioHref } from "@/lib/koa-portfolio";
import { directoryHref, type Locale } from "@/lib/ksm-world-connections";
type Filters={q?:string;scope?:string;group?:string};
export default function PortfolioPage({locale,filters}:{locale:Locale;filters?:Filters}){
 const fr=locale==="fr";
 const count=(s:string)=>portfolio.entries.filter(e=>e.scope===s).length;
 return <main className="koa-connections-page not-prose kportfolio-page" lang={locale}>
  <header className="koa-connections-intro"><p className="facet-meta"><a href={locale==="fr"?"/fr":"/"}>{fr?"Accueil":"Home"}</a> / kOA</p><h1>{fr?"Atlas des systèmes et projets":"Systems and projects atlas"}</h1><p>{fr?"Trouver le système qui répond à un besoin, comprendre son rôle et accéder à ses sources. L’architecture cible est distinguée des projets indépendants, des outils d’observation et des références historiques.":"Find the system relevant to a need, understand its role and reach its source. Target architecture is distinguished from independent projects, observation tools and historical references."}</p>
  <nav className="facet-actions"><a className="facet-action" data-primary href={directoryHref(locale,{type:"worlds"})}>{fr?"Explorer les 13 Worlds":"Explore the 13 Worlds"} →</a><a className="facet-action" href={directoryHref(locale)}>{fr?"Connexions":"Connections"} →</a><a className="facet-action" href={"/go/graph?lang="+locale}>kOA Graph ↗</a><a className="facet-action" href={portfolioHref(fr?"en":"fr")} lang={fr?"en":"fr"}>{fr?"English":"Français"}</a></nav></header>
  <FacetSurface className="kportfolio-summary">
   <div><strong>{portfolio.entries.length}</strong><span>{fr?"projets publics répertoriés":"public projects listed"}</span></div>
   <div><strong>{count("core")}</strong><span>{fr?"rôles C0":"C0 roles"}</span></div>
   <div><strong>{count("companion")}</strong><span>{fr?"outils compagnons":"companion tools"}</span></div>
   <div><strong>{portfolio.entries.length-count("core")-count("companion")}</strong><span>{fr?"autres références publiques":"other public references"}</span></div>
  </FacetSurface>
  <p className="kportfolio-note">{fr?"Atlas public daté du 16 décembre 2026 ; architecture C0 du 3 décembre 2026. Une inscription, un dépôt de code ou un rôle cible ne constituent pas une preuve de déploiement.":"Public atlas dated December 16, 2026; C0 architecture dated December 3, 2026. A listing, code repository or target role is not deployment evidence."}</p>
  <PortfolioExplorer locale={locale} initialQuery={typeof filters?.q==="string"?filters.q:""} initialScope={typeof filters?.scope==="string"?filters.scope:""} initialGroup={typeof filters?.group==="string"?filters.group:""}/>
  <footer className="koa-connections-footer"><a href={portfolio.source.profile}>{fr?"Atlas GitHub de référence":"Source GitHub atlas"} ↗</a><a href={portfolio.source.architecture}>{fr?"Architecture C0":"C0 architecture"} ↗</a><a href="/data/koa-portfolio.v1.json">{fr?"Registre JSON":"JSON registry"}</a></footer>
 </main>;
}
