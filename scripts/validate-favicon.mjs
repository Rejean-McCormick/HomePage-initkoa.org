import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const layout = read("app/layout.tsx");
const manifest = JSON.parse(read("public/site.webmanifest"));
const oldMark = read("public/koa-mark.svg");
const squareMark = read("public/koa-favicon.svg");
const header = read("components/Header.tsx");

const getAttribute = (tag, name) => {
  const match = new RegExp('(?:^|\\s)' + name + '=([\'"])([\\s\\S]*?)\\1').exec(tag);
  return match?.[2].trim().replace(/\s+/g, " ");
};

function pathShape(svg) {
  const paths = [...svg.matchAll(/<path\b[^>]*>/g)].map((match) => match[0]);
  assert.equal(paths.length, 1, "Expected the single original kOA logo path.");
  const d = getAttribute(paths[0], "d");
  const fill = getAttribute(paths[0], "fill")?.toLowerCase();
  assert.ok(d && fill, "Logo path must contain geometry and an explicit fill.");
  return { d, fill };
}

const shape = pathShape(oldMark);
assert.equal(shape.fill, "#1e6864", "Preserve the original brand colour.");
assert.deepEqual(pathShape(squareMark), shape, "Favicon must reuse the unchanged logo path.");
assert.equal(getAttribute(/<svg\b[^>]*>/.exec(oldMark)[0], "viewBox"), "0 0 209 92");
const rootSvg = /<svg\b[^>]*>/.exec(squareMark)[0];
assert.equal(getAttribute(rootSvg, "width"), "250");
assert.equal(getAttribute(rootSvg, "height"), "250");
assert.equal(getAttribute(rootSvg, "viewBox"), "0 0 250 250");
assert.match(squareMark, /<g\s+transform="translate\(20\.5 79\)">/, "Centre the original mark without stretching.");
assert.doesNotMatch(squareMark, /<image\b|\bhref=|<script\b/, "Favicon must be self-contained.");
assert.deepEqual([...header.matchAll(/src="(\/koa-mark[^"\s]*\.svg)"/g)].map((match) => match[1]),
  ["/koa-mark.svg"], "The header must use the same original logo in every theme.");

const icons = [
  ["/koa-favicon-48.png", 48],
  ["/koa-favicon-192.png", 192],
  ["/koa-favicon-512.png", 512],
  ["/koa-apple-touch-icon.png", 180],
];
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
for (const [url, size] of icons) {
  const buffer = readFileSync("public" + url);
  assert.ok(buffer.length > 33 && buffer.subarray(0, 8).equals(pngSignature), `${url}: expected PNG.`);
  assert.equal(buffer.toString("ascii", 12, 16), "IHDR");
  assert.equal(buffer.readUInt32BE(16), size, `${url}: incorrect width.`);
  assert.equal(buffer.readUInt32BE(20), size, `${url}: incorrect height.`);
  assert.equal(buffer[25], 6, `${url}: expected RGBA with transparent padding.`);
}

const iconsMetadata = layout.match(/\bicons:\s*\{([\s\S]*?)\n  \},/);
assert.ok(iconsMetadata, "Root favicon metadata missing.");
assert.doesNotMatch(iconsMetadata[1], /\/koa-mark(?:-dark)?\.svg/);
for (const [url, size] of [icons[0], icons[1], icons[3]]) {
  assert.ok(iconsMetadata[1].includes(`url: "${url}", sizes: "${size}x${size}", type: "image/png"`),
    `${url}: root icon declaration missing.`);
}
assert.ok(iconsMetadata[1].includes('url: "/koa-favicon.svg", sizes: "any", type: "image/svg+xml"'));
assert.match(iconsMetadata[1], /apple:\s*\[\{\s*url:\s*"\/koa-apple-touch-icon\.png"/);
assert.match(layout, /manifest:\s*"\/site\.webmanifest"/);

assert.deepEqual(manifest.icons, [
  { src: "/koa-favicon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
  { src: "/koa-favicon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  { src: "/koa-favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
]);
console.log("PASS: square favicon SVG and four PNG sizes, original mark/colour unchanged, metadata and web manifest agree.");

if (process.argv.includes("--check-generated")) {
  for (const path of [".next/server/app/index.html", ".next/server/app/fr/about.html"]) {
    const html = read(path).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => Object.fromEntries(
      [...m[0].matchAll(/([a-zA-Z:-]+)\s*=\s*["']([^"']*)["']/g)].map(a => [a[1].toLowerCase(), a[2]])
    ));
    const icons = links.filter(a => a.rel === "icon");
    const pathOf = link => new URL(link.href, "https://initkoa.org").pathname;
    assert.ok(icons.some(a => pathOf(a) === "/koa-favicon-48.png" && a.sizes === "48x48"), path + ": missing square 48px icon");
    assert.ok(icons.some(a => pathOf(a) === "/koa-favicon.svg"), path + ": missing square SVG icon");
    assert.ok(!icons.some(a => /^\/koa-mark(?:-dark)?\.svg$/.test(pathOf(a))), path + ": rectangular icon is still declared");
    assert.ok(links.some(a => a.rel === "apple-touch-icon" && pathOf(a) === "/koa-apple-touch-icon.png"), path + ": Apple icon missing");
    assert.ok(links.some(a => a.rel === "manifest" && pathOf(a) === "/site.webmanifest"), path + ": web manifest missing");
  }
  console.log("PASS: generated homepage and French profile HTML reference square icons and the correct manifest.");
}
