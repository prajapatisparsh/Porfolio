"use client";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { makeGlass } from "../glass";

// Exhibit 2: a chunked SQL Server -> Postgres sync, as two glass pipes with a break between them.
// Amber chunks travel along the left pipe and queue at the cut. When reconnected they flow through.
const R = 0.3, LEN = 5.3, GAP = 0.3, Y = 1.0;

function Stand({ x }: { x: number }) {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a737d", metalness: 0.95, roughness: 0.28, envMapIntensity: 1.6 }), []);
  return (
    <group position={[x, 0, 0]}>
      <mesh material={steel} position={[0, (Y - R) / 2 - 0.05, 0]}><boxGeometry args={[0.07, Y - R - 0.1, 0.07]} /></mesh>
      <mesh material={steel} position={[0, 0.014, 0]}><boxGeometry args={[0.42, 0.028, 0.28]} /></mesh>
      {/* Y cradle: two arms rising from the post to hold the pipe */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={steel} position={[0, Y - R * 0.55, s * R * 0.55]} rotation={[s * 0.62, 0, 0]}>
          <boxGeometry args={[0.05, R * 1.05, 0.04]} />
        </mesh>
      ))}
    </group>
  );
}

export function Pipes({ connected = false, still = false }: { connected?: boolean; still?: boolean }) {
  const glass = useMemo(() => makeGlass("#d7e6f5", 1.2, 0.06), []);
  const rimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9d6e4", metalness: 0.2, roughness: 0.08, emissive: "#9fb6d2", emissiveIntensity: 0.6 }), []);
  const chunk = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ff9d1a", emissive: "#ff8a0a", emissiveIntensity: 1.05, roughness: 0.3, metalness: 0.0, transparent: true, opacity: 0.94 }), []);
  const group = useRef<THREE.Group>(null!);
  const t = useRef(0);
  const N = 8, S = 0.34;
  useFrame((_, dt) => {
    if (!still) t.current += dt;
    const kids = group.current.children;
    for (let i = 0; i < N; i++) {
      const base = -GAP / 2 - S / 2 - 0.04 - (N - 1 - i) * (S + 0.06);
      let x = base;
      if (connected) x = ((base + t.current * 0.9 + LEN * 2) % (LEN * 2)) - LEN;
      else x = base - Math.max(0, 0.6 - t.current * 0.4) * (N - i) * 0.1;
      kids[i].position.set(x, Y, 0);
    }
  });
  const pipe = (side: -1 | 1) => (
    <group position={[side * (GAP / 2 + LEN / 2), Y, 0]} rotation={[0, 0, Math.PI / 2]}>
      <mesh material={glass}><cylinderGeometry args={[R, R, LEN, 64, 1, true]} /></mesh>
      <mesh material={glass} scale={[0.93, 1, 0.93]}><cylinderGeometry args={[R, R, LEN, 64, 1, true]} /></mesh>
      {[-1, 1].map((e) => (
        <mesh key={e} material={rimMat} position={[0, e * LEN / 2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R * 0.965, 0.022, 8, 64]} /></mesh>
      ))}
    </group>
  );
  return (
    <group>
      {pipe(-1)}{pipe(1)}
      <group ref={group}>
        {Array.from({ length: N }, (_, i) => (
          <RoundedBox key={i} args={[S, S, S * 0.9]} radius={0.03} smoothness={2} material={chunk} />
        ))}
      </group>
      {[-4.5, -1.0, 1.0, 4.5].map((x) => <Stand key={x} x={x} />)}
    </group>
  );
}
