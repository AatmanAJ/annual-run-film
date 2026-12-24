/** "Wondering..." over the prompt window, large: the letters fall into place one by one, each out of a glow of its own colour. */
import { withAlpha } from "../engine/color.ts";
import { progress } from "../engine/ease.ts";
import { ellipse } from "../engine/shape.ts";
import type { Letter, Paint, Stage } from "../engine/stage.ts";
import { drawGhost } from "./ghost.ts";

const TEXT = "Wondering...";
/** Measures are in widths of the mark, from its middle: where the words start, their baseline and size. */
const WORDS = { x: 0.74, y: 0.354, size: 0.828, tracking: 0.062 };
const MARK_TINT: Paint = { from: [-50, 0], to: [50, 0], stops: [[0, "#d3d3ec"], [0.35, "#f2c9ea"], [0.7, "#f3cdea"], [1, "#f1dcee"]] };
/** Blue, violet and pink along the words, from the W to the last dot. */
const WORDS_TINT: Paint = {
  from: [WORDS.x, 0], to: [WORDS.x + 5.6, 0],
  stops: [
    [0.08, "#bfc6e6"], [0.2, "#bfc5e5"], [0.28, "#c5c3e5"], [0.38, "#d1c0e2"], [0.47, "#debde1"], [0.54, "#e5bae0"],
    [0.64, "#e6b9e0"], [0.73, "#e8bee1"], [0.83, "#eac5e1"], [1, "#eccbe3"],
  ],
};

/** First frame of the first letter and the frames between two; then the frames each part of a letter's arrival takes. */
const ARRIVAL = { start: 836.6, per: 3.13, fall: 26.2, focus: 30.9, fade: 6.9 };
/** A letter comes from this far above, in widths of the mark, and this much out of focus, in film pixels. */
const FROM = { above: 0.667, blur: 11.2 };
/** A letter is lit from a little before it arrives; the light swells and dies down again. */
const LIGHT = { early: 4.4, lasts: 39.2, blur: 10.4 };

/** The light is a soft disc behind each letter: where its middle is, how far it reaches, and its colour and strength. */
interface Disc {
  x: number;
  radius: number;
  color: string;
  alpha: number;
}
const disc = (radius: number, color: string, alpha: number, middles: readonly number[]): Disc[] => middles.map((x) => ({ x, radius, color, alpha }));
const DISCS: readonly Disc[] = [
  ...disc(2.6, "#a9b6e8", 0.125, [1.2, 1.86, 2.35]),
  ...disc(2.6, "#c9a5de", 0.059, [2.87]),
  ...disc(2.5, "#c9a5de", 0.059, [3.38]),
  ...disc(2.5, "#e39ad2", 0.051, [3.77, 4, 4.33, 4.85, 5.2, 5.4, 5.6]),
];
const FALLOFF = [1, 0.88, 0.6, 0.32, 0.13, 0.04, 0];

/** Draws the label with its mark centred on (x, y) and `size` wide, all in film pixels. */
export function drawComposerLabel(stage: Stage, time: number, x: number, y: number, size: number, mark: { alpha: number; blur: number }): void {
  const style = { font: "inter", size: WORDS.size, tracking: WORDS.tracking, color: WORDS_TINT } as const;
  const write = (letter: (index: number) => Letter) => stage.text(TEXT, WORDS.x, WORDS.y, { ...style, letter });
  stage.at(x, y, size, () => {
    stage.layer(mark, () => stage.at(0, 0, 0.01, () => drawGhost(stage, 0, 0, 100, MARK_TINT)));
    DISCS.forEach((disc, i) => drawDisc(stage, disc, 0.87 * above(time, i), lit(time, i)));
    stage.layer({ blur: LIGHT.blur, detail: 0.25 }, () => write((i) => ({ dy: above(time, i), alpha: lit(time, i) })));
    // A lit letter is twice as strong.
    write((i) => ({ ...arriving(time, i), alpha: arriving(time, i).alpha * lit(time, i) }));
    write((i) => arriving(time, i));
  });
}

const begin = (index: number): number => ARRIVAL.start + index * ARRIVAL.per;

/** How far letter `index` still is above its place, as a negative height. */
const above = (time: number, index: number): number => -FROM.above * (1 - progress(time, begin(index), begin(index) + ARRIVAL.fall)) ** 2.82;

function arriving(time: number, index: number): { dy: number; alpha: number; blur: number } {
  const from = begin(index);
  const alpha = 1 - (1 - progress(time, from, from + ARRIVAL.fade)) ** 1.5;
  const blur = FROM.blur * (1 - progress(time, from, from + ARRIVAL.focus) ** 1.37);
  return { dy: above(time, index), alpha, blur };
}

function lit(time: number, index: number): number {
  const from = begin(index) - LIGHT.early;
  const p = progress(time, from, from + LIGHT.lasts);
  return 4 * p * (1 - p);
}

function drawDisc(stage: Stage, { x, radius, color, alpha }: Disc, y: number, light: number): void {
  const paint: Paint = { centre: [0, 0], radius: 1, stops: FALLOFF.map((a, k) => [k / (FALLOFF.length - 1), withAlpha(color, a * alpha * light)] as const) };
  stage.at(x, y, radius, () => stage.fill(ellipse(0, 0, 1, 1), paint));
}
