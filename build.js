/* Netlify bu dosyayı her yayında çalıştırır: content/*.json → dist/ */
"use strict";
const fs = require("fs");
const path = require("path");
const render = require("./build/render.js");

const ROOT = __dirname;
const OUT = path.join(ROOT, "dist");
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "content", f), "utf8"));

const content = {
  isletme: read("isletme.json"),
  seo: read("seo.json"),
  anasayfa: read("anasayfa.json"),
  entegrasyon: read("entegrasyon.json")
};

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const dir of ["css", "js", "img", "admin"]) {
  const src = path.join(ROOT, dir);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(OUT, dir), { recursive: true });
}
fs.copyFileSync(path.join(ROOT, "favicon.svg"), path.join(OUT, "favicon.svg"));

fs.writeFileSync(path.join(OUT, "index.html"), render(content));
fs.writeFileSync(path.join(OUT, "sitemap.xml"), render.sitemap(content));
fs.writeFileSync(path.join(OUT, "robots.txt"), render.robots(content));

console.log("Site oluşturuldu → dist/");
