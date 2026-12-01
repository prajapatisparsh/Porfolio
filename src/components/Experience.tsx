"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Sections } from "@/components/sections/Sections";
import { HallOverlay } from "@/components/HallOverlay";
import { VignetteLayer } from "@/vignettes/VignetteLayer";
import { VignettePreview } from "@/vignettes/Preview";

const Stage = dynamic(() => import("@/scene/Stage").then((m) => m.Stage), { ssr: false });

type Mode = { kind: "still"; shot: string } | { kind: "sections" } | { kind: "vignettes" } | { kind: "site" };

export function Experience() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [hero, setHero] = useState<HTMLElement | null>(null);
  const [active, setActive] = useState(true);
  useEffect(() => {
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 });
    io.observe(hero); return () => io.disconnect();
  }, [hero]);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("shot")) setMode({ kind: "still", shot: q.get("shot")! });
    else if (q.get("sections") === "1") setMode({ kind: "sections" });
    else if (q.get("vignettes") === "1") setMode({ kind: "vignettes" });
    else setMode({ kind: "site" });
  }, []);
  if (!mode) return null;
  if (mode.kind === "still") return <main style={{ position: "fixed", inset: 0 }}><Stage shotId={mode.shot} still /></main>;
  if (mode.kind === "sections") return <><Sections /><VignetteLayer /></>;
  if (mode.kind === "vignettes") return <VignettePreview />;
  return (
    <>
      <section ref={setHero} aria-label="The hall" style={{ position: "relative", height: "100svh", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0 }}><Stage shotId="S01" active={active} dragEl={hero} /></div>
        <HallOverlay />
      </section>
      <Sections />
      <VignetteLayer />
    </>
  );
}
