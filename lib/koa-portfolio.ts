import portfolio from "@/public/data/koa-portfolio.v1.json";
import type { Locale } from "@/lib/ksm-world-connections";
export { portfolio };
export type PortfolioEntry = (typeof portfolio.entries)[number];
export const portfolioHref=(locale:Locale,query:Record<string,string>={})=>(locale==="fr"?"/fr/portfolio":"/portfolio")+(Object.keys(query).length?"?"+new URLSearchParams(query).toString():"");
export const portfolioDisplayName=(e:PortfolioEntry,locale:Locale)=>["MediKristal","MediKristal-LevelUpDiag-"].includes(e.id)?e.id+(locale==="fr"?" · référence historique":" · historical reference"):e.id;
export const portfolioSearchEntries=(locale:Locale)=>portfolio.entries.map(e=>({label:portfolioDisplayName(e,locale),href:portfolioHref(locale,{q:e.id}),keywords:[e.id,e.description.fr,e.description.en,portfolio.groups.find(g=>g.id===e.group)?.fr,portfolio.groups.find(g=>g.id===e.group)?.en].join(" ")}));
export const scopeLabels:Record<string,{fr:string;en:string}>={
 core:{fr:"Architecture cible C0",en:"C0 target architecture"},
 companion:{fr:"Outil compagnon",en:"Companion tool"},
 adjacent:{fr:"Projet complémentaire déclaré",en:"Registered adjacent project"},
 initiative:{fr:"Autre projet public",en:"Other public project"},
 historical:{fr:"Référence historique",en:"Historical reference"},
};
export function localizedSite(e:PortfolioEntry,locale:Locale){
 if(!e.site)return null;
 if(e.site==="/")return locale==="fr"?"/fr":"/";
 if(e.site==="/ecosystem")return locale==="fr"?"/fr/ecosystem":"/ecosystem";
 if(e.site.startsWith("/go/"))return e.site+"?lang="+locale;
 return e.site;
}
