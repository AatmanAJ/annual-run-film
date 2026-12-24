/** The coloured light behind the prompt window: a ring of blue, violet and pink that turns once around it. */
import { mixColor } from "../engine/color.ts";
import { clamp } from "../engine/ease.ts";
import { polygon, roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";

export interface HaloPose {
  /** Where the first blue ray points, in degrees clockwise from the right, as if the window were square. */
  turn: number;
  /** Degrees from there to the second blue ray. */
  apart: number;
  alpha: number;
}

const BLUE = "#9fd9fe";
const MAGENTA = "#f29afd";
const PINK = "#fec2fd";

/** Nested glows: how soft each is, in film pixels, and how strong. */
const GLOWS = [[8.5, 0.385], [25.6, 0.8], [90, 0.545], [250, 0.445]] as const;
const WEDGES = 72;

/** The colour `degrees` after the first blue ray. */
function hue(degrees: number, apart: number): string {
  const stops = [[0, BLUE], [38, MAGENTA], [apart - 43, MAGENTA], [apart, BLUE], [apart + 34, PINK], [360 - 45, PINK], [360, BLUE]] as const;
  const next = Math.max(1, stops.findIndex(([at]) => degrees <= at));
  const [[from, a], [to, b]] = [stops[next - 1], stops[next]];
  return mixColor(a, b, clamp((degrees - from) / (to - from)));
}

/** Lights the surroundings of a window `width` by `height` that is centred on the origin of the current plane. */
export function drawHalo(stage: Stage, width: number, height: number, radius: number, { turn, apart, alpha }: HaloPose): void {
  const step = 360 / WEDGES;
  const ray = (degrees: number) => {
    const angle = ((turn + degrees) * Math.PI) / 180;
    return [Math.cos(angle) * width, Math.sin(angle) * height] as const;
  };
  const light = () => stage.clipped(roundRect(-width / 2, -height / 2, width, height, radius), () => {
    for (let at = 0; at < 360; at += step) stage.fill(polygon([[0, 0], ray(at), ray(at + step * 1.2)]), hue(at + step / 2, apart));
  });
  for (const [soft, strength] of GLOWS) {
    stage.layer({ blur: soft, alpha: alpha * strength, detail: soft > 40 ? 0.125 : soft > 10 ? 0.25 : 0.5 }, light);
  }
}
