"use client";
import { useEffect, useRef, useState } from "react";
import "@/lib/loadProgress";

// Loading screen: a small Merkle mark (two leaves hashing into a root) in amber hairlines, a hash pulse running up the
// branches, and a hairline progress bar with a tabular counter and a status word. Progress is real: the hall reports its
// stages (3D code, textures, shader compile, warm-up) through window.__ldr. Between reports the counter keeps creeping
// toward the next stage so it never looks frozen, but it never claims more than the stage allows.
//
// The painter is self-contained (it is stringified into a Web Worker and drawn on an OffscreenCanvas, so it keeps
// moving while the main thread compiles shaders); where that is unsupported the same painter runs on the main thread.
function painter(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, reduced: boolean) {
  let W = 1, H = 1, dpr = 1, real = 0.04, label = "loading", crawl = 0.04, shown = 0, done = false, doneAt = 0;
  const t0 = performance.now();
  const AMBER = "255,178,36";
  // geometry in px around the mark centre (scaled at draw time)
  const RW = 46, RH = 15, RY = -26, LW = 40, LH = 15, LX = 30, LY = 10, BUS = -8, D = 3;
  const routes: [number, number][][] = [-1, 1].map((s) => [[s * LX, LY - LH / 2], [s * LX, BUS], [0, BUS], [0, RY + RH / 2]]);
  const along = (pts: [number, number][], f: number): [number, number] => {
    const L: number[] = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
    let d = Math.max(0, Math.min(1, f)) * tot;
    for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = d / L[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } d -= L[i]; }
    return pts[pts.length - 1];
  };
  return {
    size(w: number, h: number, r: number) { W = w; H = h; dpr = r; ctx.canvas.width = Math.round(w * r); ctx.canvas.height = Math.round(h * r); },
    progress(p: number, l: string) { if (p > real) { real = p; label = l; } },
    ready() { if (!done) { done = true; doneAt = performance.now(); label = "verified"; } },
    frame() {
      const now = performance.now(), el = (now - t0) / 1000;
      // creep toward (but never past) the next stage, so a long shader compile still shows movement
      const ceil = done ? 1 : Math.min(0.97, real + 0.16);
      crawl = Math.max(crawl, real); if (!done) crawl = Math.min(ceil, crawl + 0.0012);
      const target = done ? 1 : crawl;
      shown += (target - shown) * (reduced ? 1 : done ? 0.25 : 0.12);
      const g = ctx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const s = Math.max(0.9, Math.min(1.35, Math.min(W, H) / 620)), cx = W / 2, cy = H / 2 - 18 * s;
      const X = (x: number) => cx + x * s, Y = (y: number) => cy + y * s;
      g.lineWidth = 1; g.lineCap = "square";
      const line = (pts: [number, number][], a: number) => { g.strokeStyle = `rgba(${AMBER},${a.toFixed(3)})`; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(Math.round(X(x)) + 0.5, Math.round(Y(y)) + 0.5) : g.moveTo(Math.round(X(x)) + 0.5, Math.round(Y(y)) + 0.5))); g.stroke(); };
      const fin = done ? Math.min(1, (now - doneAt) / 380) : 0;
      // a box with a hint of depth (top and right faces), like the blocks in the hall
      const box = (bx: number, by: number, w: number, h: number, a: number, fill: number) => {
        const x0 = bx - w / 2, y0 = by - h / 2;
        if (fill > 0) { g.fillStyle = `rgba(${AMBER},${(0.16 * fill).toFixed(3)})`; g.fillRect(X(x0), Y(y0), w * s, h * s); }
        line([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h], [x0, y0]], a);
        line([[x0, y0], [x0 + D, y0 - D], [x0 + w + D, y0 - D], [x0 + w + D, y0 + h - D], [x0 + w, y0 + h]], a * 0.45);
        line([[x0 + w, y0], [x0 + w + D, y0 - D]], a * 0.45);
      };
      // leaves "hash" as progress passes them; the root verifies at the end
      const lf0 = Math.min(1, Math.max(0, (shown - 0.25) / 0.2)), lf1 = Math.min(1, Math.max(0, (shown - 0.5) / 0.2));
      box(-LX, LY, LW, LH, 0.55 + 0.35 * lf0, lf0);
      box(LX, LY, LW, LH, 0.55 + 0.35 * lf1, lf1);
      routes.forEach((r) => line(r, 0.32));
      box(0, RY, RW, RH, 0.55 + 0.45 * fin, fin * 1.6);
      // hash pulse: a short bright head travelling leaf -> root, alternating sides
      if (!reduced && !done) {
        const period = 1.15, ph = el / period, side = Math.floor(ph) % 2, f = ph - Math.floor(ph);
        for (let k = 0; k < 7; k++) {
          const [px, py] = along(routes[side], f - k * 0.025); const a = (1 - k / 7) * (f - k * 0.025 > 0 ? 1 : 0) * 0.95;
          g.fillStyle = `rgba(${AMBER},${a.toFixed(3)})`; g.fillRect(Math.round(X(px)) - 0.5, Math.round(Y(py)) - 0.5, 2, 2);
        }
        if (f > 0.9) { const a = (1 - (f - 0.9) / 0.1) * 0.5; line([[-RW / 2, RY - RH / 2], [RW / 2, RY - RH / 2], [RW / 2, RY + RH / 2], [-RW / 2, RY + RH / 2], [-RW / 2, RY - RH / 2]], a); }
      }
      // hairline progress, status word and counter
      const tw = 148, tx = cx - (tw * s) / 2, ty = Math.round(cy + 46 * s) + 0.5;
      g.fillStyle = "rgba(231,235,240,0.09)"; g.fillRect(tx, ty, tw * s, 1);
      g.fillStyle = `rgba(${AMBER},0.95)`; g.fillRect(tx, ty, tw * s * shown, 1);
      g.font = `500 ${Math.round(10.5 * s)}px ui-monospace, SFMono-Regular, Menlo, monospace`; g.textBaseline = "top";
      g.textAlign = "left"; g.fillStyle = done ? `rgba(${AMBER},0.95)` : "#7d8794"; const gl = g as CanvasRenderingContext2D & { letterSpacing?: string }; gl.letterSpacing = "1.5px"; g.fillText(label.toUpperCase(), tx, ty + 10 * s); gl.letterSpacing = "0px";
      g.textAlign = "right"; g.fillStyle = "#e7eaee"; g.fillText(String(Math.round(shown * 100)).padStart(3, "0"), tx + tw * s, ty + 10 * s);
    },
  };
}
const WORKER_SRC = `const painter = ${"__PAINTER__"};
let p = null;
const tick = () => { if (p) p.frame(); (self.requestAnimationFrame ? self.requestAnimationFrame(tick) : setTimeout(tick, 16)); };
onmessage = (e) => { const m = e.data;
  if (m.canvas) { p = painter(m.canvas.getContext("2d"), m.reduced); p.size(m.w, m.h, m.dpr); tick(); }
  if (m.size && p) p.size(m.w, m.h, m.dpr);
  if (m.progress && p) p.progress(m.p, m.label);
  if (m.ready && p) p.ready(); };`;


