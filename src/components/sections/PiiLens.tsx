import { piiRows } from "@/content/site";
import { inr, verhoeffDigit } from "./PiiScan";

// A faint table of synthetic records with a scanner lens over it: wherever the lens sits,
// PAN, Aadhaar, names and salaries are masked and tagged. fx.ts moves the lens
// (pointer on desktop, scroll on phones, parked for reduced motion). Moving it is two transforms, no repaint.

const extra = [
  { name: "Neha Kapoor", pan: "KLMNO2468R", aadhaarBase: "67890123456", salary: 1105000, branch: "Jaipur" },
  { name: "Vikram Rao", pan: "UVWXY1357T", aadhaarBase: "78901234567", salary: 780000, branch: "Mysuru" },
  { name: "Ishita Bose", pan: "BCDEF9753P", aadhaarBase: "89012345678", salary: 1360000, branch: "Kolkata" },
  { name: "Arjun Nair", pan: "GHIJK8642S", aadhaarBase: "90123456789", salary: 1025000, branch: "Kochi" },
];
const rows = [...piiRows, ...extra].map((r) => {
  const a = r.aadhaarBase + verhoeffDigit(r.aadhaarBase);
  return { ...r, aadhaar: a, aFmt: a.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3"), sal: inr(r.salary) };
});
const W = [12, 11, 15, 11, 8];
const line = (c: string[]) => c.map((v, i) => v.padEnd(W[i])).join("  ").trimEnd();
const mname = (n: string) => n.split(" ").map((p) => p[0] + "•".repeat(p.length - 1)).join(" ");

const PLAIN = [line(["name", "pan", "aadhaar", "salary", "branch"]), ...rows.map((r) => line([r.name, r.pan, r.aFmt, r.sal, r.branch]))].join("\n");
const MASKED = [line(["PERSON", "PAN·MASK", "AADHAAR·MASK", "FIN·MASK", "branch"]), ...rows.map((r) => line([mname(r.name), r.pan.slice(0, 5) + "••••" + r.pan[9], "XXXX XXXX " + r.aadhaar.slice(8), "₹••,••,•••", r.branch]))].join("\n");

export function PiiLens() {
  return (
    <figure className="pl" data-lens aria-hidden="true">
      <figcaption className="pl-bar mono">
        <span className="sx-status" data-state="live" />
        customers_2026.parquet · lens
      </figcaption>
      <div className="pl-body" data-lens-body>
        <pre className="pl-plain">{PLAIN}</pre>
        {/* the lens: a round window that slides over the table; the masked copy inside slides the other way to stay aligned */}
        <span className="pl-win" data-lens-win><pre className="pl-mask" data-lens-text>{MASKED}</pre></span>
      </div>
    </figure>
  );
}
