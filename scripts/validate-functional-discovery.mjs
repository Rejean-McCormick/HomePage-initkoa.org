// Read-only validation of C0 / HTML / AI projections. --check-generated checks build artifacts.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import * as nodeModule from "node:module";
import { getAiAssetConfig } from "./ai-assets/config.mjs";
import { walkRoutes } from "./ai-assets/route-walker.mjs";
import { buildAiAssetState } from "./ai-assets/pipeline.mjs";
import { buildLlmsTxt,buildAiSitemapPayload,buildMdManifestPayload } from "./ai-assets/generators/index.mjs";
import { publicChainHref,buildPublicChainView,buildPublicChainIndex } from "../lib/functional-chain-public.mjs";
const read=f=>fs.readFileSync(f,"utf8"), json=f=>JSON.parse(read(f));
const sourcePath="content/final-system/public-architecture.v1.json";
const architecture=json(sourcePath), translations=json("lib/koa-connections-localization.v1.json");
const origin="https://initkoa.org";
assert.equal(architecture.classification,"PUBLIC_DESIGN_METADATA_ONLY");
assert.equal(architecture.status,"TARGET_DESIGN_NOT_DEPLOYMENT_EVIDENCE");
assert.equal(architecture.chains.length,24);
const expected=new Map(), indexes=new Map();
for (const locale of ["en","fr"]) {
  const index=buildPublicChainIndex(architecture,translations,locale);
  assert.equal(index.asOf,architecture.as_of);
  assert.deepEqual(index.chains.map(c=>c.id),architecture.chains.map(c=>c.id));
  indexes.set(index.href,index);
  for (const row of architecture.chains) {
    const view=buildPublicChainView(architecture,translations,row.id,locale);
    assert.equal(view.id,row.id);
    assert.equal(view.asOf,architecture.as_of);
    assert.equal(view.state,row.state);
    assert.equal(row.state,"target_design_not_qualified");
    assert.equal(view.sourcePath,row.source_path);
    assert.equal(view.documentationUrl,"https://docs.initkoa.org/"+row.source_path.replace(/^docs\/target\//,"final-system/").replace(/\.md$/,"/"));
    assert.deepEqual(view.languages,{en:publicChainHref(row.id,"en"),fr:publicChainHref(row.id,"fr")});
    if (locale==="en") {
      assert.equal(view.title,row.title);
      assert.equal(view.description,row.outcome);
      assert.equal(view.owners,row.owners);
    } else if(row.id==="FC-20") {
      assert.match(view.description,/hypothèses diagnostiques/); assert.match(view.owners,/Klinik.*Pathos/);
    } else {
      assert.equal(view.description,translations.chains["chain:"+row.id].description.fr);
      assert.equal(view.title,translations.chains["chain:"+row.id].title.fr);
    }
    for(const ref of view.ownerReferences) {
      const repo=architecture.repositories.find(r=>r.repository===ref.repository);
      assert.ok(repo,"Unknown C0 owner reference");
      assert.ok(row.owners.split(" / ").includes(repo.repository.split("/")[1]),"Inferred owner");
      assert.equal(ref.href,"https://github.com/"+repo.repository);
      if(ref.roleLanguage==="en") assert.equal(ref.role,repo.role);
      else {
        const loc=translations.repositories["repo:"+repo.repository];
        assert.equal(loc.en,repo.role,"Stale translated role");assert.equal(ref.role,loc.fr);
      }
    }
    expected.set(view.href,view);
  }
}
assert.equal(expected.size,48);assert.equal(indexes.size,2);
assert.equal(buildPublicChainView(architecture,translations,"FC-99","en"),undefined);
assert.equal(expected.get(publicChainHref("FC-22","en")).owners,"HomePage-initkoa.org / initkoa-docs / Koali-Scenario-Mosaic / C0");
assert.match(expected.get(publicChainHref("FC-04","en")).description,/not a public release/);
assert.match(expected.get(publicChainHref("FC-05","en")).description,/qualification and publication receipts separate/);
assert.match(expected.get(publicChainHref("FC-06","en")).description,/without canonical write/);
const chainRoutes=new Set([...indexes.keys(),...expected.keys()]);
const isChainRoute=r=>/^\/(?:fr\/)?ecosystem\/functional-chains(?:\/|$)/i.test(r);
const config={...getAiAssetConfig(),baseUrl:origin,includeDynamicSegments:false,maxCharsPerPage:0};
const {candidates,warnings}=walkRoutes(config);
const chainList=pages=>pages.filter(p=>isChainRoute(p.route)).map(p=>p.route).sort();
const assertRoutes=pages=>assert.deepEqual(chainList(pages),[...chainRoutes].sort());
assertRoutes(candidates);
assertRoutes(walkRoutes({...config,includeDynamicSegments:true}).candidates);
assert.ok(!candidates.some(c=>c.route.includes("[id]")||c.route.includes("/reading/[slug]")));
const isKristal=r=>/^\/technology\/kristal(?:\/|$)/.test(r);
assert.equal(candidates.filter(c=>isKristal(c.route)).length,7);
const state=buildAiAssetState({config,candidates:candidates.filter(c=>chainRoutes.has(c.route)||isKristal(c.route)),warnings});
assertRoutes(state.pages);
const bodyText=p=>p.cleaned||p.body||p.cleanedContent||"";
const contains=(body,value,label)=>assert.ok(body.includes(value),"Missing "+label+": "+value);
for(const page of state.pages) {
  const view=expected.get(page.route), body=bodyText(page);
  if(view) {
    contains(page.title,view.title,"title");
    for(const value of [view.description,view.owners,view.asOf,view.state,view.documentationUrl,view.sourcePath,view.scopeNote,view.provenanceNote]) contains(body,value,"chain field");
    contains(body,origin+view.languages[page.route.startsWith("/fr/")?"en":"fr"],"alternate");
    assert.equal(page.sourceRel,sourcePath);
    for(const ref of view.ownerReferences) contains(body,ref.href,"owner link");
  } else if(indexes.has(page.route)) for(const c of indexes.get(page.route).chains) {
    contains(body,c.title,"index title");contains(body,origin+c.href,"index route");
  }
}
for(const route of indexes.keys()) contains(buildLlmsTxt(state),origin+route,"compact chain entrypoint");
assertRoutes(buildAiSitemapPayload(state));assertRoutes(buildMdManifestPayload(state));
const kristal=json("content/kristal-discovery.v1.json");
assert.equal(kristal.classification,"editorial_reference_not_qualification");
contains(kristal.scopeNote,architecture.as_of,"reviewed C0 date");
const pinned=json("public/context-packs/index.json").packs.find(p=>p.slug==="kristal-framework");
assert.ok(pinned && pinned.repository==="Rejean-McCormick/Kristal-Framework","Pinned Framework reference");
assert.equal(pinned.generatedAt.slice(0,10),"2026-09-22","Re-review historical reference if pack changes");
assert.equal(pinned.sourceCommit,"8571087483eafa157df1c9a2fbb2d73f727d1bc9");
for(const candidate of candidates.filter(c=>isKristal(c.route)&&c.route!=="/technology/kristal")) {
  const source=read(candidate.fileAbsPath);
  contains(source,architecture.as_of,"MDX C0 date");
  contains(source,"2026-09-22","MDX pinned reference date");
  contains(source,"not qualification or deployment evidence","MDX status limit");
}
for(const id of ["FC-04","FC-05","FC-06","FC-22"]) assert.ok(kristal.links.some(l=>l.href===publicChainHref(id,"en")));
assert.ok(kristal.links.some(l=>l.href==="/context-packs/kristal-framework-context-pack.txt"));
assert.ok(kristal.links.some(l=>l.href==="https://github.com/Rejean-McCormick/Kristal-Framework"));
const hub=state.pages.find(p=>p.route==="/technology/kristal");
assert.ok(hub);
for(const link of kristal.links) contains(bodyText(hub),new URL(link.href,origin).href,"Kristal link");
contains(bodyText(hub),kristal.scopeNote,"Kristal scope");
contains(bodyText(hub),kristal.historicalNote,"dated qualification");
assert.equal(kristal.capabilities.length,4);
for(const item of kristal.capabilities) {
  contains(bodyText(hub),item.title,"Kristal capability title");
  contains(bodyText(hub),item.body,"Kristal capability text");
}
assert.equal(state.pages.filter(p=>isKristal(p.route)).length,7);
console.log("PASS: 24 C0 chains, 48 localized details, 2 indexes, 7 Kristal pages; current owners, target status, provenance and AI projections.");

// Rebase compatibility: preserve the user's existing localized Impact pages.
const impactTitles=new Map([["/impact","The kOA Multiplier"],["/fr/impact","L’effet multiplicateur de kOA"]]);
const impactCandidates=candidates.filter(c=>impactTitles.has(c.route));
assert.equal(impactCandidates.length,2,"Both existing Impact routes must be discoverable");
const impactState=buildAiAssetState({config:{...config,maxLlmsPageLinks:1},candidates:[...candidates.filter(c=>chainRoutes.has(c.route)),...impactCandidates],warnings});
const impactLlms=buildLlmsTxt(impactState);
for(const [route,title] of impactTitles) {
  const page=impactState.byRoute.get(route);
  assert.equal(page.title,title,"Impact title must preserve the source H1");
  contains(bodyText(page),title,"Impact text");
  contains(impactLlms,origin+route,"Impact entrypoint outside the compact page budget");
}
console.log("PASS: existing Impact FR/EN projections and compact AI discovery preserved.");


const sitemapSource=read("app/sitemap.ts");
assert.match(sitemapSource,/KNOWN_CHAIN_ROUTES/);
assert.match(sitemapSource,/chainLanguages \? \{ alternates: \{ languages: chainLanguages \} \}/);
// Substitute imports and stale synthetic AI input, not actual route logic.
if(typeof nodeModule.stripTypeScriptTypes==="function") {
  const source=sitemapSource
    .replace('import { getSiteUrl } from "@/lib/site-url";','const getSiteUrl = () => "https://initkoa.org";')
    .replace('import { finalArchitecture } from "@/lib/final-system";',"const finalArchitecture = "+JSON.stringify(architecture)+";")
    .replace('from "@/lib/functional-chain-public.mjs";',"from "+JSON.stringify(pathToFileURL(path.resolve("lib/functional-chain-public.mjs")).href)+";")
    .replace("const ai = readAiSitemapIfPresent();",'const ai = [{route:"/ecosystem/functional-chains/FC-99"},{route:"/fr/ecosystem/functional-chains/[id]"},{route:"/ecosystem/functional-chains/FC-01"}];');
  const js=nodeModule.stripTypeScriptTypes(source,{mode:"strip"});
  const {default:sitemap}=await import("data:text/javascript;base64,"+Buffer.from(js).toString("base64"));
  const sitemapEntries=sitemap();
  for(const [route] of impactTitles) {
    const entry=sitemapEntries.find(e=>e.url===origin+route);
    assert.ok(entry,"Impact sitemap entry missing");
    assert.equal(entry.priority,0.9);
    assert.deepEqual(entry.alternates.languages,{en:origin+"/impact",fr:origin+"/fr/impact"});
  }
  const entries=sitemapEntries.filter(e=>isChainRoute(new URL(e.url).pathname));
  assert.deepEqual(entries.map(e=>new URL(e.url).pathname).sort(),[...chainRoutes].sort());
  for(const e of entries) {
    const route=new URL(e.url).pathname, en=route.startsWith("/fr/")?route.slice(3):route;
    assert.deepEqual(e.alternates.languages,{en:origin+en,fr:origin+"/fr"+en});
  }
  console.log("PASS: human sitemap includes exactly 50 chain routes and reciprocal alternates despite stale AI input (in-memory).");
} else console.log("Note: Node type-strip unavailable; verify the sitemap at local build.");
if(process.argv.includes("--check-generated")) {
  for(const file of ["public/ai-sitemap.json","public/md-manifest.json"]) {
    const data=json(file);assertRoutes(data);
    for(const p of data.filter(p=>chainRoutes.has(p.route))) {
      assert.equal(p.url,origin+p.route);
      const mirror=read("public"+p.markdown_path);
      if(expected.has(p.route)) {
        const c=expected.get(p.route);
        for(const value of [c.title,c.description,c.owners,c.asOf,c.state]) contains(mirror,value,"generated chain");
      } else for(const c of indexes.get(p.route).chains) contains(mirror,origin+c.href,"generated index route");
    }
  }
  const llmsGenerated=read(path.join(config.publicDir,config.artifactNames.llms));
  for(const route of indexes.keys()) contains(llmsGenerated,origin+route,"generated AI entrypoint");
  for(const [route,title] of impactTitles) {
    contains(llmsGenerated,origin+route,"generated Impact AI entrypoint");
    for(const file of ["public/ai-sitemap.json","public/md-manifest.json"]) {
      const match=json(file).find(p=>p.route===route);
      assert.ok(match,"Generated Impact record missing");
      assert.equal(match.title,title);
      contains(read("public"+match.markdown_path),title,"Generated Impact mirror title");
    }
  }
  const hubGenerated=read("public/technology/kristal/index.html.md");
  for(const link of kristal.links) contains(hubGenerated,new URL(link.href,origin).href,"generated Kristal link");
  const nextSitemap=".next/server/app/sitemap.xml.body";
  if(fs.existsSync(nextSitemap)) {
    const xml=read(nextSitemap);
    for(const route of chainRoutes) contains(xml,origin+route,"built Next.js sitemap");
    for(const [route] of impactTitles) contains(xml,origin+route,"built Impact sitemap");
    assert.ok(!xml.includes("/functional-chains/FC-99")&&!xml.includes("/functional-chains/[id]"));
    console.log("PASS: built Next.js sitemap XML contains all C0 chain routes.");
  } else console.log("Note: pre-rendered sitemap XML body not found; inspect /sitemap.xml on local server.");
  console.log("PASS: generated AI sitemap, Markdown manifest, mirrors and compact AI entrypoint.");
}
