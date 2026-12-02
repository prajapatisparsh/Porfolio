// Fixed camera presets. Every comparison still renders from one of these, so rounds stay comparable.
export type Shot = { id: string; pos: [number, number, number]; target: [number, number, number]; fov: number; exhibit: number; shift?: number; state?: string };

export const SHOTS: Record<string, Shot> = {
  S01: { id: "S01", pos: [0, 1.5, 8.8], target: [0, 1.6, 0], fov: 56, exhibit: 0, shift: 0.055 },
  // S00: the empty hall (Astra review 5: match the environment before the exhibits). Same camera as S01.
  S00: { id: "S00", pos: [0, 1.5, 8.8], target: [0, 1.6, 0], fov: 56, exhibit: -1, shift: 0.055 },
  S02: { id: "S02", pos: [-0.35, 1.0, 8.8], target: [-0.35, 1.0, 0], fov: 46, exhibit: 1, shift: 0.21 },
  S03: { id: "S03", pos: [0.5, 0.7, 7.1], target: [0.3, 1.55, 0.8], fov: 54, exhibit: 0, shift: 0.1, state: "tampered" },
  S07: { id: "S07", pos: [0.0, 3.4, 0.9], target: [0, -9, 0], fov: 62, exhibit: -1, state: "open" },
  S04: { id: "S04", pos: [-5.5, 1.2, 6.5], target: [-3.0, 1.2, -4.0], fov: 62, exhibit: 2, shift: 0.114 },
};

export const HALL = { radius: 9.5, wallHeight: 3.3, top: 5.8, oculus: 1.4 };
// r28 barrel vault (calibrated against the target's projected landmarks from the S01 camera)
export const VAULT = { halfW: 6, spring: 2.6, crown: 6.4, p: 2.3, zBack: -11.5, zFront: 10.6, ribs: [1.13, -1.82, -8.9], sky: { z: -1.5, rx: 1.65, rz: 1.1 } };
