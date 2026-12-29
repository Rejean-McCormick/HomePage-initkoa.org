import Link from "next/link";
import { getPublicChainIndex, publicChainIndexMetadata } from "@/lib/koa-current-architecture";
import { worldsForChain, directoryHref } from "@/lib/ksm-world-connections";

export const metadata = publicChainIndexMetadata("fr");

export default function FunctionalChainsIndexFR() {
  const index = getPublicChainIndex("fr");
  return (
    <main lang="fr" className="not-prose max-w-4xl mx-auto py-10">
      <Link href="/fr/connections" className="text-sm text-[#1e6864] hover:underline">← Connexions de l’écosystème</Link>
      <h1 className="mt-5 text-4xl font-semibold">{index.heading}</h1>
      <Link href={index.languages.en} lang="en" className="text-sm text-[#1e6864]">English</Link>
      <p className="mt-4 text-slate-700 leading-7">{index.intro}</p>
      <p className="mt-3 text-sm text-slate-600">{index.scopeNote}</p>
      <p className="mt-3 text-sm text-slate-600">
        {index.statusLabel} · Métadonnées publiques C0 du <time dateTime={index.asOf}>{index.asOf}</time>.
      </p>
      <p className="mt-2 text-sm text-slate-600">{index.provenanceNote}</p>
      <ol className="mt-8 grid gap-4">
        {index.chains.map(chain=>{
          const count=worldsForChain(chain.id).length;
          return <li key={chain.id} className="rounded-lg border border-slate-200 p-5 hover:border-[#1e6864]">
            <Link href={chain.href} className="block text-[#1e6864] hover:underline font-semibold text-lg"><span className="mr-3 font-mono text-sm">{chain.id}</span>{chain.title}</Link>
            <p className="text-sm text-slate-700 mt-2">{chain.description}</p>
            {count>0&&<Link className="ksm-chain-count" href={directoryHref("fr",{type:"worlds",chain:chain.id})}>{count} Worlds associés · propositions éditoriales →</Link>}
          </li>;
        })}
      </ol>
    </main>
  );
}
