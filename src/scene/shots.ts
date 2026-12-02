// Fixed camera presets. Every comparison still renders from one of these, so rounds stay comparable.
export type Shot = { id: string; pos: [number, number, number]; target: [number, number, number]; fov: number; exhibit: number; shift?: number; state?: string };

export const SHOTS: Record<string, Shot> = {
  S01: { id: "S01", pos: [0, 1.4, 7.9], target: [0, 1.6, 0], fov: 60, exhibit: 0, shift: 0.05 },
  S02: { id: "S02", pos: [0.35, 1.0, 7.4], target: [0.35, 1.0, 0], fov: 56, exhibit: 1, shift: 0.25 },
  S03: { id: "S03", pos: [0.5, 0.7, 7.1], target: [0.3, 1.55, 0.8], fov: 54, exhibit: 0, shift: 0.1, state: "tampered" },
  S07: { id: "S07", pos: [0.0, 3.4, 0.9], target: [0, -9, 0], fov: 62, exhibit: -1, state: "open" },
  S04: { id: "S04", pos: [-7.3, 0.9, 3.1], target: [0.16, 1.55, -1.59], fov: 64, exhibit: 2, shift: 0.16 },
};

export const HALL = { radius: 8.4, wallHeight: 4.2, top: 6.5, oculus: 1.0 };
