// app/layout.tsx
import "./design/tokens.css";
import "./design/legacy-bridge.css";
import "./globals.css";
import "./koa-correctoflay.css";
import "./design/primitives.css";
import "./design/reference.css";
import "./design/site.css";
import "./design/facet-shared.css";
import "./design/facet-host.css";
import "./design/gateway.css";
import Header from "@/components/Header";
import { ReactNode } from "react";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site-navigation";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/site-url";

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: SITE_TITLE,
  description: SITE_DESCRIPTION,

  authors: [{ name: "Réjean McCormick", url: SITE_URL }],
  creator: "Réjean McCormick",

  icons: {
    icon: "/koa-mark.svg",
  },
  manifest: "/site.webmanifest",

  openGraph: {
    url: SITE_URL,
    title: "The kOA Initiative by Réjean McCormick",
    description: SITE_DESCRIPTION,
    type: "website",
    locale: "en_CA",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('koa-theme');if(t==='neon'){t='dark';localStorage.setItem('koa-theme',t);}if(t==='dark'){document.documentElement.setAttribute('data-koa-theme',t);}}catch(e){}})();` }} />
        {/* Primary AI discovery entrypoint */}
        <link rel="help" href="/llms.txt" title="AI Access" />

        {/* Auxiliary machine-readable artifacts */}
        <link
          rel="alternate"
          type="text/plain"
          href="/llms-full.txt"
          title="Full LLM Context"
        />
        <link
          rel="alternate"
          type="text/plain"
          href="/ai-corpus.txt"
          title="AI Context Corpus"
        />
        <link
          rel="alternate"
          type="application/json"
          href="/ai-sitemap.json"
          title="AI Sitemap"
        />

        {/* Markdown mirrors */}
        <link
          rel="alternate"
          type="text/markdown"
          href="/index.html.md"
          title="Homepage Markdown Mirror"
        />
        <link
          rel="alternate"
          type="application/json"
          href="/md-manifest.json"
          title="Markdown Mirror Manifest"
        />
        <link
          rel="sitemap"
          type="application/xml"
          href="/md-sitemap.xml"
          title="Markdown Mirror Sitemap"
        />

        {/* Optional machine hints */}
        <meta name="ai:llms" content={toAbsoluteUrl("/llms.txt")} />
        <meta name="ai:llms-full" content={toAbsoluteUrl("/llms-full.txt")} />
        <meta name="ai:corpus" content={toAbsoluteUrl("/ai-corpus.txt")} />
        <meta name="ai:sitemap" content={toAbsoluteUrl("/ai-sitemap.json")} />
        <meta
          name="ai:markdown-manifest"
          content={toAbsoluteUrl("/md-manifest.json")}
        />
      </head>

      <body className="koa-site koa-ui koa-facet min-h-screen flex flex-col antialiased">
        <Header />

        <div id="site-content" tabIndex={-1} className="site-shell max-w-4xl mx-auto px-6 py-12 prose prose-slate flex-grow w-full">
          {children}

          <footer className="mt-24 pt-8 border-t text-center text-sm font-sans not-prose">
            <p>
              © {new Date().getFullYear()} The kOA Initiative. Architected by{" "}
              <a
                href="/about"
                className="hover:text-[var(--koa-focus)] transition-colors font-medium"
              >
                Réjean McCormick
              </a>
              .
            </p>

            <nav aria-label="Site information" className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
              <a href="/fr">Français</a>
              <a href="/privacy">Privacy &amp; site data</a>
              <a href="/links">Contact &amp; channels</a>
              <a
                href="/llms.txt"
                className="hover:text-[var(--koa-focus)] transition-colors"
              >
                Machine-readable documentation
              </a>
            </nav>
          </footer>
        </div>

        <Analytics />
      </body>
    </html>
  );
}