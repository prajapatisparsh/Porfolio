import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Credits · Sparsh Prajapati", description: "Assets, fonts and tools used to build this site.", alternates: { canonical: "/credits" } };

const rows: [string, string, string][] = [
  ["Concrete and sheet-metal scans (Concrete046, Concrete012, SheetMetal004)", "ambientCG", "CC0 1.0"],
  ["Perforated floor plates, board-formed wall panels, tie holes, brushed metal", "Made in code for this site", "Same license as the site"],
  ["Hall concept frames and panorama used as visual targets and environment light", "Generated for this project with an image model", "Owned by Sparsh Prajapati"],
  ["Archivo", "Omnibus-Type, via Google Fonts", "SIL Open Font License 1.1"],
  ["Geist and Geist Mono", "Vercel, via Google Fonts", "SIL Open Font License 1.1"],
  ["Noto Sans for Indian scripts", "Google, via Google Fonts", "SIL Open Font License 1.1"],
  ["three.js, React Three Fiber, drei, postprocessing", "three.js authors, Poimandres", "MIT"],
  ["GSAP with ScrollTrigger and SplitText, Lenis", "GreenSock (Webflow), darkroom.engineering", "GSAP standard license (free), MIT"],
  ["Next.js, React", "Vercel, Meta", "MIT"],
];

export default function Credits() {
  return (
    <main style={{ maxWidth: 880, margin: "0 auto", padding: "96px max(20px, env(safe-area-inset-left)) 120px", color: "var(--fg)" }}>
      <p style={{ fontSize: 13, color: "var(--dim)", margin: 0 }}><Link href="/" style={{ color: "inherit" }}>Back to the hall</Link></p>
      <h1 style={{ fontFamily: "var(--font-display), system-ui", fontWeight: 800, letterSpacing: "-0.035em", fontSize: "clamp(40px, 7vw, 72px)", lineHeight: 1, margin: "24px 0 40px", color: "#f2efe8" }}>Credits</h1>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15, minWidth: 560 }}>
          <thead><tr>{["What", "From", "License"].map((h) => <th key={h} style={{ textAlign: "left", fontWeight: 500, color: "var(--dim)", fontSize: 13, padding: "10px 12px 10px 0", borderBottom: "1px solid var(--line)" }}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} style={{ padding: "14px 12px 14px 0", borderBottom: "1px solid var(--line)", color: i ? "#a6afbb" : "var(--fg)", verticalAlign: "top" }}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p style={{ color: "#a6afbb", marginTop: 32, maxWidth: "60ch" }}>Every demo on the site runs on synthetic data in your browser. Nothing you type is sent anywhere.</p>
    </main>
  );
}
