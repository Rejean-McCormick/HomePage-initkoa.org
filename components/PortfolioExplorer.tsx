"use client";
import { useMemo, useState, useEffect } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { portfolio, portfolioHref, scopeLabels, localizedSite, portfolioDisplayName } from "@/lib/koa-portfolio";
import { directoryHref, worldsForApp, type Locale } from "@/lib/ksm-world-connections";
const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export default function PortfolioExplorer({locale,initialQuery="",initialScope="",initialGroup=""}:{locale:Locale;initialQuery?:string;initialScope?:string;initialGroup?:string}){
 const fr=locale==="fr";
 const validScope=Object.prototype.hasOwnProperty.call(scopeLabels,initialScope)?initialScope:"",validGroup=portfolio.groups.some(g=>g.id===initialGroup)?initialGroup:"";
 const [q,setQ]=useState(initialQuery),[scope,setScope]=useState(validScope),[group,setGroup]=useState(validGroup),[limit,setLimit]=useState(18);
 useEffect(()=>{setQ(initialQuery);setScope(validScope);setGroup(validGroup);setLimit(18);},[initialQuery,validScope,validGroup]);
 const filtered=useMemo(()=>{
  const terms=normalize(q).trim().split(/\s+/).filter(Boolean);
  const query=normalize(q.trim());
  return portfolio.entries.filter(e=>{
   const g=portfolio.groups.find(g=>g.id===e.group)!;
   const related=worldsForApp("Rejean-McCormick/"+e.id).flatMap(w=>[w.title.fr,w.title.en,w.intent.fr,w.intent.en,...w.keywords]);
   return (!scope||e.scope===scope)&&(!group||e.group===group)&&terms.every(t=>normalize([e.id,e.description.en,e.description.fr,g.fr,g.en,...related].join(" ")).includes(t));
  }).sort((a,b)=>{const rank=(id:string)=>normalize(id)===query?0:normalize(id).startsWith(query)?1:2;return rank(a.id)-rank(b.id);});
 },[q,scope,group]);
 function clear(){setQ("");setScope("");setGroup("");setLimit(18);}
 const opposite=portfolioHref(fr?"en":"fr",{...(q?{q}:{}),...(scope?{scope}:{}),...(group?{group}:{})});
 return <section className="koa-directory kportfolio" lang={locale} aria-label={fr?"Répertoire des projets publics":"Public project directory"}>
  <div className="kportfolio-controls">
   <div className="koa-directory-search"><label htmlFor="portfolio-q"><Search size={17} aria-hidden="true"/>{fr?"Rechercher un système ou un usage":"Search for a system or use"}</label><input className="koa-input" id="portfolio-q" type="search" value={q} onChange={e=>{setQ(e.target.value);setLimit(18);}} placeholder={fr?"Kor, examen, chantier, Kristal…":"Kor, assessment, knowledge, Kristal…"}/></div>
   <label className="kportfolio-filter">{fr?"Famille":"Family"}<select className="koa-input" value={group} onChange={e=>{setGroup(e.target.value);setLimit(18);}}><option value="">{fr?"Toutes les familles":"All families"}</option>{portfolio.groups.map(g=><option value={g.id} key={g.id}>{g[locale]}</option>)}</select></label>
   <label className="kportfolio-filter">{fr?"Périmètre":"Scope"}<select className="koa-input" value={scope} onChange={e=>{setScope(e.target.value);setLimit(18);}}><option value="">{fr?"Tous les projets":"All projects"}</option>{Object.entries(scopeLabels).map(([key,l])=><option key={key} value={key}>{l[locale]}</option>)}</select></label>
  </div>
  <div className="kportfolio-resultbar"><p aria-live="polite">{filtered.length} / {portfolio.entries.length} {fr?"projets":"projects"}</p><button className="koa-button" type="button" onClick={clear}>{fr?"Effacer les filtres":"Clear filters"}</button><a href={opposite} lang={fr?"en":"fr"}>{fr?"English":"Français"}</a></div>
  <div className="koa-directory-grid">
   {filtered.slice(0,limit).map(e=>{
    const g=portfolio.groups.find(g=>g.id===e.group)!;
    const list=worldsForApp("Rejean-McCormick/"+e.id),site=localizedSite(e,locale);
    return <article className="koa-directory-card koa-reference-card" key={e.id}>
     <p className="koa-directory-type">{g[locale]}</p>
     <h2>{portfolioDisplayName(e,locale)}</h2><p>{e.description[locale]}</p>
     <p className="koa-directory-status">{scopeLabels[e.scope][locale]}</p>
     <div className="kportfolio-links">{site&&<a className="koa-directory-link" href={site}>{fr?(site.startsWith("/")&&!site.startsWith("/fr")&&!site.startsWith("/go/")?"Explorer (EN)":"Explorer"):"Explore"} →</a>}<a className="koa-directory-link" href={e.repository} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16} aria-hidden="true"/></a></div>
     {list.length>0&&<a className="ksm-chain-count" href={directoryHref(locale,{type:"worlds",repo:"Rejean-McCormick/"+e.id})}>{list.length} {fr?"Worlds associés":"related Worlds"} →</a>}
    </article>;
   })}
   {!filtered.length&&<p>{fr?"Aucun projet ne correspond aux filtres.":"No project matches the filters."}</p>}
  </div>
  {limit<filtered.length&&<div className="kportfolio-more"><button className="koa-button" onClick={()=>setLimit(n=>n+18)} type="button">{fr?"Afficher plus":"Show more"} ({filtered.length-limit})</button></div>}
 </section>;
}
