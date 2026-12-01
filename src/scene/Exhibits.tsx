"use client";
import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Merkle } from "./Merkle";
import { Pipes } from "./exhibits/Pipes";
import { GlassWall } from "./exhibits/GlassWall";
import { useHall } from "@/lib/store";

// One exhibit stands on the central plinth at a time. Switching sinks the current one into the floor
// and raises the next, so the hall always has one clear subject under the beam.
export function Exhibits({ still = false, forced }: { still?: boolean; forced?: { exhibit: number; tampered?: boolean } }) {
  const liveExhibit = useHall((s) => s.exhibit);
  const liveTampered = useHall((s) => s.tampered);
  const leaf = useHall((s) => s.leaf);
  const dive = useHall((s) => s.dive);
  const exhibit = forced ? forced.exhibit : dive > 0.03 ? -1 : liveExhibit;
  const tampered = forced ? !!forced.tampered : liveTampered;
  const refs = [useRef<THREE.Group>(null!), useRef<THREE.Group>(null!), useRef<THREE.Group>(null!)];
  const rise = useRef([exhibit === 0 ? 1 : 0, exhibit === 1 ? 1 : 0, exhibit === 2 ? 1 : 0]);
  useFrame(({ camera }, dt) => {
    const k = (camera as THREE.PerspectiveCamera).aspect < 0.8 ? 0.7 : 1;
    refs.forEach((r, i) => {
      if (r.current) r.current.scale.setScalar(k);
      const target = i === exhibit ? 1 : 0;
      rise.current[i] = still ? target : THREE.MathUtils.damp(rise.current[i], target, i === exhibit ? 2.4 : 4.5, dt);
      const v = rise.current[i];
      if (!r.current) return;
      r.current.visible = v > 0.002;
      r.current.position.y = (1 - v) * -5.2;
    });
  });
  return (
    <>
      <group ref={refs[0]}><Merkle position={[0, -0.06, 1.0]} tampered={tampered} leaf={leaf} still={still} /></group>
      <group ref={refs[1]} position={[0, 0, 0.6]}><Pipes still={still} /></group>
      <group ref={refs[2]} position={[1.2, 0, -0.8]}><GlassWall /></group>
    </>
  );
}
