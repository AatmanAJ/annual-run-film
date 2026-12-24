/** The agent at work: its violet cursor with the capsule "Wonder", whose contents fall away one by one before it closes. */
import { progress } from "../engine/ease.ts";
import { roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawCursor, type CursorPose } from "./cursor.ts";
import { drawGhost } from "./ghost.ts";

/** The full capsule: its middle from the tip of the cursor, and its height, in the units of the plane it is drawn on. */
const CAPSULE = { x: 147.4, y: 77, height: 63 };
/** Everything on the capsule in units of its height, from its middle. */
const WIDTH = 3.394;
const MARK = { x: -1.021, size: 0.538 };
const WORD = { text: "Wonder", x: -0.543, y: 0.19, size: 0.515, alpha: 0.82 };

/** The mark falls first, then the letters from the left: when each starts, how many frames it takes, and how far it falls. */
const MARK_FALL = { start: 923.9, take: 9.4, way: 0.262 };
const LETTER_FALL = { start: 931.7, per: 2.13, take: 5.2, way: 0.21 };

const falling = (time: number, start: number, { take, way }: { take: number; way: number }) => {
  const t = progress(time, start, start + take);
  return { alpha: 1 - t, dy: way * t ** 1.22 };
};

/** Draws the agent. `open` is the width of the capsule as a share of the full one; it closes towards its middle. */
export function drawAgent(stage: Stage, time: number, hand: CursorPose, open: number): void {
  if (open > 0) {
    stage.at(hand.x + CAPSULE.x, hand.y + CAPSULE.y, CAPSULE.height, () => {
      const width = WIDTH * open;
      stage.fill(roundRect(-width / 2, -0.5, width, 1, Math.min(0.5, width / 2)), C.violet);
      drawContents(stage, time);
    });
  }
  drawCursor(stage, hand);
}

function drawContents(stage: Stage, time: number): void {
  const mark = falling(time, MARK_FALL.start, MARK_FALL);
  stage.faded(mark.alpha, () => drawGhost(stage, MARK.x, mark.dy, MARK.size, C.white));
  const { text, x, y, size, alpha } = WORD;
  const letter = (i: number) => falling(time, LETTER_FALL.start + i * LETTER_FALL.per, LETTER_FALL);
  stage.faded(alpha, () => stage.text(text, x, y, { size, color: C.white, letter }));
}
