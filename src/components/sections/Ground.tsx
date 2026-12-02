// The drawing-sheet layer behind each section: registration marks, a sheet label, a faint numeral
// and one motif drawn from the section's own subject. Static markup, no script, hidden from assistive tech.

type Id = "privacysuraksha" | "crm" | "work" | "path" | "stack" | "contact";

const META: Record<Id, { n: string; sheet: [string, string]; coord: string }> = {
  privacysuraksha: { n: "01", sheet: ["PrivacySuraksha", "consent ledger"], coord: "SHA-256 · ED25519 · BTC" },
  crm: { n: "02", sheet: ["CRM", "37,000,000 rows"], coord: "SQL SERVER → POSTGRES" },
  work: { n: "03", sheet: ["Work", "6 projects, 4 sites"], coord: "INDEX" },
  path: { n: "", sheet: ["Path", "2022 → now"], coord: "NCERT → DRDO → CLOUDZENT" },
  stack: { n: "05", sheet: ["Stack", "by layer"], coord: "SCREEN → EDGE → SERVICES → DATA" },
  contact: { n: "", sheet: ["Contact", "Gurugram"], coord: "28.4595° N · 77.0266° E · GURUGRAM" },
};

const T = "rgba(231,235,240,.07)";
const S = "rgba(255,178,36,.16)";

function Merkle() {
  const L = [150, 450, 750, 1050], M = [300, 900];
  const box = (x: number, y: number, w: number, h: number, c: string, k: string) => <rect key={k} x={x - w / 2} y={y - h / 2} width={w} height={h} stroke={c} />;
  const hs = ["5e599a30", "f6f42e30", "f4cb354", "2b7f62e", "1f3027d", "2098fad"];
  return (
    <svg className="gd-motif gd-merkle" viewBox="0 0 1200 400" fill="none">
      {box(600, 40, 220, 46, S, "r")}
      {M.map((x) => [box(x, 200, 200, 42, T, `m${x}`), <path key={`pm${x}`} d={`M${x} 179 V120 H600 V63`} stroke={T} />])}
      {L.map((x, i) => [box(x, 360, 170, 40, T, `l${x}`), <path key={`pl${x}`} d={`M${x} 340 V280 H${M[i >> 1]} V221`} stroke={T} />])}
      <path d="M450 340 V280 H300 V221 M300 179 V120 H600 V63" stroke={S} />
      {hs.map((h, i) => (
        <text key={h} x={i < 2 ? M[i] : L[i - 2]} y={i < 2 ? 204 : 364} fill="rgba(231,235,240,.09)" fontFamily="monospace" fontSize="13" textAnchor="middle">{h}…</text>
      ))}
      <text x="600" y="45" fill="rgba(255,178,36,.3)" fontFamily="monospace" fontSize="14" textAnchor="middle">root fe9ec6d0…ab1f</text>
    </svg>
  );
}

function HexCol() {
  const hx = "0123456789abcdef";
  const rows = Array.from({ length: 34 }, (_, i) => {
    let w = "";
    for (let k = 0; k < 8; k++) w += hx[(i * 7 + k * 13 + ((i * k) % 5)) % 16];
    return i % 9 === 4 ? <i key={i}>{w}{"\n"}</i> : w + "\n";
  });
  return <div className="gd-hex">{rows}</div>;
}

function Rows() {
  return (
    <svg className="gd-motif gd-rows" viewBox="0 0 900 240" fill="none">
      {Array.from({ length: 17 }, (_, i) => (
        <line key={i} x1="0" y1={i * 14} x2="900" y2={i * 14} stroke={`rgba(231,235,240,${(0.07 + (i % 4) * 0.025).toFixed(3)})`} strokeDasharray={`${3 + ((i * 7) % 11)} ${6 + ((i * 5) % 17)}`} />
      ))}
      <rect x="520" y={8 * 14 - 6} width="120" height={3 * 14 + 12} stroke="rgba(255,178,36,.35)" />
      <text x="520" y={8 * 14 - 14} fill="rgba(255,178,36,.45)" fontFamily="monospace" fontSize="11">chunk 404 · checkpoint</text>
    </svg>
  );
}

function Orbit() {
  return (
    <svg className="gd-motif gd-orbit" viewBox="0 0 600 600" fill="none">
      <ellipse cx="300" cy="300" rx="290" ry="110" transform="rotate(-18 300 300)" stroke="rgba(231,235,240,.08)" />
      <ellipse cx="300" cy="300" rx="220" ry="220" stroke="rgba(231,235,240,.05)" strokeDasharray="2 7" />
      <ellipse cx="300" cy="300" rx="290" ry="110" transform="rotate(32 300 300)" stroke="rgba(255,178,36,.18)" />
      <circle cx="300" cy="300" r="4" fill="rgba(231,235,240,.3)" />
      <circle cx="537" cy="440" r="4.5" fill="rgba(255,178,36,.9)" />
      <circle cx="537" cy="440" r="14" stroke="rgba(255,178,36,.25)" />
    </svg>
  );
}

function Strata() {
  const paths = Array.from({ length: 9 }, (_, i) => {
    const y = 40 + i * 70;
    let d = `M0 ${y}`;
    for (let x = 0; x <= 1400; x += 100) d += ` Q${x + 50} ${(y + Math.sin((x + i * 90) / 160) * 22).toFixed(1)} ${x + 100} ${(y + Math.sin((x + 100 + i * 70) / 210) * 12).toFixed(1)}`;
    return <path key={i} d={d} stroke={`rgba(231,235,240,${i % 3 === 1 ? 0.08 : 0.045})`} />;
  });
  return <svg className="gd-motif gd-strata" viewBox="0 0 1400 680" fill="none">{paths}</svg>;
}

const MOTIF: Partial<Record<Id, () => React.ReactNode>> = {
  privacysuraksha: () => (<><Merkle /><HexCol /></>),
  crm: () => <Rows />,
  path: () => <Orbit />,
  stack: () => <Strata />,
};

export function Ground({ id, children }: { id: Id; children?: React.ReactNode }) {
  const m = META[id];
  const Motif = MOTIF[id];
  return (
    <div className="gd" aria-hidden="true">
      <div className="gd-pool" />
      {m.n && <div className="gd-num">{m.n}</div>}
      {Motif && <Motif />}
      {children}
      <span className="gd-reg gd-tl" /><span className="gd-reg gd-tr" /><span className="gd-reg gd-bl" /><span className="gd-reg gd-br" />
      <span className="gd-coord">{m.coord}</span>
      <span className="gd-sheet">Sheet {Object.keys(META).indexOf(id) + 1 < 10 ? "0" : ""}{Object.keys(META).indexOf(id) + 1} / 06 · <b>{m.sheet[0]}</b> · {m.sheet[1]}</span>
    </div>
  );
}
