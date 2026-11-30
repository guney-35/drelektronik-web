/* Netlify bu dosyayı her yayında çalıştırır: content/*.json → dist/ */
"use strict";
const fs = require("fs");
const path = require("path");
const render = require("./build/render.js");

const ROOT = __dirname;
const OUT = path.join(ROOT, "dist");
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "content", f), "utf8"));

const pagesDir = path.join(ROOT, "content", "sayfalar");
const sayfalar = fs.existsSync(pagesDir)
  ? fs.readdirSync(pagesDir).filter((f) => f.endsWith(".json")).map((f) => {
      const p = JSON.parse(fs.readFileSync(path.join(pagesDir, f), "utf8"));
      p._file = f.replace(/\.json$/, "");
      return p;
    })
  : [];

const content = {
  isletme: read("isletme.json"),
  seo: read("seo.json"),
  anasayfa: read("anasayfa.json"),
  entegrasyon: read("entegrasyon.json"),
  sayfalar
};

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const dir of ["css", "js", "img", "admin"]) {
  const src = path.join(ROOT, dir);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(OUT, dir), { recursive: true });
}
for (const f of ["favicon.svg", "apple-touch-icon.png"]) {
  if (fs.existsSync(path.join(ROOT, f))) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
}
fs.writeFileSync(path.join(OUT, "404.html"), render.notFound(content));

/* GitHub Pages ayarları: alan adı ve Jekyll'in kapatılması */
const siteHost = String(content.seo.siteUrl || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
if (siteHost) fs.writeFileSync(path.join(OUT, "CNAME"), siteHost + "\n");
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

/* Adı değişen sayfalar: eski adresten yenisine yönlendiren küçük sayfalar */
const moved = {
  "philips-kahve-makinesi-tamiri": "kahve-makinesi-tamiri",
  "roborock-servisi": "roborock-robot-supurge-tamiri",
  "dreame-servisi": "dreame-robot-supurge-tamiri"
};
for (const [from, to] of Object.entries(moved)) {
  const url = "/" + to + "/";
  const html = '<!doctype html><html lang="tr"><head><meta charset="utf-8">' +
    '<title>Sayfa taşındı</title><link rel="canonical" href="https://' + siteHost + url + '">' +
    '<meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0; url=' + url + '">' +
    '<script>location.replace("' + url + '")</script></head><body><a href="' + url + '">Yeni sayfaya git</a></body></html>';
  fs.mkdirSync(path.join(OUT, from), { recursive: true });
  fs.writeFileSync(path.join(OUT, from, "index.html"), html);
}

fs.writeFileSync(path.join(OUT, "index.html"), render(content));
for (const { slug, page } of render.pages(content)) {
  const dir = path.join(OUT, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), render.service(content, page));
  console.log("  sayfa: /" + slug + "/");
}
fs.writeFileSync(path.join(OUT, "sitemap.xml"), render.sitemap(content));
fs.writeFileSync(path.join(OUT, "robots.txt"), render.robots(content));

console.log("Site oluşturuldu → dist/");
