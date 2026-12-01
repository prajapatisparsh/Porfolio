// Fixed camera presets. Every comparison still renders from one of these, so rounds stay comparable.
export type Shot = { id: string; pos: [number, number, number]; target: [number, number, number]; fov: number; exhibit: number; shift?: number; state?: string };

export const SHOTS: Record<string, Shot> = {
  S01: { id: "S01", pos: [0, 1.5, 8.8], target: [0, 1.6, 0], fov: 56, exhibit: 0, shift: 0.055 },
  S02: { id: "S02", pos: [0.25, 1.3, 7.4], target: [0.25, 1.3, 0], fov: 56, exhibit: 1, shift: 0.16 },
  S03: { id: "S03", pos: [0.4, 0.75, 6.4], target: [0.3, 1.55, 0.8], fov: 54, exhibit: 0, shift: 0.08, state: "tampered" },
  S07: { id: "S07", pos: [0.0, 3.4, 0.9], target: [0, -9, 0], fov: 62, exhibit: -1, state: "open" },
  S04: { id: "S04", pos: [-3.6, 1.05, 7.1], target: [1.8, 1.55, -1.2], fov: 58, exhibit: 2, shift: 0.12 },
};

export const HALL = { radius: 9.5, wallHeight: 4.4, top: 5.65, oculus: 0.98 };
