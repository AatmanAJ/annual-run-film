/** The first phone of the row, which stands there when the camera comes past, and fills in as it does. */
import { lerp, progress, smooth } from "../engine/ease.ts";
import { roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawHandle, ring, thin } from "./draft-frame.ts";
import type { Lens } from "./lens.ts";
import { drawHomeScreen, HOME_SCREEN, type HomeState } from "./phone-home.ts";
import { BUTTONS, HOME_CUES } from "./screen-cues.ts";
import { poses, widened } from "./settle.ts";

/** Where its screen lies on the canvas, and the units of one of its points, across and down. */
const PLACE = { x: -451.2, y: -0.8, across: 1.0103, down: 1.0085 };
/** The dark metal over the rim of the screen: how far it stands out and in, in points. */
const CASE = { out: 1.3, in: 2, color: "#2d2829" };
/** The selection box round it, and how wide its line is. */
const BOX = { x: -455.8, y: -5.9, width: 403.4, height: 861.8, radius: 0.6, line: 1.3, alpha: 0.95 };
const NAME = { x: -452.9, y: -16.2, size: 21.3, color: "#a0a5ad" };

/** What the screen looks like at the moment. */
function homeAt(time: number): HomeState {
  return {
    pose: poses(time, HOME_CUES),
    map: { alpha: 1, blur: 5 * (1 - progress(time, 345, 402)) },
    route: {
      fill: lerp(1, 0.12, smooth(progress(time, 388, 396))) + 0.88 * progress(time, 397, 428),
      marker: 1 - 0.25 * progress(time, 392, 396) + 0.25 * progress(time, 396, 400),
    },
    button: time < BUTTONS.home[0] ? -1 : widened(time, BUTTONS.home),
    detail: 2,
  };
}

/** `sink` is how far below its first place it is. */
export function drawFirstPhone(stage: Stage, lens: Lens, sink: number, time: number): void {
  const { x, width: w, height: h } = BOX;
  const y = BOX.y + sink;
  if (lens.point(x + w, 0)[0] < -20) return;
  stage.fill(lens.bent(ring(x, y, w, h, BOX.radius, BOX.line)), thin(C.violet, lens.pose.zoom), BOX.alpha, "evenodd");
  stage.within(lens.near(x + w, y), () => {
    stage.text("Home Screen", NAME.x, sink + NAME.y, { font: "inter", size: NAME.size, color: NAME.color });
    stage.at(PLACE.x, sink + PLACE.y, PLACE.across, () => {
      drawHomeScreen(stage, homeAt(time));
      const { width, height, radius } = HOME_SCREEN;
      const inset = (CASE.in - CASE.out) / 2;
      stage.stroke(roundRect(inset, inset, width - 2 * inset, height - 2 * inset, radius - inset), CASE.in + CASE.out, CASE.color);
    }, 0, PLACE.down);
  });
  for (const cx of [x, x + w]) for (const cy of [y, y + h]) drawHandle(stage, lens, cx, cy, 1);
}
