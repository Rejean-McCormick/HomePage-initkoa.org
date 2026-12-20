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
      <p><a href="/connections" lang="en">English</a> · <a href="/fr">Accueil</a> · <a href="/go/graph?lang=fr">kOA Graph ↗</a></p>
    </header>
    <ConnectionsExplorer locale="fr"/>
    <footer className="koa-connections-footer"><a href="/fr">L’initiative kOA</a><a href="/fr/ecosystem/functional-chains">Chaînes fonctionnelles</a><a href="/go/validations?lang=fr">Validations publiques</a><a href="/data/koa-connections.json">Registre public (JSON)</a></footer>
  </main>;
}
