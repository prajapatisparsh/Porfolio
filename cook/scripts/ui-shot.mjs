// usage: node cook/scripts/ui-shot.mjs out.png [width] [height] [scrollY|#anchor] [full]
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [out, w = "1440", h = "900", where = "0", full] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errs = []; p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.goto("http://localhost:3000/?sections=1", { waitUntil: "networkidle" });
await p.waitForTimeout(1200);
if (where.startsWith("#")) await p.evaluate((s) => document.querySelector(s)?.scrollIntoView(), where);
else await p.evaluate((y) => window.scrollTo(0, y), +where);
await p.waitForTimeout(1500);
await p.screenshot({ path: out, fullPage: full === "full" });
if (errs.length) console.log("errors:\n" + errs.join("\n"));
await b.close();
