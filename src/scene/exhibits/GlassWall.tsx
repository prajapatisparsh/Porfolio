"use client";
import * as THREE from "three";
import { reducedMotion } from "@/lib/motion";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { makeGlass } from "../glass";

// Exhibit 3: a permission boundary. A long row of thin vertical glass plates; the one that blocked
// an unauthorized export glows red-amber around a small slot.
export function GlassWall({ blocked = 46, count = 86, flashAt = 0, rot = 0.305 }: { blocked?: number; count?: number; flashAt?: number; rot?: number }) {
  const glass = useMemo(() => { const m = makeGlass("#cbd9e8", 0.75, 0.025, "fin"); m.envMapIntensity = 0.45; m.roughness = 0.06; return m; }, []);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9d6e4", metalness: 0.3, roughness: 0.38, emissive: "#a9bfdb", emissiveIntensity: 0.045 }), []);
  const hot = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ff5426", emissive: "#ff5426", emissiveIntensity: 2.6, toneMapped: true }), []);
  const base = useMemo(() => new THREE.MeshStandardMaterial({ color: "#59626c", metalness: 0.95, roughness: 0.26, envMapIntensity: 1.4 }), []);
  useFrame(() => {
    const t = flashAt ? (performance.now() - flashAt) / 1000 : 9;
    hot.emissiveIntensity = 2.6 + (reducedMotion() ? 0 : t < 1.2 ? Math.pow(Math.max(0, 1 - t / 1.2), 2) * 7 : 0);
  });
  const H = 3.3, W = 0.46, T = 0.03, STEP = 0.2;
  const x0 = -((count - 1) * STEP) / 2;
  return (
    <group rotation={[0, rot, 0]}>
      <mesh material={base} position={[0, 0.025, 0]}><boxGeometry args={[(count - 1) * STEP + 0.5, 0.05, 0.26]} /></mesh>
      {Array.from({ length: count }, (_, i) => {
        const x = x0 + i * STEP;
        const isHot = i === blocked;
        return (
          <group key={i} position={[x, 0.05 + H / 2, 0]} rotation={[0, -0.55, 0]}>
            <mesh material={glass}><boxGeometry args={[W, H, T]} /></mesh>
            {!isHot && <mesh material={edge} position={[W / 2, 0, 0]}><boxGeometry args={[0.008, H, T * 1.2]} /></mesh>}
            {isHot && (
              <>
                {[[W / 2, 0, 0.019, H], [-W / 2, 0, 0.019, H], [0, H / 2, W, 0.019], [0, -H / 2, W, 0.019]].map(([px, py, w, h], k) => (
                  <mesh key={k} material={hot} position={[px, py, 0]}><boxGeometry args={[w, h, T + 0.004]} /></mesh>
                ))}
                <mesh material={hot} position={[0, 0.6, 0]}><boxGeometry args={[W * 0.86, 0.07, T + 0.01]} /></mesh>
                <pointLight position={[0, 0.2, 0.4]} intensity={3} distance={3.2} decay={1.5} color="#ff5a2a" />
                
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}
