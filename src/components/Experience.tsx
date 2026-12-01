"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Stage = dynamic(() => import("@/scene/Stage").then((m) => m.Stage), { ssr: false });

export function Experience() {
  const [params, setParams] = useState<{ shot: string; still: boolean } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setParams({ shot: q.get("shot") ?? "S01", still: q.get("still") === "1" });
  }, []);
  if (!params) return null;
  return (
    <main style={{ position: "fixed", inset: 0 }}>
      <Stage shotId={params.shot} still={params.still} />
    </main>
  );
}
