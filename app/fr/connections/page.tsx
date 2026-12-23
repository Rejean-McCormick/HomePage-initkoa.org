import Link from "next/link";
import type { Metadata } from "next";
import ConnectionsExplorer from "@/components/ConnectionsExplorer";

export const metadata: Metadata = {
  title:"Connexions de l’écosystème kOA",
  description:"Explorer les Worlds, applications, chaînes fonctionnelles et références de kOA Graph.",
  alternates:{canonical:"/fr/connections",languages:{en:"/connections",fr:"/fr/connections"}}
};
export default function FrenchConnections(){
  return <main className="koa-connections-page not-prose" id="connections-top" lang="fr">
    <header className="koa-connections-intro">
      <h1>Connexions de l’écosystème</h1>
      <p>Explorer les 13 Worlds, les applications et les parcours de kOA Graph. Ce répertoire présente 51 rôles sélectionnés de la référence d’alignement figée. Pour les 54 rôles C0 actuels et les autres projets publics, consulte <a href="/fr/portfolio">l’atlas complet des 103 projets</a>. Les relations éditoriales ne démontrent pas un déploiement.</p>
      <p><a href="/connections" lang="en">English</a> · <a href="/fr">Accueil</a> · <Link href="/go/graph?lang=fr" prefetch={false}>kOA Graph ↗</Link></p>
    </header>
    <ConnectionsExplorer locale="fr"/>
    <footer className="koa-connections-footer"><a href="/fr">L’initiative kOA</a><Link href="/fr/ecosystem/functional-chains">Chaînes fonctionnelles</Link><Link href="/go/validations?lang=fr" prefetch={false}>Validations publiques</Link><a href="/data/koa-connections.json">Registre public (JSON)</a></footer>
  </main>;
}
