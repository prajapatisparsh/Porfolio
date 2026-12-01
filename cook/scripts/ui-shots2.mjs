import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [out, w, h, ...ids] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto("http://localhost:3000/?sections=1", { waitUntil: "networkidle" });
await p.waitForTimeout(2000);
for (const id of ids) {
  await p.evaluate((id) => { const el = document.getElementById(id); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY); }, id);
  await p.waitForTimeout(9000);
  await p.screenshot({ path: `${out}/${w}-${id}.png` });
}
await b.close();
