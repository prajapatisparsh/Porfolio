// Tab switch test: long tasks after clicking Sync / Wall, screenshots mid-transition and settled.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const out = process.argv[2] || "cook/stills/tabs";
const fs = await import("node:fs"); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const [vw, vh] = (process.argv[3] || "1440x900").split("x").map(Number);
const p = await b.newPage({ viewport: { width: vw, height: vh } });
p.setDefaultTimeout(180000);
await p.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); } catch {} });
await p.goto("http://localhost:3000/", { waitUntil: "load", timeout: 120000 });
await p.waitForFunction(() => window.__ready === true, null, { timeout: 300000 });
await p.waitForTimeout(4000);
for (const name of ["Sync", "Wall", "Ledger"]) {
  const t = await p.evaluate(() => performance.now());
  await p.evaluate((n) => [...document.querySelectorAll('[role="tab"]')].find((b) => b.textContent.trim() === n)?.click(), name);
  await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${name}-mid.png` });
  await p.waitForTimeout(9000); await p.screenshot({ path: `${out}/${name}-end.png` });
  const lt = await p.evaluate((t) => window.__lt.filter(([s]) => s >= t), t);
  console.log(name, JSON.stringify(lt.map((x) => x[1])));
}
await b.close();
