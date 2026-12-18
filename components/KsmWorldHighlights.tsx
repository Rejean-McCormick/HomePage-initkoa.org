import { FacetSurface } from "@/app/design/Facet";
import SiteLink from "@/components/SiteLink";
import { featured, directoryHref, worldHref, graphHref, domainLabel, worldsForChain, type Locale, type World } from "@/lib/ksm-world-connections";

export function WorldTile({world,locale}:{world:World;locale:Locale}) {
  const fr=locale==="fr";
  return <article className="ksm-world-tile">
    {/* Static copy of the owner's public Mosaic illustration, not a generated replacement. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={world.image} alt="" width={627} height={627} loading="lazy" decoding="async" />
    <div className="ksm-world-copy">
      <p className="facet-meta">{domainLabel(world.domain,locale)}</p>
      <h3>{world.title[locale]}</h3>
      <p>{world.intent[locale]}</p>
      <div className="ksm-world-actions">
        <a href={worldHref(world,locale)}>{fr?"Scénario Mosaic":"Mosaic scenario"} <span aria-hidden="true">↗</span></a>
        <a href={graphHref(world,locale)}>kOA Graph <span aria-hidden="true">↗</span></a>
        <SiteLink href={directoryHref(locale,{type:"worlds",world:world.world_key})}>{fr?"Connexions":"Connections"} <span aria-hidden="true">→</span></SiteLink>
      </div>
    </div>
  </article>;
}

export default function KsmWorldHighlights({locale}:{locale:Locale}){
  const fr=locale==="fr";
  return <FacetSurface id="ksm-worlds" className="ksm-world-section not-prose" lang={locale} aria-labelledby="ksm-world-title">
    <div className="gateway-heading">
      <h2 id="ksm-world-title">{fr?"Un écosystème au service de la vie quotidienne":"An ecosystem for everyday life"}</h2>
      <p>{fr?"Découvrir les usages humains, puis les systèmes et leurs responsabilités.":"Discover human uses, then explore the systems and their responsibilities."}</p>
    </div>
    <div className="ksm-world-grid">{featured.map(w=><WorldTile key={w.world_key} world={w} locale={locale}/>)}</div>
    <nav className="facet-actions ksm-world-nav" aria-label={fr?"Explorer l’écosystème":"Explore the ecosystem"}>
      <SiteLink className="facet-action" data-primary href={directoryHref(locale,{type:"worlds"})}>{fr?"Explorer les 13 Worlds":"Explore all 13 Worlds"} <span aria-hidden="true">→</span></SiteLink>
      <a className="facet-action" href={"/go/mosaic?lang="+locale}>Koali Scenario Mosaic ↗</a>
      <a className="facet-action" href={"/go/graph?lang="+locale}>kOA Graph ↗</a>
    </nav>
    <p className="facet-meta">{fr?"Scénarios synthétiques ; aucun déploiement institutionnel n’est attesté.":"Synthetic scenarios; no institutional deployment is attested."}</p>
  </FacetSurface>;
}
export function ChainWorldLinks({chainId,locale="en"}:{chainId:string;locale?:Locale}){
  const fr=locale==="fr";
  const list=worldsForChain(chainId);
  if(!list.length)return null;
  return <FacetSurface className="ksm-chain-worlds not-prose" aria-labelledby="ksm-chain-title">
    <h2 id="ksm-chain-title">{fr?"Scénarios associés":"Related scenarios"}</h2>
    <p className="facet-meta">{fr?"Associations éditoriales proposées. Un scénario ne démontre pas que cette chaîne est qualifiée ou déployée.":"Proposed editorial associations. A scenario is not evidence that this functional chain is qualified or deployed."}</p>
    <ul>{list.map(w=><li key={w.world_key}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={w.image} alt="" width={64} height={64} loading="lazy"/>
      <div><strong>{w.title[locale]}</strong><nav className="ksm-world-actions">
        <a href={worldHref(w,locale)}>Mosaic ↗</a><a href={graphHref(w,locale)}>kOA Graph ↗</a><SiteLink href={directoryHref(locale,{world:w.world_key,type:"worlds"})}>{fr?"Connexions":"Connections"} →</SiteLink>
        <a lang={fr?"en":"fr"} href={worldHref(w,fr?"en":"fr")}>{fr?"Scenario EN":"Scénario FR"} ↗</a>
      </nav></div>
    </li>)}</ul>
  </FacetSurface>;
}
