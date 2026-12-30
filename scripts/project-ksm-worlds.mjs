/* Public, offline editorial projection. No local simulation data or service access. */
import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";

const hash=b=>createHash("sha256").update(b).digest("hex");
const read=(root,p)=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const need=(v,m)=>{if(!v)throw new Error("KSM connections: "+m);};
const pinnedSites={mosaic:"https://koaliscenariomosaic.netlify.app/",audit:"https://rejean-mccormick.github.io/kOA-Digital-Ecosystem-GitHub-Audit/"};
export const domains=["public-services","education","health","community","daily-life","research-culture"];
const caps=new Set(["know","choose","act","transmit"]);
const scope=new Set(["native_chain","ksm_forward","ksm_return","composition","projection","knowledge_context","scenario_context","presentation"]);
const localized=v=>v&&typeof v.en==="string"&&typeof v.fr==="string"&&v.en.length>0&&v.fr.length>0;
export function projectKSM(root,registry){
  const bytes=fs.readFileSync(path.join(root,"data/ksm-scenario-alignment.v1.json"));
  const a=JSON.parse(bytes), c=read(root,"data/ksm-world-crosswalk.v1.json");
  // The shared Mosaic/Audit directory uses the editorially filtered projection of the pre-existing architecture pin.
  const arch=read(root,"content/final-system/public-architecture.pinned-connections.v1.json");
  const fb=fs.readFileSync(path.join(root,"data/ksm-audit-focus.v1.json")), f=JSON.parse(fb);
  need(c.focus_reference_sha256===hash(fb)&&["owner_repository","owner_commit","source_sha256"].every(k=>f[k]===a.architecture[k]),"focus reference hash/pin");
  const refs=new Map();
  for(const p of f.paths){
    for(const n of p.spine)refs.set(p.id+"|node|"+n.id,n.label);
    for(const e of p.spine_links)refs.set(p.id+"|link|"+e.from+">"+e.to,e.label);
    for(const b of p.branches)refs.set(p.id+"|branch|"+b.id,b.label);
  }
  need(a.format==="koa.ksm.scenario-alignment.v1"&&a.universe==="koali-scenario-mosaic"&&a.owner==="Rejean-McCormick/Koali-Scenario-Mosaic","source identity");
  need(c.format==="koa.homepage.scenario-crosswalk.v1"&&c.classification==="proposed_editorial_navigation_only"&&c.mosaic_alignment_sha256===hash(bytes),"crosswalk source hash");
  need(arch.source_sha256===c.architecture_owner_sha256&&registry.source_snapshots.site.source_sha256===arch.source_sha256,"C0 target source drift");
  need(a.architecture.source_sha256===registry.source_snapshots.audit.focus_source_sha256,"focus graph source drift");
  need(a.links.mosaic===pinnedSites.mosaic&&a.links.audit===pinnedSites.audit,"unknown source destination");
  // The frozen alignment records the original host. Public links use the live registry alias.
  const mosaic=registry.aliases.find(alias=>alias.path==="/go/mosaic");
  need(mosaic?.kind==="external_public","missing public Mosaic destination");
  const worlds=new Map(a.worlds.map(w=>[w.world_key,w])), rows=new Map(c.worlds.map(w=>[w.world_key,w]));
  need(a.worlds.length===13&&c.worlds.length===13&&worlds.size===13&&rows.size===13&&[...worlds.keys()].every(k=>rows.has(k)),"World perimeter");
  // Current scenario references may point to the verified public atlas without
  // promoting them into the filtered 51-role graph or claiming audit admission.
  const portfolio=read(root,"public/data/koa-portfolio.v1.json");
  const klinik=portfolio.entries.find(e=>e.id==="Klinik"&&e.scope==="core"&&e.repository==="https://github.com/Rejean-McCormick/Klinik");
  need(klinik,"current Klinik reference missing from the public atlas");
  const currentRefs=new Set(["Rejean-McCormick/Klinik"]);
  const repos=new Set(registry.repositories.map(r=>r.repository)), chains=new Set(registry.chains.map(x=>x.id.replace("chain:",""))), paths=new Set(registry.paths.map(x=>x.id.replace("path:","")));
  need(chains.size===24&&arch.chains.every(x=>chains.has(x.id)),"chain perimeter");
  const unique=arr=>Array.isArray(arr)&&new Set(arr).size===arr.length;
  const projected=a.worlds.map(w=>{
    const r=rows.get(w.world_key);
    need(/^ksm-[a-z0-9-]+$/.test(w.world_key)&&localized(w.title)&&localized(w.intent)&&Number.isInteger(w.order),"invalid World identity");
    need(domains.includes(r.domain)&&unique(r.capabilities)&&r.capabilities.every(x=>caps.has(x))&&unique(r.chains)&&r.chains.every(x=>chains.has(x))&&Array.isArray(r.keywords)&&r.keywords.every(x=>typeof x==="string"),"invalid editorial crosswalk");
    need(Array.isArray(w.apps)&&unique(w.apps.map(x=>x.repo))&&w.apps.every(x=>(repos.has(x.repo)||(currentRefs.has(x.repo)&&x.scope==="scenario_context"))&&scope.has(x.scope)&&x.repo==="Rejean-McCormick/"+x.slug),"unknown repository association");
    const contextApps=r.unlinked_context_apps??[];
    need(unique(contextApps)&&contextApps.every(x=>x==="Pathos")&&(!contextApps.length||(["ksm-hospital-ops","ksm-health-continuity"].includes(w.world_key)&&w.apps.some(x=>x.slug==="Klinik"))),"invalid unlinked scenario context");
    need(Array.isArray(w.relations)&&w.relations.every(x=>paths.has(x.path)&&refs.has(x.path+"|"+x.kind+"|"+x.ref)&&scope.has(x.scope))&&w.relations.some(x=>x.path===w.primary_path),"unknown graph association");
    const thumb="/images/ksm-worlds/"+w.world_key+".png";
    const b=fs.readFileSync(path.join(root,"public",thumb.slice(1)));
    need(b.length>=24&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&b.toString("ascii",12,16)==="IHDR"&&b.readUInt32BE(16)>0&&b.readUInt32BE(20)>0,"missing or invalid scenario illustration: "+w.world_key);
    return {id:"world:"+w.world_key,world_key:w.world_key,order:w.order,title:{en:w.title.en,fr:w.title.fr},intent:{en:w.intent.en,fr:w.intent.fr},domain:r.domain,capabilities:r.capabilities,keywords:r.keywords,
      chains:r.chains,chain_scope:"proposed_editorial_navigation_only",apps:w.apps.map(x=>({repo:x.repo,slug:x.slug,scope:x.scope,reference:repos.has(x.repo)?"pinned_registry":"current_portfolio"})),unlinked_context_apps:contextApps,relations:w.relations.map(x=>({path:x.path,kind:x.kind,ref:x.ref,scope:x.scope,label:refs.get(x.path+"|"+x.kind+"|"+x.ref)})),primary_path:w.primary_path,image:thumb,
      mosaic_url:{en:new URL("en/worlds/"+w.world_key+"/",mosaic.target).href,fr:new URL("fr/worlds/"+w.world_key+"/",mosaic.target).href},
      status:"synthetic_editorial_not_deployment_evidence"};
  });
  need(unique(c.featured)&&c.featured.length===3&&c.featured.every(x=>worlds.has(x)),"featured references");
  const aliases=projected.map(w=>({path:"/go/world/"+w.world_key,target:w.mosaic_url.en,kind:"external_public",entity_id:null}));
  for(const e of aliases)need(!registry.aliases.some(a=>a.path===e.path),"duplicate World alias");
  return {...registry,worlds:projected,world_featured:c.featured,world_alignment:{source_sha256:hash(bytes),architecture:a.architecture,classification:c.classification},aliases:[...registry.aliases,...aliases]};
}
