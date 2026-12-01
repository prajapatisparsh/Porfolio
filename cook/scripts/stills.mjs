// usage: node cook/scripts/stills.mjs r01 S01 S02 ...   (needs the dev server on :3000)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
import fs from "node:fs";
const [round, ...shots] = process.argv.slice(2);
const out = `cook/stills/${round}`; fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const s of shots.length ? shots : ["S01"]) {
  const page = await browser.newPage({ viewport: { width: 1672, height: 941 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  const t0 = Date.now();
  await page.goto(`http://localhost:3000/?shot=${s}&still=1`, { waitUntil: "load", timeout: 120000 });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 }).catch(() => errs.push("timeout waiting for __ready"));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${s}.png` });
  const frames = await page.evaluate(() => window.__frames);
  console.log(`${s}: ${((Date.now() - t0) / 1000).toFixed(1)}s, frames ${frames}${errs.length ? "\n  errors: " + errs.join("\n  ") : ""}`);
  await page.close();
}
await browser.close();
