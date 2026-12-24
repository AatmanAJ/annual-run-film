/**
 * Outlines as data. A `Shape` is a list of path commands in its own flat coordinates (y down); the
 * stage decides where, and in what perspective, it lands. Icons come in as SVG path strings.
 */
import type { Vec2 } from "./geometry.ts";

export type Command =
  | readonly ["M" | "L", number, number]
  | readonly ["Q", number, number, number, number]
  | readonly ["C", number, number, number, number, number, number]
  | readonly ["Z"];
export type Shape = readonly Command[];

/** Distance of a cubic's handles that makes a quarter circle, as a share of the radius. */
const QUARTER = 0.5523;

export const rect = (x: number, y: number, w: number, h: number): Shape => polygon([
  [x, y], [x + w, y], [x + w, y + h], [x, y + h],
]);

/** Corner radii: one for all, or top left, top right, bottom right, bottom left. */
export type Radii = number | readonly [number, number, number, number];

export function roundRect(x: number, y: number, w: number, h: number, radii: Radii): Shape {
  const limit = Math.min(w, h) / 2;
  const [tl, tr, br, bl] = (typeof radii === "number" ? [radii, radii, radii, radii] : radii)
    .map((r) => Math.max(0, Math.min(r, limit)));
  const k = 1 - QUARTER;
  const [r, b] = [x + w, y + h];
  return [
    ["M", x + tl, y], ["L", r - tr, y], ["C", r - tr * k, y, r, y + tr * k, r, y + tr],
    ["L", r, b - br], ["C", r, b - br * k, r - br * k, b, r - br, b],
    ["L", x + bl, b], ["C", x + bl * k, b, x, b - bl * k, x, b - bl],
    ["L", x, y + tl], ["C", x, y + tl * k, x + tl * k, y, x + tl, y], ["Z"],
  ];
}

export function ellipse(cx: number, cy: number, rx: number, ry = rx): Shape {
  const [kx, ky] = [rx * QUARTER, ry * QUARTER];
  return [
    ["M", cx + rx, cy],
    ["C", cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry],
    ["C", cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy],
    ["C", cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry],
    ["C", cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy],
    ["Z"],
  ];
}

export const polyline = (points: readonly Vec2[]): Shape =>
  points.map(([x, y], i): Command => [i ? "L" : "M", x, y]);

export const polygon = (points: readonly Vec2[]): Shape => [...polyline(points), ["Z"]];

/** A polygon whose corners are rounded by the given radii (one for all, or one per corner). */
export function roundedPolygon(points: readonly Vec2[], radii: number | readonly number[]): Shape {
  const n = points.length;
  return [...points.flatMap((corner, i): Command[] => {
    const radius = typeof radii === "number" ? radii : radii[i];
    const [before, after] = [points[(i + n - 1) % n], points[(i + 1) % n]].map((p): Vec2 => {
      const [dx, dy] = [p[0] - corner[0], p[1] - corner[1]];
      const length = Math.hypot(dx, dy);
      return [dx / length, dy / length];
    });
    const half = Math.acos(before[0] * after[0] + before[1] * after[1]) / 2;
    const run = radius / Math.tan(half);
    const handle = run - (4 / 3) * Math.tan((Math.PI - 2 * half) / 4) * radius;
    const along = (d: Vec2, k: number): Vec2 => [corner[0] + d[0] * k, corner[1] + d[1] * k];
    return [
      [i ? "L" : "M", ...along(before, run)],
      ["C", ...along(before, handle), ...along(after, handle), ...along(after, run)],
    ];
  }), ["Z"]];
}

/** Rounds the corners where two straight lines meet, by `reach` along each of them. Curves keep their ends. */
export function softened(shape: Shape, reach: number): Shape {
  return contours(shape).flatMap((contour) => {
    const steps = contour.filter((c) => c[0] !== "Z");
    // The closing line, if there is one, made explicit.
    const start = steps[0].slice(1) as unknown as Vec2;
    const ends = steps.map((c) => c.slice(-2) as unknown as Vec2);
    const last = ends[ends.length - 1];
    if (last[0] !== start[0] || last[1] !== start[1]) {
      steps.push(["L", ...start]);
      ends.push(start);
    }
    const lines = steps.slice(1);
    const corners = ends.slice(1);
    const n = lines.length;
    const out: Command[] = [];
    lines.forEach((line, i) => {
      const [from, corner, to] = [corners[(i + n - 1) % n], corners[i], corners[(i + 1) % n]];
      const sharp = line[0] === "L" && lines[(i + 1) % n][0] === "L";
      if (!sharp) return void out.push(line);
      const near = (p: Vec2): Vec2 => {
        const k = Math.min(0.5, reach / Math.hypot(p[0] - corner[0], p[1] - corner[1]));
        return [corner[0] + (p[0] - corner[0]) * k, corner[1] + (p[1] - corner[1]) * k];
      };
      out.push(["L", ...near(from)], ["Q", ...corner, ...near(to)]);
    });
    const end = out[out.length - 1].slice(-2) as unknown as Vec2;
    return [["M", ...end] as Command, ...out, ["Z"] as Command];
  });
}

/** Splits a shape into its closed contours. */
function contours(shape: Shape): Command[][] {
  const out: Command[][] = [];
  for (const c of shape) {
    if (c[0] === "M") out.push([]);
    out[out.length - 1].push(c);
  }
  return out;
}

/** Moves and scales a shape's points. */
export const placed = (shape: Shape, x: number, y: number, sx = 1, sy = sx): Shape =>
  shape.map((c) => [c[0], ...c.slice(1).map((v, i) => (i % 2 ? y + (v as number) * sy : x + (v as number) * sx))] as unknown as Command);

