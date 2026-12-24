/** The capsule with the mark and the word Wonder that travels with the agent's cursor. */
import { roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawGhost } from "./ghost.ts";

export interface PillPose {
  /** Middle of the capsule. */
  x: number;
  y: number;
  height: number;
  /** Width as a share of the full capsule's. */
  open?: number;
  /** Opacity of the mark, and of the word after it. Both sink a little as they go. */
  mark?: number;
  word?: number;
  alpha?: number;
}

/** Measures of the full capsule, in units of its height. */
const WIDTH = 3.3;
const MARK = { x: -0.99, size: 0.525 };
const WORD = { x: -0.52, y: 0.189, size: 0.503 };
const SINK = 0.16;
/** The capsule and its mark are a trace out of focus, in film pixels. */
const SOFT = 1.1;

export function drawPill(stage: Stage, { x, y, height, open = 1, mark = 1, word = 1, alpha = 1 }: PillPose): void {
  stage.at(x, y, height, () => {
    const width = WIDTH * open;
    stage.layer({ blur: SOFT, alpha }, () => stage.fill(roundRect(-width / 2, -0.5, width, 1, Math.min(0.5, width / 2)), C.violet));
    if (mark > 0) stage.layer({ blur: SOFT, alpha: mark }, () => drawGhost(stage, MARK.x, SINK * (1 - mark), MARK.size, C.white));
    stage.text("Wonder", WORD.x, WORD.y + SINK * (1 - word), { font: "interMedium", size: WORD.size, color: C.white, alpha: word });
  });
}
