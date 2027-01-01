"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { installAccessibility } from "@/app/design/koa-accessibility.mjs";
import { ChevronDown, Menu, Palette, Search, X } from "lucide-react";
import SiteLink from "@/components/SiteLink";
import { capabilities } from "@/lib/site-navigation";
import { navigationForLocale, otherLanguageHref, localeHref } from "@/lib/koa-navigation-language";
import { portfolioSearchEntries } from "@/lib/koa-portfolio";
import { worldSearchEntries } from "@/lib/ksm-world-connections";



function normalized(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

type KoaTheme = "light" | "dark";

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<KoaTheme>("light");
  const modal = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const mobile = useRef<HTMLButtonElement>(null);
  const navigationTools = useRef<HTMLDivElement>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const pathname = usePathname();
  const locale = pathname?.startsWith("/fr/")||pathname==="/fr"?"fr":"en";
  const fr=locale==="fr";
  const navigation=navigationForLocale(locale);
  const capabilityFR:Record<string,string>={understand:"Trouver et comprendre",learn:"Apprendre et partager",create:"Collaborer et créer",choose:"Choisir et gouverner",act:"Organiser et agir",respond:"Répondre et coordonner",remember:"Se souvenir et s’améliorer",publish:"Publier et rejoindre les gens"};
  const searchEntries=[...navigation.flatMap(g=>g.links),...capabilities.map(({id,title,href,description})=>({label:fr?capabilityFR[id]:title,href:localeHref(href,locale),keywords:[description,title,capabilityFR[id]].join(" ")}))];
  useEffect(()=>{document.documentElement.lang=locale;},[locale]);
  useEffect(() => {
    if (navigationTools.current) {
      return installAccessibility({ container: navigationTools.current, main: "#site-content" });
    }
  }, []);

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-koa-theme");
    if (current === "dark") setTheme(current);
  }, []);

  function selectTheme(next: KoaTheme) {
    setTheme(next);
    if (next === "light") {
      document.documentElement.removeAttribute("data-koa-theme");
    } else {
      document.documentElement.setAttribute("data-koa-theme", next);
    }
    try { localStorage.setItem("koa-theme", next); } catch { /* private browsing */ }
  }

  useEffect(() => {
    setMobileOpen(false);
    setActive(null);
    modal.current?.close();
  }, [pathname]);

  const terms = normalized(query).trim().split(/\s+/).filter(Boolean);
  const results = terms.length ? [...worldSearchEntries(locale), ...portfolioSearchEntries(locale), ...searchEntries].filter((item) =>
    terms.every((term) => normalized(item.label + " " + item.keywords).includes(term))
  ) : [];

  function toggleSearch() {
    setQuery("");
    setActive(null);
    modal.current?.showModal();
    searchInput.current?.focus();
  }

  return (
    <>
      <div ref={navigationTools} className="site-navigation-tools" />
      <header className="koa-header koa-shell-bar" onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (active) {
          triggers.current[active]?.focus();
          setActive(null);
        } else if (mobileOpen) {
          setMobileOpen(false);
          mobile.current?.focus();
        }
      }}>
        <div className="koa-header-inner">
          <div className="koa-brand">
            <a className="koa-brand-mark" href="http://127.0.0.1:47653/" target="_blank" rel="noopener noreferrer"
              aria-label={fr?"Ouvrir Wormhole":"Open Wormhole"} title={fr?"Ouvrir Wormhole":"Open Wormhole"}>
              <img className="koa-logo" src="/koa-mark.svg" alt="" width={209} height={92} />
            </a>
            <SiteLink href={fr?"/fr":"/"} className="koa-brand-copy" aria-label={fr?"L’initiative kOA — accueil":"The kOA Initiative — home"}>
              <strong>The kOA</strong>
              <small>INITIATIVE</small>
            </SiteLink>
          </div>
          <div className="koa-header-tools">
            <SiteLink className="koa-icon kportfolio-language" href={otherLanguageHref(pathname||"/",locale)} lang={fr?"en":"fr"} aria-label={fr?"English":"Français"}>{fr?"EN":"FR"}</SiteLink>
            <div className="koa-theme-control">
              <Palette size={16} aria-hidden="true" />
              <label htmlFor="koa-theme" className="sr-only">{fr?"Apparence":"Appearance theme"}</label>
              <select id="koa-theme" aria-label={fr?"Apparence":"Appearance theme"} value={theme} onChange={(event) => selectTheme(event.target.value as KoaTheme)}>
                <option value="light">{fr?"Clair":"Light"}</option>
                <option value="dark">{fr?"Sombre":"Dark"}</option>
              </select>
            </div>
            <button type="button" className="koa-icon" onClick={toggleSearch} aria-label={fr?"Rechercher":"Search"}>
              <Search size={20} aria-hidden="true" />
            </button>
            <button ref={mobile} type="button" className="koa-icon koa-mobile-toggle"
              aria-label={mobileOpen?(fr?"Fermer le menu":"Close navigation"):(fr?"Ouvrir le menu":"Open navigation")}
              aria-controls="site-navigation" aria-expanded={mobileOpen}
              onClick={() => { setMobileOpen(!mobileOpen); setActive(null); }}>
              {mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
          <nav id="site-navigation" aria-label={fr?"Navigation principale":"Main"} className="koa-nav" data-open={mobileOpen}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
            }}>
            <SiteLink className="koa-mobile-home" href={fr?"/fr":"/"} onClick={() => setMobileOpen(false)}>
              {fr?"Accueil":"Home"}
            </SiteLink>
            {navigation.map((group, index) => (
              <div className="koa-nav-group" key={group.label}>
                <SiteLink href={group.href} data-language-note={group.fallback?true:undefined} onClick={() => { setActive(null); setMobileOpen(false); }}
                  aria-current={pathname === group.href ? "page" : undefined}>{group.label}</SiteLink>
                <button ref={(button) => { triggers.current[group.label] = button; }}
                  type="button" className="koa-nav-trigger" aria-label={fr?"Liens : "+group.label:group.label+" links"}
                  aria-controls={"site-links-" + index} aria-expanded={active === group.label}
                  onClick={() => setActive(active === group.label ? null : group.label)}>
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
                <ul id={"site-links-" + index} className="koa-subnav" hidden={active !== group.label}>
                  {group.links.map((item) => (
                    <li key={item.href}><SiteLink href={item.href} data-language-note={item.fallback?true:undefined} onClick={() => {
                      setActive(null);
                      setMobileOpen(false);
                    }}>{item.label}</SiteLink></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </header>
      <dialog ref={modal} className="koa-search koa-dialog" aria-labelledby="site-search-title">
        <div className="koa-search-heading">
          <h2 id="site-search-title">{fr?"Rechercher dans kOA":"Search kOA"}</h2>
          <form method="dialog"><button className="koa-icon" aria-label={fr?"Fermer la recherche":"Close search"}><X size={20} aria-hidden="true" /></button></form>
        </div>
        <label htmlFor="site-search">{fr?"Rechercher des capacités, systèmes et documents":"Search capabilities, systems and documentation"}</label>
        <input ref={searchInput} id="site-search" className="koa-input" type="search" placeholder={fr?"Ex. : Ékole, Kor, hors ligne…":"Try learning, offline or UCKK"}
          value={query} onChange={(event) => setQuery(event.target.value)} />
        <p aria-live="polite" className="koa-result-count">{terms.length ? results.length + (fr?" résultats":" results") : " "}</p>
        <ul>
          {results.map((result) => (
            <li key={result.href + result.label}>
              <SiteLink href={result.href} onClick={() => modal.current?.close()}>{result.label}</SiteLink>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
