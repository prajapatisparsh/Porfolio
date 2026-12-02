"use client";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

// Perforated steel plates, made in code. One tile = 2m x 2m = 4 plates of 1m.
// Holes every 125mm on a staggered grid; seams between plates. The wetness comes from an ambientCG roughness scan.
const PX = 1024, TILE_M = 2, HOLE_SP = 0.065, HOLE_R = 0.0072, SEAM = 0.007;

function buildMaps(wet: HTMLImageElement) {
  const m2px = PX / TILE_M;
  const height = new Float32Array(PX * PX).fill(1);
  const holeR = HOLE_R * m2px, sp = HOLE_SP * m2px, seam = SEAM * m2px;
  for (let gy = 0; gy * sp < PX + sp; gy++) {
    for (let gx = 0; gx * sp < PX + sp; gx++) {
      const cx = gx * sp + (gy % 2 ? sp / 2 : 0) + sp / 4, cy = gy * sp + sp / 2;
      const r = Math.ceil(holeR + 2);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        const px = Math.round(cx + x), py = Math.round(cy + y);
        if (px < 0 || py < 0 || px >= PX || py >= PX) continue;
        const d = Math.hypot(px - cx, py - cy);
        const h = THREE.MathUtils.smoothstep(d, holeR - 0.8, holeR + 1.2);
        const i = py * PX + px; height[i] = Math.min(height[i], h);
      }
    }
  }
  const half = PX / 2;
  for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) {
    const dx = Math.min(Math.abs(x - half), x, PX - 1 - x), dy = Math.min(Math.abs(y - half), y, PX - 1 - y);
    const ds = Math.min(dx, dy);
    if (ds < seam + 2) { const i = y * PX + x; height[i] = Math.min(height[i], THREE.MathUtils.smoothstep(ds, seam * 0.5, seam + 1.5) * 0.62 + 0.38); }
  }
  // wet roughness scan, sampled into the same tile
  const c0 = document.createElement("canvas"); c0.width = c0.height = PX;
  const g0 = c0.getContext("2d")!; g0.drawImage(wet, 0, 0, PX, PX);
  const wetData = g0.getImageData(0, 0, PX, PX).data;

  const mk = () => { const c = document.createElement("canvas"); c.width = c.height = PX; return c; };
  const cCol = mk(), cNor = mk(), cRou = mk();
  const iCol = cCol.getContext("2d")!.createImageData(PX, PX), iNor = cNor.getContext("2d")!.createImageData(PX, PX), iRou = cRou.getContext("2d")!.createImageData(PX, PX);
  for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) {
    const i = y * PX + x, o = i * 4;
    const h = height[i];
    const hl = height[y * PX + ((x + PX - 1) % PX)], hr = height[y * PX + ((x + 1) % PX)];
    const hu = height[((y + PX - 1) % PX) * PX + x], hd = height[((y + 1) % PX) * PX + x];
    const nx = (hl - hr) * 4.3, ny = (hd - hu) * 4.3, nz = 1;
    const len = Math.hypot(nx, ny, nz);
    iNor.data[o] = (nx / len * 0.5 + 0.5) * 255; iNor.data[o + 1] = (ny / len * 0.5 + 0.5) * 255; iNor.data[o + 2] = (nz / len * 0.5 + 0.5) * 255; iNor.data[o + 3] = 255;
    const w = wetData[o] / 255;
    const base = 0.13 + w * 0.05;
    const v = base * (0.18 + 0.82 * h) * 255;
    iCol.data[o] = v * 0.9; iCol.data[o + 1] = v * 0.95; iCol.data[o + 2] = v * 1.04; iCol.data[o + 3] = h * 255;
    const rough = THREE.MathUtils.lerp(0.95, 0.04 + Math.pow(w, 2.2) * 0.6, h);
    iRou.data[o] = iRou.data[o + 1] = iRou.data[o + 2] = rough * 255; iRou.data[o + 3] = 255;
  }
  cCol.getContext("2d")!.putImageData(iCol, 0, 0); cNor.getContext("2d")!.putImageData(iNor, 0, 0); cRou.getContext("2d")!.putImageData(iRou, 0, 0);
  const tex = (c: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t;
  };
  return { color: tex(cCol, true), normal: tex(cNor, false), rough: tex(cRou, false) };
}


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
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vProj; varying vec2 vUv2; varying vec3 vWorld;
    void main(){ vUv2 = uv; vec4 w = modelMatrix * vec4(position,1.0); vWorld = w.xyz; vProj = textureMatrix * vec4(position,1.0);
      gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse, tColor, tRough, tNormal, tPuddle; uniform vec2 uRepeat; uniform vec3 uAmbient, uPool; uniform vec2 uPoolCenter;
    uniform float uPoolRadius, uStrength, uStreak, uFadeZ, uFadeK, uHole;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    varying vec4 vProj; varying vec2 vUv2; varying vec3 vWorld;
    void main(){
      if (length(vWorld.xz) < uHole) discard;
      vec2 uv = vUv2 * uRepeat;
      vec3 nrm = texture2D(tNormal, uv).xyz * 2.0 - 1.0;
      // wet/dry layout from a painted puddle mask (black = standing water), broken up a little by noise
      float pm = texture2D(tPuddle, vWorld.xz / 12.0 + 0.31).r + (n2(vWorld.xz*3.0) - 0.5) * 0.06;
      float puddle = 0.4 + 0.42 * smoothstep(0.62, 0.25, pm); // compressed: mostly wet everywhere, some variation
      float rough = mix(texture2D(tRough, uv).r, min(texture2D(tRough, uv).r, 0.05), puddle * 0.8);
      vec4 alb4 = texture2D(tColor, uv); vec3 albedo = alb4.rgb; float solid = alb4.a;
      vec2 p = vProj.xy / vProj.w + nrm.xy * 0.02 + (vec2(n2(vWorld.xz*0.6), n2(vWorld.xz*0.6 + 7.3)) - 0.5) * vec2(0.004, 0.007);
      float lod = mix(rough * 2.6 + 1.05, 0.6, puddle);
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
               + uPool * sheen * 0.75;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function Floor({ radius = 10, resolution = 1024, strength = 2.5, hole = 0 }: { radius?: number; resolution?: number; strength?: number; hole?: number }) {
  const holeRef = useRef(hole); holeRef.current = hole;
  const [wet, pud] = useTexture(["/tex/wet_rough.jpg", "/tex/puddle.jpg"]);
  const reflector = useMemo(() => {
    const m = buildMaps(wet.image as HTMLImageElement);
    const geo = new THREE.CircleGeometry(radius, 128);
    const r = new Reflector(geo, { textureWidth: resolution, textureHeight: resolution, shader: shader as never, clipBias: 0.002, multisample: 0 });
    const rt = r.getRenderTarget(); rt.texture.generateMipmaps = true; rt.texture.minFilter = THREE.LinearMipmapLinearFilter;
    const u = (r.material as THREE.ShaderMaterial).uniforms;
    u.tColor.value = m.color; u.tRough.value = m.rough; u.tNormal.value = m.normal;
    pud.wrapS = pud.wrapT = THREE.RepeatWrapping; pud.colorSpace = THREE.NoColorSpace; u.tPuddle.value = pud;
    const rep = (radius * 2) / TILE_M; u.uRepeat.value = new THREE.Vector2(rep, rep);
    u.uRadius.value = radius;
    r.rotation.x = -Math.PI / 2;
    return r;
  }, [wet, pud, radius, resolution]);
  useFrame(() => { const u = (reflector.material as THREE.ShaderMaterial).uniforms; u.uStrength.value = strength; u.uHole.value = holeRef.current; });
  return <primitive object={reflector} />;
}
