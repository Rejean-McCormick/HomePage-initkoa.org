import { chainText } from "@/lib/koa-connections-language";
import { getFunctionalChain } from "@/lib/final-system";
import type { Locale } from "@/lib/ksm-world-connections";
/** Current architecture copy is deliberately separate from the frozen directory translation. */
export function currentChainText(id:string,locale:Locale){
 const chain=getFunctionalChain(id);
 if(!chain)throw new Error("Unknown functional chain: "+id);
 const fr=chainText(chain.id,"fr");
 return locale==="en"?{title:chain.title,description:chain.outcome}:chain.id==="FC-20"?{title:fr.title,description:"Un ensemble explicable d’hypothèses diagnostiques progressivement affinées, soumis aux politiques cliniques et de confidentialité."}:fr;
}
