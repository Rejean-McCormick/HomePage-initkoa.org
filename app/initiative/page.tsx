import { KOALI_GUIDE_EN_URL } from "@/lib/site-navigation";
import SiteLink from "@/components/SiteLink";
import { FacetHero, FacetHeroCopy, FacetEyebrow, FacetSurface, FacetTileIcon } from "@/app/design/Facet";
import { Network, Landmark, BookOpen, Building2 } from "lucide-react";

export const metadata = {
  title: "The kOA Initiative — Knowledge in common",
  description: "Explore the kOA Initiative: scientific and technological research, political proposals, the King Klown Universe and related projects.",
  alternates: { canonical: "/initiative" },
};

export default function InitiativeVisionPage() {
  return <main lang="en" className="koa-home koa-public-gateway not-prose">
    <FacetHero className="gateway-hero" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
      <FacetHeroCopy>
        <FacetEyebrow>The kOA Initiative</FacetEyebrow>
        <h1 className="facet-display">Knowledge in common.</h1>
        <p className="facet-lead">kOA brings together scientific and technological research, political and institutional proposals, artistic creation and cultural exploration.</p>
        <div className="facet-actions"><SiteLink className="facet-action" data-primary href="/initiatives">Explore the initiatives →</SiteLink><SiteLink className="facet-action" href="/about">About the creator →</SiteLink></div>
      </FacetHeroCopy>
    </FacetHero>
    <section className="koa-home-section" aria-labelledby="domains-title">
      <div className="gateway-heading"><h2 id="domains-title">Explore the initiative</h2></div>
      <div className="gateway-pillars">
        <FacetSurface className="gateway-pillar"><FacetTileIcon><Network size={24}/></FacetTileIcon><FacetEyebrow>Science &amp; technology</FacetEyebrow><h3>kOA Digital Ecosystem</h3><p>An apolitical, modular, multilingual and polycentric sociotechnical infrastructure designed to increase human collective capacity while preserving individual freedom and organizational autonomy.</p><p>Increasing collective power without diminishing individual freedom.</p><SiteLink className="gateway-link" href="/ecosystem">Architecture →</SiteLink><SiteLink className="gateway-link" href="/research">Research &amp; partnerships →</SiteLink></FacetSurface>
        <FacetSurface className="gateway-pillar"><FacetTileIcon><Landmark size={24}/></FacetTileIcon><FacetEyebrow>Politics &amp; institutions</FacetEyebrow><h3>Political initiatives</h3><p>Proposals for civic governance, institutional organization and international cooperation.</p><SiteLink className="gateway-link" href="/initiatives/civic-governance">Civic Governance Proposal →</SiteLink><SiteLink className="gateway-link" href="/initiatives/ukraine-peace-plan">Ukraine Peace Plan →</SiteLink></FacetSurface>
        <FacetSurface className="gateway-pillar"><FacetTileIcon><BookOpen size={24}/></FacetTileIcon><FacetEyebrow>Art &amp; culture</FacetEyebrow><h3>King Klown Universe</h3><p>Stories, music, symbolic worlds, education and creative expression.</p><SiteLink className="gateway-link" href={KOALI_GUIDE_EN_URL}>Explore Koali ↗</SiteLink><SiteLink className="gateway-link" href="/play">Watch &amp; listen →</SiteLink><SiteLink className="gateway-link" href="https://uckk.org/">King Klown Univers-City ↗</SiteLink></FacetSurface>
        <FacetSurface className="gateway-pillar"><FacetTileIcon><Building2 size={24}/></FacetTileIcon><FacetEyebrow>Related projects</FacetEyebrow><h3>Infrastructure &amp; exploration</h3><p>Explore Kristal Farms, Kin City and other research and experimental projects.</p><SiteLink className="gateway-link" href="/infrastructures">Infrastructure projects →</SiteLink><SiteLink className="gateway-link" href="/research/pi-theory">Pi Theory →</SiteLink></FacetSurface>
      </div>
    </section>
  </main>;
}
