/** The top line of a phone: the time on the left, and signal, Wi-Fi and battery on the right. In phone points, for a 390-point screen. */
import { roundRect, svg } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { settle, type Pose, type Poses } from "./settle.ts";

/** In the order they come in: from the right. */
export type StatusPiece = "battery" | "wifi" | "signal" | "time";

const BASELINE = 41.9;
const TIME = { x: 64.8, size: 17.8 };
const SIGNAL = { x: 282.5, foot: 41.5, step: 5.45, width: 3.4, heights: [4.6, 7, 9.7, 12.2] };
const WIFI = {
  x: 317.6, foot: 41.6, scale: 1.08,
  shape: svg(`M0 0L-2.6 -2.7A3.8 3.8 0 0 1 2.6 -2.7Z M-3.6 -3.8L-5.3 -5.6A7.6 7.6 0 0 1 5.3 -5.6L3.6 -3.8A5.2 5.2 0 0 0 -3.6 -3.8Z
    M-6.3 -6.6L-8 -8.3A11.4 11.4 0 0 1 8 -8.3L6.3 -6.6A9 9 0 0 0 -6.3 -6.6Z`),
};
const BATTERY = { x: 333, y: 28.7, width: 25, height: 13, inset: 2 };

/** The time alone, for the shots that show only the phone's corner. */
export const drawTime = (stage: Stage, color: string): void =>
  void stage.text("9:41", TIME.x, BASELINE, { font: "interSemibold", size: TIME.size, tracking: -0.01, color, align: "center" });

/** The line while its pieces are still coming in. The outline of the battery can come on its own: `shell` is where it is then. */
export function drawStatusPieces(stage: Stage, color: string, pose: Poses<StatusPiece>, shell: Pose = pose("battery")): void {
  settle(stage, pose("time"), () => drawTime(stage, color));
  settle(stage, pose("signal"), () => {
    const { x, foot, step, width, heights } = SIGNAL;
    heights.forEach((h, i) => stage.fill(roundRect(x + i * step, foot - h, width, h, 1.2), color));
  });
  settle(stage, pose("wifi"), () => stage.at(WIFI.x, WIFI.foot, WIFI.scale, () => stage.fill(WIFI.shape, color)));
  const { x, y, width, height } = BATTERY;
  settle(stage, shell, () => stage.stroke(roundRect(x + 0.5, y + 0.5, width - 1, height - 1, 3.8), 1, color, { alpha: 0.35 }));
  settle(stage, pose("battery"), () => drawCharge(stage, color));
}

/** What is left in the battery, and the small knob at its end. */
function drawCharge(stage: Stage, color: string): void {
  const { x, y, width, height, inset } = BATTERY;
  stage.fill(roundRect(x + inset, y + inset, width - 2 * inset, height - 2 * inset, 2.5), color);
  stage.fill(roundRect(x + width + 1, y + 4.4, 1.4, 4.2, 0.7), color, 0.4);
}
