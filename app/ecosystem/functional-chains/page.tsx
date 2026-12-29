import Link from "next/link";
import { getPublicChainIndex, publicChainIndexMetadata } from "@/lib/koa-current-architecture";
import { worldsForChain, directoryHref } from "@/lib/ksm-world-connections";

export const metadata = publicChainIndexMetadata("en");

export default function FunctionalChainsIndex() {
  const index = getPublicChainIndex("en");
  return (
    <main lang="en" className="not-prose max-w-4xl mx-auto py-10">
      <Link href="/ecosystem" className="text-sm text-[#1e6864] hover:underline">← Final-system overview</Link>
      <h1 className="mt-5 text-4xl font-semibold">{index.heading}</h1>
      <Link href={index.languages.fr} lang="fr" className="text-sm text-[#1e6864]">Français</Link>
      <p className="mt-4 text-slate-700 leading-7">{index.intro}</p>
      <p className="mt-3 text-sm text-slate-600">{index.scopeNote}</p>
      <p className="mt-3 text-sm text-slate-600">
        {index.statusLabel} · Public C0 metadata as of <time dateTime={index.asOf}>{index.asOf}</time>.
      </p>
      <p className="mt-2 text-sm text-slate-600">{index.provenanceNote}</p>
      <ol className="mt-8 grid gap-4">
        {index.chains.map((chain) => (
          <li key={chain.id} className="rounded-lg border border-slate-200 p-5 hover:border-[#1e6864]">
            <Link href={chain.href} className="block text-[#1e6864] hover:underline font-semibold text-lg">
              <span className="mr-3 font-mono text-sm">{chain.id}</span>{chain.title}
            </Link>
            <p className="text-sm text-slate-700 mt-2">{chain.description}</p>
            {worldsForChain(chain.id).length>0 && <Link className="ksm-chain-count" href={directoryHref("en",{type:"worlds",chain:chain.id})}>{worldsForChain(chain.id).length} related Worlds · proposed associations →</Link>}
          </li>
        ))}
      </ol>
    </main>
  );
}
