import * as THREE from "three";

// Procedural HDR light rig for reflections (replaces the generated panorama, which was LDR and not a true light probe).
// Scene-linear radiance: dark room ~0.02, dim walls ~0.06, secondary cards ~1.5, primary cards ~4, zenith skylight ~16.
// Directions use three's equirect convention: u = atan(z, x) / 2π + 0.5, v = asin(y) / π + 0.5.
type Card = { az: number; el: number; hw: number; hh: number; L: [number, number, number] };
const D = Math.PI / 180;
const CARDS: Card[] = [
  { az: 90 * D, el: 34 * D, hw: 28 * D, hh: 3.5 * D, L: [4, 4.2, 4.5] },    // long strip high on one side wall
  { az: -90 * D, el: 34 * D, hw: 28 * D, hh: 3.5 * D, L: [4, 4.2, 4.5] },   // and the other
  { az: 150 * D, el: 12 * D, hw: 3.5 * D, hh: 18 * D, L: [1.5, 1.6, 1.8] }, // tall secondary cards
  { az: -150 * D, el: 12 * D, hw: 3.5 * D, hh: 18 * D, L: [1.5, 1.6, 1.8] },
  { az: 30 * D, el: 8 * D, hw: 3 * D, hh: 14 * D, L: [1.2, 1.3, 1.5] },
  { az: -30 * D, el: 8 * D, hw: 3 * D, hh: 14 * D, L: [1.2, 1.3, 1.5] },
  { az: -120 * D, el: -4 * D, hw: 18 * D, hh: 5 * D, L: [0.32, 0.17, 0.05] }, // faint warm glow low on one side
];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

let cached: THREE.DataTexture | null = null;
export function hallEnv(): THREE.DataTexture {
  if (cached) return cached;
  const W = 512, H = 256, data = new Uint16Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const el = ((y + 0.5) / H - 0.5) * Math.PI;
    for (let x = 0; x < W; x++) {
      const az = ((x + 0.5) / W - 0.5) * 2 * Math.PI;
      // base: dark floor, dim walls around the horizon, darker vault
      let r = 0.015, g = 0.018, b = 0.024;
      const wall = Math.exp(-Math.pow(el / (22 * D), 2)) * 0.05;
      r += wall * 0.85; g += wall * 0.95; b += wall * 1.1;
      // zenith skylight: soft-edged disc ~7° radius
      const fromZenith = Math.PI / 2 - el;
      const sky = 1 - smooth(6 * D, 8 * D, fromZenith);
      r += sky * 14; g += sky * 15.5; b += sky * 17;
      for (const c of CARDS) {
        const du = Math.abs(wrap(az - c.az)) * Math.cos(el), dv = Math.abs(el - c.el);
        const k = (1 - smooth(c.hw * 0.85, c.hw, du)) * (1 - smooth(c.hh * 0.8, c.hh, dv));
        r += k * c.L[0]; g += k * c.L[1]; b += k * c.L[2];
      }
      const o = (y * W + x) * 4;
      data[o] = THREE.DataUtils.toHalfFloat(r); data[o + 1] = THREE.DataUtils.toHalfFloat(g); data[o + 2] = THREE.DataUtils.toHalfFloat(b); data[o + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  cached = t; return t;
}
