// The hall floor in perspective. At rest every grid line projects to a straight line, so the
// resting floor is a small static SVG; fx.ts draws the same grid on a canvas only while it ripples.
export const FLOOR = { hz: 0.3, zMin: 1, zMax: 14, zStep: 0.5, xMax: 8, xStep: 0.5, zNear: 0.75 };

export const floorAlpha = (z: number) => 0.16 / Math.max(1, z * 0.55);

/** Resting floor as SVG path strings for a w×h box: [d, alpha] per depth line, plus one path for the rails. */
export function floorPaths(w: number, h: number) {
  const hz = h * FLOOR.hz;
  const P = (x: number, z: number) => { const zz = Math.max(0.6, z); return [w / 2 + (x / zz) * w * 0.5, hz + (h - hz) / zz]; };
  const f = (n: number) => n.toFixed(1);
  const rows: [string, number][] = [];
  for (let z = FLOOR.zMin; z < FLOOR.zMax; z += FLOOR.zStep) {
    const [x0, y] = P(-FLOOR.xMax, z), [x1] = P(FLOOR.xMax, z);
    rows.push([`M${f(x0)} ${f(y)}H${f(x1)}`, floorAlpha(z)]);
  }
  let rails = "";
  for (let x = -FLOOR.xMax; x <= FLOOR.xMax; x += FLOOR.xStep) {
    const [a, b] = P(x, FLOOR.zNear), [c, d] = P(x, FLOOR.zMax);
    rails += `M${f(a)} ${f(b)}L${f(c)} ${f(d)}`;
  }
  return { rows, rails };
}
