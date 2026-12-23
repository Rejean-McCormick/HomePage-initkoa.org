import Link from 'next/link';
import { notFound } from 'next/navigation';
import { finalArchitecture, getFunctionalChain } from '@/lib/final-system';
import { ChainWorldLinks } from '@/components/KsmWorldHighlights';
import { chainHref } from '@/lib/koa-connections-language';
import { currentChainText } from '@/lib/koa-current-architecture';

const ownerCopy:Record<string,string>={
  "FC-01":"Skope / EncyK intégré",
  "FC-13":"Spek / SemantiK-Architect / responsables de la publication des sites",
  "FC-14":"Konfid / Daat / PEP de chaque propriétaire",
  "FC-15":"Konductor / adaptateurs des propriétaires",
  "FC-17":"Koali-Spaces / responsables des interfaces des produits",
  "FC-18":"KristalDiag / KonnaxionDiag / outils LevelUpDiag / kOA C0",
  "FC-19":"Kontainer / Konstellation-Light / responsables de la création",
  "FC-20":"Klinik / Pathos (qualification indépendante et autorisation clinique distinctes)",
  "FC-23":"Interaction-Kernel / Daat / les deux produits propriétaires concernés",
  "FC-24":"Chaque propriétaire de produit / hébergeur de plateforme / diagnostics indépendants",
};
export function generateStaticParams(){return finalArchitecture.chains.map(c=>({id:c.id}));}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){
  const chain=getFunctionalChain((await params).id);
  return {title:chain?chain.id+" : "+currentChainText(chain.id,"fr").title+" — kOA":"Chaîne fonctionnelle introuvable — kOA"};
}
export default async function ChainDetailFR({params}:{params:Promise<{id:string}>}){
  const chain=getFunctionalChain((await params).id);
  if(!chain)notFound();
  const copy=currentChainText(chain.id,"fr");
  const sourcePath=chain.source_path.replace(/^docs\/target\//,"final-system/").replace(/\.md$/,"/");
  return <main lang="fr" className="not-prose max-w-4xl mx-auto py-10">
    <Link href={chainHref("","fr")} className="text-sm text-[#1e6864] hover:underline">← Toutes les chaînes fonctionnelles</Link>
    <p><Link href={chainHref(chain.id,"en")} lang="en" className="text-sm text-[#1e6864]">English</Link></p>
    <p className="mt-8 font-mono text-sm text-[#1e6864]">{chain.id} · Architecture cible</p>
    <h1 className="mt-3 text-4xl font-semibold text-slate-900">{copy.title}</h1>
    <section className="mt-8 rounded-xl bg-slate-50 border border-slate-200 p-6">
      <h2 className="text-lg font-semibold">Résultat visé</h2>
      <p className="mt-2 text-slate-700 leading-7">{copy.description}</p>
      <h2 className="text-lg font-semibold mt-6">Produits et propriétaires responsables</h2>
      <p className="mt-2 text-slate-700 leading-7">{ownerCopy[chain.id]??chain.owners}</p>
    </section>
    <p className="mt-7 text-sm leading-7 text-slate-600">Résumé public de l’architecture cible, et non bilan opérationnel. La réalisation, l’acceptation des contrats et le déploiement nécessitent des preuves distinctes de leurs propriétaires.</p>
    <p className="mt-4 text-sm"><a className="text-[#1e6864] hover:underline" href={`https://docs.initkoa.org/${sourcePath}`}>Consulter la spécification technique de référence (EN)</a>.</p>
    <ChainWorldLinks chainId={chain.id} locale="fr"/>
  </main>;
}
