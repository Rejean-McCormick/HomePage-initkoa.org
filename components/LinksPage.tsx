import Link from "next/link";
import { ArrowUpRight, Mail, Search } from "lucide-react";
import published from "@/public/data/initkoa-links.v1.json";
import { FacetSurface } from "@/app/design/Facet";
import type { Locale } from "@/lib/ksm-world-connections";
type Filters={q?:string;category?:string};
const fold=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function LinksPage({locale,filters}:{locale:Locale;filters?:Filters}){
 const fr=locale==="fr", route=fr?"/fr/links":"/links";
 const q=typeof filters?.q==="string"?filters.q.slice(0,180):"";
 const category=published.categories.some(c=>c.id===filters?.category)?filters!.category!:"";
 const terms=fold(q.trim()).split(/\s+/).filter(Boolean);
 const groups=published.categories.map(c=>({...c,items:published.entries.filter(e=>e.category===c.id&&(!category||category===c.id)&&terms.every(t=>fold([e.title.fr,e.title.en,e.note.fr,e.note.en,e.url,c.fr,c.en].join(" ")).includes(t)))})).filter(g=>g.items.length);
 const count=groups.reduce((n,g)=>n+g.items.length,0);
 const switchUrl=(fr?"/links":"/fr/links")+"?"+new URLSearchParams({...(q?{q}:{}),...(category?{category}:{})}).toString();
 const local=(p:string)=>(fr?"/fr":"")+p;
 return <main lang={locale} className="koa-connections-page not-prose klinks-page" data-koa-links="v1">
  <header className="koa-connections-intro">
   <p className="facet-meta"><a href={fr?"/fr":"/"}>{fr?"Accueil":"Home"}</a> / kOA</p>
   <h1>{fr?"Liens et publications":"Links and publications"}</h1>
   <p>{fr?"Retrouver les profils officiels, les publications, les chaînes et les références publiques de l’initiative kOA.":"Find the official profiles, publications, channels and public references of the kOA Initiative."}</p>
   <div className="facet-actions">
    <a className="facet-action" data-primary href={"mailto:"+published.contact}><Mail size={17} aria-hidden="true"/>{fr?"Contacter l’architecte":"Contact the architect"}</a>
    <a className="facet-action" href={switchUrl} lang={fr?"en":"fr"}>{fr?"English":"Français"}</a>
   </div>
  </header>
  <nav className="klinks-destinations" aria-label={fr?"Explorer l’écosystème":"Explore the ecosystem"}>
    <Link className="facet-destination" href={local("/about")}><strong>Réjean McCormick</strong><span>{fr?"Identité et domaines de travail":"Identity and areas of work"} →</span></Link>
    <a className="facet-destination" href={local("/portfolio")}><strong>{fr?"Atlas des projets":"Project atlas"}</strong><span>{fr?"Systèmes et dépôts publics":"Systems and public repositories"} →</span></a>
    <a className="facet-destination" href={local("/connections")}><strong>{fr?"Connexions":"Connections"}</strong><span>{fr?"13 Worlds et architecture":"13 Worlds and architecture"} →</span></a>
    <a className="facet-destination" href={"/go/graph?lang="+locale}><strong>kOA Graph</strong><span>{fr?"Parcours et preuves":"Workflows and evidence"} ↗</span></a>
    <a className="facet-destination" href="/play"><strong>{fr?"Médias (EN)":"Media"}</strong><span>{fr?"Voir et écouter":"Watch and listen"} →</span></a>
    <Link className="facet-destination" href="/reading"><strong>{fr?"Bibliothèque (EN)":"Reading library"}</strong><span>{fr?"Textes et documents":"Texts and documents"} →</span></Link>
  </nav>
  <FacetSurface className="klinks-catalogue">
   <form method="get" action={route} className="klinks-filters">
    <label className="koa-directory-search" htmlFor="links-q"><span><Search size={16} aria-hidden="true"/> {fr?"Rechercher un lien":"Find a link"}</span><input id="links-q" className="koa-input" type="search" name="q" defaultValue={q} placeholder={fr?"ORCID, GitHub, musique…":"ORCID, GitHub, music…"} /></label>
    <label htmlFor="links-category">{fr?"Catégorie":"Category"}<select id="links-category" className="koa-input" name="category" defaultValue={category}><option value="">{fr?"Toutes":"All categories"}</option>{published.categories.filter(c=>published.entries.some(e=>e.category===c.id)).map(c=><option key={c.id} value={c.id}>{c[locale]}</option>)}</select></label>
    <button className="facet-action" type="submit" data-primary>{fr?"Rechercher":"Search"}</button>
    {(q||category)&&<a href={route} className="facet-action">{fr?"Effacer":"Clear"}</a>}
   </form>
   <p className="facet-meta" role="status">{count} / {published.entries.length} {fr?"liens":"links"}</p>
   {groups.map(g=><section className="klinks-group" key={g.id}><h2>{g[locale]}</h2><div className="klinks-grid">
    {g.items.map(e=><a className="facet-destination klinks-card" key={e.id} href={e.url} target="_blank" rel="noopener noreferrer"><div><strong>{e.title[locale]}</strong><ArrowUpRight size={18} aria-hidden="true"/></div>{e.note[locale]&&<p>{e.note[locale]}</p>}<span className="facet-meta">{new URL(e.url).hostname.replace(/^www\./,"")}</span></a>)}
   </div></section>)}
   {!count&&<p>{fr?"Aucun lien ne correspond à cette recherche.":"No links match this search."}</p>}
  </FacetSurface>
  <footer className="koa-connections-footer"><a href={"mailto:"+published.contact}>{published.contact}</a><a href="/data/initkoa-links.v1.json">{fr?"Catalogue public JSON":"Public JSON catalogue"}</a></footer>
 </main>;
}
