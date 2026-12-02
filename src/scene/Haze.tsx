"use client";
import * as THREE from "three";
import { reducedMotion } from "@/lib/motion";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";

// Soft drifting haze: a few large camera-facing cards with fbm noise, faded at the edges and near the floor.
const frag = /* glsl */ `
uniform float uTime; uniform vec3 uColor; uniform float uAmount; uniform float uSeed; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.02; a*=0.5;} return s; }
void main(){
  vec2 c = vUv - 0.5;
  float edge = smoothstep(0.5, 0.15, length(c*vec2(1.0,1.25)));
  float n = fbm(vUv*vec2(3.0,2.2) + vec2(uSeed, 0.0) + vec2(uTime*0.012, -uTime*0.02));
  float a = edge * smoothstep(0.25, 0.8, n) * uAmount;
  gl_FragColor = vec4(uColor * a, 1.0);
}`;
const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

function Card({ pos, scale, amount, seed, still }: { pos: [number, number, number]; scale: [number, number]; amount: number; seed: number; still: boolean }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 5 }, uColor: { value: new THREE.Color("#7f9dbd") }, uAmount: { value: amount }, uSeed: { value: seed } },
  }), [amount, seed]);
  useFrame(({ camera }, dt) => { if (!still && !reducedMotion()) mat.uniforms.uTime.value += dt; });
  return (
    <mesh position={pos} material={mat}>
      <planeGeometry args={[scale[0], scale[1]]} />
    </mesh>
  );
}

export function Haze({ still = false }: { still?: boolean }) {
  return (
    <group>
      <Card pos={[0, 2.8, -1.4]} scale={[6, 6]} amount={0.063} seed={1.3} still={still} />
      
      <Card pos={[0.8, 3.6, -2.2]} scale={[8, 5]} amount={0.076} seed={3.7} still={still} />
      <Card pos={[0, 4.6, -1.0]} scale={[12, 3.5]} amount={0.050} seed={9.2} still={still} />
      <Card pos={[-4.5, 2.5, -3.5]} scale={[7, 5]} amount={0.029} seed={5.5} still={still} />
      <Card pos={[4.5, 2.5, -3.5]} scale={[7, 5]} amount={0.029} seed={2.2} still={still} />
    </group>
  );
}
