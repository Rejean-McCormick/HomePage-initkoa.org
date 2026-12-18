import registry from "@/lib/koa-connections-public.json";

export type Locale = "en" | "fr";
export type World = (typeof registry.worlds)[number];
export const worlds = registry.worlds;
export const domains = [
  {id:"public-services",en:"Public services",fr:"Services publics"},
  {id:"health",en:"Health",fr:"Santé"},
  {id:"education",en:"Education",fr:"Éducation"},
  {id:"community",en:"Community",fr:"Communauté"},
  {id:"daily-life",en:"Everyday life",fr:"Vie quotidienne"},
  {id:"research-culture",en:"Research & culture",fr:"Recherche et culture"},
] as const;
export const capabilityLabels = {know:{en:"Knowledge",fr:"Connaissance"},choose:{en:"Collective intelligence",fr:"Intelligence collective"},act:{en:"Coordinated action",fr:"Action coordonnée"},transmit:{en:"Transmission",fr:"Transmission"}} as const;
export const featured = registry.world_featured.map(key=>worlds.find(w=>w.world_key===key)!).filter(Boolean);
export function domainLabel(id:string,locale:Locale){return domains.find(d=>d.id===id)?.[locale]??id;}
export function directoryHref(locale:Locale,params:Record<string,string>={}){
  return (locale==="fr"?"/fr/connections":"/connections")+(Object.keys(params).length?"?"+new URLSearchParams(params).toString():"");
}
export function worldHref(w:World,locale:Locale){return "/go/world/"+w.world_key+"?lang="+locale;}
export function graphHref(w:World,locale:Locale){
  return "/go/path/"+w.primary_path+"?"+new URLSearchParams({lang:locale,world:w.world_key}).toString();
}
export function graphRelationHref(w:World,r:World["relations"][number],locale:Locale){
  return "/go/path/"+r.path+"?"+new URLSearchParams({lang:locale,world:w.world_key,kind:r.kind,ref:r.ref}).toString();
}
export function worldsForChain(chain:string){return worlds.filter(w=>w.chains.includes(chain));}
export function worldsForApp(repo:string){return worlds.filter(w=>w.apps.some(a=>a.repo===repo));}
export function worldsForPath(path:string){return worlds.filter(w=>w.relations.some(r=>r.path===path.replace(/^path:/,"")));}
export function worldSearchEntries(locale:Locale){
  return worlds.map(w=>({label:w.title[locale],href:directoryHref(locale,{type:"worlds",world:w.world_key}),keywords:[w.title.en,w.title.fr,w.intent.en,w.intent.fr,w.world_key,domainLabel(w.domain,"en"),domainLabel(w.domain,"fr"),...w.keywords,...w.chains,...w.apps.map(a=>a.slug)].join(" ")}));
}
