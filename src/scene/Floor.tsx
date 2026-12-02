"use client";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useTex } from "./useTex";
import { VAULT } from "./shots";
import { hall } from "@/lib/store";
import { useFrame } from "@react-three/fiber";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

// Perforated steel plates, made in code: the maps are baked by cook/scripts/bake_floor.py (holes every 65 mm,
// 1 m plates with seams, wetness from an ambientCG roughness scan) so phones don't compute them on load.
const TILE_M = 2;

// Wet floor: base plate color lit by a soft ambient and the beam pool, plus a planar reflection that is
// added (not multiplied), blurred into vertical streaks by roughness, and stronger at grazing angles.
const shader = {
  name: "WetFloor",
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    tColor: { value: null }, tRough: { value: null }, tNormal: { value: null }, tPuddle: { value: null },
    uRepeat: { value: new THREE.Vector2(10, 10) }, uAmbient: { value: new THREE.Color("#8792a0") },
    uPool: { value: new THREE.Color("#a3bcd8") }, uPoolCenter: { value: new THREE.Vector2(0, -0.4) }, uPoolRadius: { value: 3.0 },
    uStrength: { value: 1.0 }, uStreak: { value: 0.045 }, uRadius: { value: 10 }, uFadeZ: { value: 1.4 }, uFadeK: { value: 0.28 }, uHole: { value: 0 },
    uHotPos: { value: new THREE.Vector2(0, 0) }, uHotR: { value: new THREE.Vector2(1, 1) }, uHotCol: { value: new THREE.Color(0, 0, 0) }, uReflShift: { value: 0.05 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vProj; varying vec2 vUv2; varying vec3 vWorld;
    void main(){ vUv2 = uv; vec4 w = modelMatrix * vec4(position,1.0); vWorld = w.xyz; vProj = textureMatrix * vec4(position,1.0);
      gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse, tColor, tRough, tNormal, tPuddle; uniform vec2 uRepeat; uniform vec3 uAmbient, uPool; uniform vec2 uPoolCenter;
    uniform float uPoolRadius, uStrength, uStreak, uFadeZ, uFadeK, uHole; uniform vec2 uHotPos, uHotR; uniform vec3 uHotCol; uniform float uReflShift;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    varying vec4 vProj; varying vec2 vUv2; varying vec3 vWorld;
    void main(){
      if (length(vWorld.xz) < uHole) discard;
      vec2 uv = vUv2 * uRepeat;
      vec3 nrm = texture2D(tNormal, uv).xyz * 2.0 - 1.0;
      // wet/dry layout from a painted puddle mask (black = standing water), broken up a little by noise
      float pm = texture2D(tPuddle, vWorld.xz / 12.0 + 0.31).r + (n2(vWorld.xz*3.0) - 0.5) * 0.06;
      float puddle = (0.4 + 0.42 * smoothstep(0.62, 0.25, pm)) * (0.62 + 0.38 * n2(vWorld.xz * 1.9 + 4.0)); // broken up over ~0.5 m
      float rough = mix(texture2D(tRough, uv).r, min(texture2D(tRough, uv).r, 0.05), puddle * 0.8);
      vec4 alb4 = texture2D(tColor, uv); vec3 albedo = alb4.rgb; float solid = alb4.a;
      // reflections pulled ~5 % toward their objects (wet-floor streak look of the target; Astra r31)
      vec2 p = vProj.xy / vProj.w + nrm.xy * 0.02 + (vec2(n2(vWorld.xz*0.6), n2(vWorld.xz*0.6 + 7.3)) - 0.5) * vec2(0.004, 0.007) + vec2(0.0, uReflShift);
      float lod = mix(rough * 1.8 + 0.7, 0.4, puddle);
      vec3 refl = vec3(0.0); float ws = 0.0;
      float jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - 0.5;
      for (int i = -10; i <= 10; i++) { float o = (float(i) + jit) / 10.0; float w = exp(-o*o*2.2);
        refl += textureLod(tDiffuse, p + vec2(o * 0.003, o * uStreak * (0.15 + rough * 1.4)), lod).rgb * w; ws += w; }
      refl /= ws;
      vec3 V = normalize(cameraPosition - vWorld);
      float fres = 0.06 + 0.94 * pow(1.0 - clamp(V.y, 0.0, 1.0), 4.0);
      float wet = clamp(1.0 - rough * 1.1, 0.0, 1.0);
      float d = length(vWorld.xz - uPoolCenter);
      vec3 light = uAmbient * 0.15 + uPool * exp(-d*d/(uPoolRadius*uPoolRadius)) * 0.8;
      float fade = exp(-max(vWorld.z - uFadeZ, 0.0) * uFadeK);
      // wet sheen: the floor along the line from the viewer to the light shaft reflects it as a long cool streak
      vec2 cam = cameraPosition.xz, beam = uPoolCenter;
      vec2 ab = beam - cam; float tl = clamp(dot(vWorld.xz - cam, ab) / dot(ab, ab), 0.0, 1.05);
      float dl = length(vWorld.xz - (cam + ab * tl));
      float sheen = (0.7 + 0.6 * n2(vWorld.xz * vec2(1.5, 0.4))) * exp(-dl * dl / (0.08 + 0.22 * tl * tl)) * smoothstep(0.15, 0.9, tl) * (0.25 + 0.75 * puddle) * wet * solid;
      vec3 col = albedo * light + refl * mix(0.7, 1.0, fres) * (0.2 + 0.8 * wet) * mix(0.5, 1.0, puddle) * uStrength * mix(0.35, 1.0, fade) * mix(0.3, 1.0, solid)
               + uPool * sheen * 1.0;
      // warm light pool from an exhibit (amber cubes, failed leaf): lights the plate and its wet patches, not just a mirror image
      vec2 hq = (vWorld.xz - uHotPos) / uHotR; float hk = exp(-dot(hq, hq)) * (0.6 + 0.4 * n2(vWorld.xz * 2.3));
      col += uHotCol * hk * (0.18 + 0.6 * wet) * solid + albedo * uHotCol * hk * 2.5;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export type FloorHot = { x: number; z: number; rx: number; rz: number; color: string; k: number } | null;
const POOL = new THREE.Color("#a3bcd8");
export function Floor({ radius = 10, resolution = 1024, strength = 1.7, hole = 0, hot = null }: { radius?: number; resolution?: number; strength?: number; hole?: number; hot?: FloorHot }) {
  const hotRef = useRef(hot); hotRef.current = hot;
  const holeRef = useRef(hole); holeRef.current = hole;
  const [fCol, fNor, fRou, pud] = useTex(["/tex/floor_color.webp", "/tex/floor_normal.png", "/tex/floor_rough.webp", "/tex/puddle.jpg"]);
  const reflector = useMemo(() => {
    for (const t of [fCol, fNor, fRou]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; }
    fCol.colorSpace = THREE.SRGBColorSpace;
    const m = { color: fCol, normal: fNor, rough: fRou };
    // floor of the barrel-vaulted hall: a rectangle between the walls and end walls
    const L = VAULT.zFront - VAULT.zBack, zc = (VAULT.zFront + VAULT.zBack) / 2;
    const geo = new THREE.PlaneGeometry(VAULT.halfW * 2, L, 1, 1); geo.translate(0, -zc, 0);
    const r = new Reflector(geo, { textureWidth: resolution, textureHeight: resolution, shader: shader as never, clipBias: 0.002, multisample: 0 });
    const rt = r.getRenderTarget(); rt.texture.generateMipmaps = true; rt.texture.minFilter = THREE.LinearMipmapLinearFilter;
    const u = (r.material as THREE.ShaderMaterial).uniforms;
    u.tColor.value = m.color; u.tRough.value = m.rough; u.tNormal.value = m.normal;
    pud.wrapS = pud.wrapT = THREE.RepeatWrapping; pud.colorSpace = THREE.NoColorSpace; u.tPuddle.value = pud;
    u.uRepeat.value = new THREE.Vector2((VAULT.halfW * 2) / TILE_M, L / TILE_M); u.uPoolCenter.value = new THREE.Vector2(0, VAULT.sky.z);
    u.uRadius.value = radius;
    r.rotation.x = -Math.PI / 2;
    return r;
  }, [fCol, fNor, fRou, pud, radius, resolution]);
  useFrame(() => { const u = (reflector.material as THREE.ShaderMaterial).uniforms; u.uStrength.value = strength * (1 - THREE.MathUtils.smoothstep(hall.get().dive, 0.1, 0.22)); u.uPool.value.copy(POOL).multiplyScalar(1 - THREE.MathUtils.smoothstep(hall.get().dive, 0.12, 0.28));
    u.uHole.value = holeRef.current; // (looking down the shaft, the mirrored skylight and its pool read as a white blob: both fade with the dive)
    const h = hotRef.current; if (h) { u.uHotPos.value.set(h.x, h.z); u.uHotR.value.set(h.rx, h.rz); u.uHotCol.value.set(h.color).multiplyScalar(h.k); } else u.uHotCol.value.setRGB(0, 0, 0); });
  return <primitive object={reflector} />;
}
