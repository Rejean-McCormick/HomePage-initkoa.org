import SiteLink from "@/components/SiteLink";
import { BookOpen, Network, Gem } from "lucide-react";

const title = "kOA — Knowledge in Common";
const description = "kOA is an infrastructure where observations, experience and different perspectives crystallize around a shared question.";

export const metadata = {
  title, description, alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", locale: "en_CA", type: "website" },
};

export default function HomePage() {
  return (
    <main lang="en" className="koa-home not-prose">
      <section className="koa-home-intro koa-mineral koa-signature" aria-labelledby="home-title">
        <div className="koa-home-copy">
          <p className="koa-eyebrow">The kOA Initiative</p>
          <h1 id="home-title" className="koa-heading">Knowledge in common.</h1>
          <p className="koa-lead">kOA is an infrastructure where different kinds of knowledge crystallize around a shared question. Each Kristal records where people’s accounts converge, where they differ and what each draws on.</p>
          <div className="koa-action-row">
            <SiteLink className="koa-button koa-primary" href="/technology/kristal">How Kristals work <span aria-hidden="true">→</span></SiteLink>
            <a className="koa-button" href="#exemple">A worked example <span aria-hidden="true">↓</span></a>
            <SiteLink className="koa-button koa-ghost" href="/evidence">See evidence <span aria-hidden="true">→</span></SiteLink>
            <SiteLink className="koa-button koa-ghost" href="/links">Get in touch <span aria-hidden="true">→</span></SiteLink>
          </div>
        </div>
        <div className="koa-knowledge-mark koa-crystal koa-context-panel" aria-label="Conceptual representation of a Kristal">
          <svg viewBox="0 0 300 190" role="img" aria-labelledby="knowledge-figure"><title id="knowledge-figure">Different observations connected to one shared question</title><g stroke="currentColor" fill="none" strokeWidth="1.5"><path opacity=".35" d="M150 22 271 83 222 164 78 164 29 83Z M150 22 150 95 271 83 M29 83 150 95 78 164 M222 164 150 95"/><path d="M150 45 207 83 184 140 116 140 93 83Z M150 45 150 95 207 83 M93 83 150 95 116 140 M184 140 150 95"/><circle cx="150" cy="95" r="7" fill="var(--koa-brand-primary)"/>{[[150,22],[271,83],[222,164],[78,164],[29,83]].map(([x,y])=><circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="var(--koa-surface)"/>)}</g></svg>
          <p className="koa-eyebrow">Shared question · Connected knowledge</p>
        </div>
      </section>

      <section id="capabilities" className="koa-home-section" aria-labelledby="parcours-title">
        <div className="koa-home-section-inner">
          <h2 id="parcours-title">Where would you like to begin?</h2>
          <div className="koa-grid">
            <SiteLink href="/technology/kristal" className="koa-reference-card" id="understand">
              <Gem size={28} aria-hidden="true" />
              <h3>Where does this idea come from?</h3>
              <p>In a Kristal, an idea stays connected to its sources, the corrections made along the way and the questions still open.</p>
              <span className="koa-card-link">The Kristal model <b aria-hidden="true">↗</b></span>
            </SiteLink>
            <SiteLink href="/learning-and-culture#learning" className="koa-reference-card" id="learn">
              <BookOpen size={28} aria-hidden="true" />
              <h3>What do we learn by practising together?</h3>
              <p>Two people know different ways to do the same thing. Trying them side by side reveals what each method makes possible.</p>
              <span className="koa-card-link">Learning pathways <b aria-hidden="true">↗</b></span>
            </SiteLink>
            <SiteLink href="/ecosystem/functional-chains/FC-07" className="koa-reference-card" id="choose">
              <Network size={28} aria-hidden="true" />
              <h3>How do we decide together?</h3>
              <p>The decision workflow shows how a group compares options and records the reasons for its choice.</p>
              <span className="koa-card-link">The decision workflow <b aria-hidden="true">↗</b></span>
            </SiteLink>
          </div>
        </div>
      </section>

      <section id="exemple" className="koa-mineral koa-signature" aria-labelledby="case-title">
        <div className="koa-home-intro">
          <div>
            <p className="koa-eyebrow">An illustrative scenario</p>
            <h2 id="case-title">What should grow in the neighbourhood garden?</h2>
            <p>In spring, neighbours are weighing an orchard against a vegetable garden. One has known the plot for twenty years. Another has just spent his first winter there. What comes into view when they put their observations together?</p>
            <SiteLink className="koa-button" href="https://koaliscenariomosaic.netlify.app/">More scenarios <span aria-hidden="true">↗</span></SiteLink>
          </div>
          <ol className="koa-home-steps">
            <li><div><h3>The observations come together</h3><p>One neighbour records the hours of shade. A gardener brings soil readings. Each observation keeps its date and source.</p></div></li>
            <li><div><h3>An option emerges</h3><p>The group overlays the readings with neighbours’ recollections of flooding. A sunny strip stays dry in spring. They propose trying a vegetable bed there.</p></div></li>
            <li><div><h3>The findings crystallize</h3><p>The group brings the map, the accounts and the proposal together in a Kristal. One question stays open. Will that strip hold enough moisture in August?</p></div></li>
          </ol>
        </div>
      </section>

      <section className="koa-mineral" aria-label="Further reading">
        <div className="koa-home-section-inner">
          <h2>Elsewhere in kOA</h2>
          <nav className="koa-action-row" aria-label="kOA resources">
            <SiteLink className="koa-button" href="/initiative">The initiative</SiteLink>
            <SiteLink className="koa-button" href="/connections">Ecosystem map</SiteLink>
            <SiteLink className="koa-button" href="/evidence">Evidence and tests</SiteLink>
            <SiteLink className="koa-button" href="/reading">Reading library</SiteLink>
            <SiteLink className="koa-button" href="/play">Audio and video</SiteLink>
          </nav>
          <details className="koa-home-directory">
            <summary>All kOA capabilities</summary>
            <nav className="koa-grid" aria-label="All capabilities">
              <SiteLink href="/technology/kristal">Tracing a source</SiteLink>
              <SiteLink href="/learning-and-culture#learning">Learning and sharing</SiteLink>
              <SiteLink id="create" href="/platforms/konnaxion">Creating together</SiteLink>
              <SiteLink href="/ecosystem/functional-chains/FC-07">Making decisions together</SiteLink>
              <SiteLink id="act" href="/platforms/orgo">Organizing work</SiteLink>
              <SiteLink id="respond" href="/ecosystem/functional-chains/FC-08">Coordinating a response</SiteLink>
              <SiteLink id="remember" href="/evidence">Documenting results</SiteLink>
              <SiteLink id="publish" href="/learning-and-culture#publishing">Publishing and distribution</SiteLink>
            </nav>
          </details>
          <p className="koa-muted text-sm mt-6">A creation by King Klown</p>
        </div>
      </section>
    </main>
  );
}
