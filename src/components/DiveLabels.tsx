"use client";
import { useHall } from "@/lib/store";

// One caption per ring of the shaft. These are PrivacySuraksha's real layers, top to bottom.
const LAYERS = [
  { at: 0.53, title: "Interface", body: "One script tag. 11.8 KB, Shadow DOM, 22 Indian languages." },
  { at: 0.64, title: "Edge", body: "Hono on Cloudflare Workers. Consent events land in milliseconds." },
  { at: 0.75, title: "Data", body: "Postgres through Drizzle. Every event is an append, never an update." },
  { at: 0.85, title: "Batch", body: "Each day rolls up into a SHA-256 Merkle root, signed with Ed25519." },
  { at: 0.95, title: "Anchor", body: "The signed root is timestamped on Bitcoin with OpenTimestamps. Anyone can verify a record without trusting us." },
];

export function DiveLabels() {
  const dive = useHall((s) => s.dive);
  const intro = Math.max(0, 1 - Math.abs(dive - 0.35) / 0.1);
  return (
    <div className="dive-ui" aria-hidden={dive < 0.05}>
      <p className="dive-intro" style={{ opacity: intro }}>Look underneath. This is the stack behind the ledger you just edited.</p>
      <ol className="dive-layers">
        {LAYERS.map((l, i) => {
          const o = Math.max(0, 1 - Math.abs(dive - l.at) / 0.07);
          return (
            <li key={l.title} style={{ opacity: o, transform: `translateY(${(l.at - dive) * 160}px)` }} className={i === LAYERS.length - 1 ? "is-anchor" : undefined}>
              <span className="dive-depth">{i + 1} of 5</span>
              <strong>{l.title}</strong>
              <span>{l.body}</span>
            </li>
          );
        })}
      </ol>
      <div className="dive-rail" aria-hidden="true"><i style={{ height: `${Math.min(1, Math.max(0, (dive - 0.45) / 0.55)) * 100}%` }} /></div>
    </div>
  );
}
