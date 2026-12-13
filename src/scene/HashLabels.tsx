"use client";
import { Html, Text } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useHall } from "@/lib/store";
import { TREE } from "./Merkle";

// Each block wears its real hash, so the tree is visibly the ledger the visitor edits.
const FONT = "/fonts/GeistMono-500.ttf";
const short = (h?: string) => (h ? `${h.slice(0, 6)}…${h.slice(-6)}` : "······…······");
const NAMES: Record<string, string> = { root: "root", n0: "node 0", n1: "node 1", l0: "leaf 0", l1: "leaf 1", l2: "leaf 2", l3: "leaf 3" };

export function NodeLabel({ id, w, tampered }: { id: string; w: number; tampered: boolean }) {
  const h = useHall((s) => s.hashes);
  // on narrow screens these are only a few pixels tall and smear; the panel shows the root hash as real text instead
  const narrow = useThree((s) => s.size.width < 700);
  let v: string | undefined;
  if (h) v = id === "root" ? h.signed : id === "n0" ? h.nodes[0] : id === "n1" ? h.nodes[1] : h.leaves[+id.slice(1)];
  const hot = tampered && (id === "l0" || id === "n0");
  // one flag, not the dive itself, so the seven labels re-render only when it flips, not on every scroll event
  const shown = useHall((s) => s.exhibit === 0 && s.dive < 0.06);
  // phones: the hash as real DOM text pinned to the block face (always sharp at the device's pixel ratio)
  if (narrow) return shown ? (
    <Html center position={[0, 0, TREE.depth / 2 + 0.01]} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
      <span className={`blk-hash${hot ? " is-hot" : ""}`}>{v ? `${v.slice(0, 4)}…${v.slice(-4)}` : "····…····"}</span>
    </Html>
  ) : null;
  return (
    <group position={[-w / 2 + 0.16, 0, TREE.depth / 2 + 0.004]}>
      <Text font={FONT} fontSize={0.085} sdfGlyphSize={128} anchorX="left" anchorY="bottom" position={[0, 0.04, 0]} color="#8d97a5">{NAMES[id]}</Text>
      <Text font={FONT} fontSize={0.13} sdfGlyphSize={128} anchorX="left" anchorY="top" color={hot ? "#ffb06a" : "#d9c08a"}>{short(v)}</Text>
    </group>
  );
}

export function ForkLabel({ w }: { w: number }) {
  const h = useHall((s) => s.hashes);
  const narrow = useThree((s) => s.size.width < 700);
  if (narrow) return null;
  return (
    <group position={[-w / 2 + 0.16, 0, TREE.depth / 2 + 0.006]}>
      <Text font={FONT} fontSize={0.085} anchorX="left" anchorY="bottom" position={[0, 0.04, 0]} color="#3a1606">recomputed root</Text>
      <Text font={FONT} fontSize={0.12} anchorX="left" anchorY="top" color="#2a0e02">{short(h?.root)}</Text>
    </group>
  );
}

// A status line written into the scene next to an exhibit.
export function SceneNote({ text, position, color = "#c9d3de", size = 0.14 }: { text: string; position: [number, number, number]; color?: string; size?: number }) {
  return <Text font={FONT} fontSize={size} anchorX="center" anchorY="middle" position={position} color={color}>{text}</Text>;
}
