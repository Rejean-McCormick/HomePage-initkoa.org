import Link from 'next/link';
import { finalArchitecture } from '@/lib/final-system';
import { worldsForChain, directoryHref } from '@/lib/ksm-world-connections';
import { chainHref } from '@/lib/koa-connections-language';
import { currentChainText } from '@/lib/koa-current-architecture';

export const metadata = {
  title: '24 chaînes fonctionnelles — Écosystème numérique kOA',
  description: 'Les capacités fonctionnelles de l’architecture cible, distinctes des preuves de réalisation et de déploiement.',
};

export default function FunctionalChainsIndexFR() {
  return (
    <main lang="fr" className="not-prose max-w-4xl mx-auto py-10">
      <Link href="/fr/connections" className="text-sm text-[#1e6864] hover:underline">← Connexions de l’écosystème</Link>
      <h1 className="mt-5 text-4xl font-semibold">Chaînes fonctionnelles</h1>
      <Link href="/ecosystem/functional-chains" lang="en" className="text-sm text-[#1e6864]">English</Link>
      <p className="mt-4 text-slate-700 leading-7">Chaque chaîne décrit une capacité indépendante, ses responsables et le résultat visé. Les chaînes se composent au moyen de contrats explicitement adoptés et testés.</p>
      <p className="mt-3 text-sm text-slate-600"><strong>Spécification de conception :</strong> aucune fiche ne constitue à elle seule une preuve de déploiement.</p>
      <ol className="mt-8 grid gap-4">
        {finalArchitecture.chains.map(chain=>{
          const copy=currentChainText(chain.id,"fr"), count=worldsForChain(chain.id).length;
          return <li key={chain.id} className="rounded-lg border border-slate-200 p-5 hover:border-[#1e6864]">
            <Link href={chainHref(chain.id,"fr")} className="block text-[#1e6864] hover:underline font-semibold text-lg"><span className="mr-3 font-mono text-sm">{chain.id}</span>{copy.title}</Link>
            <p className="text-sm text-slate-700 mt-2">{copy.description}</p>
            {count>0&&<Link className="ksm-chain-count" href={directoryHref("fr",{type:"worlds",chain:chain.id})}>{count} Worlds associés · propositions éditoriales →</Link>}
          </li>;
        })}
      </ol>
    </main>
  );
}
