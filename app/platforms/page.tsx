import SiteLink from "@/components/SiteLink";
import { FacetSurface, FacetEyebrow, FacetTileIcon } from "@/app/design/Facet";
import { Users, Workflow, GraduationCap, Library, Layers } from "lucide-react";
import { UNIVERSITY_URL } from "@/lib/site-navigation";

export const metadata = { title: "Platforms — kOA", description: "Collaboration, coordinated work, learning and distribution platforms in the kOA ecosystem.", alternates: { canonical: "/platforms" } };
export default function PlatformsIndex() {
  return <main lang="en" className="gateway-subpage not-prose">
    <header className="gateway-heading"><FacetEyebrow>Digital ecosystem</FacetEyebrow><h1>Platforms for collective capacity.</h1><p>Distinct platforms support collaboration, operations, learning and transmission. They share interfaces and portable knowledge while preserving separate responsibilities and governance. Their core capabilities are designed without requiring AI; deployment status varies by system.</p></header>
    <div className="gateway-transmission">
      <FacetSurface className="gateway-channel"><FacetTileIcon><Users size={24} aria-hidden="true"/></FacetTileIcon><h2>Konnaxion</h2><p>Public collaboration, consultation, deliberation and collective judgment. Bring expertise and different perspectives into explicit decision workflows.</p><SiteLink className="gateway-link" href="/platforms/konnaxion">Explore Konnaxion →</SiteLink></FacetSurface>
      <FacetSurface className="gateway-channel"><FacetTileIcon><Workflow size={24} aria-hidden="true"/></FacetTileIcon><h2>Orgo</h2><p>Structured execution: roles, tasks, routing, escalation and operational memory. Local and offline execution paths are part of its design.</p><SiteLink className="gateway-link" href="/platforms/orgo">Explore Orgo →</SiteLink></FacetSurface>
      <FacetSurface className="gateway-channel"><FacetTileIcon><GraduationCap size={24} aria-hidden="true"/></FacetTileIcon><h2>Ékole</h2><p>Learning engine and reusable educational pathways. Curricular authority remains separate from the engine.</p><SiteLink className="gateway-link" href="/learning-and-culture#learning">Explore learning →</SiteLink></FacetSurface>
      <FacetSurface className="gateway-channel"><FacetTileIcon><Library size={24} aria-hidden="true"/></FacetTileIcon><h2>UCKK</h2><p>King Klown Univers-City: Moodle-based courses, challenges, assemblies and educational resources.</p><SiteLink className="gateway-link" href={UNIVERSITY_URL}>Open Univers-City ↗</SiteLink></FacetSurface>
    </div>
    <FacetSurface className="gateway-channel"><FacetTileIcon><Layers size={24} aria-hidden="true"/></FacetTileIcon><h2>Shared foundations</h2><p>Kristal provides a structured knowledge substrate. Koali, Interaction Kernel and other supporting systems address hosting, lifecycle and interoperability. These are complementary responsibilities, not a single mandatory stack.</p><div className="facet-actions"><SiteLink className="facet-action" data-primary href="/technology">Technology catalog</SiteLink><SiteLink className="facet-action" href="/ecosystem">Architecture</SiteLink><SiteLink className="facet-action" href="/evidence">Evidence and status</SiteLink></div></FacetSurface>
  </main>;
}
