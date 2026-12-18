/** Editorial French translation of the pinned public source; never a change of qualification. */
import translations from "@/lib/koa-connections-localization.v1.json";
type Locale="en"|"fr";
type Pair={en:string;fr:string};
type Entry={title:Pair;description:Pair};
function lookup(id:string,dict:Record<string,Entry>,locale:Locale) {
  const item=dict[id];
  if(!item)throw new Error("Missing connection localization: "+id);
  return {title:item.title[locale],description:item.description[locale]};
}
export function roleText(id:string,locale:Locale){
  const item=(translations.repositories as Record<string,Pair>)[id];
  if(!item)throw new Error("Missing repository localization: "+id);
  return item[locale];
}
export const pathText=(id:string,locale:Locale)=>lookup(id,translations.paths,locale);
export const chainText=(id:string,locale:Locale)=>lookup(id.startsWith("chain:")?id:"chain:"+id,translations.chains,locale);
export const chainHref=(id:string,locale:Locale)=>(locale==="fr"?"/fr":"")+"/ecosystem/functional-chains"+(id?"/"+id.replace("chain:",""):"");
