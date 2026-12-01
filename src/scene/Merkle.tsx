"use client";
import * as THREE from "three";
import { useMemo } from "react";
import { RoundedBox, useTexture } from "@react-three/drei";
import { makeEdgeMaterial } from "./edgeMaterial";

// Node layout (meters). Root on top, 2 internal nodes, 4 leaves, matching a 3-level Merkle tree.
export const TREE = {
  depth: 0.55,
  nodes: [
    { id: "root", x: 0, y: 3.62, w: 2.42, h: 0.74 },
    { id: "n0", x: -1.96, y: 2.12, w: 2.26, h: 0.68 },
    { id: "n1", x: 1.96, y: 2.12, w: 2.26, h: 0.68 },
    { id: "l0", x: -3.42, y: 0.62, w: 1.66, h: 0.64 },
    { id: "l1", x: -1.18, y: 0.62, w: 1.66, h: 0.64 },
    { id: "l2", x: 1.18, y: 0.62, w: 1.66, h: 0.64 },
    { id: "l3", x: 3.42, y: 0.62, w: 1.66, h: 0.64 },
  ],
};

function Bar({ from, to, t = 0.085, rough, normal }: { from: [number, number]; to: [number, number]; t?: number; rough: THREE.Texture; normal: THREE.Texture }) {
  const [x0, y0] = from, [x1, y1] = to;
  const w = Math.max(Math.abs(x1 - x0), t), h = Math.max(Math.abs(y1 - y0), t);
  const half = new THREE.Vector3(w / 2, h / 2, t / 2);
  const mat = useMemo(() => makeEdgeMaterial({ half, edge: t * 0.3, glow: 0.4, roughnessMap: rough, normalMap: normal }), [w, h, t, rough, normal]);
  return (
    <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, 0]} material={mat} castShadow>
      <boxGeometry args={[w, h, t]} />
    </mesh>
  );
}

export function Merkle({ position = [0, 0, 0] as [number, number, number] }) {
  const [rough, normal] = useTexture(["/tex/brushed_rough.jpg", "/tex/brushed_normal.jpg"]);
  useMemo(() => {
    for (const t of [rough, normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.5, 0.5); }
    normal.colorSpace = THREE.NoColorSpace;
  }, [rough, normal]);
  const mats = useMemo(
    () => TREE.nodes.map((n) => makeEdgeMaterial({ half: new THREE.Vector3(n.w / 2, n.h / 2, TREE.depth / 2), edge: 0.046, glow: 0.48, roughnessMap: rough, normalMap: normal })),
    [rough, normal]
  );
  const N = Object.fromEntries(TREE.nodes.map((n) => [n.id, n]));
  const bus = (p: typeof TREE.nodes[number], a: typeof TREE.nodes[number], b: typeof TREE.nodes[number]) => {
    const top = p.y - p.h / 2, low = a.y + a.h / 2, mid = (top + low) / 2 + 0.06;
    return [
      { from: [p.x, top] as [number, number], to: [p.x, mid] as [number, number] },
      { from: [a.x, mid] as [number, number], to: [b.x, mid] as [number, number] },
      { from: [a.x, mid] as [number, number], to: [a.x, low] as [number, number] },
      { from: [b.x, mid] as [number, number], to: [b.x, low] as [number, number] },
    ];
  };
  const bars = [...bus(N.root, N.n0, N.n1), ...bus(N.n0, N.l0, N.l1), ...bus(N.n1, N.l2, N.l3)];
  return (
    <group position={position} scale={0.87}>
      {TREE.nodes.map((n, i) => (
        <RoundedBox key={n.id} args={[n.w, n.h, TREE.depth]} radius={0.045} smoothness={1} position={[n.x, n.y, 0]} material={mats[i]} castShadow receiveShadow />
      ))}
      {bars.map((b, i) => <Bar key={i} {...b} rough={rough} normal={normal} />)}
    </group>
  );
}
