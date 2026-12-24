/** The upper edge of the first run's card, for the one shot that comes this close to it. In points of the phone's screen. */
import { polygon, polyline, rect, roundRect, softened } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { pointsOf } from "./curve.ts";

const CARD = { x: 16.9, y: 115.9, width: 352, height: 60, radius: 45 };
const INK = {
  land: "#1c2839", wood: "#263535", meadow: "#2a3942", lake: "#020c25",
  lane: "#334155", road: "#4d5a70", motorway: "#8593a6", border: "#80495f", halo: "#1c2a31",
} as const;

const WOODS = [
  "42 114.9, 40.4 120.8, 39.7 124.5, 43.8 126.3, 46 126.3, 46.5 127.2, 54.7 127.6, 60.1 129, 64.2 130.3, 64.2 132.6, 99.6 132.6, 99.6 114.9",
  "34.3 121.3, 36.5 121.7, 36.1 125.8, 34 126.3",
  "38.1 128.5, 44.7 128.3, 44.2 131.3, 38.1 129.9",
  "98.1 114.2, 119.9 114.2, 120.3 119.6, 123.5 119.6, 123.3 124.6, 127.1 124.4, 129.8 127.8, 129.4 132.3, 98.1 132.3",
  `138.9 121.5, 148.4 125.5, 150.7 129.6, 157 130.1, 160.6 121.9, 162.5 120.6, 168.8 123.7, 176.1 132.3, 136.6 132.3, 134.4 126,
    133.9 123.3`,
  "166.1 114.2, 183.3 114.2, 183.3 132.3, 179.7 132.3, 175.1 127.4",
  "181.4 114.3, 197.1 114.3, 197.8 120.2, 191.4 123, 188.2 125.2, 190.5 127.5, 190.1 132.5, 181.4 132.5",
  "205.5 132.5, 206.8 129.3, 213.2 127.9, 222.2 128.8, 221.3 130.4, 213.2 130.4, 213.2 132.5",
];
const MEADOWS = [
  "51.9 114.9, 75 114.9, 78.2 117.7, 72.8 119, 66.4 119, 63.7 123.5, 58.3 121.7, 54.7 119.5",
  "66.4 121.3, 73.2 121.7, 73.7 126.7, 66.9 127.6",
  "79.1 124.5, 87.3 124, 86.4 129, 80.5 128.5",
  "140.7 117.8, 146.1 117.4, 149.8 121.5, 148.4 124.2, 144.8 123.3, 140.3 121",
  "214.1 123.4, 217.7 118, 222.2 117.5, 225.4 118.4, 230.4 122.1, 229.5 126.6, 224 124.3, 221.8 126.1, 215.9 123.9",
  "229.9 125.7, 231.7 121.1, 248.1 124.3, 254.9 132.5, 235.4 132.5, 233.1 126.6",
];
const LAKES = [
  "46.5 127.2, 48.8 129, 50.6 130.1, 55.1 129.9, 58.5 131.5, 59.2 132.6, 49.7 132.6, 47.9 129.9",
  `123.5 114.2, 129.8 114.2, 130.7 116.9, 130.5 119.6, 131.6 121.5, 131.9 126, 133.9 128.7, 135.7 130.5, 136.2 132.3, 129.4 132.3,
    130.1 129.6, 129.6 127.4, 127.1 124.2, 124.4 122.4, 123.5 119.6`,
  "131.2 114.2, 138.7 114.2, 138.4 117.4, 135.7 120.1, 133 121.5, 131.2 119.6",
  "223.6 124.3, 224.3 124.8, 222.9 128.2, 217.7 129.3, 222.2 127",
  "224.7 125, 226.8 125, 228.6 126.6, 224.5 127.3",
];
const LANES = [
  "28.4 122.9, 31.1 128.1, 35.2 131.7",
  "44.7 116.3, 46 126.7, 44.5 132.2",
  "91.4 115.8, 94.1 117.7, 98.6 127.2, 100.6 130.1, 100.6 132.3",
  "122.8 114.2, 122.8 125.5, 120.5 132.3",
  "130.7 114.2, 130.5 118.7, 133.9 125.1, 136.9 132.3",
  "143.4 115.6, 146.1 116.9, 152 124.6, 160.2 129.6, 165.6 132.3",
  "211.6 116.2, 206.8 116.4, 191.2 128.8, 190.5 132.5",
];
const ROAD = "212 114.3, 212 118.9, 213.4 123.9, 210.7 128.2, 213.4 132.5";
const MOTORWAY = "162.9 114.2, 172.4 123.7, 179.2 132.3";
/** The city's limits: where each line enters the dashes, long and short in turn, and its points. */
const BORDERS: ReadonlyArray<readonly [offset: number, points: string]> = [
  [6.3, `85.7 115.8, 82.8 117.9, 79.1 119, 72.8 119.9, 68.3 120.1, 66.2 119.5, 64.2 123.8, 66 124.7, 66.2 129.2, 68.7 129, 75.7 128.5,
    80.3 128.1, 80.8 132.6`],
  [2.2, "99.1 115.8, 103.1 118.6, 116.7 131.3"],
  [7.6, "126.2 115.6, 127.3 121, 130.7 127.1, 133.5 132.3"],
  [-0.8, "224 114.8, 229.5 120, 234 120.2, 236.3 120.7, 242.4 123.2, 244.9 124.1, 249.4 123.5"],
];
const DASHES = [6.6, 2.3, 2.2, 2.3];

/** The tops of two tall letters: a label starts at the very edge of the picture. */
const LETTERS = [{ x: 19.6, y: 130.3 }, { x: 22.1, y: 130.3 }];

export function drawRunMapTop(stage: Stage): void {
  const { x, y, width, height, radius } = CARD;
  const card = roundRect(x, y, width, height, [radius, radius, 0, 0]);
  const areas = (all: readonly string[], color: string) => {
    for (const area of all) stage.fill(softened(polygon(pointsOf(area)), 0.6), color);
  };
  const line = (points: string, thick: number, color: string, dash?: readonly number[], offset?: number) =>
    stage.stroke(polyline(pointsOf(points)), thick, color, { join: "round", dash, offset });
  stage.clipped(card, () => {
    stage.fill(rect(x, y, width, height), INK.land);
    areas(WOODS, INK.wood);
    areas(MEADOWS, INK.meadow);
    areas(LAKES, INK.lake);
    for (const lane of LANES) line(lane, 0.75, INK.lane);
    line(ROAD, 1.05, INK.road);
    line(MOTORWAY, 1.35, INK.motorway);
    for (const [, border] of BORDERS) line(border, 1.5, INK.halo);
    for (const [offset, border] of BORDERS) line(border, 0.72, INK.border, DASHES, offset);
    for (const { x: left, y: head } of LETTERS) stage.fill(rect(left, head, 0.8, 4), C.white, 0.8);
    stage.stroke(card, 1.7, C.white, { alpha: 0.115 });
  });
}
