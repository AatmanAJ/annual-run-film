/** The logos in the finance app's list of transactions, each on a tile of 100 by 100 units with its top left corner at the origin. */
import { ellipse, polygon, roundRect, svg } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";

export type AppLogo = "chatgpt" | "wolt" | "apple";

const TILE = roundRect(0, 0, 100, 100, 20.5);

/** A knot of six strands around a hexagon: six round lobes, each with a gap cut into it, 60 degrees apart. On a grid of 24 units. */
const KNOT = {
  ground: "#0d0d0d",
  lobe: ellipse(1.26, 5.93, 5.98),
  gap: svg("M1.26 10.43A4.48 4.48 0 0 1 -1.62 9.39L3.3 6.55A0.79 0.79 0 0 0 3.7 5.87V-0.87L5.75 0.35V5.94A4.5 4.5 0 0 1 1.26 10.43Z"),
  heart: polygon([0, 1, 2, 3, 4, 5].map((i) => [3 * Math.sin((i * Math.PI) / 3), 3 * Math.cos((i * Math.PI) / 3)] as const)),
};

/** The word in a round, leaning hand. */
const WOLT = {
  blue: "#00c2e8",
  strokes: [
    [svg("M13.5 34C17 33 17.5 35 17 39L15.8 50C15.5 54.5 18.5 55 21 51L28.6 36L27.4 50C27.2 54.5 30.6 55 33 51C36.5 45 39 39 38.6 34"), 6],
    [svg("M49.5 40.2C43.5 40 40.8 46 41.4 50.5C42 55 48.5 54.6 51.4 50.5C54 46.8 54.2 40.4 49.5 40.2Z"), 5.2],
    [svg("M59 50C66 45 71 36 69.6 32C68.4 29 64.4 31 62.4 37C60.4 43 58.6 52 62.6 53.4C65.4 54 68.4 51.4 70 49"), 5],
    [svg("M78.6 33L75.4 48C74.6 53 78.4 54.6 82 51M71.8 40.4L84.4 39.2"), 5.2],
  ],
} as const;

/** On a grid of 24 units. */
const APPLE = svg(`M12.15 6.9C11.2 6.9 9.74 5.82 8.19 5.86C6.15 5.88 4.28 7.04 3.23 8.87C1.11 12.55 2.68 17.97 4.75 20.96C5.76 22.41 6.96 24.05 8.54 24
  C10.06 23.93 10.63 23.01 12.48 23.01C14.31 23.01 14.83 24 16.44 23.96C18.07 23.93 19.11 22.48 20.11 21.01C21.27 19.32 21.75 17.69 21.78 17.6
  C21.74 17.58 18.6 16.38 18.56 12.74C18.53 9.7 21.04 8.25 21.15 8.18C19.72 6.09 17.53 5.86 16.76 5.81C14.76 5.65 13.09 6.9 12.15 6.9Z
  M15.53 3.83C16.37 2.82 16.93 1.4 16.78 0C15.57 0.05 14.11 0.81 13.24 1.82C12.46 2.71 11.79 4.16 11.97 5.53C13.31 5.64 14.69 4.84 15.53 3.83Z`);

const LOGOS: Readonly<Record<AppLogo, (stage: Stage) => void>> = {
  chatgpt: (stage) => {
    stage.fill(TILE, KNOT.ground);
    const petals = (draw: () => void) => {
      for (let angle = 0; angle < 360; angle += 60) stage.at(0, 0, 1, draw, angle);
    };
    stage.at(50, 50, 3.15, () => {
      petals(() => stage.fill(KNOT.lobe, C.white));
      petals(() => stage.fill(KNOT.gap, KNOT.ground));
      stage.fill(KNOT.heart, KNOT.ground);
    });
  },
  wolt: (stage) => {
    stage.fill(TILE, WOLT.blue);
    for (const [stroke, width] of WOLT.strokes) stage.stroke(stroke, width, C.white, { cap: "round", join: "round" });
  },
  apple: (stage) => stage.at(12.6, 9.6, 2.85, () => stage.fill(APPLE, C.black)),
};

export function drawAppLogo(stage: Stage, name: AppLogo, x: number, y: number, size: number): void {
  stage.at(x, y, size / 100, () => LOGOS[name](stage));
}
