# Agent guide for initkoa.org HomePage

This repository owns the public Next.js site, its editorial routes and its public projections. Use the C0 and product-owner sources when changing ecosystem descriptions. Keep the owner, scope and date of evidence visible in the site.

## Operate the local site

With Node.js and the npm lockfile dependencies installed, run `npm run dev` from the repository root. The [development script](package.json) binds to `http://127.0.0.1:21120`. A running site can be checked with HTTP GET on `/` and `/ecosystem`. In a browser, open the relevant route and verify the changed content. Include `/play` for a catalogue change or `/reading` for a Reading DB change. Availability of the home page establishes that the site responded. Reading routes have their own configured data source.

| Task | Owner source and smallest relevant check |
| --- | --- |
| Architecture, portfolio or connections | Start with the [ecosystem route](app/ecosystem/page.tsx), [architecture projection](lib/final-system.ts) and [portfolio projection](lib/koa-portfolio.ts). Use `npm run architecture:validate` for the architecture and portfolio. `npm run connections:generate` rewrites the derived connections data. |
| Public Context Packs | Read the [Context Pack procedure](docs/context-packs/daily-update.md) and use `npm run context-packs:validate` for packages already present. The builder's `--check-only` mode fetches the configured remote and generates and validates in a temporary worktree without committing or pushing. Obtain explicit authorization before installing or running the publishing task. |
| The resource catalogue and Reading DB | Start with the [Reading DB overview](docs/reading-db-upgrade/00-overview.md) and its [AI guardrails](docs/reading-db-upgrade/99-ai-drift-guardrails.md). Preserve the responsibilities of `/play` and `/reading`. Use `npm run reading:validate -- --source=markdown --skip-db` to inspect the Markdown inbox without contacting its database. A configured Reading DB check requires the intended database and suitable credentials. |
| Public discovery and build output | See the [AI asset generator](scripts/generate-ai-assets.mjs) and its [public output](public/llms-full.txt). `npm run gen:ai` rewrites generated public files. `npm run build` also generates connections and a Reading index. Verify the configured Reading database before the build and review the generated changes afterward. |

`npm run reading:import` and `npm run reading:sync` write to the configured Supabase Reading DB. Authorize the exact destination before using them and keep credentials out of logs, diffs and Context Packs. Publication, deployment and scheduled updates require their own authorization.

Record the checkout revision, start profile, route or command checked and the observed result. For a generated projection, include its source revision and note whether the generator or validator ran. Keep historical delivery results scoped to [their delivery](README_APPLICATION.md).
