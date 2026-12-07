# Facet integration handoff

Facet 0.8.0 is the selected kOA visual direction. This repository's integration profile is `homepage`. The central owner is [kOA UI Design Definition](https://github.com/Rejean-McCormick/kOA-UI_Design-Definition); do not create a second palette or fork shared primitives.

## Source review (2026-12-07)

- Cohort: `react18-next14`.
- Entry point: `app/layout.tsx`.
- Declared dependencies: `next` 14.2.35, `react` 18.2.0, `react-dom` 18.2.0, `typescript` 5.9.3.
- Status: source reviewed; no adapter runtime or visual migration certified.

## Adoption

Use the central `scripts/stage-consumer.py` to produce a pinned candidate bundle outside the checkout. Review the receipt and import scoped primitives into the existing host only after qualification. Keep existing routes, application state, language, authentication, accessibility and build tooling. Do not replace existing theme providers or install a second appearance authority. Run local typecheck/build, behavioral tests and representative Light/Dark/mobile visual comparisons. Semantic graphs retain exactly declared edges.

## Documentation

The [GitHub Wiki](https://github.com/Rejean-McCormick/HomePage-initkoa.org/wiki) remains the editorial source where present. Facet Pages is not yet activated; the central generator produces a candidate workflow once the actual immutable design commit is available. Verify public visibility, disclosure approval and Pages ownership before publishing. Do not enable a second publisher if this repository already owns a Pages site.

## 0.9.2 source integration

The public shell, gateway and Kin City hero now consume the Facet primitives and centrally generated tokens. `app/design/facet-host.css` reconciles older routes without changing their business logic. Run `npm run design:check`, `npm run lint` and `npm run build` locally. Re-generate shared assets with the central `scripts/vendor-homepage.py` and never edit vendored files directly. Full runtime qualification is pending.
