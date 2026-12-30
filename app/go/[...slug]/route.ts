import { NextRequest, NextResponse } from "next/server";
import registry from "@/lib/koa-connections-public.json";
import { MOSAIC_URL } from "@/lib/site-navigation";

const allowedHosts = new Set([
  "initkoa.org",
  "docs.initkoa.org",
  new URL(MOSAIC_URL).hostname,
  "rejean-mccormick.github.io",
]);
const destinations = new Map(registry.aliases.map((entry) => [entry.path, entry.target]));

// Resolved exclusively against a versioned local allowlist: never redirect to a user-provided URL.
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string[] }> }) {
  const key = `/go/${((await params).slug || []).join("/")}`;
  const lang = request.nextUrl.searchParams.get("lang") === "fr" ? "fr" : "en";
  const worldAlias = registry.worlds.find(w => key === "/go/world/" + w.world_key);
  const destination = worldAlias ? worldAlias.mosaic_url[lang] : destinations.get(key);
  if (!destination) return new NextResponse("Unknown kOA connection alias", { status: 404 });
  const target = destination.startsWith("/")
    ? new URL(destination, request.url)
    : new URL(destination);
  if (target.protocol !== "https:" && !destination.startsWith("/")) {
    return new NextResponse("Invalid destination", { status: 500 });
  }
  if (!destination.startsWith("/") && !allowedHosts.has(target.hostname)) {
    return new NextResponse("Destination not allowed", { status: 500 });
  }
  // Only the loopback development server may redirect to the local previews.
  const local = process.env.NODE_ENV === "development" &&
    ["127.0.0.1", "localhost", "[::1]", "::1"].includes(request.nextUrl.hostname);
  if (target.hostname === "rejean-mccormick.github.io" && target.pathname.startsWith("/kOA-Digital-Ecosystem-GitHub-Audit/")) {
    target.searchParams.set("lang", lang);
    const world = registry.worlds.find(w => w.world_key === request.nextUrl.searchParams.get("world"));
    if (world) {
      target.searchParams.set("ksm-world", world.world_key);
      const kind = request.nextUrl.searchParams.get("kind"), ref = request.nextUrl.searchParams.get("ref");
      const relation = world.relations.find(r => r.path === target.searchParams.get("parcours") && r.kind === kind && r.ref === ref);
      if (relation) {
        target.searchParams.set("ksm-kind", relation.kind);
        target.searchParams.set("ksm-ref", relation.ref);
      }
    }
    if (local) return NextResponse.redirect(new URL(target.search + target.hash, "http://127.0.0.1:4330/"), 307);
  }
  if (worldAlias || key === "/go/mosaic") {
    if (!worldAlias) target.pathname = `/${lang}/worlds/`;
    const mosaicTarget = local
      ? new URL(target.pathname + target.search + target.hash, "http://localhost:4321/")
      : target;
    return NextResponse.redirect(mosaicTarget, 307);
  }
  return NextResponse.redirect(target, 307);
}