export function Loader({ ready }: { ready: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ctl = useRef<{ ready: () => void } | null>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const c = canvas.current; if (!c) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const dims = () => ({ w: c.clientWidth, h: c.clientHeight, dpr });
    let worker: Worker | null = null, raf = 0, url = "";
    let main: ReturnType<typeof painter> | null = null;
    const onResize = () => { if (worker) worker.postMessage({ size: true, ...dims() }); else if (main) { const d = dims(); main.size(d.w, d.h, d.dpr); } };
    try {
      if (!("transferControlToOffscreen" in c)) throw new Error("no offscreen");
      url = URL.createObjectURL(new Blob([WORKER_SRC.replace("__PAINTER__", painter.toString())], { type: "text/javascript" }));
      worker = new Worker(url);
      const off = c.transferControlToOffscreen();
      worker.postMessage({ canvas: off, reduced, ...dims() }, [off]);
      ctl.current = { ready: () => worker?.postMessage({ ready: true }) };
      window.__ldr = (p, label) => worker?.postMessage({ progress: true, p, label });
    } catch {
      worker = null;
      const g = c.getContext("2d");
      if (g) {
        main = painter(g, reduced); const d = dims(); main.size(d.w, d.h, d.dpr);
        const loop = () => { main!.frame(); raf = requestAnimationFrame(loop); }; loop();
        ctl.current = { ready: () => main?.ready() };
        window.__ldr = (p, label) => main?.progress(p, label);
      }
    }
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); cancelAnimationFrame(raf); worker?.terminate(); if (url) URL.revokeObjectURL(url); window.__ldr = undefined; };
  }, []);
  useEffect(() => { if (!ready) return; ctl.current?.ready(); const t = setTimeout(() => setGone(true), 900); return () => clearTimeout(t); }, [ready]);
  if (gone) return null;
  return (
    <div className="ldr" role="status" aria-live="polite" aria-label={ready ? "The hall is ready" : "Loading the hall"} data-done={ready ? "1" : "0"}>
      <canvas ref={canvas} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  );
}
