"use client";
import {usePathname} from "next/navigation";
import SiteLink from "@/components/SiteLink";
import {otherLanguageHref} from "@/lib/koa-navigation-language";
export default function SiteFooter(){
 const path=usePathname()||"/",fr=path==="/fr"||path.startsWith("/fr/");
 return <footer className="mt-24 pt-8 border-t text-center text-sm font-sans not-prose" lang={fr?"fr":"en"}>
  <p>© {new Date().getFullYear()} {fr?"L’initiative kOA. Architecture par ":"The kOA Initiative. Architected by "}<a href={fr?"/fr/about":"/about"} className="hover:text-[var(--koa-focus)] transition-colors font-medium">Réjean McCormick</a>.</p>
  <nav aria-label={fr?"Informations sur le site":"Site information"} className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
   <SiteLink href={otherLanguageHref(path,fr?"fr":"en")} lang={fr?"en":"fr"}>{fr?"English":"Français"}</SiteLink>
   <SiteLink href={fr?"/fr/portfolio":"/portfolio"}>{fr?"Atlas des projets":"Project atlas"}</SiteLink>
   <a href="/privacy">{fr?"Confidentialité (EN)":"Privacy & site data"}</a>
   <SiteLink href={fr?"/fr/links":"/links"}>{fr?"Liens et publications":"Links and publications"}</SiteLink>
   <a href="/llms.txt" className="hover:text-[var(--koa-focus)] transition-colors">{fr?"Documentation pour les machines":"Machine-readable documentation"}</a>
  </nav>
 </footer>;
}
