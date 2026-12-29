import Link from "next/link";
import { ChainWorldLinks } from "@/components/KsmWorldHighlights";
import { publicChainHref, type PublicChainLocale, type PublicChainView } from "@/lib/functional-chain-public.mjs";

export function FunctionalChainDetail({ chain, locale }: { chain: PublicChainView; locale: PublicChainLocale }) {
  const fr = locale === "fr";
  const other = fr ? "en" : "fr";
  return (
    <main lang={locale} className="not-prose max-w-4xl mx-auto py-10">
      <Link href={publicChainHref("", locale)} className="text-sm text-[#1e6864] hover:underline">
        {fr ? "← Toutes les chaînes fonctionnelles" : "← All functional chains"}
      </Link>
      <p><Link href={chain.languages[other]} lang={other} className="text-sm text-[#1e6864]">
        {fr ? "English" : "Français"}
      </Link></p>
      <p className="mt-8 font-mono text-sm text-[#1e6864]">
        {chain.id} · {chain.statusLabel}
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-slate-900">{chain.title}</h1>
      <p className="mt-3 text-sm text-slate-600">
        {fr ? "Métadonnées publiques C0 du " : "Public C0 metadata as of "}<time dateTime={chain.asOf}>{chain.asOf}</time>.
      </p>
      <section className="mt-8 rounded-xl bg-slate-50 border border-slate-200 p-6">
        <h2 className="text-lg font-semibold">{fr ? "Résultat visé" : "Intended outcome"}</h2>
        <p className="mt-2 text-slate-700 leading-7">{chain.description}</p>
        <h2 className="text-lg font-semibold mt-6">{fr ? "Produits et propriétaires responsables" : "Responsible products and owners"}</h2>
        <p className="mt-2 text-slate-700 leading-7">{chain.owners}</p>
        {chain.ownerReferences.length > 0 && (
          <>
            <h3 className="font-semibold mt-5">{fr ? "Dépôts explicitement nommés dans C0" : "Repositories explicitly named in C0"}</h3>
            <ul className="mt-3 grid gap-3 text-sm text-slate-700">
              {chain.ownerReferences.map(owner => (
                <li key={owner.repository}>
                  <a className="text-[#1e6864] hover:underline font-semibold" href={owner.href}>{owner.repository.split("/")[1]}</a>
                  <p lang={owner.roleLanguage} className="mt-1">{fr && owner.roleLanguage === "en" ? "(EN) " : ""}{owner.role}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <p className="mt-7 text-sm leading-7 text-slate-600">{chain.scopeNote}</p>
      <p className="mt-4 text-sm">
        <a className="text-[#1e6864] hover:underline" href={chain.documentationUrl}>
          {fr ? "Consulter la spécification technique de référence (EN)" : "Read the detailed source-attributed specification in the documentation portal"}
        </a>.
      </p>
      <p className="mt-2 text-sm leading-7 text-slate-600">{chain.provenanceNote}</p>
      {chain.relatedLinks.length > 0 && (
        <section className="mt-7">
          <h2 className="text-lg font-semibold">{chain.relatedHeading}</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">{chain.relatedNote}</p>
          <ul className="mt-3 grid gap-2 text-sm">
            {chain.relatedLinks.map(link => (
              <li key={link.href}><Link href={link.href} className="text-[#1e6864] hover:underline">{link.label}</Link></li>
            ))}
          </ul>
        </section>
      )}
      <ChainWorldLinks chainId={chain.id} locale={locale} />
    </main>
  );
}
