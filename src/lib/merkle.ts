// Real SHA-256 Merkle tree over four consent records, computed in the browser with WebCrypto.
export const RECORDS = [
  "Sparsh Prajapati builds the interface and the system underneath it.",
  "consent · analytics=denied · lang=hi · 2026-11-30T09:14:02+05:30",
  "consent · marketing=granted · lang=ta · 2026-11-30T09:15:47+05:30",
  "consent · essential=granted · lang=bn · 2026-11-30T09:17:11+05:30",
];

const enc = new TextEncoder();
async function sha(bytes: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes as BufferSource));
}
export const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const cat = (a: Uint8Array, b: Uint8Array) => { const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; };

export type Tree = { leaves: string[]; nodes: [string, string]; root: string };
export async function buildTree(records: string[]): Promise<Tree> {
  const L = await Promise.all(records.map((r) => sha(enc.encode(r))));
  const n0 = await sha(cat(L[0], L[1])), n1 = await sha(cat(L[2], L[3]));
  const root = await sha(cat(n0, n1));
  return { leaves: L.map(hex), nodes: [hex(n0), hex(n1)], root: hex(root) };
}
export const short = (h: string) => `${h.slice(0, 4)}…${h.slice(-4)}`;
