"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Sections } from "@/components/sections/Sections";

const Stage = dynamic(() => import("@/scene/Stage").then((m) => m.Stage), { ssr: false });

type Mode = { kind: "still"; shot: string } | { kind: "sections" } | { kind: "site" };

export function Experience() {
  const [mode, setMode] = useState<Mode | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("shot")) setMode({ kind: "still", shot: q.get("shot")! });
    else if (q.get("sections") === "1") setMode({ kind: "sections" });
    else setMode({ kind: "site" });
  }, []);
  if (!mode) return null;
  if (mode.kind === "still") return <main style={{ position: "fixed", inset: 0 }}><Stage shotId={mode.shot} still /></main>;
  if (mode.kind === "sections") return <Sections />;
  return (
    <>
      <section aria-label="The hall" style={{ position: "relative", height: "100svh" }}>
        <div style={{ position: "absolute", inset: 0 }}><Stage shotId="S01" /></div>
      </section>
      <Sections />
    </>
  );
}
