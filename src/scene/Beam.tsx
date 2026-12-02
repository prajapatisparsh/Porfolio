"use client";
import * as THREE from "three";
import { reducedMotion } from "@/lib/motion";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { VAULT } from "./shots";
import { hall } from "@/lib/store";

// Volumetric-looking light shaft: an open cone with a view-dependent soft falloff and drifting 3D noise for dust and haze.
const vert = /* glsl */ `
varying vec3 vWorld; varying vec3 vNormalW; varying float vH;
void main(){ vec4 w = modelMatrix * vec4(position,1.0); vWorld = w.xyz; vNormalW = normalize(mat3(modelMatrix)*normal);
  vH = uv.y; gl_Position = projectionMatrix * viewMatrix * w; }`;
const frag = /* glsl */ `
uniform float uTime; uniform vec3 uColor; uniform float uIntensity;
varying vec3 vWorld; varying vec3 vNormalW; varying float vH;
float hash(vec3 p){ p=fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*noise(p); p*=2.03; a*=0.5; } return s; }
void main(){
  vec3 V = normalize(cameraPosition - vWorld);
  float facing = abs(dot(normalize(vNormalW), V));
  float core = pow(facing, 3.2);
  float h = vH; // 0 at floor, 1 at oculus
  float fall = smoothstep(0.0, 0.35, h) * (0.3 + 0.7*h*h) * (1.0 - 0.7*smoothstep(0.82, 1.0, h)); // bright origin, no hard mark right under the opening
  float dust = fbm(vWorld*vec3(1.3,0.45,1.3) + vec3(0.0, -uTime*0.05, uTime*0.02));
  float grain = smoothstep(0.62, 0.9, noise(vWorld*9.0 + vec3(0.0,-uTime*0.25,0.0)));
  float ang = atan(vWorld.z + 0.4, vWorld.x);
  float streak = 0.8 + 0.35 * noise(vec3(ang * 3.0, vWorld.y * 0.25, uTime * 0.03)) * noise(vec3(ang * 5.0 + 2.0, vWorld.y * 0.6, 1.0));
  float a = core * fall * (0.3 + 1.15*dust*dust*1.6) * streak + core*grain*0.12*h;
  gl_FragColor = vec4(uColor * a * uIntensity, 1.0);
}`;

export function Beam({ still = false }: { still?: boolean }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 3.0 }, uColor: { value: new THREE.Color("#86a9cc") }, uIntensity: { value: 0.3 } },
  }), []);
  useFrame((_, dt) => { if (!still && !reducedMotion()) mat.uniforms.uTime.value += dt; const d = hall.get().dive; mat.uniforms.uIntensity.value = 0.3 * Math.max(0, 1 - d * 5); });
  const h = VAULT.crown + 0.5;
  return (
    <group position={[0, 0, VAULT.sky.z]} scale={[VAULT.sky.rx, 1, VAULT.sky.rz]}>
      <mesh position={[0, h / 2, 0]} material={mat}>
        <cylinderGeometry args={[0.98, 1.95, h, 64, 1, true]} />
      </mesh>

    </group>
  );
}
