/** How the inspector's words come in: letter after letter fades up out of a blur and slides into its place. */
import { progress } from "../engine/ease.ts";
import type { Letter } from "../engine/stage.ts";

export interface Settling {
  /** The frame the first letter appears. */
  start: number;
  /** Frames between one letter and the next. */
  per: number;
  /** How many letters the line has. */
  count: number;
  /** The end of the line that comes first. */
  from?: "left" | "right";
  /** How far from its place a letter starts, in the line's units. */
  slide: number;
}

/** Frames a letter needs to be fully there; it comes up quickly and sharpens slowly. */
const FADE = 18;
const RISE = 0.25;
/** Blur of a letter that has only just appeared, in film pixels, and how it falls off. */
const BLUR = 6;
const SHARPEN = 2.3;
/** Frames in which a letter's distance from its place shrinks to a third. */
const EASE = 3;

/** For the `letter` option of `Stage.text`; nothing once the whole line is at rest. */
export function settling(time: number, { start, per, count, from = "left", slide }: Settling): ((index: number) => Letter) | undefined {
  if (time > start + per * count + FADE) return undefined;
  return (index) => {
    const age = time - start - per * (from === "left" ? index : count - 1 - index);
    const shown = progress(age, 0, FADE);
    return { alpha: shown ** RISE, blur: BLUR * (1 - shown) ** SHARPEN, dx: slide * Math.exp(-Math.max(0, age) / EASE) };
  };
}
