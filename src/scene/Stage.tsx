"use client";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise, SMAA, BrightnessContrast } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { HallShell } from "./HallShell";
import { Floor } from "./Floor";
import { Beam } from "./Beam";
import { Merkle } from "./Merkle";
import { Haze } from "./Haze";
import { SHOTS, type Shot } from "./shots";

declare global { interface Window { __frames?: number; __ready?: boolean } }

function ShotCamera({ shot }: { shot: Shot }) {
  const { camera } = useThree();
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...shot.pos); c.fov = shot.fov; c.near = 0.05; c.far = 80; c.updateProjectionMatrix();
    c.lookAt(...shot.target);
  }, [camera, shot]);
  // vertical lens shift (architectural camera): keeps verticals straight while framing higher
  useFrame(() => { const c = camera as THREE.PerspectiveCamera; c.updateProjectionMatrix(); c.projectionMatrix.elements[9] = (shot.shift ?? 0); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }, -1);
  return null;
}

function ReadySignal() {
  const n = useRef(0);
  useFrame(() => { n.current++; window.__frames = n.current; if (n.current > 45) window.__ready = true; });
  return null;
}

function Lights() {
  const spot = useRef<THREE.SpotLight>(null!);
  const target = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, 0, -0.8); return o; }, []);
  return (
    <>
      <primitive object={target} />
      <spotLight ref={spot} position={[0, 7.8, -0.6]} target={target} angle={0.36} penumbra={1} intensity={90} distance={22} decay={1.6}
        color="#bcd3f2" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <pointLight position={[0, 6.5, -6]} intensity={14} distance={16} decay={1.5} color="#6d88ad" />
      <hemisphereLight args={["#555b63", "#0e1115", 1.25]} />
      <pointLight position={[0, 1.2, -1.2]} intensity={6} distance={9} decay={1.2} color="#b8c8de" />
      <directionalLight position={[0.5, 2.2, 9]} intensity={0.55} color="#c9d3df" />
      <pointLight position={[-6, 3, 3]} intensity={10} distance={12} decay={1.4} color="#6a7a90" />
      <pointLight position={[6, 3, 3]} intensity={10} distance={12} decay={1.4} color="#6a7a90" />
    </>
  );
}

export function Stage({ shotId = "S01", still = false }: { shotId?: string; still?: boolean }) {
  const shot = SHOTS[shotId] ?? SHOTS.S01;
  return (
    <Canvas
      shadows
      dpr={still ? 1 : [1, 1.75]}
      gl={{ antialias: false, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, preserveDrawingBuffer: still }}
      camera={{ position: shot.pos, fov: shot.fov }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={["#05070a"]} />
      <fogExp2 attach="fog" args={["#16191e", 0.03]} />
      <ShotCamera shot={shot} />
      <Suspense fallback={null}>
        <Environment files="/env/hall.jpg" environmentIntensity={0.8} />
        <Lights />
        <HallShell />
        <Floor radius={9.5} resolution={still ? 1024 : 512} />
        <Beam still={still} />
        <Merkle position={[0, -0.06, 1.0]} />
        <Haze still={still} />
        <ReadySignal />
      </Suspense>
      <EffectComposer multisampling={0}>
        <SMAA />
        <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.15} intensity={0.55} radius={0.6} />
        <BrightnessContrast brightness={-0.015} contrast={0.08} />
        <Noise opacity={0.035} blendFunction={BlendFunction.OVERLAY} />
        <Vignette offset={0.22} darkness={0.85} />
      </EffectComposer>
    </Canvas>
  );
}
