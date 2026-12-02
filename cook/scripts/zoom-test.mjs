// Simulates browser zoom on a loaded page: same window, CSS viewport shrinks, devicePixelRatio grows.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs = []; p.on("pageerror", (e) => logs.push("ERR " + String(e).slice(0, 200))); p.on("console", (m) => { if (/context|webgl|error/i.test(m.text())) logs.push(m.type() + " " + m.text().slice(0, 200)); });
await p.goto("http://localhost:3000/", { waitUntil: "load", timeout: 120000 });
await p.waitForFunction(() => window.__ready === true, null, { timeout: 240000 }).catch(() => logs.push("no __ready"));
await p.waitForTimeout(4000);
await p.screenshot({ path: `${out}/z100.png` });
const cdp = await p.context().newCDPSession(p);
for (const z of [1.5, 2, 3]) {
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: Math.round(1440 / z), height: Math.round(900 / z), deviceScaleFactor: z, mobile: false });
  await p.waitForTimeout(7000);
  const info = await p.evaluate(() => { const c = document.querySelector("canvas"); const r = c?.getBoundingClientRect(); return { iw: innerWidth, ih: innerHeight, dpr: devicePixelRatio, cw: c?.width, ch: c?.height, rw: r?.width, rh: r?.height, scrollY }; });
  console.log("zoom", z, JSON.stringify(info));
  await p.screenshot({ path: `${out}/z${Math.round(z * 100)}.png` });
}
console.log(logs.join("\n"));
await b.close();
