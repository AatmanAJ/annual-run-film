/** How the film's words come in: each letter rises a little and fades up, one after the other. */
import { easeOut, progress, type Ease } from "../engine/ease.ts";
import type { Letter } from "../engine/stage.ts";

export interface Arrival {
  /** The frame the first letter starts to move. */
  start: number;
  /** Frames between one letter and the next. */
  per: number;
  /** Frames one letter needs. */
  take: number;
  /** How far below the line a letter starts, in the line's units. */
  drop?: number;
  /** Blur of a letter that has only just appeared, in film pixels. */
  blur?: number;
  ease?: Ease;
}

/** For the `letter` option of `Stage.text`. */
export const arriving = (time: number, { start, per, take, drop = 0, blur = 0, ease = easeOut }: Arrival) => (index: number): Letter => {
  const begin = start + index * per;
  const p = ease(progress(time, begin, begin + take));
  return { alpha: p, dy: drop * (1 - p), blur: blur * (1 - p) };
};
