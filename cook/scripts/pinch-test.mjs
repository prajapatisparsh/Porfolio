// Pinch-zoom regression test: zoom the page (page scale factor) and pan; the hero overlay must stay fully visible.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
await p.goto("http://localhost:3000/", { waitUntil: "load", timeout: 120000 });
await p.waitForFunction(() => window.__ready === true, null, { timeout: 240000 }).catch(() => console.log("no __ready"));
const cdp = await ctx.newCDPSession(p);
const probe = async (tag) => { await p.waitForTimeout(1500); const o = await p.evaluate(() => { const el = document.querySelector("section[aria-label=\"The hall\"] > div:nth-child(2)"); return { scrollY, vvScale: visualViewport?.scale, ih: innerHeight, overlayOpacity: el ? getComputedStyle(el).opacity : null }; }); console.log(tag, JSON.stringify(o)); };
await probe("start");
await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2.5 });
await probe("zoomed");
await p.evaluate(() => window.scrollTo(0, 120)); // panning while zoomed moves the layout viewport on iOS
await probe("zoomed+pan");
await p.screenshot({ path: "cook/stills/zoomtest/pinch.png" });
await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
await p.evaluate(() => window.scrollTo(0, 0));
await probe("reset");
await b.close();
