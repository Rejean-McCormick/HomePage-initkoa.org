"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Search } from "lucide-react";
import registry from "@/lib/koa-connections-public.json";
import { roleText, pathText, chainText, chainHref } from "@/lib/koa-connections-language";
import { worlds, domains, domainLabel, directoryHref, worldHref, graphHref, graphRelationHref, worldsForApp, worldsForChain, worldsForPath, type Locale, type World } from "@/lib/ksm-world-connections";

type Kind = "all" | "worlds" | "journeys" | "applications" | "architecture" | "evidence";
type RecordItem = {
  id:string; kind:Exclude<Kind,"all">; title:string; description:string; status:string; href:string; external?:boolean; tags:string;
  world?:World; secondary?:{title:string;href:string;external?:boolean}[]; relatedWorlds?:World[]; relatedHref?:string;
};
const aliasByDestination=new Map(registry.aliases.map(a=>[a.target,a.path]));
const aliasFor=(url:string|null|undefined)=>url?(aliasByDestination.get(url)??url):"/connections";
const withLocale=(url:string,locale:Locale)=>{
  if(url.startsWith("https://")) {const u=new URL(url);u.searchParams.set("lang",locale);return u.href;}
  return url+(url.includes("?")?"&":"?")+"lang="+locale;
};
const normal=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const worldTags=(list:World[])=>list.flatMap(w=>[w.title.en,w.title.fr,w.intent.en,w.intent.fr,...w.keywords,w.world_key]).join(" ");
const appScope=(s:string,fr:boolean)=>(({
 native_chain:fr?"Chaîne native KSM":"KSM native chain",composition:fr?"Composition des Worlds":"World composition",
 projection:fr?"Projection Kristal":"Kristal projection",scenario_context:fr?"Contexte envisagé":"Intended context",presentation:fr?"Présentation":"Presentation"
} as Record<string,string>)[s]??s);
const labels=(locale:Locale)=>locale==="fr"?[
 ["all","Tout"],["worlds","Worlds"],["journeys","Parcours"],["applications","Applications"],["architecture","Chaînes fonctionnelles"],["evidence","Preuves"]
]:[["all","All"],["worlds","Worlds"],["journeys","Journeys"],["applications","Applications"],["architecture","Functional chains"],["evidence","Evidence"]];

