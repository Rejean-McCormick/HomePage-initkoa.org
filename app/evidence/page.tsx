import SiteLink from "@/components/SiteLink";
import { MOSAIC_URL } from "@/lib/site-navigation";

export const metadata = {
  title: "Evidence & Documentation — kOA Digital Ecosystem",
  description: "Find specifications, dated tests, prototypes, and scenarios for the kOA Digital Ecosystem.",
  alternates: { canonical: "/evidence" },
};

export default function Evidence() {
  return (
    <main>
      <h1>Evidence &amp; Documentation</h1>
      <p>Start with the claim you want to examine and choose the evidence that can answer it.</p>
      <p><SiteLink href="/connections?type=worlds">Explore the 13 Worlds and their architectural references</SiteLink> — synthetic editorial scenarios, separate from engineering qualifications.</p>
      <h2 id="engineering-references">Engineering references</h2>
      <p>Go directly to the public ecosystem cartography, engineering audit, diagnostic tools and technical documentation.</p>
      <ul>
        <li><SiteLink href="https://rejean-mccormick.github.io/kOA-Digital-Ecosystem-GitHub-Audit/#cartographie">Ecosystem cartography</SiteLink> — Explore systems and their relationships.</li>
        <li><SiteLink href="https://github.com/Rejean-McCormick/kOA-Digital-Ecosystem-GitHub-Audit/wiki">Engineering audit wiki</SiteLink> — Consult audit documentation and evidence records.</li>
        <li><SiteLink href="https://github.com/Rejean-McCormick/kOADiag">kOADiag</SiteLink> — Access the diagnostic tools repository.</li>
        <li><SiteLink href="https://github.com/Rejean-McCormick/kOA-Digital-Ecosystem/wiki">kOA Digital Ecosystem wiki</SiteLink> — Consult technical and architectural documentation.</li>
      </ul>
      <h2>December 2026 research corpus</h2>
      <p>Read the institutional overview and four research dossiers, including their dated evidence, qualification scopes and limitations.</p>
      <p><SiteLink href="/research">Research programme and PDF documents</SiteLink></p>
      <h2>Specifications and responsibilities</h2>
      <p>The public architecture map describes the intended system and the responsibilities of its components.</p>
      <p><SiteLink href="/ecosystem/functional-chains">Browse the functional chains</SiteLink> · <SiteLink href="/technology/context-packs">Open the Context Packs</SiteLink></p>
      <h2>Interactive ecosystem map</h2>
      <p>The public kOA Graph lets you explore dated architectural paths, owner boundaries and linked documentation. It is a navigational record, not a claim that all systems are deployed or qualified.</p>
      <p><SiteLink href="/connections?type=journeys">Browse the interconnected journeys</SiteLink></p>
      <h2>Engineering evidence</h2>
      <p>The public audit links systems to scoped tests and dated records. Check the tested versions, environment and outcome before drawing conclusions about current operation.</p>
      <p><SiteLink href="/connections?type=evidence">Find the public engineering audit and application records</SiteLink></p>
      <h2>Related prototypes and scenario examples</h2>
      <p>Kin City documents a virtual-city prototype. The Mosaic illustrates workflows across different domains. Kristal Farms documents research, concepts and site questions.</p>
      <ul>
        <li><SiteLink href={MOSAIC_URL}>Explore scenario examples</SiteLink></li>
        <li><SiteLink href="/infrastructures/kin-city">Review Kin City’s status</SiteLink></li>
        <li><SiteLink href="/infrastructures/kristal-farms">Review the Kristal Farms research</SiteLink></li>
      </ul>
      <h2>Published reading</h2>
      <p><SiteLink href="/reading">Browse the reading library and its sources</SiteLink>.</p>
    </main>
  );
}
