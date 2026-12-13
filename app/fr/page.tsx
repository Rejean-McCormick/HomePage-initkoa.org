import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Découvrir kOA en français",
  description: "Introduction francophone au projet kOA et orientation vers ses ressources publiques.",
  alternates: { canonical: "/fr" },
};

export default function FrenchOverview() {
  return (
    <main lang="fr" className="mx-auto max-w-3xl space-y-7">
      <h1>Découvrir kOA en français</h1>
      <p>L’initiative kOA rassemble la recherche scientifique et technologique, des propositions politiques et institutionnelles, l’univers King Klown et d’autres projets.</p>
      <p><strong>kOA Digital Ecosystem</strong> est une infrastructure sociotechnique apolitique, modulaire, multilingue et polycentrique, conçue pour accroître la capacité collective humaine tout en préservant la liberté individuelle et l’autonomie des organisations.</p>
      <p><strong>Note linguistique :</strong> cette page est une introduction en français. La documentation complète n'est pas encore traduite et la plupart des pages liées sont en anglais.</p>
      <section>
        <h2>Par où commencer ?</h2>
        <ul>
          <li><Link href="/">Accueil et exemple concret</Link> : un jardin de quartier et les observations à confronter.</li>
          <li><Link href="/technology/kristal">Kristal</Link> : la provenance et l'évolution des connaissances.</li>
          <li><Link href="/ecosystem">Écosystème</Link> : rôles, frontières et responsabilités des composants.</li>
          <li><Link href="/evidence">Preuves et limites</Link> : distinguer conception, vérifications et déploiement.</li>
          <li><Link href="/initiative">L’initiative kOA</Link> : les différents domaines.</li>
          <li><Link href="/research">Recherche et partenariats</Link> : dossiers scientifiques de décembre 2026.</li>
          <li><Link href="/initiatives#politics">Initiatives politiques</Link>.</li>
          <li><Link href="/learning-and-culture#kreature">Univers King Klown</Link>.</li>
          <li><Link href="/reading">Lectures</Link> : les documents publiés, avec la langue de chaque document.</li>
          <li><Link href="/links">Contact et canaux</Link>.</li>
        </ul>
      </section>
      <p><Link href="/">Retour à la version principale (anglais)</Link></p>
    </main>
  );
}
