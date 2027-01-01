import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Boxes, Compass, FileCheck2, Layers, Network, ShieldCheck } from 'lucide-react';
import TechnologyCatalog from './TechnologyCatalog';
import { TECHNOLOGY_CATALOG, TECHNOLOGY_CATEGORIES } from '@/lib/technology-catalog';

export const metadata: Metadata = {
  title: 'Technology & applications — kOA Digital Ecosystem',
  description: 'Explore the kOA Digital Ecosystem systems, applications and tools, alongside related initiative projects.',
  alternates: { canonical: '/technology' },
};

const PILLARS = [
  {
    number: '01', icon: <Network className="h-6 w-6" aria-hidden="true" />,
    title: 'Connect systems',
    description: 'Document how separately governed systems can exchange knowledge and work.',
    names: 'Koali · Interaction Kernel · Konnaxion · Orgo',
  },
  {
    number: '02', icon: <FileCheck2 className="h-6 w-6" aria-hidden="true" />,
    title: 'Preserve knowledge',
    description: 'Keep sources, uncertainty and provenance visible when knowledge is reviewed, used and published.',
    names: 'Kristal · SenTient · Konstellation · SemantiK',
  },
  {
    number: '03', icon: <Compass className="h-6 w-6" aria-hidden="true" />,
    title: 'Design learning and creative experiences',
    description: 'Connect educational tools, media and research while making the status of each experience clear.',
    names: 'eKole · Kontexte · Kompose · Spek · Kolor',
  },
];

export default function TechnologyOverviewPage() {
  return (
    <main data-technology-overview className="technology-overview not-prose min-h-screen bg-[var(--koa-canvas)] text-[var(--koa-text)]">
      <header className="koa-mineral koa-signature mx-auto max-w-7xl mt-6">
        <div className="relative mx-auto max-w-7xl px-5 pb-8 pt-8 sm:px-8 lg:px-10">
          <div className="mb-9 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[var(--koa-focus)]">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--koa-brand-primary)]" /> kOA Digital Ecosystem / TECHNOLOGY
          </div>
          <h1 className="max-w-5xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            Technology and applications
          </h1>
          <p className="mt-7 max-w-3xl text-lg leading-8 text-[var(--koa-muted)] sm:text-xl">
            Find the applications, foundations and research behind the kOA Digital Ecosystem, alongside related initiative projects.
            Each entry describes a role and links to its documentation.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/portfolio" className="koa-button koa-primary">Explore the 103-project atlas <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
            <a href="https://rejean-mccormick.github.io/Omni-Wiki-Rejean-King-Klown/Rejean-en/" className="koa-button">
              Omni-Wiki documentation <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <a href="#catalogue" className="koa-button">
              Explore the catalog <ArrowDown aria-hidden="true" className="h-4 w-4" />
            </a>
            <a href="https://rejean-mccormick.github.io/kOA-Digital-Ecosystem-GitHub-Audit/#apps" target="_blank" rel="noopener noreferrer" className="koa-button">
              Engineering audit <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-16 grid gap-5 border-t border-[var(--koa-line)] pt-7 sm:grid-cols-3">
            <div><strong className="block text-3xl font-semibold sm:text-4xl">{TECHNOLOGY_CATALOG.length}</strong><span className="mt-1 block text-sm text-[var(--koa-muted)]">selected technology entries</span></div>
            <div><strong className="block text-3xl font-semibold sm:text-4xl">{TECHNOLOGY_CATEGORIES.length}</strong><span className="mt-1 block text-sm text-[var(--koa-muted)]">technology categories</span></div>
            <div><strong className="block text-base font-semibold text-[var(--koa-focus)] sm:text-lg">Sources and scope</strong><span className="mt-1 block text-sm text-[var(--koa-muted)]">project documentation and evidence</span></div>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10" aria-labelledby="pillar-title">
        <div className="mb-9 max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--koa-focus)]">How to read the ecosystem</span>
          <h2 id="pillar-title" className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">Responsibilities that work together</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">The catalog distinguishes what each component does and where its authority starts and ends.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {PILLARS.map((item) => (
            <article key={item.number} className="koa-reference-card">
              <div className="flex items-center justify-between text-[var(--koa-focus)]"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--koa-raised)]">{item.icon}</span><span className="font-mono text-sm text-slate-400">{item.number}</span></div>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-3 flex-1 leading-7 text-slate-600">{item.description}</p>
              <p className="mt-6 border-t border-slate-100 pt-4 text-sm font-medium leading-6 text-[var(--koa-focus)]">{item.names}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white" aria-labelledby="entry-title">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:px-10">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--koa-raised)] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[var(--koa-focus)]"><Layers aria-hidden="true" className="h-4 w-4" /> Start here</span>
            <h2 id="entry-title" className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">Different roles for working with knowledge</h2>
            <p className="mt-4 leading-7 text-slate-600">Kristal represents knowledge states. SenTient helps interpret inputs, Konstellation provides views, and SemantiK Architect expresses structured content in human languages.</p>
            <Link href="/technology/kristal" className="mt-6 inline-flex items-center gap-2 font-semibold text-[var(--koa-focus)] hover:underline">Explore Kristal <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[{name:'Kristal',role:'State & provenance'},{name:'SenTient',role:'Interpretation & matching'},{name:'Konstellation',role:'Navigation & reading'},{name:'SemantiK Architect',role:'Multilingual rendering'}].map((item) => (
              <div key={item.name} className="koa-reference-card"><Boxes className="mb-4 h-5 w-5 text-[var(--koa-focus)]" aria-hidden="true" /><strong className="block text-lg text-slate-900">{item.name}</strong><span className="mt-1 block text-sm text-slate-600">{item.role}</span></div>
            ))}
          </div>
        </div>
      </section>

      <TechnologyCatalog />

      <footer className="koa-mineral koa-signature">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:px-10">
          <div><ShieldCheck className="h-7 w-7 text-teal-300" aria-hidden="true" /><h2 className="mt-4 text-2xl font-semibold">Sources and development status</h2><p className="mt-3 max-w-xl leading-7 text-[var(--koa-muted)]">Use the architecture map for responsibilities, the engineering audit for dated evidence and the Context Packs for source-linked documentation.</p></div>
          <div className="flex flex-col justify-center gap-3">
            <Link href="/technology/context-packs" className="inline-flex items-center justify-between rounded-xl border border-[var(--koa-line)] p-4 font-semibold hover:bg-[var(--koa-raised)]">Context Packs <ArrowRight aria-hidden="true" className="h-5 w-5" /></Link>
            <Link href="/ecosystem" className="inline-flex items-center justify-between rounded-xl border border-[var(--koa-line)] p-4 font-semibold hover:bg-[var(--koa-raised)]">Ecosystem architecture <ArrowRight aria-hidden="true" className="h-5 w-5" /></Link>
            <a href="https://github.com/Rejean-McCormick/kOA-Digital-Ecosystem" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-between rounded-xl border border-[var(--koa-line)] p-4 font-semibold hover:bg-[var(--koa-raised)]">Canonical source <ArrowUpRight aria-hidden="true" className="h-5 w-5" /></a>
          </div>
        </div>
      </footer>
    </main>
  );
}
