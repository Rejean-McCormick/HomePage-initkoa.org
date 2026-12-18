// Regression checks for the editorial rename. No network, DB, or deployment.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const bytes=p=>fs.readFileSync(path.join(root,p));
const read=p=>JSON.parse(bytes(p));
const sha=p=>createHash("sha256").update(bytes(p)).digest("hex");
const a=read("data/ksm-scenario-alignment.v1.json");
const c=read("data/ksm-world-crosswalk.v1.json");
const g=read("lib/koa-connections-public.json");
assert.deepEqual(g,read("public/data/koa-connections.json"));
assert.equal(sha("data/ksm-scenario-alignment.v1.json"),c.mosaic_alignment_sha256);
assert.equal(g.world_alignment.source_sha256,c.mosaic_alignment_sha256);
assert.equal(g.repositories.length,53);
assert.equal(g.repositories.filter(r=>r.in_audit_reference_inventory).length,49);
assert.equal(g.chains.length,24);
assert.equal(g.worlds.length,13);
assert.deepEqual(g.world_alignment.architecture,a.architecture);
assert.equal(g.source_snapshots.site.source_sha256,read("content/final-system/public-architecture.pinned-connections.v1.json").source_sha256);
const keys=["ksm-hospital-ops","ksm-health-continuity"];
assert.deepEqual(g.worlds.filter(w=>w.apps.some(x=>x.slug==="Klinik")).map(w=>w.world_key),keys);
for(const w of g.worlds){
 const source=a.worlds.find(s=>s.world_key===w.world_key);
 assert.deepEqual(w.title,{en:source.title.en,fr:source.title.fr});
 assert.deepEqual(w.apps.map(({repo,slug,scope})=>({repo,slug,scope})),source.apps);
 assert.deepEqual(w.relations.map(({path,kind,ref,scope})=>({path,kind,ref,scope})),source.relations);
 assert.ok(!/medikristal/i.test(JSON.stringify(w)));
 assert.ok(g.aliases.some(x=>x.path==="/go/world/"+w.world_key));
 if(keys.includes(w.world_key)){
  const klinik=w.apps.find(x=>x.slug==="Klinik");
  assert.equal(klinik.reference,"current_portfolio");
  assert.deepEqual(w.unlinked_context_apps,["Pathos"]);
  assert.ok(w.keywords.includes("Klinik")&&w.keywords.includes("Pathos"));
 }else assert.deepEqual(w.unlinked_context_apps,[]);
}
const health=g.worlds.find(w=>w.world_key==="ksm-health-continuity");
assert.equal(health.title.fr,"Klinik et Pathos — une médecine augmentée par la connaissance");
assert.equal(health.title.en,"Klinik and Pathos — knowledge-supported medicine");
assert.equal(health.relations.length,12);
const old=g.repositories.filter(r=>/medikristal/i.test(r.repository));
assert.equal(old.length,2);
assert.ok(old.every(r=>r.legacy_reference&&r.in_audit_reference_inventory));
assert.ok(g.aliases.some(a=>a.path==="/go/repo/medikristal"));
assert.ok(!g.aliases.some(a=>a.path==="/go/repo/pathos"));
const portfolio=read("public/data/koa-portfolio.v1.json");
assert.ok(portfolio.entries.some(e=>e.id==="Klinik"&&e.scope==="core"));
assert.equal(portfolio.entries.length,105);
assert.deepEqual(read("public/data/koa-connections-localization.v1.json"),read("lib/koa-connections-localization.v1.json"));
for(const f of ["public/connections/index.html.md","public/fr/connections/index.html.md","public/llms-full.txt"]){
 const t=bytes(f).toString("utf8");
 assert.ok(t.includes(health.title.fr),f);
 assert.ok(!/MediKristal\s+—\s+(une médecine|knowledge-supported medicine)/i.test(t),f);
}
console.log("PASS: 13 Worlds, 2 updated medical contexts, FR/EN, public JSON mirrors, discovery mirrors, 53/49 pinned roles, 105 projects, historical audit identities and existing redirects.");
