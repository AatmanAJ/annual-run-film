/** The top of the two screens that list runs: the status line, a search field between two round buttons, and CURRENT RUNS under it. */
import { roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawIcon } from "./icons.ts";
import { drawIconButton, drawWords } from "./phone-kit.ts";
import { settle, type Poses } from "./settle.ts";
import { drawStatusPieces, type StatusPiece } from "./status.ts";

export type HeaderPiece = StatusPiece | "filter" | "field" | "plus" | "current" | "runs";

const FILTER = { x: 39.8, y: 95.4, radius: 21.9, size: 24 };
const PLUS = { x: 354.3, y: 95.5, radius: 21.7, size: 29 };
const FIELD = { x: 73.2, y: 73.6, width: 246.4, height: 43.8 };
const LENS = { x: 97.8, y: 96.3, size: 25 };
const MIC = { x: 291, y: 95.6, size: 21.5 };
const TITLE = { x: 14.6, baseline: 150.8, size: 15.75, tracking: 0.012 };

/** `y` is how far below its usual place it lies: the two screens differ a little. */
export function drawSearchHeader(stage: Stage, y: number, pose: Poses<HeaderPiece>): void {
  stage.at(0, y, 1, () => drawPieces(stage, pose));
}

function drawPieces(stage: Stage, pose: Poses<HeaderPiece>): void {
  drawStatusPieces(stage, C.white, pose);
  settle(stage, pose("filter"), () => drawIconButton(stage, "filter", FILTER.x, FILTER.y, FILTER.radius, FILTER.size));
  settle(stage, pose("plus"), () => drawIconButton(stage, "plus", PLUS.x, PLUS.y, PLUS.radius, PLUS.size));
  settle(stage, pose("field"), () => {
    const { x, y, width, height } = FIELD;
    stage.fill(roundRect(x, y, width, height, height / 2), "#1c1e23");
    drawIcon(stage, "search", LENS.x, LENS.y, LENS.size, "#44444a", { width: 1.7 });
    stage.text("Search", 114.8, 101.4, { font: "inter", size: 17.4, color: "#7e7d80" });
    drawIcon(stage, "mic", MIC.x, MIC.y, MIC.size, "#86868a", { width: 1.7 });
  });
  const style = { font: "interBold", size: TITLE.size, tracking: TITLE.tracking, color: C.white } as const;
  drawWords(stage, [["current", "CURRENT"], ["runs", "RUNS"]], TITLE.x, TITLE.baseline, style, pose);
}
