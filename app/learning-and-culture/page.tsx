import SiteLink from "@/components/SiteLink";
import { FacetSurface, FacetEyebrow, FacetTileIcon } from "@/app/design/Facet";
import { GraduationCap, BookOpen, Globe } from "lucide-react";
import { UNIVERSITY_URL, KOALI_GUIDE_EN_URL, KOALI_GUIDE_URL } from "@/lib/site-navigation";
export const metadata = { title: "Learning & Culture — kOA", description: "Explore learning, publishing, multilingual expression and the King Klown Universe.", alternates: { canonical: "/learning-and-culture" } };
export default function LearningAndCulture() {
  return <main lang="en" className="gateway-subpage not-prose">
    <header className="gateway-heading"><FacetEyebrow>Transmission</FacetEyebrow><h1>Knowledge must reach people.</h1><p>Learning, publishing and culture are fundamental parts of kOA. Knowledge becomes more useful when people can understand it, practise it, teach it and carry it into other contexts.</p></header>
    <section id="learning" className="gateway-heading"><h2>Learning environments</h2><p>In the kOA Digital Ecosystem, Ékole is a learning engine and KonnectED is the learning and skills area within Konnaxion.</p></section>
    <div className="gateway-transmission">
      <FacetSurface className="gateway-channel"><FacetTileIcon><GraduationCap size={24} aria-hidden="true"/></FacetTileIcon><h3>Ékole</h3><p>Structured learning pathways, with reusable content packs including Québec and Pastorale. The engine is separate from curricular authority.</p><SiteLink className="gateway-link" href="/portfolio?q=Ekole">Find Ékole in the atlas →</SiteLink><SiteLink className="gateway-link" href="/platforms/konnaxion">Konnaxion and KonnectED →</SiteLink></FacetSurface>
    </div>
    <div className="gateway-transmission">
      <FacetSurface className="gateway-channel"><h3>Inkuisite</h3><p>A distinct assessment workbench for exam instruments, attempts, grading and feedback. Human evaluation and institutional decisions remain separate.</p><SiteLink className="gateway-link" href="/portfolio?q=Inkuisite">Explore assessment →</SiteLink></FacetSurface>
      <FacetSurface className="gateway-channel"><h3>Kin City and Khorus</h3><p>Spatial education experiments and local vocal practice are distinct projects with their own qualification conditions.</p><SiteLink className="gateway-link" href="/portfolio?q=Kin-City">Explore Kin City →</SiteLink><SiteLink className="gateway-link" href="/portfolio?q=Khorus">Explore Khorus →</SiteLink></FacetSurface>
    </div>
    <section id="publishing" className="gateway-heading"><h2>Publishing and language</h2><p>Knowledge can take different forms while retaining its provenance and meaning. Spek and SemantiK Architect address different parts of publishing structured material and expressing it in human languages.</p></section>
    <div className="gateway-transmission">
      <FacetSurface className="gateway-channel"><FacetTileIcon><BookOpen size={24} aria-hidden="true"/></FacetTileIcon><h3>Structured editions</h3><p>BoKristal is a prototype for portable local reading and distribution of authorized Kristal projections. It does not replace the canonical knowledge source.</p><SiteLink className="gateway-link" href="/reading">Browse published reading material →</SiteLink><SiteLink className="gateway-link" href="/portfolio?group=transmission">Explore transmission tools →</SiteLink></FacetSurface>
      <FacetSurface className="gateway-channel"><FacetTileIcon><Globe size={24} aria-hidden="true"/></FacetTileIcon><h3>SemantiK Architect</h3><p>Research and engineering toward structured multilingual expression, preserving meaning, context and nuance. Language quality and integration must be qualified rather than assumed.</p><SiteLink className="gateway-link" href="/technology/architect">Explore the language architecture →</SiteLink></FacetSurface>
    </div>
    <FacetSurface id="king-klown" className="gateway-channel"><FacetEyebrow>King Klown Universe</FacetEyebrow><h2>Stories and learning</h2><p>Stories, music and performance help people approach difficult ideas.</p><div className="facet-actions"><SiteLink className="facet-action" href={UNIVERSITY_URL}>King Klown Univers-City ↗</SiteLink><SiteLink className="facet-action" href="/infrastructures/kin-city">Kin City prototype</SiteLink><SiteLink className="facet-action" href={KOALI_GUIDE_EN_URL}>Explore Koali ↗</SiteLink><SiteLink className="facet-action" href={KOALI_GUIDE_URL} lang="fr" hrefLang="fr">Koali en français ↗</SiteLink><SiteLink className="facet-action" href="/play">Watch &amp; listen</SiteLink><SiteLink className="facet-action" href="/links">Channels</SiteLink></div></FacetSurface>
    <p className="gateway-note">These platforms and prototypes have distinct qualification and access conditions. <SiteLink href="/evidence">Review evidence and status.</SiteLink></p>
  </main>;
}
