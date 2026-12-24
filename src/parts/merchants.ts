/** The three merchants of the transaction list as app icons, each drawn on a tile of 100 by 100 units. */
import { ellipse, polygon, polyline, roundRect, svg } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";

export type Merchant = "on" | "strava" | "nike";

const TILE = roundRect(0, 0, 100, 100, 23.5);

const ON = {
  ring: ellipse(49.6, 36.9, 9.4),
  tail: polyline([[56.4, 30.1], [61.2, 25.4]]),
  arch: svg("M40.3 76.4V63.6A9 9 0 0 1 58.4 63.6V76.4"),
  line: 6.1,
};
const STRAVA = {
  orange: "#fd4700",
  peak: polygon([[45, 17], [63.6, 55], [52.4, 55], [45, 40], [37.4, 55], [25.8, 55]]),
  valley: polygon([[44.4, 55.4], [52.7, 55.4], [58.6, 66.2], [64.2, 55.4], [72.8, 55.4], [58.7, 81.8]]),
};
const NIKE = {
  cream: "#f3f3e8",
  letters: svg(`M24.1 50.1L32.4 27.7H40.8C44.3 27.9 45.2 30.6 44.4 33.9C43.5 37.4 41.6 39.4 39.2 40.3C40.6 43.8 40.1 46.8 40.2 50.1H34.3
    C34.2 47.3 34.2 44.7 33.2 41.8L30 50.1ZM35.4 38.3C37.5 38.2 38.2 36.6 38.5 34.6C38.6 32.8 37.8 32.3 37 32.4Z
    M48.3 27.7H54L48.9 41.8C48.2 43.8 48.8 45 50 45.1C51.4 45.1 52.1 44 52.8 42.2L57.9 27.7H63.4L57.5 43C55.7 48 52.6 50.6 47.7 50.6C43 50.5 41.4 47 42.8 42.7Z
    M57.7 50.1L65.9 27.7H71.2L71.7 39.3L76.4 27.7H81.3L73 50.1H67.5L67.2 39.2L62.8 50.1Z`),
  swoosh: svg("M19.9 45.4C18 50.9 18.6 57.8 25.9 58.6C36 58.6 63 49.8 95.6 42.8C70 52.2 42 65.8 24 67.8C13.5 69 9 62.5 11.5 56.5C13 53 16 49 19.9 45.4Z"),
};

/** Draws an icon with its top left corner at (x, y). */
export function drawMerchant(stage: Stage, name: Merchant, x: number, y: number, size: number): void {
  stage.at(x, y, size / 100, () => MERCHANTS[name](stage));
}

const MERCHANTS: Readonly<Record<Merchant, (stage: Stage) => void>> = {
  on: (stage) => {
    stage.fill(TILE, C.black);
    for (const shape of [ON.ring, ON.tail, ON.arch]) stage.stroke(shape, ON.line, C.white);
  },
  strava: (stage) => {
    stage.fill(TILE, STRAVA.orange);
    stage.fill(STRAVA.peak, C.white);
    stage.fill(STRAVA.valley, C.white, 0.6);
  },
  nike: (stage) => {
    stage.fill(TILE, C.black);
    stage.fill(NIKE.swoosh, NIKE.cream);
    stage.fill(NIKE.letters, NIKE.cream, 1, "evenodd");
  },
};
