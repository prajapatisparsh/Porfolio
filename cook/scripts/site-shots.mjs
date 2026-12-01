// usage: node cook/scripts/site-shots.mjs outdir w h frac1 frac2 ...   (fractions of the 420svh hall wrapper; >1 = px past it)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
import fs from "node:fs";
const [out, w, h, ...fr] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
await p.goto("http://localhost:3000/", { waitUntil: "load", timeout: 120000 });
await p.waitForFunction(() => window.__ready === true, null, { timeout: 240000 }).catch(() => errs.push("no __ready"));
for (const f of fr) {
  const v = +f;
  await p.evaluate((v) => { const total = window.innerHeight * 4.2 - window.innerHeight; window.scrollTo(0, v <= 1 ? v * total : total + (v - 1)); }, v);
  await p.waitForTimeout(6000);
  await p.screenshot({ path: `${out}/site-${f}.png` });
  console.log("shot", f);
}
if (errs.length) console.log(errs.join("\n"));
await b.close();
