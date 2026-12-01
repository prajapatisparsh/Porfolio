"use client";
import { useEffect } from "react";

// Lenis smooth scrolling, synced with GSAP ScrollTrigger. Off for reduced motion.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = () => {};
    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]);
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      const onAnchor = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
        if (!a) return; const el = document.querySelector(a.getAttribute("href")!); if (!el) return;
        e.preventDefault(); lenis.scrollTo(el as HTMLElement, { duration: 1.6 });
      };
      document.addEventListener("click", onAnchor);
      stop = () => { gsap.ticker.remove(tick); lenis.destroy(); document.removeEventListener("click", onAnchor); };
    })();
    return () => stop();
  }, []);
  return null;
}
