"use client";
import * as THREE from "three";
import { reducedMotion } from "@/lib/motion";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Merkle } from "./Merkle";
import { Pipes } from "./exhibits/Pipes";
import { GlassWall } from "./exhibits/GlassWall";
import { hall, useHall } from "@/lib/store";
import { SceneNote } from "./HashLabels";

// One exhibit stands on the central plinth at a time. Switching sinks the current one into the floor
// and raises the next, so the hall always has one clear subject under the beam.
// the fin row runs down the vaulted hall (it no longer fits across it)
export const WALL_ROT = Math.PI / 2 - 0.24, WALL_POS: [number, number] = [0.3, -1.1];

export function Exhibits({ still = false, forced }: { still?: boolean; forced?: { exhibit: number; tampered?: boolean } }) {
  const liveExhibit = useHall((s) => s.exhibit);
  const liveTampered = useHall((s) => s.tampered);
  const leaf = useHall((s) => s.leaf);
  const linked = useHall((s) => s.linked);
  const exportAt = useHall((s) => s.exportAt);
  const exports = useHall((s) => s.exports);
  const seam = useRef<THREE.Mesh>(null!);
  // the exhibit stays up through small scrolls, then sinks with the scroll itself (not on a timer) into a still-closed floor while the camera rises,
  // so it lowers slowly as the floor opens and rises again when you scroll back
  const exhibit = forced ? forced.exhibit : liveExhibit;
  const tampered = forced ? !!forced.tampered : liveTampered;
  const refs = [useRef<THREE.Group>(null!), useRef<THREE.Group>(null!), useRef<THREE.Group>(null!)];
  const rise = useRef([exhibit === 0 ? 1 : 0, exhibit === 1 ? 1 : 0, exhibit === 2 ? 1 : 0]);
  useFrame(({ camera }, dt) => {
    // read here, not subscribed: a subscription re-rendered all three exhibits on every scroll event
    const diveLift = forced ? 1 : 1 - THREE.MathUtils.smoothstep(hall.get().dive, 0.01, 0.16);
    const k = (camera as THREE.PerspectiveCamera).aspect < 0.8 ? 0.7 : 1;
    refs.forEach((r, i) => {
      if (r.current) r.current.scale.setScalar(k);
      // tab switch: the outgoing exhibit sinks at the same pace the next one rises (it used to clear ~4× faster,
      // which read as a jump), and the next one starts rising once the outgoing one is mostly under the floor,
      // so the two never cross on the plinth and at most two are drawn for a moment. Scroll: follows the scroll.
      const othersDown = rise.current.every((v, j) => j === i || v < 0.45);
      const target = i === exhibit && othersDown ? diveLift : 0;
      rise.current[i] = still || reducedMotion() ? (i === exhibit ? diveLift : 0) : THREE.MathUtils.damp(rise.current[i], target, 2.2, dt);
      const v = rise.current[i];
      if (!r.current) return;
      r.current.visible = v > 0.3; // below ~0.3 the exhibit is entirely under the floor; hiding it keeps it out of the open shaft
      r.current.position.y = (1 - v) * -5.2;
    });
    // glowing seam in the floor while an exhibit sinks or rises
    const moving = Math.max(...rise.current.map((v) => v * (1 - v) * 4));
    if (seam.current) { (seam.current.material as THREE.MeshBasicMaterial).opacity = Math.min(1, moving * 1.4); seam.current.visible = moving > 0.01; }
  });
  return (
    <>
      <group ref={refs[0]}><Merkle position={[0, 0.08, 1.0]} tampered={tampered} leaf={leaf} still={still} /></group>
      <group ref={refs[1]} position={[0, 0, 0.6]}><Pipes still={still} connected={!forced && linked} />{!still && <SceneNote text={linked ? "resumed from chunk 412 · duplicates 0" : "link cut · checkpoint at chunk 412"} position={[0, 2.2, 0]} color={linked ? "#c9d3de" : "#ffc46b"} />}</group>
      <group ref={refs[2]} position={[WALL_POS[0], 0, WALL_POS[1]]}><GlassWall flashAt={forced ? 0 : exportAt} rot={WALL_ROT} />{!still && exports > 0 && <group rotation={[0, WALL_ROT, 0]}><SceneNote text={`denied · audit row ${4811 + exports} · after-hours`} position={[(46 - 42.5) * 0.2, 3.75, 0.3]} color="#ff8a66" size={0.16} /></group>}</group>
      <mesh ref={seam} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.6]} visible={false}>
        <ringGeometry args={[4.6, 4.64, 160]} />
        <meshBasicMaterial color={new THREE.Color("#dbe8ff").multiplyScalar(2.2)} transparent opacity={0} toneMapped={false} />
      </mesh>
    </>
  );
}
