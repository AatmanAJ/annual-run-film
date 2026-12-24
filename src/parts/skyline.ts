/**
 * Houses seen from the air at night: flat roofs, moonlit, over dark walls. A house is written down by the outline of its roof as it looks
 * in the picture; the view works out where it stands on the ground, and the walls are what lies between the two outlines.
 */
import type { Vec2 } from "../engine/geometry.ts";
import { seeded } from "../engine/random.ts";
import { bounds, ellipse, polygon, polyline, rect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { curve, pointsOf } from "./curve.ts";

/** A camera in the air, told by the two things it leaves in the picture. */
export interface AirView {
  /** The point right under the camera, where all upright lines meet. */
  nadir: Vec2;
  /** Where the ground would meet the sky if it went on for ever. */
  horizon: number;
}

/** Outlines are written as "x y, x y, ...". The height is in thousandths of the camera's own height over the ground. */
export interface House {
  roof: string;
  height: number;
  /** Courtyards: their outlines at roof level. */
  yards?: readonly string[];
}

export interface HouseInk {
  roof: string;
  /** Walls that face left and down, and walls that face right or stand round a yard. */
  wall: string;
  shade: string;
  /** The floor of a yard. */
  yard: string;
  /** The hair line that parts a roof from the walls. */
  ridge: string;
}

/** Where a point of a roof would be if the house had no height. */
function footOf([x, y]: Vec2, height: number, { nadir, horizon }: AirView): Vec2 {
  const lift = height / 1000;
  const depth = (y - horizon) / (nadir[1] - horizon);
  const near = (lift * depth) / (1 - lift * (1 - depth));
  return [x + (nadir[0] - x) * near, y + (nadir[1] - y) * near];
}

export function drawHouse(stage: Stage, view: AirView, { roof, height, yards = [] }: House, ink: HouseInk): void {
  const outline = pointsOf(roof);
  drawWalls(stage, view, outline, height, ink);
  stage.fill(polygon(outline), ink.roof);
  stage.clipped(polygon(outline), () => drawClutter(stage, outline, ink));
  stage.stroke(polygon(outline), 0.5, ink.ridge, { alpha: 0.5 });
  for (const yard of yards) {
    const rim = pointsOf(yard);
    stage.clipped(polygon(rim), () => {
      stage.fill(polygon(rim), ink.yard);
      drawWalls(stage, view, rim, height, { ...ink, wall: ink.shade });
    });
  }
}

/** One small thing stands on every so many square units of roof. */
const CLUTTER = 1100;

/** Stairheads, chimneys and steps from one roof to the next: small dark walls, some with a light top. */
function drawClutter(stage: Stage, outline: readonly Vec2[], ink: HouseInk): void {
  const [left, top, right, bottom] = bounds(polygon(outline));
  const random = seeded(Math.round(left * 31 + bottom));
  for (let i = 0; i < ((right - left) * (bottom - top)) / CLUTTER; i++) {
    const [x, y, w, h] = [left + random() * (right - left), top + random() * (bottom - top), 4 + random() * 17, 1.5 + random() * 5];
    stage.fill(rect(x, y, w, h), ink.shade, 0.12 + 0.35 * random());
    if (i % 3 === 0) stage.fill(rect(x, y - h, w, h), "#6a6c84", 0.12);
  }
}

/** One face under every edge of the outline. Those that face away are covered by the roof, or lie outside the yard. */
function drawWalls(stage: Stage, view: AirView, outline: readonly Vec2[], height: number, ink: HouseInk): void {
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    const steep = Math.abs(b[1] - a[1]) > 1.2 * Math.abs(b[0] - a[0]);
    const face = polygon([a, b, footOf(b, height, view), footOf(a, height, view)]);
    stage.fill(face, steep ? ink.shade : ink.wall);
    stage.stroke(face, 0.4, steep ? ink.shade : ink.wall);
  });
}

/** Lines on the ground: width, colour, and "x y, x y, ..." through which they run. */
export type Road = readonly [width: number, color: string, line: string];

export function drawRoads(stage: Stage, roads: readonly Road[]): void {
  for (const [width, color, line] of roads) stage.stroke(curve(pointsOf(line)), width, color);
}

/** Seams across the roofs: lines so faint that they only keep the roofs from looking empty. */
export function drawSeams(stage: Stage, seams: readonly string[], color: string): void {
  for (const seam of seams) stage.stroke(polyline(pointsOf(seam)), 0.7, color, { alpha: 0.55 });
}

/** How many bunches of leaves make a crown, and where its shadow falls on the ground, in radii of the crown. */
const LEAVES = 16;
const SHADOW = { dx: 0.35, dy: 0.95, width: 1.1, height: 0.45, alpha: 0.35 };

/** Trees from the air: a dark crown with a ragged edge that catches a little light on top. Written as "x y radius, ...". */
export function drawTrees(stage: Stage, trees: string, { dark, light }: { dark: string; light: string }): void {
  const random = seeded(trees.length);
  const crowns = pointsOf(trees) as unknown as ReadonlyArray<readonly [number, number, number]>;
  for (const [x, y, r] of crowns) stage.fill(ellipse(x + SHADOW.dx * r, y + SHADOW.dy * r, SHADOW.width * r, SHADOW.height * r), dark, SHADOW.alpha);
  for (const [x, y, r] of crowns) {
    stage.fill(ellipse(x, y, r * 0.86, r * 0.8), dark, 0.94);
    for (let i = 0; i < LEAVES; i++) {
      const turn = ((i + random()) / LEAVES) * 2 * Math.PI;
      const out = r * (0.62 + 0.25 * random());
      stage.fill(ellipse(x + Math.cos(turn) * out, y + Math.sin(turn) * out, r * (0.18 + 0.2 * random())), dark, 0.9);
    }
    for (let i = 0; i < 5; i++) stage.fill(ellipse(x + (random() - 0.6) * r, y - random() * 0.7 * r, r * 0.28, r * 0.2), light, 0.28);
  }
}
