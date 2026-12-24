/**
 * The camera over the editor canvas. It looks straight down on it, except in the first second, when the canvas leans back and its
 * middle bulges towards the lens. Points of the canvas are in units of the frames that lie on it.
 */
import { clamp } from "../engine/ease.ts";
import type { Plane, Vec2 } from "../engine/geometry.ts";
import type { Command, Shape } from "../engine/shape.ts";
import { HEIGHT, WIDTH } from "../engine/stage.ts";

export interface LensPose {
  /** Where the canvas's origin would be on screen without tilt and bulge, and the size of its unit in film pixels. */
  x: number;
  y: number;
  zoom: number;
  /** How far the canvas leans back, in degrees. */
  pitch: number;
  /** Strength of the bulge: 0 is flat. */
  bulge: number;
}

/** Distance from the eye to the canvas, in film pixels. */
const EYE = 2310;
/** What the bulge swells from, and the reach it is measured in. */
const SWELL = { x: 976, y: 367, reach: 1000 };
/** The rim of the bulge, where it would turn over. */
const RIM = 0.97;
/** What comes closer to the eye than this share of the way is kept from passing it. */
const NEAREST = 0.1;
/** Longest straight piece of a bent outline, in film pixels. */
const PIECE = 40;
const STEP = 0.5;

export class Lens {
  readonly pose: LensPose;
  readonly #sin: number;
  readonly #cos: number;

  constructor(pose: LensPose) {
    this.pose = pose;
    const pitch = (pose.pitch * Math.PI) / 180;
    this.#sin = Math.sin(pitch) / EYE;
    this.#cos = Math.cos(pitch);
  }

  /** Where a point of the canvas lands on screen. */
  point(u: number, v: number): Vec2 {
    const { x, y, zoom, bulge } = this.pose;
    const [cx, cy] = [WIDTH / 2, HEIGHT / 2];
    const down = y + v * zoom - cy;
    const near = Math.max(NEAREST, 1 - down * this.#sin);
    const [px, py] = [cx + (x + u * zoom - cx) / near, cy + (down * this.#cos) / near];
    if (bulge <= 0) return [px, py];
    const [dx, dy] = [px - SWELL.x, py - SWELL.y];
    const swell = Math.sqrt(1 - clamp((bulge * (dx * dx + dy * dy)) / SWELL.reach ** 2, 0, RIM));
    return [SWELL.x + dx / swell, SWELL.y + dy / swell];
  }

  /** The flat plane that touches the bent canvas at a point: small things near it can be drawn as if nothing were bent. */
  near(u: number, v: number): Plane {
    const [x, y] = this.point(u, v);
    const [ax, ay] = this.point(u + STEP, v);
    const [bx, by] = this.point(u, v + STEP);
    const [a, b, c, d] = [(ax - x) / STEP, (ay - y) / STEP, (bx - x) / STEP, (by - y) / STEP];
    return [a, c, x - a * u - c * v, b, d, y - b * u - d * v, 0, 0, 1];
  }

  /** Film pixels per unit of the canvas around a point. */
  scale(u: number, v: number): number {
    const [a, c, , b, d] = this.near(u, v);
    return Math.sqrt(Math.abs(a * d - b * c));
  }

  /** An outline on the canvas as it looks on screen. */
  bent(shape: Shape): Shape {
    const out: Command[] = [];
    let from: Vec2 = [0, 0];
    let start: Vec2 = from;
    for (const c of shape) {
      if (c[0] === "M") {
        out.push(["M", ...this.point(c[1], c[2])]);
        start = from = [c[1], c[2]];
      } else if (c[0] === "L" || c[0] === "Z") {
        const to = c[0] === "L" ? ([c[1], c[2]] as const) : start;
        const pieces = Math.max(1, Math.ceil((Math.hypot(to[0] - from[0], to[1] - from[1]) * this.pose.zoom) / PIECE));
        for (let i = 1; i <= pieces; i++) {
          out.push(["L", ...this.point(from[0] + ((to[0] - from[0]) * i) / pieces, from[1] + ((to[1] - from[1]) * i) / pieces)]);
        }
        if (c[0] === "Z") out.push(["Z"]);
        from = to;
      } else {
        // Curves only round small corners here, so bending their handles is enough.
        const bent = [];
        for (let i = 1; i < c.length; i += 2) bent.push(...this.point(c[i] as number, c[i + 1] as number));
        out.push([c[0], ...bent] as unknown as Command);
        from = c.slice(-2) as unknown as Vec2;
      }
    }
    return out;
  }
}
