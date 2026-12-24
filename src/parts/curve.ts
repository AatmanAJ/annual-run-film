/** Smooth lines through given points, for everything that is drawn after the look of a road or a lane. */
import type { Vec2 } from "../engine/geometry.ts";
import type { Command, Shape } from "../engine/shape.ts";

/** Reads "x y, x y, ..." as points. */
export const pointsOf = (line: string): Vec2[] => line.split(",").map((pair) => pair.trim().split(/\s+/).map(Number) as unknown as Vec2);

/** An open line that passes through every point without a corner (Catmull-Rom). */
export function curve(points: readonly Vec2[]): Shape {
  const last = points.length - 1;
  const out: Command[] = [["M", ...points[0]]];
  for (let i = 0; i < last; i++) {
    const [before, from, to, after] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(last, i + 2)]];
    out.push(["C", from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6,
      to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6, ...to]);
  }
  return out;
}
