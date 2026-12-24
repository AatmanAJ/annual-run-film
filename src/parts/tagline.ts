/** "It's time to wonder.", centred on the screen. */
import type { Letter, Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";

const LINE = "It’s time to wonder.";
const LEFT = 624.3;
const BASELINE = 583.2;

/** Draws the line; `word` says how each word, counted from 0, differs from its resting place. */
export function drawTagline(stage: Stage, word: (index: number) => Letter): void {
  stage.text(LINE, LEFT, BASELINE, {
    font: "uncutSemibold", size: 81, tracking: -0.028, color: C.plum,
    letter: (i) => word(LINE.slice(0, i).split(" ").length - 1),
  });
}
