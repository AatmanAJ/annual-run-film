/**
 * Mesh gradients: a grid of colours spread evenly over a rectangle, corner to corner, and blended smoothly in between.
 * This is how a design tool's soft multi-colour fills are described here.
 */
import { clamp } from "./ease.ts";
import type { Picture, Stage } from "./stage.ts";

export interface Mesh {
  readonly columns: number;
  readonly rows: number;
  /** Red, green and blue of every point, row by row. */
  readonly values: readonly number[];
}

/** Side of the picture a mesh is worked out on. It is smooth, so it can be small. */
const DETAIL = 96;

/** Reads a mesh written as one string of `rrggbb` colours per row. */
export function mesh(rows: readonly string[]): Mesh {
  const colors = rows.map((row) => row.trim().split(/\s+/));
  const columns = colors[0].length;
  if (colors.some((row) => row.length !== columns)) throw new Error("the rows of a mesh must be equally long");
  const values = colors.flat().flatMap((hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  return { columns, rows: rows.length, values };
}

/** Halfway stages between two meshes of the same size. */
export function blendMesh(a: Mesh, b: Mesh, t: number): Mesh {
  if (a.columns !== b.columns || a.rows !== b.rows) throw new Error("only meshes of one size can be blended");
  if (t <= 0) return a;
  if (t >= 1) return b;
  return { ...a, values: a.values.map((v, i) => v + (b.values[i] - v) * t) };
}

const pictures = new WeakMap<Mesh, Picture>();

/** Fills a rectangle of the current plane, which must be flat. Clip to a shape for anything else. */
export function drawMesh(stage: Stage, source: Mesh, x: number, y: number, w: number, h: number, alpha = 1): void {
  let picture = pictures.get(source);
  if (!picture) pictures.set(source, (picture = stage.picture(DETAIL, DETAIL, (sheet) => paint(sheet.ctx, source))));
  // The outer half pixel is left out, so that the colours of the corners lie on the corners.
  stage.clippedImage(picture, 0.5, 0.5, DETAIL - 1, DETAIL - 1, x, y, w, h, alpha);
}

function paint(ctx: CanvasRenderingContext2D, { columns, rows, values }: Mesh): void {
  const image = ctx.createImageData(DETAIL, DETAIL);
  const across = weights(columns);
  const down = weights(rows);
  for (let y = 0; y < DETAIL; y++) {
    for (let x = 0; x < DETAIL; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (const [row, v] of down[y]) for (const [column, u] of across[x]) sum += v * u * values[(row * columns + column) * 3 + c];
        image.data[(y * DETAIL + x) * 4 + c] = Math.round(clamp(sum, 0, 255));
      }
      image.data[(y * DETAIL + x) * 4 + 3] = 255;
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.putImageData(image, 0, 0);
}

/** For each pixel, the four grid points it depends on and how much (Catmull-Rom). */
const weights = (points: number): Array<Array<readonly [index: number, weight: number]>> =>
  Array.from({ length: DETAIL }, (_, i) => {
    const at = (i / (DETAIL - 1)) * (points - 1);
    const first = Math.min(points - 2, Math.floor(at));
    const t = at - first;
    const w = [
      ((2 - t) * t - 1) * t / 2, ((3 * t - 5) * t * t + 2) / 2, ((4 - 3 * t) * t + 1) * t / 2, (t - 1) * t * t / 2,
    ];
    return w.map((weight, k) => [clamp(first + k - 1, 0, points - 1), weight] as const);
  });
