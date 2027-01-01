import { FacetHero, FacetHeroCopy, FacetEyebrow, FacetTileIcon, FacetSurface } from "@/app/design/Facet";
import SiteLink from "@/components/SiteLink";
import KsmWorldHighlights from "@/components/KsmWorldHighlights";
import GatewayPortfolio from "@/components/GatewayPortfolio";
import impactStyles from "@/components/HomeImpactTeaser.module.css";
import { BookOpen, Network, Gem, Workflow, ShieldCheck, WifiOff, Users, Cpu, ArrowRight, GraduationCap, Building2, Library, Globe, Layers } from "lucide-react";
import { KING_KLOWN_SHOWCASE_EN_URL, MOSAIC_URL } from "@/lib/site-navigation";

const title = "kOA — Knowledge in common";
const description = "Explore the kOA Initiative: the kOA Digital Ecosystem, political and institutional proposals, the King Klown Universe and related projects.";
export const metadata = {
  title, description, alternates: { canonical: "/", languages: { en: "/", fr: "/fr" } },
  openGraph: { title, description, url: "/", locale: "en_CA", type: "website" },
};

export default function HomePage() {
  return (
    <main lang="en" className="koa-home koa-public-gateway not-prose">
      <FacetHero className="gateway-hero" aria-labelledby="home-title">
        <FacetHeroCopy>
          <FacetEyebrow>The kOA Initiative</FacetEyebrow>
          <h1 id="home-title" className="facet-display">Knowledge in common.</h1>
          <p className="gateway-subtitle">kOA Digital Ecosystem</p>
          <p className="facet-lead">An apolitical, modular, multilingual and polycentric sociotechnical infrastructure designed to increase human collective capacity while preserving individual freedom and organizational autonomy.</p>
          <div className="facet-actions">
            <SiteLink className="facet-action" data-primary href="/ecosystem">Explore the ecosystem <span aria-hidden="true">→</span></SiteLink>
            <a className="facet-action" href="#capabilities">How it works <span aria-hidden="true">↓</span></a>
          </div>
          <p className="facet-lead">Increasing collective power without diminishing individual freedom.</p>
          <p className="gateway-independence"><ShieldCheck size={19} aria-hidden="true" /><span><strong>Not an AI.</strong> The core is designed to work without AI, with local and offline deployment paths and human authority.</span></p>
        </FacetHeroCopy>
        <div className="gateway-loop" aria-labelledby="loop-title">
          <div className="gateway-loop-heading"><FacetEyebrow>The collective capacity cycle</FacetEyebrow><h2 id="loop-title">From understanding to action.</h2></div>
          <ol className="gateway-loop-list">
            <li><FacetTileIcon><Gem size={23} aria-hidden="true" /></FacetTileIcon><div><strong>Know.</strong><p>Make evidence, context and uncertainty explicit.</p></div></li>
            <li><FacetTileIcon><Users size={23} aria-hidden="true" /></FacetTileIcon><div><strong>Choose.</strong><p>Deliberate and decide under visible rules.</p></div></li>
            <li><FacetTileIcon><Workflow size={23} aria-hidden="true" /></FacetTileIcon><div><strong>Act.</strong><p>Coordinate responsibilities, work and results.</p></div></li>
            <li><FacetTileIcon><BookOpen size={23} aria-hidden="true" /></FacetTileIcon><div><strong>Remember.</strong><p>Preserve what happened and what was learned.</p></div></li>
          </ol>
          <p className="gateway-loop-return"><span aria-hidden="true">↺</span> What we learn informs the next cycle.</p>
        </div>
      </FacetHero>

      <FacetSurface id="multiplier" className="gateway-applications" lang="en" aria-labelledby="multiplier-title">
        <div className="gateway-heading">
          <h2 id="multiplier-title">The kOA Multiplier</h2>
          <p>Human expertise is already distributed across organizations and communities. kOA is designed to make it available, combine complementary contributions and make the results reusable, so each cycle strengthens the next. At scale, this feedback could multiply humanity’s collective capacity.</p>
        </div>
        <ol className={impactStyles.stages} role="list">
          <li className="gateway-channel"><h3>Activate</h3><p>Bring relevant, often overlooked expertise to the problems where it can make a difference.</p></li>
          <li className="gateway-channel"><h3>Compose</h3><p>Combine knowledge and contributions across people, languages and organizations without centralizing authority.</p></li>
          <li className="gateway-channel"><h3>Accumulate</h3><p>Preserve results, their validation status and lessons learned so that future efforts can build on them.</p></li>
        </ol>
        <div className="facet-actions">
          <SiteLink className="facet-action" data-primary href="/impact">Explore its potential impact <span aria-hidden="true">→</span></SiteLink>
        </div>
      </FacetSurface>
      <KsmWorldHighlights locale="en" />
      <GatewayPortfolio locale="en" />

      <section id="capabilities" className="koa-home-section" aria-labelledby="capabilities-title">
        <div className="gateway-heading"><FacetEyebrow>kOA Digital Ecosystem · Four complementary capabilities</FacetEyebrow><h2 id="capabilities-title">A system for more than knowledge.</h2><p>Four ways to build collective capacity. Memory connects them; infrastructure supports them.</p></div>
        <div className="gateway-pillars">
          <FacetSurface id="understand" className="gateway-pillar">
            <FacetTileIcon><Gem size={24} aria-hidden="true" /></FacetTileIcon><FacetEyebrow>01 · Knowledge</FacetEyebrow><h3>Structure knowledge</h3><p>Keep sources, evidence, uncertainty, relationships and corrections together so knowledge can be examined, shared and reused.</p><p className="gateway-systems">Kristal · SenTient · Konstellation</p><SiteLink className="gateway-link" href="/technology/kristal">Explore Kristal <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
          <FacetSurface id="choose" className="gateway-pillar">
            <FacetTileIcon><Users size={24} aria-hidden="true" /></FacetTileIcon><FacetEyebrow>02 · Collective intelligence</FacetEyebrow><h3>Deliberate and choose</h3><p>Bring different perspectives and expertise into explicit decision processes. Inspect the reasoning, rules and limits of a choice without replacing legitimate human authority.</p><p className="gateway-systems">Konnaxion · ethiKos · EkoH · SmartVote</p><SiteLink className="gateway-link" href="/platforms/konnaxion">Explore collective intelligence <span aria-hidden="true">→</span></SiteLink><SiteLink className="gateway-link" href="/ecosystem/functional-chains/FC-07">Decision workflow <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
          <FacetSurface id="act" className="gateway-pillar">
            <FacetTileIcon><Workflow size={24} aria-hidden="true" /></FacetTileIcon><FacetEyebrow>03 · Coordinated action</FacetEyebrow><h3>Organize and act</h3><p>Turn intentions into responsibilities, tasks, workflows and follow-through. Keep roles, exceptions and operational memory available as teams change.</p><p className="gateway-systems">Orgo · Koali · Interaction Kernel</p><SiteLink className="gateway-link" href="/platforms/orgo">Explore Orgo <span aria-hidden="true">→</span></SiteLink><SiteLink id="respond" className="gateway-link" href="/ecosystem/functional-chains/FC-08">Operations workflow <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
          <FacetSurface id="publish" className="gateway-pillar">
            <FacetTileIcon><GraduationCap size={24} aria-hidden="true" /></FacetTileIcon><FacetEyebrow>04 · Transmission</FacetEyebrow><h3>Teach, publish and share</h3><p>Give knowledge forms people can learn from, teach, read and adapt. Develop multilingual expressions, learning pathways and portable editions.</p><p className="gateway-systems">Ékole · SemantiK Architect · BoKristal</p><SiteLink className="gateway-link" href="/learning-and-culture">Explore learning and publishing <span aria-hidden="true">→</span></SiteLink><SiteLink id="learn" className="gateway-link" href="/learning-and-culture#learning">Learning pathways <span aria-hidden="true">→</span></SiteLink>
          </FacetSurface>
        </div>
      </section>

      <FacetSurface id="autonomy" className="gateway-autonomy" aria-labelledby="autonomy-title">
        <div className="gateway-heading"><FacetEyebrow>Built for autonomy</FacetEyebrow><h2 id="autonomy-title">No AI required. No single point of authority.</h2><p>The ecosystem is an architecture of explicit structures, protocols and responsibilities, not a generative model. AI tools may assist where appropriate; they are optional, replaceable and not the source of authority.</p></div>
        <div className="gateway-principles">
          <div><Cpu aria-hidden="true" size={22}/><h3>AI-independent core</h3><p>Knowledge, rules and workflows are designed to remain useful without a model.</p></div>
          <div><WifiOff aria-hidden="true" size={22}/><h3>Local and offline</h3><p>Local deployment and offline operation are design requirements. Network services and synchronization still need connectivity.</p></div>
          <div><ShieldCheck aria-hidden="true" size={22}/><h3>Human-governed</h3><p>Explicit permissions, roles and decision rules preserve accountable human authority.</p></div>
          <div><Layers aria-hidden="true" size={22}/><h3>Portable and modular</h3><p>Shared interfaces, separate authority, portable knowledge and local autonomy.</p></div>
        </div>
        <p className="gateway-note">Availability and offline coverage depend on the component, version and deployment profile. <SiteLink href="/evidence">Review evidence and qualification status.</SiteLink></p>
      </FacetSurface>

      <section className="koa-home-section" aria-labelledby="transmission-title">
        <div className="gateway-heading"><FacetEyebrow>Knowledge must reach people</FacetEyebrow><h2 id="transmission-title">Learning, publication and cultural transmission.</h2><p>The ecosystem is not only a place to produce knowledge. It develops ways to make that knowledge accessible, understandable and reusable.</p></div>
        <div className="gateway-transmission">
          <FacetSurface className="gateway-channel"><FacetTileIcon><GraduationCap aria-hidden="true" size={24}/></FacetTileIcon><h3>Ékole</h3><p>A learning engine for structured pathways and reusable educational materials, separate from the authority that approves curricula.</p><SiteLink className="gateway-link" href="/learning-and-culture#learning">Learning engine and content <span aria-hidden="true">→</span></SiteLink></FacetSurface>
          <FacetSurface className="gateway-channel"><FacetTileIcon><Library aria-hidden="true" size={24}/></FacetTileIcon><h3>Reusable knowledge</h3><p>Kristal preserves structured knowledge and its provenance for reuse across applications and languages.</p><SiteLink className="gateway-link" href="/technology/kristal">Explore Kristal <span aria-hidden="true">→</span></SiteLink></FacetSurface>
          <FacetSurface className="gateway-channel"><FacetTileIcon><BookOpen aria-hidden="true" size={24}/></FacetTileIcon><h3>Publishing and language</h3><p>SemantiK Architect explores structured multilingual expression. BoKristal is a prototype for portable reading editions.</p><SiteLink className="gateway-link" href="/technology/architect">SemantiK Architect <span aria-hidden="true">→</span></SiteLink><SiteLink className="gateway-link" href="/reading">Reading library <span aria-hidden="true">→</span></SiteLink></FacetSurface>
        </div>
      </section>

      <FacetSurface id="applications" className="gateway-applications" aria-labelledby="applications-title">
        <div className="gateway-heading"><FacetEyebrow>Across scales and domains</FacetEyebrow><h2 id="applications-title">Different contexts. A common operating logic.</h2><p>From a temporary team to a permanent institution, the same principles can support different responsibilities and governance models. These are intended application contexts, not claims of deployment or scale already demonstrated.</p></div>
        <div className="gateway-contexts">
          <div><Users size={22} aria-hidden="true"/><h3>Communities &amp; groups</h3><p>Organize around shared goals and preserve collective experience.</p></div>
          <div><Building2 size={22} aria-hidden="true"/><h3>Organizations &amp; businesses</h3><p>Retain expertise, make responsibilities explicit and coordinate work.</p></div>
          <div><Network size={22} aria-hidden="true"/><h3>Research &amp; institutions</h3><p>Trace evidence, support deliberation and improve institutional continuity.</p></div>
          <div><Globe size={22} aria-hidden="true"/><h3>Education &amp; culture</h3><p>Make learning and creative collaboration accessible and reusable.</p></div>
        </div>
        <div className="facet-actions">
          <SiteLink className="facet-action" data-primary href={MOSAIC_URL}>Explore Scenario Mosaic <span aria-hidden="true">↗</span></SiteLink>
          <SiteLink className="facet-action" href={KING_KLOWN_SHOWCASE_EN_URL}>Explore kOA with King Klown <span aria-hidden="true">↗</span></SiteLink>
          <SiteLink id="create" className="facet-action" href="/platforms/konnaxion">Collaborative spaces <span aria-hidden="true">→</span></SiteLink>
        </div>
        <details id="exemple" className="gateway-example"><summary>A simple worked example: a neighbourhood garden</summary><p>In spring, neighbours weigh an orchard against a vegetable garden. One has known the plot for twenty years; another has just spent his first winter there.</p><ol><li>Record shade and soil readings with dates and sources.</li><li>Compare the readings with neighbours’ accounts of flooding and propose a trial vegetable bed.</li><li>Preserve the map, accounts and proposal in a Kristal. Keep the question of moisture in August open.</li></ol><p>This illustrative scenario shows a small part of the collective capacity cycle.</p></details>
      </FacetSurface>

      <section className="koa-home-section" aria-labelledby="initiative-title">
        <div className="gateway-heading"><FacetEyebrow>The wider initiative</FacetEyebrow><h2 id="initiative-title">Explore the kOA Initiative.</h2><p>kOA brings together technological research and engineering, political proposals, the King Klown Universe and other projects.</p></div>
        <div className="gateway-branches">
          <SiteLink href="/ecosystem" className="facet-destination"><FacetTileIcon><Layers aria-hidden="true" size={24}/></FacetTileIcon><h3>kOA Digital Ecosystem</h3><p>Systems, protocols, collaboration and execution.</p><span className="facet-destination-foot">Architecture <ArrowRight size={16} aria-hidden="true"/></span></SiteLink>
          <SiteLink href="/initiatives#politics" className="facet-destination"><FacetTileIcon><Users aria-hidden="true" size={24}/></FacetTileIcon><h3>Political initiatives</h3><p>Civic governance, institutional proposals and international affairs.</p><span className="facet-destination-foot">Explore <ArrowRight size={16} aria-hidden="true"/></span></SiteLink>
          <SiteLink href="/learning-and-culture#king-klown" className="facet-destination"><FacetTileIcon><Globe aria-hidden="true" size={24}/></FacetTileIcon><h3>King Klown Universe</h3><p>Stories, music, performance and creative expression.</p><span className="facet-destination-foot">Explore <ArrowRight size={16} aria-hidden="true"/></span></SiteLink>
          <SiteLink href="/infrastructures" className="facet-destination"><FacetTileIcon><Building2 aria-hidden="true" size={24}/></FacetTileIcon><h3>Infrastructure</h3><p>Kin City, Kristal Farms and resilient settings for cooperation.</p><span className="facet-destination-foot">Explore projects <ArrowRight size={16} aria-hidden="true"/></span></SiteLink>
        </div>
      </section>

      <FacetSurface id="remember" className="gateway-evidence" aria-labelledby="evidence-title">
        <div className="gateway-heading"><FacetEyebrow>Evidence and participation</FacetEyebrow><h2 id="evidence-title">Explore what exists, what is being tested, and what is proposed.</h2><p>Specifications, prototypes, scoped tests and deployed services are different forms of evidence. The public documentation distinguishes them so that claims can be inspected and challenged.</p></div>
        <nav className="facet-actions" aria-label="Further reading"><SiteLink className="facet-action" data-primary href="/evidence">Evidence and status <span aria-hidden="true">→</span></SiteLink><SiteLink className="facet-action" href="/connections">Ecosystem map</SiteLink><SiteLink className="facet-action" href="/research">Research &amp; partnerships</SiteLink><SiteLink className="facet-action" href="/initiative">The initiative</SiteLink><SiteLink className="facet-action" href="/links">Get in touch</SiteLink></nav>
        <p className="gateway-note">A creation by King Klown</p>
      </FacetSurface>
    </main>
  );
}
