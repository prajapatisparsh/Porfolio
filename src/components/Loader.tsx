"use client";
import { useEffect, useRef, useState } from "react";

// Loading screen: the 7-block Merkle tree drawn in amber dots, assembling leaves-first while the hall loads.
type Seg = [number, number, number, number];
// Two-level tree: a root above two leaves. Connectors run from the middle of the root's bottom edge to the middle of each
// leaf's top face, so they meet the boxes cleanly instead of passing through them.
function treeSegments(): Seg[] {
  const segs: Seg[] = [];
  const d = 0.045;
  const box = (cx: number, cy: number, w: number, h: number) => {
    const x0 = cx - w / 2, y0 = cy - h / 2;
    segs.push([x0, y0, x0 + w, y0], [x0 + w, y0, x0 + w, y0 + h], [x0 + w, y0 + h, x0, y0 + h], [x0, y0 + h, x0, y0]);
    segs.push([x0, y0, x0 + d, y0 - d], [x0 + w, y0, x0 + w + d, y0 - d], [x0 + d, y0 - d, x0 + w + d, y0 - d], [x0 + w, y0 + h, x0 + w + d, y0 + h - d], [x0 + w + d, y0 - d, x0 + w + d, y0 + h - d]);
  };
  const RW = 0.26, RH = 0.1, RY = -0.04, LW = 0.24, LH = 0.1, LY = 0.3, LX = 0.2;
  // leaves first (the animation draws in this order), then the connectors up, then the root
  box(-LX, LY, LW, LH); box(LX, LY, LW, LH);
  const top = LY - LH / 2 - d * 0.5, bus = (RY + RH / 2 + top) / 2;
  segs.push([-LX + d / 2, top, -LX + d / 2, bus], [LX + d / 2, top, LX + d / 2, bus], [-LX + d / 2, bus, LX + d / 2, bus], [0, bus, 0, RY + RH / 2]);
  box(0, RY, RW, RH);
  return segs;
}

// The tracing animation (dots assembling the tree leaves-first) is drawn by a self-contained painter. Where supported it runs
// in a Web Worker on an OffscreenCanvas, so it keeps moving while the main thread is busy compiling shaders and uploading
// textures; otherwise the same painter runs on the main thread. painter must not reference anything outside itself.
function painter(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, dots: [number, number][], reduced: boolean) {
  let W = 1, H = 1, dpr = 1, shown = 0, target = 0, done = false; const t0 = performance.now();
  return {
    size(w: number, h: number, r: number) { W = w; H = h; dpr = r; ctx.canvas.width = Math.round(w * r); ctx.canvas.height = Math.round(h * r); },
    ready() { done = true; },
    frame() {
      const el = (performance.now() - t0) / 1000;
      target = done ? 1 : Math.max(target, Math.min(0.92, 1 - Math.exp(-el / 2.2)));
      shown += (target - shown) * (reduced ? 1 : 0.08);
      const g = ctx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const s = Math.min(W * 0.95, H * 1.4) * 0.62, ox = W / 2, oy = H * 0.42 - s * 0.14;
      for (let r = 0; r < 14; r++) for (let k = -30; k <= 30; k++) {
        const z = 1 + r * 0.22, x = ox + (k * 0.03 * s) / z, y = oy + s * 0.42 + (r * r * 0.9 + r * 6) * (s / 900);
        g.fillStyle = "rgba(80,92,108," + (0.32 * (1 - r / 14) * (1 - Math.abs(k) / 30)).toFixed(3) + ")"; g.fillRect(x, y, 1.2, 1.2);
      }
      const count = Math.floor(dots.length * shown);
      for (let i = 0; i < count; i++) {
        const fresh = Math.min(1, (count - i) / 40);
        g.fillStyle = "rgba(255,178,36," + (0.35 + 0.65 * fresh).toFixed(3) + ")"; g.beginPath(); g.arc(ox + dots[i][0] * s, oy + dots[i][1] * s, 1.25, 0, Math.PI * 2); g.fill();
      }
      g.font = "13px ui-monospace, SFMono-Regular, Menlo, monospace"; g.textAlign = "center"; g.fillStyle = "#9ca3af";
      g.fillText("Loading the ledger \u00b7 " + Math.round(Math.min(1, done ? shown : target) * 100) + "%", W / 2, H * 0.84);
    },
  };
}
const WORKER_SRC = `const painter = ${"__PAINTER__"};
let p = null;
const tick = () => { if (p) p.frame(); (self.requestAnimationFrame ? self.requestAnimationFrame(tick) : setTimeout(tick, 16)); };
onmessage = (e) => { const m = e.data;
  if (m.canvas) { p = painter(m.canvas.getContext("2d"), m.dots, m.reduced); p.size(m.w, m.h, m.dpr); tick(); }
  if (m.size && p) p.size(m.w, m.h, m.dpr);
  if (m.ready && p) p.ready(); };`;

function buildDots() {
  const dots: [number, number][] = [];
  for (const [x0, y0, x1, y1] of treeSegments()) { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.008)); for (let i = 0; i <= n; i++) dots.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); }
  return dots;
}

export function Loader({ ready }: { ready: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ctl = useRef<{ ready: () => void } | null>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const c = canvas.current; if (!c) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1), dots = buildDots();
    const dims = () => ({ w: c.clientWidth, h: c.clientHeight, dpr });
    let worker: Worker | null = null, raf = 0, url = "";
    const onResize = () => { if (worker) worker.postMessage({ size: true, ...dims() }); else if (main) { const d = dims(); main.size(d.w, d.h, d.dpr); } };
    let main: ReturnType<typeof painter> | null = null;
    try {
      if (!("transferControlToOffscreen" in c)) throw new Error("no offscreen");
      url = URL.createObjectURL(new Blob([WORKER_SRC.replace('"__PAINTER__"', painter.toString())], { type: "text/javascript" }));
      worker = new Worker(url);
      const off = c.transferControlToOffscreen();
      worker.postMessage({ canvas: off, dots, reduced, ...dims() }, [off]);
      ctl.current = { ready: () => worker?.postMessage({ ready: true }) };
    } catch {
      worker = null;
      const g = c.getContext("2d");
      if (g) { main = painter(g, dots, reduced); const d = dims(); main.size(d.w, d.h, d.dpr); const loop = () => { main!.frame(); raf = requestAnimationFrame(loop); }; loop(); ctl.current = { ready: () => main?.ready() }; }
    }
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); cancelAnimationFrame(raf); worker?.terminate(); if (url) URL.revokeObjectURL(url); };
  }, []);
  useEffect(() => { if (!ready) return; ctl.current?.ready(); const t = setTimeout(() => setGone(true), 1100); return () => clearTimeout(t); }, [ready]);
  if (gone) return null;
  return (
    <div className="ldr" role="status" aria-live="polite" aria-label={ready ? "The hall is ready" : "Loading the hall"} data-done={ready ? "1" : "0"}>
      <canvas ref={canvas} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  );
}
