/** How the pieces of a finished screen take their places: each one drifts in, faint and out of focus, and comes to rest. */
import { bezier, progress } from "../engine/ease.ts";
import type { Stage } from "../engine/stage.ts";

/** How a piece stands off from its place while it comes in. */
export interface Pose {
  alpha: number;
  /** How far below its place it is, in the units of the screen. */
  dy: number;
  /** In film pixels. */
  blur: number;
}

/**
 * A piece's first film frame; the frames until it is opaque and until it has reached its place; how far below its place it starts, in
 * the units of the screen (negative: above it); and how soft it is at first, in film pixels.
 */
export type Entrance = readonly [start: number, fade: number, drift: number, drop: number, blur: number];
export type Entrances<Piece extends string> = Readonly<Record<Piece, Entrance>>;

/** Tells where every piece of a screen is at the moment. */
export type Poses<Piece extends string> = (piece: Piece) => Pose;

const glide = bezier(0.38, 0.33, 0.1, 0.87);

function entering(time: number, [start, fade, drift, drop, blur]: Entrance): Pose {
  const away = 1 - glide(progress(time, start, start + drift));
  return { alpha: glide(progress(time, start, start + fade)), dy: drop * away, blur: blur * away };
}

export const poses = <Piece extends string>(time: number, entrances: Entrances<Piece>): Poses<Piece> =>
  (piece) => entering(time, entrances[piece]);

/** Draws a piece where its pose puts it. */
export function settle(stage: Stage, { alpha, dy, blur }: Pose, draw: () => void): void {
  if (alpha <= 0) return;
  const moved = () => (dy === 0 ? draw() : stage.at(0, dy, 1, draw));
  if (alpha >= 1 && blur < 0.15) moved();
  else stage.layer({ alpha, blur, detail: blur > 2 ? 0.5 : 1 }, moved);
}

/** The first film frame of something and the frames it takes. */
export type Span = readonly [start: number, frames: number];

/** Cards open at once almost to their full size, then slowly the rest; the first one sets out more gently than the two after it. */
const FIRST_CARD = bezier(0.218, 0.319, 0.091, 1.068);
const LATER_CARD = bezier(0.15, 0.27, 0.01, 1.08);

/** How far a card has opened, from 0 to 1. */
export const opening = (time: number, [start, frames]: Span, first = false): number =>
  (first ? FIRST_CARD : LATER_CARD)(progress(time, start, start + frames));

const GROWING = bezier(0, 0.54, 0.5, 1.06);

/** How far a button has grown out of its middle, from 0 to 1. */
export const grown = (time: number, [start, frames]: Span): number => GROWING(progress(time, start, start + frames));

const WIDENING = bezier(0.15, 0.37, 0.3, 0.99);

/** The same for the first phone's button, which only gets wider. */
export const widened = (time: number, [start, frames]: Span): number => WIDENING(progress(time, start, start + frames));

const FALLING = bezier(0.17, 0.38, 0.18, 0.92);

/** How far above its place something still is that drops in from the given height. */
export const falling = (time: number, [start, frames]: Span, height: number): number =>
  height * (1 - FALLING(progress(time, start, start + frames)));
