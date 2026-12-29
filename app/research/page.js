import Link from 'next/link';

export const metadata = {
  title: 'Research & Partnerships — kOA Digital Ecosystem',
  description: 'The Cumulative Human Capacity Research Programme: engineering, sovereignty, knowledge infrastructure and human collective capacity. December 2026 research dossiers and institutional partnerships.',
};

export default function ResearchPage() {
  return (
    <main lang="en" className="gateway-subpage not-prose">
      <header className="gateway-heading">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#1e6864]">kOA Digital Ecosystem · December 2026</p>
        <h1>Cumulative Human Capacity Research Programme</h1>
        <p>Research and engineering for modular, multilingual and polycentric sociotechnical infrastructure that increases human collective capacity while preserving individual freedom and organizational autonomy.</p>
        <p>Two principles unify the programme: governed composition of cumulative capabilities, and composition without implicit transfer of authority.</p>
        <p><Link className="gateway-link" href="/impact">The kOA Multiplier — the potential impact of cumulative human capacity</Link></p>
        <p><Link className="gateway-link" href="/topics">Explore the research and related proposals by question</Link></p>
      </header>
      <section className="koa-reference-card mb-8">
        <h2 className="text-2xl font-semibold">Institutional and Technological Overview</h2>
        <p className="mt-3">An introduction for research, technology and institutional partners, covering the architecture, distinctive properties, selected engineering evidence and opportunities for collaboration.</p>
        <p className="mt-4"><a className="koa-button koa-primary" href="/research/documents/institutional-overview.pdf">Read the overview (PDF, EN) →</a></p>
      </section>
      <section aria-labelledby="research-axes">
        <div className="gateway-heading"><h2 id="research-axes">Four complementary research perspectives</h2><p>Each dossier investigates a distinct research question. They complement each other without forming mandatory runtime layers.</p></div>
        <div className="grid gap-5 md:grid-cols-2">
          <article className="koa-reference-card">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#1e6864]">Research dossier · A</p>
            <h3 className="text-xl font-semibold mt-2">Beyond Writing Code</h3>
            <p className="mt-2 font-medium">Abstraction, Human Orchestration and Evidence-Based AI-Assisted Engineering</p>
            <p className="mt-3">Investigates human-directed automation, reusable engineering capabilities, experimental orchestration and evidence-based qualification.</p>
            <p className="mt-4"><a className="koa-button" href="/research/documents/A-beyond-writing-code.pdf">Read dossier A (PDF, EN) →</a></p>
          </article>
          <article className="koa-reference-card">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#1e6864]">Research dossier · B</p>
            <h3 className="text-xl font-semibold mt-2">Engineering for Human and Institutional Sovereignty</h3>
            <p className="mt-2 font-medium">A Reproducible, Deterministic and Resilient Digital Infrastructure for Long-Term Collective Autonomy</p>
            <p className="mt-3">Studies reproducible operating environments, local autonomy, resilience, safe degradation and voluntary refederation.</p>
            <p className="mt-4"><a className="koa-button" href="/research/documents/B-engineering-sovereignty.pdf">Read dossier B (PDF, EN) →</a></p>
          </article>
          <article className="koa-reference-card">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#1e6864]">Research dossier · C</p>
            <h3 className="text-xl font-semibold mt-2">Knowledge as Infrastructure</h3>
            <p className="mt-2 font-medium">Semantic Sovereignty, Multilingual Communication and Knowledge Interoperability</p>
            <p className="mt-3">Examines semantic identity, native knowledge structures, multilingual realization, provenance and governed reuse across representations.</p>
            <p className="mt-4"><a className="koa-button" href="/research/documents/C-knowledge-as-infrastructure.pdf">Read dossier C (PDF, EN) →</a></p>
          </article>
          <article className="koa-reference-card">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#1e6864]">Research dossier · D</p>
            <h3 className="text-xl font-semibold mt-2">Human Collective Capacity</h3>
            <p className="mt-2 font-medium">A Sociotechnical Infrastructure for Composable, Autonomous and Cumulative Collaboration</p>
            <p className="mt-3">Studies the composition of human capabilities, contextual expertise, collective discernment, coordination and cumulative learning.</p>
            <p className="mt-4"><a className="koa-button" href="/research/documents/D-human-collective-capacity.pdf">Read dossier D (PDF, EN) →</a></p>
          </article>
        </div>
      </section>
      <section className="koa-reference-card mt-8">
        <h2 className="text-2xl font-semibold">Selected engineering evidence</h2>
        <ul className="mt-3 space-y-2 list-disc pl-5">
          <li>21 September 2026: local qualification of the Konnaxion–Orgo decision-to-action and operational impact return path, including replay integrity.</li>
          <li>November 2026: 4,445 passing GF Wordbench tests reported by the project.</li>
          <li>11 December 2026: private knowledge qualification reporting 2,060 references without drift and six priority language flows.</li>
        </ul>
        <p className="mt-3">These records concern specific tested versions and environments. They do not establish independent validation or production readiness of the whole ecosystem.</p>
        <p className="mt-4"><Link href="/evidence" className="koa-button">Evidence &amp; documentation →</Link></p>
      </section>
      <section className="koa-reference-card mt-8">
        <h2 className="text-2xl font-semibold">Research and technology partnerships</h2>
        <p className="mt-3">The programme seeks funded, remote research and engineering partnerships with defined responsibilities, resources and deliverables: independent evaluation, targeted development, experiments, pilots and deployment. Collaboration builds on existing technology and should be possible without mandatory travel or relocation.</p>
        <p className="mt-3">The proposed first step is to identify a relevant research area, agree on a bounded scope and establish a viable funding and collaboration mechanism. AI-assisted engineering, intellectual property, confidentiality and compensation should be addressed explicitly.</p>
        <p className="mt-4"><a className="koa-button koa-primary" href="mailto:rejean.mccormick@initkoa.org">Contact Réjean McCormick →</a></p>
      </section>
      <p className="gateway-note mt-6">Increasing collective power without diminishing individual freedom.</p>
    </main>
  );
}
