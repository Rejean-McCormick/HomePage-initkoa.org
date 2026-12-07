import SiteLink from "@/components/SiteLink";
import { FacetSurface, FacetEyebrow, FacetTileIcon } from "@/app/design/Facet";
import { GraduationCap, Library, BookOpen, Globe } from "lucide-react";
import { UNIVERSITY_URL } from "@/lib/site-navigation";
export const metadata = { title: "Learning & Culture — kOA", description: "Explore the transmission pillar: learning, educational platforms, multilingual expression, publishing and cultural work.", alternates: { canonical: "/learning-and-culture" } };
export default function LearningAndCulture() {
  return <main lang="en" className="gateway-subpage not-prose">
    <header className="gateway-heading"><FacetEyebrow>Transmission</FacetEyebrow><h1>Knowledge must reach people.</h1><p>Learning, publishing and culture are fundamental parts of kOA. Knowledge becomes more useful when people can understand it, practise it, teach it and carry it into other contexts.</p></header>
    <section id="learning" className="gateway-heading"><h2>Learning environments</h2><p>Ékole is a learning engine. KonnectED is the learning and skills area within Konnaxion. Kin City is a virtual-city prototype exploring how people could navigate learning and civic experiences.</p></section>
    <div className="gateway-transmission">
      <FacetSurface className="gateway-channel"><FacetTileIcon><GraduationCap size={24} aria-hidden="true"/></FacetTileIcon><h3>Ékole</h3><p>Structured learning pathways, with reusable content packs including Québec and Pastorale. The engine is separate from curricular authority.</p><SiteLink className="gateway-link" href="/technology#catalogue">Find Ékole in the catalog →</SiteLink><SiteLink className="gateway-link" href="/platforms/konnaxion">Konnaxion and KonnectED →</SiteLink></FacetSurface>
      <FacetSurface className="gateway-channel"><FacetTileIcon><Library size={24} aria-hidden="true"/></FacetTileIcon><h3>UCKK — King Klown Univers-City</h3><p>Moodle-based courses, challenges, assemblies and educational resources. Some areas may require sign-in.</p><SiteLink className="gateway-link" href={UNIVERSITY_URL}>Open Univers-City ↗</SiteLink><SiteLink className="gateway-link" href="/infrastructures/kin-city">Kin City prototype →</SiteLink></FacetSurface>
    </div>
    <section id="publishing" className="gateway-heading"><h2>Publishing and language</h2><p>Knowledge can take different forms while retaining its provenance and meaning. Spek and SemantiK Architect address different parts of publishing structured material and expressing it in human languages.</p></section>
    <div className="gateway-transmission">
      <FacetSurface className="gateway-channel"><FacetTileIcon><BookOpen size={24} aria-hidden="true"/></FacetTileIcon><h3>Structured editions</h3><p>BoKristal is a prototype for portable local reading and distribution of authorized Kristal projections. It does not replace the canonical knowledge source.</p><SiteLink className="gateway-link" href="/reading">Browse published reading material →</SiteLink><SiteLink className="gateway-link" href="/technology#catalogue">Explore publishing tools →</SiteLink></FacetSurface>
      <FacetSurface className="gateway-channel"><FacetTileIcon><Globe size={24} aria-hidden="true"/></FacetTileIcon><h3>SemantiK Architect</h3><p>Research and engineering toward structured multilingual expression, preserving meaning, context and nuance. Language quality and integration must be qualified rather than assumed.</p><SiteLink className="gateway-link" href="/technology/architect">Explore the language architecture →</SiteLink></FacetSurface>
    </div>
    <FacetSurface id="kreature" className="gateway-channel"><FacetEyebrow>Culture and media</FacetEyebrow><h2>King Klown and Kréature</h2><p>Stories, music and performance help people approach difficult ideas. Kréature lets readers enter through story, practical method or technical anatomy, then explore learning or project spaces.</p><div className="facet-actions"><SiteLink className="facet-action" href="/kreature">Kréature guide</SiteLink><SiteLink className="facet-action" href="/play">Watch &amp; listen</SiteLink><SiteLink className="facet-action" href="/links">Channels</SiteLink></div></FacetSurface>
    <p className="gateway-note">These platforms and prototypes have distinct qualification and access conditions. <SiteLink href="/evidence">Review evidence and status.</SiteLink></p>
  </main>;
}