/** The smallest box around the shape's points and handles, as [left, top, right, bottom]. */
export function bounds(shape: Shape): [number, number, number, number] {
  const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const c of shape) {
    for (let i = 1; i < c.length; i += 2) {
      const [x, y] = [c[i] as number, c[i + 1] as number];
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
  }
  return box;
}

const ARGUMENTS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** Reads an SVG path string. */
export function svg(d: string): Shape {
  const out: Command[] = [];
  let [x, y, startX, startY] = [0, 0, 0, 0];
  let handle: Vec2 | undefined;
  for (const [, letter, tail] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const kind = letter.toUpperCase();
    const count = ARGUMENTS[kind];
    if (count === undefined) throw new Error(`unknown path command "${letter}"`);
    const numbers = numbersIn(kind, tail);
    for (let i = 0; i === 0 || i < numbers.length; i += count || 1) {
      const a = numbers.slice(i, i + count);
      const relative = letter !== kind;
      const px = (v: number) => (relative ? x + v : v);
      const py = (v: number) => (relative ? y + v : v);
      let next: Vec2 | undefined;
      let lastHandle: Vec2 | undefined;
      switch (kind) {
        case "M": case "L": {
          next = [px(a[0]), py(a[1])];
          out.push([kind === "M" && i === 0 ? "M" : "L", ...next]);
          if (kind === "M" && i === 0) [startX, startY] = next;
          break;
        }
        case "H": out.push(["L", ...(next = [px(a[0]), y])]); break;
        case "V": out.push(["L", ...(next = [x, py(a[0])])]); break;
        case "C": case "S": {
          const mirrored: Vec2 = handle ? [2 * x - handle[0], 2 * y - handle[1]] : [x, y];
          const first: Vec2 = kind === "C" ? [px(a[0]), py(a[1])] : mirrored;
          const rest = kind === "C" ? a.slice(2) : a;
          lastHandle = [px(rest[0]), py(rest[1])];
          next = [px(rest[2]), py(rest[3])];
          out.push(["C", ...first, ...lastHandle, ...next]);
          break;
        }
        case "Q": case "T": {
          const mirrored: Vec2 = handle ? [2 * x - handle[0], 2 * y - handle[1]] : [x, y];
          lastHandle = kind === "Q" ? [px(a[0]), py(a[1])] : mirrored;
          next = kind === "Q" ? [px(a[2]), py(a[3])] : [px(a[0]), py(a[1])];
          out.push(["Q", ...lastHandle, ...next]);
          break;
        }
        case "A":
          next = [px(a[5]), py(a[6])];
          out.push(...arc([x, y], next, a[0], a[1], a[2], a[3] !== 0, a[4] !== 0));
          break;
        default:
          out.push(["Z"]);
          next = [startX, startY];
      }
      [x, y] = next;
      handle = lastHandle;
    }
  }
  return out;
}

/** Splits a command's arguments. An arc's two flags may be written without separators. */
function numbersIn(kind: string, text: string): number[] {
  const number = "[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[-+]?\\d+)?";
  if (kind !== "A") return (text.match(new RegExp(number, "gi")) ?? []).map(Number);
  const gap = "[\\s,]*";
  const one = new RegExp([number, number, number, "[01]", "[01]", number, number].map((n) => `(${n})`).join(gap), "gi");
  return [...text.matchAll(one)].flatMap((m) => m.slice(1).map(Number));
}

/** An SVG elliptical arc as cubics (SVG 1.1, appendix F.6). */
function arc(from: Vec2, to: Vec2, rx: number, ry: number, degrees: number, large: boolean, sweep: boolean): Command[] {
  const phi = (degrees * Math.PI) / 180;
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)];
  const [dx, dy] = [(from[0] - to[0]) / 2, (from[1] - to[1]) / 2];
  const [ux, uy] = [cos * dx + sin * dy, -sin * dx + cos * dy];
  const stretch = Math.max(1, Math.sqrt((ux / rx) ** 2 + (uy / ry) ** 2));
  const [a, b] = [rx * stretch, ry * stretch];
  const square = (a * b) ** 2 / ((a * uy) ** 2 + (b * ux) ** 2) - 1;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, square));
  const [vx, vy] = [(k * a * uy) / b, (-k * b * ux) / a];
  const centre: Vec2 = [cos * vx - sin * vy + (from[0] + to[0]) / 2, sin * vx + cos * vy + (from[1] + to[1]) / 2];
  const start = Math.atan2((uy - vy) / b, (ux - vx) / a);
  let turn = Math.atan2((-uy - vy) / b, (-ux - vx) / a) - start;
  if (sweep && turn < 0) turn += 2 * Math.PI;
  if (!sweep && turn > 0) turn -= 2 * Math.PI;
  const steps = Math.max(1, Math.ceil(Math.abs(turn) / (Math.PI / 2) - 1e-6));
  const reach = (4 / 3) * Math.tan(turn / steps / 4);
  const at = (x: number, y: number): Vec2 => [centre[0] + cos * a * x - sin * b * y, centre[1] + sin * a * x + cos * b * y];
  return Array.from({ length: steps }, (_, i): Command => {
    const [t0, t1] = [start + (turn * i) / steps, start + (turn * (i + 1)) / steps];
    return ["C",
      ...at(Math.cos(t0) - reach * Math.sin(t0), Math.sin(t0) + reach * Math.cos(t0)),
      ...at(Math.cos(t1) + reach * Math.sin(t1), Math.sin(t1) - reach * Math.cos(t1)),
      ...(i === steps - 1 ? to : at(Math.cos(t1), Math.sin(t1)))];
  });
}
