// Fixed camera presets. Every comparison still renders from one of these, so rounds stay comparable.
export type Shot = { id: string; pos: [number, number, number]; target: [number, number, number]; fov: number; exhibit: number; shift?: number; state?: string };

export const SHOTS: Record<string, Shot> = {
  S01: { id: "S01", pos: [0, 1.5, 8.8], target: [0, 1.6, 0], fov: 56, exhibit: 0, shift: 0.055 },
  S02: { id: "S02", pos: [0, 1.25, 9.6], target: [0, 1.9, 0], fov: 52, exhibit: 1 },
  S03: { id: "S03", pos: [-0.6, 0.55, 7.2], target: [0, 2.0, 0.6], fov: 50, exhibit: 0, state: "tampered" },
  S04: { id: "S04", pos: [-3.2, 0.9, 8.6], target: [1.5, 2.3, 0], fov: 50, exhibit: 2 },
};

export const HALL = { radius: 9.5, wallHeight: 4.4, top: 5.65, oculus: 1.15 };
