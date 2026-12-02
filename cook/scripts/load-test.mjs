// First-load smoothness: main-thread long tasks (>50 ms) from navigation until the hall reports ready.
// usage: node cook/scripts/load-test.mjs [label] [w] [h]
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [label = "run", w = "1440", h = "900"] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.addInitScript(() => {
  window.__lt = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); } catch {}
});
const t0 = Date.now();
await p.goto("http://localhost:3000/?gl=force", { waitUntil: "load", timeout: 120000 });
await p.waitForFunction(() => window.__ready === true, null, { timeout: 300000, polling: 200 }).catch(() => console.log("no __ready"));
const readyMs = Date.now() - t0;
const lt = await p.evaluate(() => window.__lt);
const total = lt.reduce((a, [, d]) => a + d, 0), worst = lt.reduce((a, [, d]) => Math.max(a, d), 0);
console.log(JSON.stringify({ label, readyMs, longTasks: lt.length, blockedMs: total, worstMs: worst, top5: lt.sort((a, b) => b[1] - a[1]).slice(0, 5) }));
await b.close();