function buildRecords(locale:Locale):RecordItem[]{
  const fr=locale==="fr";
  return [
    ...worlds.map(w=>({id:w.id,kind:"worlds" as const,title:w.title[locale],description:w.intent[locale],status:fr?"Scénario synthétique · pas une preuve de déploiement":"Synthetic scenario · not deployment evidence",
      href:worldHref(w,locale),external:true,world:w,tags:[worldTags([w]),w.domain,domainLabel(w.domain,"en"),domainLabel(w.domain,"fr"),...w.chains,...w.apps.map(a=>a.repo),...w.apps.map(a=>a.slug)].join(" ")
    })),
    ...registry.paths.map(p=>{
      const relatedWorlds=worldsForPath(p.id);
      return {id:p.id,kind:"journeys" as const,title:pathText(p.id,locale).title,description:pathText(p.id,locale).description,status:fr?"Parcours documenté · référence architecturale":"Documented audit path · architectural reading, not an operational claim",
        href:withLocale(aliasFor(p.audit_url),locale),external:true,tags:[p.id,p.spine_repositories.join(" "),pathText(p.id,"fr").title,pathText(p.id,"fr").description,p.title_en,p.summary_en,worldTags(relatedWorlds)].join(" "),relatedWorlds,relatedHref:directoryHref(locale,{type:"worlds",path:p.id.replace("path:","")}),
        secondary:registry.crosswalks.filter(x=>x.to===p.id).map(x=>{const c=registry.chains.find(c=>c.id===x.from);return {title:c?.id.replace("chain:","")||x.from,href:c?chainHref(c.id,locale):chainHref("",locale)};})};
    }),
    ...registry.repositories.map(r=>{
      const relatedWorlds=worldsForApp(r.repository);
      return {id:r.id,kind:"applications" as const,title:r.legacy_reference?r.name+(fr?" · référence historique":" · historical reference"):r.name,description:roleText(r.id,locale),
        status:r.legacy_reference?(fr?"Référence historique de l’audit":"Historical audit reference"):r.in_audit_reference_inventory?(fr?"Inventaire de référence Audit":"Audit reference inventory"):(fr?"Architecture cible uniquement":"Target design only · not admitted to the audit reference inventory"),
        href:r.audit_app_url?withLocale(aliasFor(r.audit_app_url),locale):chainHref("",locale),external:Boolean(r.audit_app_url),
        tags:[r.repository,r.target_family,r.audit_slug||"",roleText(r.id,"fr"),roleText(r.id,"en"),worldTags(relatedWorlds)].join(" "),relatedWorlds,relatedHref:directoryHref(locale,{type:"worlds",repo:r.repository})};
    }),
    ...registry.chains.map(c=>{
      const id=c.id.replace("chain:",""),relatedWorlds=worldsForChain(id);
      return {id:c.id,kind:"architecture" as const,title:id+" — "+chainText(c.id,locale).title,description:chainText(c.id,locale).description,status:fr?"Architecture cible · pas une preuve de déploiement":"Target design · not deployment evidence",
        href:chainHref(c.id,locale),tags:[c.id,c.status_raw,chainText(c.id,"fr").title,chainText(c.id,"fr").description,c.title_en,c.outcome,worldTags(relatedWorlds)].join(" "),relatedWorlds,relatedHref:directoryHref(locale,{type:"worlds",chain:id}),
        secondary:registry.crosswalks.filter(x=>x.from===c.id).map(x=>{const p=registry.paths.find(p=>p.id===x.to);return {title:(fr?"Parcours proposé : ":"Proposed path: ")+(p?pathText(p.id,locale).title:x.to),href:p?withLocale(aliasFor(p.audit_url),locale):"/go/graph",external:true};})};
    }),
    {id:"public-validation",kind:"evidence",title:fr?"Validations publiques et preuves":"Public validation and evidence records",description:fr?"Consulter les observations datées et leur périmètre.":"Review what was observed, dated, and scoped in the audit. Tests and design proposals are not interchangeable.",status:fr?"Preuve limitée au périmètre de l’audit":"Evidence is qualified only in its original audit scope",href:"/go/validations?lang="+locale,external:true,tags:"tests proof verification observations evidence preuves"},
  ];
}

function ConnectionQuerySync({onParams}:{onParams:(params:URLSearchParams)=>void}){
  const search=useSearchParams();
  const serialized=search?.toString()||"";
  useEffect(()=>{onParams(new URLSearchParams(serialized));},[serialized,onParams]);
  return null;
}

