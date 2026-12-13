"use client";
import { Text } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useHall } from "@/lib/store";
import { TREE } from "./Merkle";

// Each block wears its real hash, so the tree is visibly the ledger the visitor edits.
const FONT = "/fonts/GeistMono-500.ttf";
const short = (h?: string) => (h ? `${h.slice(0, 6)}…${h.slice(-6)}` : "······…······");
const tiny = (h?: string) => (h ? `${h.slice(0, 4)}…${h.slice(-4)}` : "····…····");
// Phones: portrait framing steps the camera back, so desktop-sized text would land a few pixels tall.
// There the block shows only the short hash, centred and large enough to read; 9 mono glyphs at 0.24 fit the narrowest block.
const PHONE_SIZE = 0.24;
const usePhone = () => useThree((s) => s.size.width < 700);
const NAMES: Record<string, string> = { root: "root", n0: "node 0", n1: "node 1", l0: "leaf 0", l1: "leaf 1", l2: "leaf 2", l3: "leaf 3" };

export function NodeLabel({ id, w, tampered }: { id: string; w: number; tampered: boolean }) {
  const h = useHall((s) => s.hashes);
  let v: string | undefined;
  if (h) v = id === "root" ? h.signed : id === "n0" ? h.nodes[0] : id === "n1" ? h.nodes[1] : h.leaves[+id.slice(1)];
  const hot = tampered && (id === "l0" || id === "n0");
  const phone = usePhone();
  if (phone) return (
    <Text font={FONT} fontSize={PHONE_SIZE} sdfGlyphSize={128} anchorX="center" anchorY="middle" position={[0, 0, TREE.depth / 2 + 0.004]} color={hot ? "#ffb06a" : "#d9c08a"}>{tiny(v)}</Text>
  );
  return (
    <group position={[-w / 2 + 0.16, 0, TREE.depth / 2 + 0.004]}>
      <Text font={FONT} fontSize={0.085} sdfGlyphSize={128} anchorX="left" anchorY="bottom" position={[0, 0.04, 0]} color="#8d97a5">{NAMES[id]}</Text>
      <Text font={FONT} fontSize={0.13} sdfGlyphSize={128} anchorX="left" anchorY="top" color={hot ? "#ffb06a" : "#d9c08a"}>{short(v)}</Text>
    </group>
  );
}

export function ForkLabel({ w }: { w: number }) {
  const h = useHall((s) => s.hashes);
  const phone = usePhone();
  if (phone) return (
    <Text font={FONT} fontSize={PHONE_SIZE} sdfGlyphSize={128} anchorX="center" anchorY="middle" position={[0, 0, TREE.depth / 2 + 0.006]} color="#2a0e02">{tiny(h?.root)}</Text>
  );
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
