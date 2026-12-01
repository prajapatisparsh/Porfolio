"use client";
import { VignetteLayer } from "./VignetteLayer";
import { VIGNETTE_NAMES } from "./scenes";

/** A 4x2 contact sheet of every vignette, for review. */
export function VignettePreview() {
  return (
    <main style={{ minHeight: "100vh", background: "#07090c", color: "#e7ebf0", padding: "40px 24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 240px)", gap: "28px 32px", justifyContent: "center" }}>
        {VIGNETTE_NAMES.map((name) => (
          <figure key={name} style={{ margin: 0 }}>
            <div className="vignette-slot" data-vignette={name} style={{ width: 240, height: 240 }} />
            <figcaption style={{
              marginTop: 8, fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: 11,
              letterSpacing: "0.12em", textTransform: "uppercase", color: "#6b7686",
            }}>{name}</figcaption>
          </figure>
        ))}
      </div>
      <VignetteLayer />
    </main>
  );
}

export default VignettePreview;
