"use client";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";
import { VCtx, ViewClock, type VState } from "./core";
import { VIGNETTES } from "./scenes";

/**
 * One fixed, full-viewport, click-through canvas that draws a small 3D vignette into every
 * `.vignette-slot[data-vignette="<name>"]` element in the document (scissored drei Views).
 * Slots are discovered on mount and whenever the DOM changes (MutationObserver).
 */

type Slot = { el: HTMLElement; name: string; key: number; ref: { current: HTMLElement } };

const SELECTOR = ".vignette-slot[data-vignette]";
let nextKey = 1;
const keys = new WeakMap<Element, number>();
const refs = new WeakMap<Element, { current: HTMLElement }>();

function scan(): Slot[] {
  const out: Slot[] = [];
  document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
    const name = el.dataset.vignette ?? "";
    if (!VIGNETTES[name]) return;
    if (!keys.has(el)) keys.set(el, nextKey++);
    if (!refs.has(el)) refs.set(el, { current: el });
    out.push({ el, name, key: keys.get(el)!, ref: refs.get(el)! });
  });
  return out;
}
const same = (a: Slot[], b: Slot[]) => a.length === b.length && a.every((s, i) => s.el === b[i].el && s.name === b[i].name);

function useSlots() {
  const [slots, setSlots] = useState<Slot[]>([]);
  useEffect(() => {
    let raf = 0;
    const update = () => { raf = 0; const next = scan(); setSlots((prev) => (same(prev, next) ? prev : next)); };
    update();
    const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(update); });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-vignette"] });
    return () => { mo.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return slots;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

function SlotView({ slot, reduced }: { slot: Slot; reduced: boolean }) {
  const [onScreen, setOnScreen] = useState(true);
  const time = useRef(0);
  const hover = useRef(false);
  const active = useRef(true);
  active.current = onScreen;
  const state = useMemo<VState>(() => ({ active, hover, time, reduced }), [reduced]);

  useEffect(() => {
    const el = slot.el;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    // the canvas is click-through, so hover is read from the slot element itself
    const enter = () => { hover.current = true; };
    const leave = () => { hover.current = false; };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => { io.disconnect(); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); };
  }, [slot.el]);

  const Scene = VIGNETTES[slot.name];
  return (
    <View track={slot.ref as React.RefObject<HTMLElement>} visible={onScreen}>
      <VCtx.Provider value={state}>
        <ViewClock />
        <Scene />
      </VCtx.Provider>
    </View>
  );
}

export function VignetteLayer({ zIndex = 2, style }: { zIndex?: number; style?: CSSProperties }) {
  const slots = useSlots();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return (
    <Canvas
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", pointerEvents: "none", zIndex, ...style }}
      dpr={[1, 1.5]}
      frameloop="always"
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-hidden
    >
      <Suspense fallback={null}>
        {slots.map((s) => <SlotView key={s.key} slot={s} reduced={reduced} />)}
      </Suspense>
    </Canvas>
  );
}

export default VignetteLayer;
