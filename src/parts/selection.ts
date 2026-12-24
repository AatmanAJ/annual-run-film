/** The editor's violet frame around whatever is selected, with a square handle on each corner. */
import { rect } from "../engine/shape.ts";
import type { Paint, Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";

export interface SelectionStyle {
  /** Width of the frame's line, and of the handles' outline. */
  line: number;
  /** Outer side of a handle; zero for none. */
  handle: number;
  color?: Paint;
  alpha?: number;
  dash?: readonly number[];
  offset?: number;
}

/** Draws the frame with its line centred on the edges of the box. */
export function drawSelection(
  stage: Stage, x: number, y: number, w: number, h: number,
  { line, handle, color = C.violet, alpha = 1, dash, offset }: SelectionStyle,
): void {
  if (alpha <= 0) return;
  stage.stroke(rect(x, y, w, h), line, color, { alpha, dash, offset });
  stage.faded(alpha, () => drawHandles(stage, x, y, w, h, handle, line, color));
}

/** The four handles alone, centred on the corners of the box. `side` is a handle's outer side. */
export function drawHandles(stage: Stage, x: number, y: number, w: number, h: number, side: number, line: number, color: Paint = C.violet): void {
  if (side <= 0) return;
  const inner = side - line;
  for (const cx of [x, x + w]) {
    for (const cy of [y, y + h]) {
      const handle = rect(cx - inner / 2, cy - inner / 2, inner, inner);
      stage.fill(handle, C.white);
      stage.stroke(handle, line, color);
    }
  }
}
