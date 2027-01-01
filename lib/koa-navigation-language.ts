import { navigation, MOSAIC_URL, AUDIT_URL, KOALI_GUIDE_URL, KOALI_GUIDE_EN_URL } from "@/lib/site-navigation";
import type { Locale } from "@/lib/ksm-world-connections";
const translation:Record<string,string>={
 "Explore":"Explorer","The kOA Multiplier":"L’effet multiplicateur de kOA","Explore by question":"Explorer par question","Four capabilities":"Quatre capacités","AI independence and offline operation":"Indépendance de l’IA et fonctionnement hors ligne","Applications and contexts":"Applications et contextes","Explore the 13 Worlds":"Explorer les 13 Worlds",
 "kOA Digital Ecosystem":"Écosystème numérique kOA","Systems and responsibilities":"Systèmes et responsabilités","Ecosystem Connections":"Connexions de l’écosystème","Functional chains":"Chaînes fonctionnelles","Platforms":"Plateformes","Technology catalog":"Catalogue technologique","Research programme":"Programme de recherche",
 "Systems and projects atlas":"Atlas des systèmes et projets","Learning & Culture":"Apprentissage et culture","Learning and publishing":"Apprentissage et publication","Ékole learning engine":"Moteur d’apprentissage Ékole","Publication and language":"Publication et langue","King Klown Univers-City":"Univers-Cité King Klown","Watch & Listen":"Voir et écouter",
 "Initiative & Proposals":"Initiative et propositions","The kOA Initiative":"L’initiative kOA","Why the Digital Ecosystem?":"Pourquoi l’écosystème numérique ?","Research & partnerships":"Recherche et partenariats","Civic Governance Proposal":"Proposition de gouvernance civique","Infrastructures":"Infrastructures","Pi Theory":"Théorie Pi","Ukraine Peace Plan":"Plan de paix pour l’Ukraine",
 "Links and publications":"Liens et publications",
 "Evidence & Documentation":"Preuves et documentation","Evidence and status":"Preuves et état","Engineering audit":"Audit d’ingénierie","Reading library":"Bibliothèque de lecture","Context Packs":"Packs de contexte","About":"À propos",
};
export function localeHref(href:string,locale:Locale){
 if(href===KOALI_GUIDE_EN_URL && locale==="fr")return KOALI_GUIDE_URL;
 if(href===MOSAIC_URL)return "/go/mosaic?lang="+locale;
 if(href===AUDIT_URL)return "/go/graph?lang="+locale;
 if(locale==="en")return href;
 if(href==="/"||href.startsWith("/#"))return "/fr"+href.slice(1);
 if(href==="/topics"||href.startsWith("/topics/")||href.startsWith("/topics?"))return "/fr"+href;
 if(["/impact","/ecosystem","/connections","/portfolio","/links","/about","/ecosystem/functional-chains"].some(p=>href===p||href.startsWith(p+"?")||href.startsWith(p+"/FC-")))return "/fr"+href;
 if(href.startsWith("/go/"))return href+(href.includes("?")?"&":"?")+"lang=fr";
 return href;
}
function item(e:{label:string;href:string;keywords?:string},locale:Locale){
 const href=localeHref(e.href,locale);
 return {label:locale==="fr"?(translation[e.label]??e.label):e.label,href,keywords:[e.keywords,e.label,translation[e.label]].filter(Boolean).join(" "),fallback:locale==="fr"&&href.startsWith("/")&&!href.startsWith("/fr")&&!href.startsWith("/go/")};
}
export const navigationForLocale=(locale:Locale)=>navigation.map(g=>({...item(g,locale),links:g.links.map(x=>item(x,locale))}));
export function otherLanguageHref(pathname:string,locale:Locale){
 if(locale==="fr")return pathname==="/fr"?"/":pathname.replace(/^\/fr(?=\/)/,"");
 if(pathname==="/"||pathname==="/topics"||pathname.startsWith("/topics/")||["/impact","/connections","/portfolio","/links","/about","/ecosystem","/ecosystem/functional-chains"].includes(pathname)||pathname.startsWith("/ecosystem/functional-chains/"))return localeHref(pathname,"fr");
 return "/fr";
}
