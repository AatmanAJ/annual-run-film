/** The dashed frame that a drag leaves behind, its dashes marching round it, and the thin frame of a selected phone. */
import { rect, roundRect, type Shape } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawHandles } from "./selection.ts";

/** In film pixels, as the middle of the line runs. */
export interface Marquee {
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** A dash and the gap after it. */
  period: number;
  line: number;
}

/** The outer side of a selection handle, in widths of the line. */
const HANDLE = 8;

/** What lies inside is veiled a little. */
const VEIL = { color: "#f7e9ed", alpha: 0.1275 };
/** The corners' radius, in widths of the line. */
const ROUND = 2.4;
/** The dashes start marching clockwise at this film frame, and move back by this share of their period with every frame. */
const MARCH = { start: 197, step: 0.2255 };

export function drawMarquee(stage: Stage, { left, top, right, bottom, period, line }: Marquee, time: number): void {
  const frame = fromTheRight(roundRect(left, top, right - left, bottom - top, ROUND * line));
  stage.fill(frame, VEIL.color, VEIL.alpha);
  stage.stroke(frame, line, C.violet, { dash: [period / 2, period / 2], offset: (time - MARCH.start) * MARCH.step * period });
}

/** The same rounded rectangle, but its outline, and so the first dash, starts at the top of the right side. */
function fromTheRight(frame: Shape): Shape {
  const [, top, corner, ...rest] = frame;
  return [["M", ...(corner.slice(-2) as [number, number])], ...rest.slice(0, -1), top, corner, ["Z"]];
}

/** The line runs just outside the phone; the handles sit on its corners. `line` is its width in film pixels. */
export function drawPhoneFrame(stage: Stage, x: number, y: number, width: number, height: number, line: number): void {
  stage.stroke(rect(x - line / 2, y - line / 2, width + line, height + line), line, C.violet);
  drawHandles(stage, x, y, width, height, HANDLE * line, line);
}
