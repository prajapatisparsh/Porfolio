"use client";
import { useEffect, useRef, useState } from "react";
import "@/lib/loadProgress";
import { painter, workerSource, type Painter } from "@/lib/loaderPaint";

// The loading screen (drawing: src/lib/loaderPaint.ts). The boot script in the static HTML usually starts the painter
// before React loads; this component adopts it, or starts it itself where the boot script could not.
type Handle = { canvas: HTMLCanvasElement; dpr: number; worker?: Worker; url?: string; main?: Painter; raf?: number; users?: number };
declare global { interface Window { __ldrBoot?: Handle } }

function start(c: HTMLCanvasElement): Handle {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
  try {
    if (!("transferControlToOffscreen" in c)) throw new Error("no offscreen");
    const url = URL.createObjectURL(new Blob([workerSource()], { type: "text/javascript" }));
    const worker = new Worker(url), off = c.transferControlToOffscreen();
    worker.postMessage({ canvas: off, reduced, w, h, dpr }, [off]);
    return { canvas: c, dpr, worker, url };
  } catch {
    const g = c.getContext("2d"), hd: Handle = { canvas: c, dpr };
    if (g) {
      const main = painter(g, reduced); main.size(w, h, dpr); hd.main = main;
      const loop = () => { main.frame(); hd.raf = requestAnimationFrame(loop); }; loop();
    }
    return hd;
  }
}

export function Loader({ ready }: { ready: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ctl = useRef<{ ready: () => void } | null>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const c = canvas.current; if (!c) return;
    // no GPU on the home page: the boot script already hid the loader (the poster shows); nothing to draw
    if (window.__gl2 === false && !/[?&](shot|sections|vignettes)=/.test(window.location.search)) return;
    const hd = window.__ldrBoot?.canvas === c ? window.__ldrBoot : (window.__ldrBoot = start(c));
    hd.users = (hd.users ?? 0) + 1;
    ctl.current = { ready: () => { hd.worker?.postMessage({ ready: true }); hd.main?.ready(); } };
    window.__ldr = (p, label) => { hd.worker?.postMessage({ progress: true, p, label }); hd.main?.progress(p, label); };
    const onResize = () => {
      const w = c.clientWidth, h = c.clientHeight;
      if (hd.worker) hd.worker.postMessage({ size: true, w, h, dpr: hd.dpr }); else hd.main?.size(w, h, hd.dpr);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      hd.users = (hd.users ?? 1) - 1;
      // deferred: a remount (React strict mode in dev) keeps the same painter, since a canvas can only be handed to a worker once
      setTimeout(() => {
        if (hd.users) return;
        if (hd.raf) cancelAnimationFrame(hd.raf);
        hd.worker?.terminate(); if (hd.url) URL.revokeObjectURL(hd.url);
        if (window.__ldrBoot === hd) window.__ldrBoot = undefined;
        window.__ldr = undefined;
      }, 0);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    ctl.current?.ready();
    performance.mark?.("loader:verified");
    const t = setTimeout(() => { setGone(true); performance.mark?.("loader:gone"); }, 900);
    return () => clearTimeout(t);
  }, [ready]);
  if (gone) return null;
  return (
    <div className="ldr" role="status" aria-live="polite" aria-label={ready ? "The hall is ready" : "Loading the hall"} data-done={ready ? "1" : "0"}>
      {/* the boot script hands this canvas to the painter's worker before hydration, which sets its width and height */}
      <canvas ref={canvas} aria-hidden="true" suppressHydrationWarning style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  );
}
