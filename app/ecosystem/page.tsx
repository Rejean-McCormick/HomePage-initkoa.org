import Link from 'next/link';
import { finalArchitecture } from '@/lib/final-system';


export const metadata = {
  title: 'Ecosystem — kOA Digital Ecosystem',
  description: 'Explore the target functional architecture of the kOA Digital Ecosystem: 24 independently owned capabilities and their boundaries.',
};

const categories = [
  { title: 'Knowledge and sources', ids: ['FC-01', 'FC-02', 'FC-03', 'FC-04', 'FC-05', 'FC-06'] },
  { title: 'Collective, educational and institutional work', ids: ['FC-07', 'FC-08', 'FC-09', 'FC-10', 'FC-11'] },
  { title: 'Language, security and execution', ids: ['FC-12', 'FC-13', 'FC-14', 'FC-15', 'FC-16', 'FC-17'] },
  { title: 'Qualification, domains and continuity', ids: ['FC-18', 'FC-19', 'FC-20', 'FC-21', 'FC-22', 'FC-23', 'FC-24'] },
];

export default function EcosystemArchitecture() {
  return (
    <main lang="en" className="not-prose mx-auto max-w-5xl py-10">
      <p className="text-xs uppercase tracking-widest font-bold text-[#1e6864]">Ecosystem / architecture</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">How the kOA Digital Ecosystem fits together</h1>
      <p className="mt-5 text-lg leading-8 text-slate-700">
        The kOA Digital Ecosystem is a modular, multilingual, polycentric sociotechnical infrastructure designed to increase human collective capacity while preserving individual freedom and organizational autonomy. Apolitical in scope, it supports people and autonomous organizations in knowing, choosing, acting and remembering together. Its core is designed to operate without AI; local and offline capabilities are qualified per component and deployment profile.
      </p>
      <p className="mt-4 leading-7 text-slate-700">Governed composition of cumulative capabilities, and composition without implicit transfer of authority, unify the architecture. Increasing collective power without diminishing individual freedom.</p>
      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[#1e6864]">
        <li><Link href="/portfolio?scope=core">54 current owner roles</Link></li>
        <li><Link href="/fr/ecosystem" lang="fr">Français</Link></li>
        <li><Link href="/platforms">Platforms</Link></li>
        <li><Link href="/learning-and-culture">Learning &amp; Culture</Link></li>
        <li><Link href="/research">Research &amp; partnerships</Link></li>
        <li><Link href="/evidence">Evidence &amp; Documentation</Link></li>
      </ul>
      <p className="mt-4 text-sm border-l-4 border-[#1e6864] pl-4 text-slate-600">
        <strong>Target design, not deployment evidence.</strong> The catalogue below describes the intended system as of {finalArchitecture.as_of}.
        A documented contract, build or code snapshot does not establish a qualified integration or public release.
      </p>
      <dl className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="Target architecture coverage">
        {[
          { label: 'Functional chains', value: finalArchitecture.scope.chain_count },
          { label: 'Registered repositories', value: finalArchitecture.scope.repository_count },
          { label: 'Proposed owner boundaries', value: finalArchitecture.scope.boundary_count },
        ].map((item) => (
          <div key={item.label} className="koa-reference-card">
            <dt className="text-sm text-slate-600">{item.label}</dt>
            <dd className="mt-2 text-3xl font-semibold tabular-nums text-[#1e6864]">{item.value}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-10 koa-crystal koa-context-panel" aria-labelledby="interactive-map-title">
        <p className="text-xs font-bold uppercase tracking-widest text-[#1e6864]">Public interactive atlas</p>
        <h2 id="interactive-map-title" className="mt-2 text-2xl font-semibold text-slate-900">Explore the ecosystem through its documented paths</h2>
        <p className="mt-3 leading-7 text-slate-700">The kOA Graph links applications, ownership boundaries, contracts and dated documentation. Its dated public reference inventory is distinct from the current C0 architecture of 54 roles and the 24 target functional chains below. A mapped relationship does not by itself establish a live production integration.</p>
        <div className="mt-4 flex flex-wrap gap-3"><a href="/portfolio" className="koa-button koa-primary">Explore 103 public projects →</a><a href="/connections?type=architecture" className="koa-button">Explore dated Ecosystem Connections →</a></div>
      </section>
      <section className="mt-12" aria-labelledby="functional-groups">
        <div className="flex flex-wrap justify-between items-baseline gap-4">
          <h2 id="functional-groups" className="text-2xl font-semibold">Functional capabilities</h2>
          <Link className="text-[#1e6864] underline underline-offset-4" href="/ecosystem/functional-chains">Browse all 24 chains</Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 mt-6">
          {categories.map((group) => (
            <div key={group.title} className="koa-reference-card">
              <h3 className="font-semibold text-slate-900 mb-3">{group.title}</h3>
              <ul className="space-y-2 text-sm">
                {group.ids.map((id) => {
                  const chain = finalArchitecture.chains.find((item) => item.id === id);
                  return chain ? <li key={id}><Link className="hover:underline text-[#1e6864]" href={`/ecosystem/functional-chains/${id}`}><span className="font-mono mr-2">{id}</span>{chain.title}</Link></li> : null;
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-12 border-t border-slate-200 pt-8" aria-labelledby="separate-authorities">
        <h2 id="separate-authorities" className="text-2xl font-semibold">Boundaries that matter</h2>
        <p className="mt-4 leading-7 text-slate-700">Skope/EncyK collects research; Médiathèque preserves sources; Kristal Framework defines identity and validation contracts; declared owners and recognition authorities govern instances. The Authoring Kit supports local construction and checking. Konnaxion owns participation and finalized DecisionRecords, while Orgo owns real Cases and Tasks. An educational preview cannot create work or write to Moodle without separate authority.</p>
        <p className="mt-4 leading-7 text-slate-700">Koali Spaces is an optional presentation layer. Content qualification, publication consent and host activation are separate lifecycle decisions.</p>
        <p className="mt-5 text-sm text-slate-600">
          The detailed normative owner specifications belong to their repositories. See the{' '}
          <a className="text-[#1e6864] underline underline-offset-4" href="https://github.com/Rejean-McCormick/kOA-Digital-Ecosystem">C0 source repository</a>
          {' '}and the <a className="text-[#1e6864] underline underline-offset-4" href="https://docs.initkoa.org/">documentation portal</a> for source-attributed context.
        </p>
      </section>
    </main>
  );
}
