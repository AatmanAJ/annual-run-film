/** How the agent builds a design in place: pieces fade up into position, words come letter by letter, bars open from their middle. */
import { progress } from "../engine/ease.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { arriving } from "./arrival.ts";

/** For the `time` of a drawing that is finished. */
export const DONE = Number.MAX_SAFE_INTEGER;

/** How something arrives: its first frame, the frames it needs, and how hard it brakes (3 if not given). */
export type Span = readonly [from: number, take: number, brake?: number];

/** How far something has come, from 0 to 1. */
export const arrived = (time: number, [from, take, brake = 3]: Span): number => 1 - (1 - progress(time, from, from + take)) ** brake;

/** A piece that fades up while it moves into place. */
export interface Entrance {
  span: Span;
  /** Where it starts, from its place, in the design's units. */
  way?: readonly [x: number, y: number];
  /** Degrees it still has to turn back. */
  turn?: number;
}

/** Draws a piece with its origin at (x, y). */
export function appear(stage: Stage, time: number, x: number, y: number, { span, way = [0, 0], turn = 0 }: Entrance, draw: () => void): void {
  const p = arrived(time, span);
  if (p <= 0) return;
  const place = () => stage.at(x + way[0] * (1 - p), y + way[1] * (1 - p), 1, draw, turn * (1 - p));
  if (p < 1) stage.layer({ alpha: p }, place);
  else place();
}

/** A line of text that is written letter by letter. */
export interface Line {
  text: string;
  x: number;
  y: number;
  style: TextStyle;
  /** Its first letter's first frame, and the frames from one letter to the next. */
  from: number;
  per: number;
  /** The frames each letter needs. */
  take?: number;
  /** How far each letter rises, if not the usual way for its size. */
  drop?: number;
}

const LETTER_TAKE = 16.5;
/** How far a letter rises: further the larger it is. */
const letterDrop = (size: number): number => size * 0.36 - 3;

export function write(stage: Stage, time: number, { text, x, y, style, from, per, take = LETTER_TAKE, drop = letterDrop(style.size) }: Line): void {
  if (time <= from) return;
  const done = time > from + per * text.length + take;
  stage.text(text, x, y, done ? style : { ...style, letter: arriving(time, { start: from, per, take, drop }) });
}

const OVERSHOOT = { take: 18.5, by: 1.7 };
/** How far open a bar is that opens a tenth too far and then comes back. */
export function overshooting(time: number, from: number): number {
  const left = progress(time, from, from + OVERSHOOT.take) - 1;
  return 1 + (OVERSHOOT.by + 1) * left ** 3 + OVERSHOOT.by * left ** 2;
}
