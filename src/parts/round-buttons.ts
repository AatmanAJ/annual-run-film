/** The three signs on the design system's round buttons, centred on the origin and in the design's units. */
import { ellipse, polyline } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";

const LINE = { width: 2, style: { cap: "round", join: "round" } } as const;

export type ButtonSign = "back" | "more" | "filter";

const BACK = [polyline([[-1.7, -7], [-8.8, 0], [-1.7, 7]]), polyline([[-8.8, 0], [9.4, 0]])];
const DOTS = { step: 8, radius: 2.2 };
/** Half the width of each line, and the distance between them. */
const FILTER = { halves: [9.9, 7.7, 5.3], step: 5.6 };

export function drawFilterIcon(stage: Stage, color: string, width: number = LINE.width): void {
  FILTER.halves.forEach((half, i) => stage.stroke(polyline([[-half, (i - 1) * FILTER.step], [half, (i - 1) * FILTER.step]]), width, color, LINE.style));
}

export function drawSign(stage: Stage, sign: ButtonSign, color: string): void {
  if (sign === "filter") drawFilterIcon(stage, color);
  else if (sign === "back") for (const stroke of BACK) stage.stroke(stroke, LINE.width, color, LINE.style);
  else for (const i of [-1, 0, 1]) stage.fill(ellipse(i * DOTS.step, 0, DOTS.radius), color);
}
