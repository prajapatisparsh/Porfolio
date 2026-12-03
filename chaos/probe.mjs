// Loads the page once in Chromium and times every loader stage, from the outside (no app changes needed):
//   html      navigation response finished
//   fcp       first contentful paint
//   loader    the loader is drawing (window.__ldr exists: its painter is running)
//   code3d    the three.js chunk has arrived (largest JS file)
//   assets    the last texture / font for the hall has arrived
//   ready     the hall has rendered its first frames (window.__ready)
//   reveal    the loader starts fading out (data-done="1")
//   gone      the loader is removed from the page (or was never shown: no GPU)
//   marks     the app's own stage marks (hall:textures, hall:compiling, hall:ready, loader:gone ...)
// Also records page errors, console errors and failed requests, and checks the page is never left blank.
//
// node chaos/probe.mjs --url https://localhost:8443/ [--gl force|auto] [--timeout 90000] [--label name] [--shot out.png]
//   --gl force   run the 3D hall even on a software GPU (CI machines have no GPU); auto = what a visitor without a GPU gets
//   --fault      a fault is being injected: errors and failed requests are recorded, not failures
//   --throttle   Chrome-side throttling on top of the network: "rtt,downKbps" (e.g. 150,9000 for fast 4G)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("@playwright/test")); }

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith("--") ? [...a, [v.slice(2), all[i + 1]?.startsWith("--") || all[i + 1] === undefined ? "1" : all[i + 1]]] : a), []));
const url = new URL(args.url ?? "https://localhost:8443/");
if ((args.gl ?? "force") === "force") url.searchParams.set("gl", "force");
const timeout = +(args.timeout ?? 90000);

const browser = await chromium.launch({ args: ["--ignore-certificate-errors", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1, ignoreHTTPSErrors: true });
const page = await ctx.newPage();
const errors = [], failed = [];
page.on("pageerror", (e) => errors.push(String(e.message || e)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("requestfailed", (r) => failed.push(`${r.url()} ${r.failure()?.errorText ?? ""}`));
if (args.throttle) {
  const [rtt, kbps] = args.throttle.split(",").map(Number);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: rtt, downloadThroughput: (kbps * 1000) / 8, uploadThroughput: (kbps * 1000) / 8 / 4 });
}
await page.addInitScript(() => {
  const P = (window.__probe = { loader: null, ready: null, reveal: null, gone: null, blankFrames: 0, frames: 0 });
  const now = () => Math.round(performance.now());
  const tick = () => {
    if (P.loader === null && typeof window.__ldr === "function") P.loader = now();
    if (P.ready === null && window.__ready) P.ready = now();
    const l = document.querySelector(".ldr");
    if (P.reveal === null && l?.getAttribute("data-done") === "1") P.reveal = now();
    // gone: removed, or never shown at all (no GPU: the boot script hides it and the poster is the hall)
    if (P.gone === null && (l ? getComputedStyle(l).display === "none" : P.loader !== null || document.querySelector(".hall-poster"))) P.gone = now();
    // blank = nothing on screen at all: no loader, no poster, no hall canvas
    if (document.body && !l && !document.querySelector(".hall-poster, canvas")) P.blankFrames++;
    P.frames++;
    if (P.gone === null) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

const t0 = Date.now();
let navError = null;
try { await page.goto(url.href, { waitUntil: "commit", timeout }); } catch (e) { navError = String(e.message || e); }
// done when the loader is gone, or when the timeout passes
await page.waitForFunction(() => window.__probe && window.__probe.gone !== null, null, { timeout: Math.max(1000, timeout - (Date.now() - t0)), polling: 100 }).catch(() => {});
const r = await page.evaluate(() => {
  const nav = performance.getEntriesByType("navigation")[0];
  const res = performance.getEntriesByType("resource");
  const js = res.filter((e) => /\.js(\?|$)/.test(e.name)).sort((a, b) => b.decodedBodySize - a.decodedBodySize)[0];
  const assets = res.filter((e) => /\/(tex|fonts)\//.test(e.name) && e.startTime < (window.__probe?.ready ?? Infinity));
  const fcp = performance.getEntriesByName("first-contentful-paint")[0];
  const bytes = res.reduce((s, e) => s + (e.transferSize || 0), nav?.transferSize || 0);
  return {
    html: nav ? Math.round(nav.responseEnd) : null,
    fcp: fcp ? Math.round(fcp.startTime) : null,
    loader: window.__probe?.loader ?? null,
    code3d: js && js.decodedBodySize > 400000 ? Math.round(js.responseEnd) : null,
    assets: assets.length ? Math.round(Math.max(...assets.map((e) => e.responseEnd))) : null,
    assetsStart: assets.length ? Math.round(Math.min(...assets.map((e) => e.startTime))) : null,
    ready: window.__probe?.ready ?? null,
    reveal: window.__probe?.reveal ?? null,
    gone: window.__probe?.gone ?? null,
    blankFrames: window.__probe?.blankFrames ?? 0,
    poster: !!document.querySelector(".hall-poster"),
    hallCanvas: !!document.querySelector("section[aria-label='The hall'] canvas"),
    kb: Math.round(bytes / 1024),
    marks: Object.fromEntries(performance.getEntriesByType("mark").filter((m) => /^(hall|loader):/.test(m.name)).map((m) => [m.name, Math.round(m.startTime)])),
  };
});
if (args.shot) await page.screenshot({ path: args.shot });
await browser.close();
const out = { label: args.label ?? "run", gl: args.gl ?? "force", ...r, navError, errors: [...new Set(errors)].slice(0, 8), failed: failed.slice(0, 8) };
console.log(JSON.stringify(out));
// fail when the page never got rid of the loader or went blank; with no fault injected (no --fault), also on any error
const shows = r.hallCanvas || r.poster;
const bad = navError || r.gone === null || r.blankFrames > 2 || !shows || (!args.fault && (failed.length > 0 || errors.some((e) => !/Failed to load resource|net::ERR_/.test(e))));
process.exitCode = bad ? 1 : 0;
