"use client";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

// A short burst of sparks where the tampered leaf hits the floor. Runs once per failure; still frames show a mid-burst pose.
const N = 90;
export function Sparks({ active, position, still = false }: { active: boolean; position: [number, number, number]; still?: boolean }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    return g;
  }, []);
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => {
    const a = Math.random() * Math.PI * 2, up = 0.6 + Math.random() * 1.6, out = 0.4 + Math.random() * 1.4;
    return { vx: Math.cos(a) * out, vz: Math.sin(a) * out * 0.6, vy: up, life: 0.5 + Math.random() * 0.9, delay: (i % 7) * 0.02 };
  }), []);
  const mat = useMemo(() => new THREE.PointsMaterial({ color: new THREE.Color("#ffb04a").multiplyScalar(3), size: 0.035, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), []);
  const t = useRef(-1);
  const was = useRef(false);
  useFrame((_, dt) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (active && !was.current) t.current = still ? 0.35 : 0;
    was.current = active;
    if (!active || reduced) { mat.opacity = 0; return; }
    if (!still) t.current += dt;
    const arr = geo.attributes.position.array as Float32Array;
    let alive = 0;
    seeds.forEach((s, i) => {
      const tt = Math.max(0, t.current - 0.35 - s.delay);
      const k = Math.min(1, tt / s.life);
      const x = s.vx * tt, z = s.vz * tt, y = Math.max(0.01, s.vy * tt - 4.9 * tt * tt);
      arr[i * 3] = x; arr[i * 3 + 1] = k >= 1 ? -10 : y; arr[i * 3 + 2] = z;
      if (k < 1) alive++;
    });
    geo.attributes.position.needsUpdate = true;
    mat.opacity = alive ? 1 : 0;
  });
  return <points geometry={geo} material={mat} position={position} frustumCulled={false} />;
}
