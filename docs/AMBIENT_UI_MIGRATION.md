# Ambient UI integration — draft 0.5.0

Apply this overlay at the HomePage repository root. No routes, data services or content files are deleted. The old Atelier CSS file is intentionally no longer imported; old artwork remains inert in public assets. The old Neon preference is mapped to Dark. The existing global utility repair sheet is retained for compatibility, with legacy semantic colors linked to shared tokens. The new common CSS primitives are used for header, search, homepage, Card, PageSection, ReadingCard and ConnectionsExplorer. The technology overview/catalog, initiative and ecosystem overview were also migrated to common primitives. The common root styles and Tailwind aliases affect internal routes; remaining bespoke routes have not been individually audited.

`app/design/manifest.json` pins exact generated source files. Do not edit vendored assets: regenerate upstream, copy from the same release and update hashes. `legacy-bridge.css` and `site.css` are consumer-owned layout/compatibility only.

Run `npm run design:check`, `npm install`, `npm run lint`, `npm run build` and `npm run dev`. Review /, /initiative, /connections, /technology, /reading, /fr and representative MDX pages on mobile and desktop in light and dark. Check keyboard search and navigation, scrollable tables, focus, old saved theme, and links. Existing live-data/environment prerequisites remain unchanged. No official release/conformance is claimed.

This is a first integration, not an exhaustive rewrite of all routes. Do not deploy until local build and visual regression checks pass.
