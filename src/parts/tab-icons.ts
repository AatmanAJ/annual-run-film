/** The filled icons of the running app's tab bar. Each is centred on its own origin and drawn in phone points. */
import { ellipse, rect, roundRect, svg, type Shape } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import type { Vec2 } from "../engine/geometry.ts";
import { drawIcon } from "./icons.ts";

/** The runner, 100 units tall: a head, the leg that pushes off, and the rest of the body. */
const RUNNER: Shape = [
  ellipse(9.3, -40, 10.35),
  svg(`M-16.6 8Q-14.3 11.2 -7 14.8L-13 30.4Q-13.3 31.5 -14.3 32.6L-29.4 47.7C-31.5 50 -34.8 50.4 -36.7 48.4
    C-39 46.4 -38.8 43.3 -36.7 41.1L-21.9 26.4L-20.8 23.7Z`),
  svg(`M-21.2 -26.4L-2.7 -27.7C3.1 -28 8.4 -26.6 12 -21.7L20 -9.8L30.2 -15C32.9 -16 36.5 -15 37.8 -12.4
    C39.2 -9.3 37.8 -7 34.7 -5.6L20.9 0.1C18.6 1.1 16 0.4 14.6 -1.2L9.7 -8.4C8.9 -10 7.5 -10 7 -8.4L4 2.9L20.4 13.7
    C23.5 16.1 23.7 20.1 21.1 22.5L5.7 35.3C3.1 37.5 -0.5 36.6 -2.1 33.9C-3.3 31.7 -2.7 29.5 -0.9 28.1L9.9 19
    L-10.3 7.7C-13.4 5.4 -14.3 2.3 -13.7 -1.2L-9.7 -15.9C-9.5 -17.1 -10 -17.6 -11 -17.6L-17.7 -17.2L-19.5 -3.9
    C-19.9 -1.2 -21.9 0 -24.1 0C-26.8 0 -28.5 -2.1 -28.5 -4.8L-26.1 -22.2C-25.8 -24.8 -24.1 -26.3 -21.2 -26.4Z`),
].flat();

const CALENDAR = { width: 23.4, height: 22, header: 6, line: 2, radius: 3.4 };
/** The days of the month, by column and row: the first row starts late and the last ends early. */
const DAYS: readonly Vec2[] = [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2]];
const DAY = { x: -5.9, y: -1.9, across: 4, down: 3.75, side: 2.1 };

/** The chart's bars, by left edge and height, over its base line. */
const BARS: readonly Vec2[] = [[-12, 13.2], [-5.6, 18.5], [0.9, 15.7], [7.2, 10.4]];
const BAR = { foot: 6.8, width: 4.6 };
const BASE = { x: -13, y: 8.6, width: 26, height: 2 };

export type TabIcon = "map" | "calendar" | "runner" | "chart";

export function drawTabIcon(stage: Stage, name: TabIcon, x: number, y: number, color: string): void {
  stage.at(x, y, 1, () => {
    if (name === "map") drawIcon(stage, "map", 0, 0, 25, color, { width: 2.6 });
    else if (name === "runner") stage.at(0, 0, 0.27, () => stage.fill(RUNNER, color));
    else if (name === "calendar") drawCalendar(stage, color);
    else drawChart(stage, color);
  });
}

function drawCalendar(stage: Stage, color: string): void {
  const { width: w, height: h, header, line, radius } = CALENDAR;
  stage.stroke(roundRect((line - w) / 2, (line - h) / 2, w - line, h - line, radius - line / 2), line, color);
  stage.fill(roundRect(-w / 2, -h / 2, w, header, [radius, radius, 0, 0]), color);
  for (const [column, row] of DAYS) {
    stage.fill(rect(DAY.x + column * DAY.across - DAY.side / 2, DAY.y + row * DAY.down - DAY.side / 2, DAY.side, DAY.side), color);
  }
}

function drawChart(stage: Stage, color: string): void {
  for (const [left, height] of BARS) stage.fill(roundRect(left, BAR.foot - height, BAR.width, height, 0.8), color);
  stage.fill(roundRect(BASE.x, BASE.y, BASE.width, BASE.height, 0.8), color);
}
