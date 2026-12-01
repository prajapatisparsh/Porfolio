"use client";
import * as THREE from "three";
import { useMemo } from "react";
import { makeGlass } from "../glass";

// Exhibit 3: a permission boundary. A long row of thin vertical glass plates; the one that blocked
// an unauthorized export glows red-amber around a small slot.
export function GlassWall({ blocked = 17, count = 44 }: { blocked?: number; count?: number }) {
  const glass = useMemo(() => makeGlass("#cbd9e8", 0.45, 0.035), []);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: "#aebccb", metalness: 0.3, roughness: 0.1, emissive: "#8ea4c0", emissiveIntensity: 0.35 }), []);
  const hot = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ff5a2a", emissive: "#ff4d1f", emissiveIntensity: 2.4, toneMapped: true }), []);
  const base = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a424b", metalness: 0.9, roughness: 0.3 }), []);
  const H = 4.1, W = 0.5, T = 0.025, STEP = 0.34;
  const x0 = -((count - 1) * STEP) / 2;
  return (
    <group rotation={[0, 0.62, 0]}>
      <mesh material={base} position={[0, 0.03, 0]}><boxGeometry args={[(count - 1) * STEP + 1, 0.06, 0.26]} /></mesh>
      {Array.from({ length: count }, (_, i) => {
        const x = x0 + i * STEP;
        const isHot = i === blocked;
        return (
          <group key={i} position={[x, 0.06 + H / 2, 0]} rotation={[0, -0.28, 0]}>
            <mesh material={glass}><boxGeometry args={[W, H, T]} /></mesh>
            {!isHot && <mesh material={edge} position={[W / 2, 0, 0]}><boxGeometry args={[0.008, H, T * 1.2]} /></mesh>}
            {isHot && (
              <>
                {[[W / 2, 0, 0.012, H], [-W / 2, 0, 0.012, H], [0, H / 2, W, 0.012], [0, -H / 2, W, 0.012]].map(([px, py, w, h], k) => (
                  <mesh key={k} material={hot} position={[px, py, 0]}><boxGeometry args={[w, h, T + 0.004]} /></mesh>
                ))}
                <mesh material={hot} position={[0, 0.55, 0]}><boxGeometry args={[0.32, 0.1, T + 0.01]} /></mesh>
                <pointLight color="#ff5a2a" intensity={4} distance={3} decay={1.6} />
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}