export default function ConnectionsExplorer({locale="en"}:{locale?:Locale}){
  const fr=locale==="fr";
  const records=useMemo(()=>buildRecords(locale),[locale]);
  const [query,setQuery]=useState(""),[kind,setKind]=useState<Kind>("all"),[domain,setDomain]=useState(""),[visibleCount,setVisibleCount]=useState(18);
  const [selected,setSelected]=useState<{key:"world"|"repo"|"chain"|"path";value:string}|null>(null);
  const applyParams=useCallback((p:URLSearchParams)=>{
    setQuery(p.get("q")||"");setSelected(null);setVisibleCount(18);
    const initial=p.get("type");
    setKind(labels(locale).some(([key])=>key===initial)?initial as Kind:"all");
    const d=p.get("domain");setDomain(domains.some(x=>x.id===d)?d||"":"");
    const w=p.get("world"),repo=p.get("repo"),chain=p.get("chain"),path=p.get("path");
    if(w&&worlds.some(x=>x.world_key===w)){setKind("worlds");setSelected({key:"world",value:w});}
    else if(initial==="worlds"&&repo&&worlds.some(x=>x.apps.some(a=>a.repo===repo))){setSelected({key:"repo",value:repo});}
    else if(initial==="worlds"&&chain&&worlds.some(x=>x.chains.includes(chain))){setSelected({key:"chain",value:chain});}
    else if(initial==="worlds"&&path&&worlds.some(x=>x.relations.some(r=>r.path===path))){setSelected({key:"path",value:path});}
    else if(repo&&!p.get("q"))setQuery(repo);
  },[locale]);
  const terms=normal(query).trim().split(/\s+/).filter(Boolean);
  const filtered=records.filter(r=>{
    if(kind!=="all"&&r.kind!==kind)return false;
    if(domain&&r.world?.domain!==domain)return false;
    if(selected){
      const w=r.world;if(!w)return false;
      if(selected.key==="world"&&w.world_key!==selected.value)return false;
      if(selected.key==="repo"&&!w.apps.some(a=>a.repo===selected.value))return false;
      if(selected.key==="chain"&&!w.chains.includes(selected.value))return false;
      if(selected.key==="path"&&!w.relations.some(r=>r.path===selected.value))return false;
    }
    return terms.every(t=>normal(r.title+" "+r.description+" "+r.status+" "+r.tags).includes(t));
  });
  const changeKind=(key:Kind)=>{setKind(key);setDomain("");setSelected(null);setVisibleCount(18);};
  const typeName=(key:RecordItem["kind"])=>labels(locale).find(x=>x[0]===key)?.[1]??key;
  const selectedTitle=selected?.key==="world"?worlds.find(w=>w.world_key===selected.value)?.title[locale]:selected?.value;
  return <section className="koa-directory" aria-label={fr?"Répertoire des connexions":"Connections directory"} lang={locale}>
    <Suspense fallback={null}><ConnectionQuerySync onParams={applyParams}/></Suspense>
    <div className="koa-directory-search">
      <label htmlFor="koa-connection-query"><Search size={17} aria-hidden="true"/>{fr?"Rechercher des connexions":"Search the connections"}</label>
      <input id="koa-connection-query" className="koa-input" type="search" value={query} placeholder={fr?"Hôpital, Orgo, FC-12, Kristal…":"Hospital, Orgo, FC-12, Kristal…"} onChange={e=>{setQuery(e.target.value);setSelected(null);setVisibleCount(18);}}/>
    </div>
    <div className="koa-directory-tabs koa-tabs" role="group" aria-label={fr?"Catégorie":"Connection category"}>
      {labels(locale).map(([key,label])=><button className="koa-button" key={key} type="button" aria-pressed={kind===key} onClick={()=>changeKind(key as Kind)}>{label}</button>)}
    </div>
    {(kind==="all"||kind==="worlds")&&<div className="ksm-directory-controls"><label htmlFor="ksm-domain">{fr?"Domaine":"Domain"}</label><select id="ksm-domain" value={domain} onChange={e=>{setDomain(e.target.value);setSelected(null);if(e.target.value)setKind("worlds");setVisibleCount(18);}}><option value="">{fr?"Tous les domaines":"All domains"}</option>{domains.map(d=><option key={d.id} value={d.id}>{d[locale]}</option>)}</select></div>}
    {selected&&<div className="ksm-world-selection"><strong>{selectedTitle}</strong><button type="button" className="koa-button" onClick={()=>{setSelected(null);setVisibleCount(18);}}>{fr?"Tous les Worlds":"All Worlds"}</button></div>}
    <p className="koa-directory-count" aria-live="polite">{filtered.length} {fr?"connexions · 13 Worlds · 24 chaînes cibles":"connections · 13 Worlds · 24 target chains"} · {registry.repositories.length} {fr?"systèmes cibles":"target systems"} · {registry.repositories.filter(r=>r.in_audit_reference_inventory).length} {fr?"références Audit":"audit references"}</p>
    <p className="koa-directory-count">{fr?"Affichage":"Showing"} {Math.min(visibleCount,filtered.length)} / {filtered.length}</p>
    <div className="koa-directory-grid" id="koa-connection-results">
      {filtered.slice(0,visibleCount).map(r=><article key={r.id} className="koa-directory-card koa-reference-card">
        {r.world&&<>{/* eslint-disable-next-line @next/next/no-img-element */}<img className="ksm-directory-image" src={r.world.image} alt="" width={627} height={627} loading="lazy"/></>}
        <p className="koa-directory-type">{r.world?domainLabel(r.world.domain,locale):typeName(r.kind)}</p>
        <h2>{r.title}</h2>
        <p>{r.description}</p>
        <p className="koa-directory-status">{r.status}</p>
        <a className="koa-directory-link" href={r.href} target={r.external?"_blank":undefined} rel={r.external?"noopener noreferrer":undefined}>{r.world?(fr?"Ouvrir dans Mosaic":"Open in Mosaic"):(fr?"Ouvrir la référence":"Open record")} <ArrowUpRight size={16} aria-hidden="true"/></a>
        {r.world&&<>
          <a className="koa-directory-link" href={graphHref(r.world,locale)} target="_blank" rel="noopener noreferrer">kOA Graph <ArrowUpRight size={16} aria-hidden="true"/></a>
          <div className="koa-directory-related"><strong>{fr?"Chaînes proposées :":"Proposed functional chains:"}</strong>{r.world.chains.map(c=><a key={c} href={chainHref(c,locale)}>{c}</a>)}</div>
          <details><summary>{fr?"Applications et responsabilités":"Applications and roles"} ({r.world.apps.length+r.world.unlinked_context_apps.length})</summary><div className="koa-directory-related">{r.world.apps.map(a=><div key={a.repo}><a href={a.reference==="current_portfolio"?(fr?"/fr/portfolio":"/portfolio")+"?q="+encodeURIComponent(a.slug):"/go/repo/"+a.slug.toLowerCase()+"?lang="+locale+"&world="+r.world!.world_key}>{a.slug}</a><small> · {appScope(a.scope,fr)}</small></div>)}{r.world.unlinked_context_apps.map(name=><div key={name}><span>{name}</span><small> · {appScope("scenario_context",fr)}</small></div>)}</div></details>
          <details><summary>{fr?"Relations précises dans kOA Graph":"Exact relations in kOA Graph"} ({r.world.relations.length})</summary><div className="koa-directory-related">{r.world.relations.map(rel=><a key={rel.path+":"+rel.kind+":"+rel.ref} href={graphRelationHref(r.world!,rel,locale)} target="_blank" rel="noopener noreferrer">{rel.label[locale]} ↗</a>)}</div></details>
        </>}
        {!!r.relatedWorlds?.length&&<a className="ksm-chain-count" href={r.relatedHref}>{r.relatedWorlds.length} {fr?"Worlds associés":"related Worlds"} →</a>}
        {!!r.secondary?.length&&<div className="koa-directory-related"><strong>{fr?"Correspondances éditoriales proposées :":"Proposed navigation crosswalks:"}</strong>{r.secondary.map((s,i)=><a key={s.href+i} href={s.href} target={s.external?"_blank":undefined} rel={s.external?"noopener noreferrer":undefined}>{s.title}</a>)}</div>}
      </article>)}
      {filtered.length===0&&<p className="koa-directory-empty">{fr?"Aucune connexion correspondante. Essaie un mot plus court.":"No matching connections. Try a shorter system or chain name."}</p>}
    </div>
    {visibleCount<filtered.length&&<div className="my-6 text-center"><button type="button" aria-controls="koa-connection-results" onClick={()=>setVisibleCount(c=>c+18)} className="koa-button">{fr?"Afficher plus":"Show more"} ({filtered.length-visibleCount})</button></div>}
    <p className="koa-connections-note">{fr?"Les correspondances entre Worlds et chaînes sont des propositions éditoriales. Un lien n’est pas une preuve ni une certification. Les traductions éditoriales préservent les descriptions techniques originales.":"World-to-chain associations are editorial proposals. A navigation link is not validation or certification."}</p>
  </section>;
}
