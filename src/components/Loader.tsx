"use client";
import { useEffect, useRef, useState } from "react";

// Loading screen: the 7-block Merkle tree drawn in amber dots, assembling leaves-first while the hall loads.
type Seg = [number, number, number, number];
function treeSegments(): Seg[] {
  const segs: Seg[] = [];
  const box = (cx: number, cy: number, w: number, h: number, d = 0.035) => {
    const x0 = cx - w / 2, y0 = cy - h / 2;
    segs.push([x0, y0, x0 + w, y0], [x0 + w, y0, x0 + w, y0 + h], [x0 + w, y0 + h, x0, y0 + h], [x0, y0 + h, x0, y0]);
    segs.push([x0, y0, x0 + d, y0 - d], [x0 + w, y0, x0 + w + d, y0 - d], [x0 + d, y0 - d, x0 + w + d, y0 - d], [x0 + w, y0 + h, x0 + w + d, y0 + h - d], [x0 + w + d, y0 - d, x0 + w + d, y0 + h - d]);
  };
  const leaves = [-0.33, -0.11, 0.11, 0.33], mids = [-0.22, 0.22];
  const LY = 0.34, MY = 0.12, RY = -0.1, LH = 0.08, MH = 0.07, RH = 0.07;
  leaves.forEach((x) => box(x, LY, 0.15, LH));
  [[-0.33, -0.11, -0.22], [0.11, 0.33, 0.22]].forEach(([a, b, m]) => { const top = LY - LH / 2, bus = (top + MY + MH / 2) / 2; segs.push([a, top, a, bus], [b, top, b, bus], [a, bus, b, bus], [m, bus, m, MY + MH / 2]); });
  mids.forEach((x) => box(x, MY, 0.17, MH));
  { const top = MY - MH / 2, bus = (top + RY + RH / 2) / 2; segs.push([-0.22, top, -0.22, bus], [0.22, top, 0.22, bus], [-0.22, bus, 0.22, bus], [0, bus, 0, RY + RH / 2]); }
  box(0, RY, 0.17, RH);
  return segs;
}

export function Loader({ ready }: { ready: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  const target = useRef(0);
  useEffect(() => {
    let raf = 0, shown = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const segs = treeSegments();
    const dots: [number, number][] = [];
    for (const [x0, y0, x1, y1] of segs) { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.008)); for (let i = 0; i <= n; i++) dots.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); }
    const draw = () => {
      const c = canvas.current; if (!c) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight;
      if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
      const g = c.getContext("2d")!; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const s = Math.min(W * 0.95, H * 1.4) * 0.62, ox = W / 2, oy = H * 0.46 - s * 0.12;
      // faint perforated floor
      for (let r = 0; r < 14; r++) for (let k = -30; k <= 30; k++) {
        const z = 1 + r * 0.22, x = ox + (k * 0.03 * s) / z, y = oy + s * 0.42 + (r * r * 0.9 + r * 6) * (s / 900);
        g.fillStyle = `rgba(80,92,108,${0.32 * (1 - r / 14) * (1 - Math.abs(k) / 30)})`; g.fillRect(x, y, 1.2, 1.2);
      }
      shown += ((reduced ? target.current : target.current) - shown) * (reduced ? 1 : 0.08);
      const count = Math.floor(dots.length * shown);
      for (let i = 0; i < count; i++) {
        const [x, y] = dots[i]; const fresh = Math.min(1, (count - i) / 40);
        g.fillStyle = `rgba(255,178,36,${0.35 + 0.65 * fresh})`; g.beginPath(); g.arc(ox + x * s, oy + y * s, 1.25, 0, Math.PI * 2); g.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const t0 = performance.now();
    const fake = setInterval(() => { const el = (performance.now() - t0) / 1000; target.current = Math.max(target.current, Math.min(0.92, 1 - Math.exp(-el / 2.2))); setPct(Math.round(target.current * 100)); }, 120);
    return () => { cancelAnimationFrame(raf); clearInterval(fake); };
  }, []);
  useEffect(() => { if (!ready) return; target.current = 1; setPct(100); const t = setTimeout(() => setGone(true), 900); return () => clearTimeout(t); }, [ready]);
  if (gone) return null;
  return (
    <div role="status" aria-live="polite" aria-label={`Loading the hall, ${pct} percent`} style={{ position: "fixed", inset: 0, zIndex: 50, background: "#07090c", transition: "opacity .7s ease", opacity: ready && pct >= 100 ? 0 : 1, pointerEvents: ready ? "none" : "auto" }}>
      <canvas ref={canvas} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <p style={{ position: "absolute", left: 0, right: 0, bottom: "18%", textAlign: "center", margin: 0, fontFamily: "var(--font-mono), monospace", fontSize: 12, color: "#6b7686" }}>Loading the ledger · {pct}%</p>
    </div>
  );
}
