/** What the agent puts on the boards Buttons, Searchbar, Wheel and Icons. Positions are from the corner of each board. */
import { ellipse, roundRect, svg } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { appear, arrived, write, type Line, type Span } from "./generating.ts";
import { drawIcon, type IconName } from "./icons.ts";
import { drawSign, type ButtonSign } from "./round-buttons.ts";

const DARK = "#333333";

/** Lucide's heart, on a grid of 24 units. */
const HEART = svg(`M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15
  c-1.5-1.5-3-3.2-3-5.5Z`);

/** The two wide buttons: a bar that opens from the middle, a heart and a line of text. */
const BARS = [
  { color: "#0088ff", y: 39.8, width: 516, height: 50.5, opening: [973, 59], heart: { y: 66.3, from: 983.7 }, text: { y: 71.1, from: 994.2 } },
  { color: "#000000", y: 115.1, width: 519.3, height: 47.4, opening: [985.9, 49.3, 2], heart: { y: 139.3, from: 993.5 }, text: { y: 145.8, from: 1003.2 } },
] as const;
const BAR = { x: 299.6, radius: 10, heart: { x: 242.7, size: 21.4, take: 34, drop: 25 }, text: { x: 256.2, size: 16.15, per: 1.13 } };

/** The round buttons, white in the first row and grey in the second. They slide in from the right. */
const ROUND = { radius: 21.7, slide: 33.8, take: 31 };
const ROUNDS: ReadonlyArray<readonly [sign: ButtonSign, x: number, y: number, color: string, from: number]> = [
  ["filter", 383.7, 218.2, C.white, 997.8], ["more", 300, 218.2, C.white, 1001.6], ["back", 216, 218.2, C.white, 1004.1],
  ["filter", 383.7, 293.9, "#ebebeb", 1005.2], ["more", 299.8, 293.9, "#ebebeb", 1009.1], ["back", 215.8, 293.9, "#ebebeb", 1011.5],
];

export function drawButtons(stage: Stage, time: number): void {
  for (const { color, y, width: full, height, opening, heart, text } of BARS) {
    const width = full * arrived(time, opening);
    if (width > 0) stage.fill(roundRect(BAR.x - width / 2, y, width, height, Math.min(BAR.radius, width / 2)), color);
    const { x, size, take, drop } = BAR.heart;
    appear(stage, time, x, heart.y, { span: [heart.from, take], way: [0, drop] }, () => {
      stage.at(-size / 2, -size / 2, size / 24, () => stage.fill(HEART, C.white));
    });
    const style = { size: BAR.text.size, color: C.white };
    write(stage, time, { text: "Add to favorite", x: BAR.text.x, y: text.y, from: text.from, per: BAR.text.per, style });
  }
  for (const [sign, x, y, color, from] of ROUNDS) {
    appear(stage, time, x, y, { span: [from, ROUND.take], way: [ROUND.slide, 0] }, () => {
      stage.fill(ellipse(0, 0, ROUND.radius), color);
      drawSign(stage, sign, DARK);
    });
  }
}

/** The two search fields open from the middle; then come the glass, the word and the microphone. */
const FIELD = {
  x: 299.5, width: 520, height: 47.9,
  icon: { x: 63.4, size: 22.9 }, text: { x: 82, size: 17.5, per: 2.8 }, mic: { x: 540, size: 20.5 },
};
const FIELD_ICON_TAKE = 24;
const FIELDS: ReadonlyArray<{ y: number; opening: Span; icon: number; text: number; mic: number }> = [
  { y: 40.3, opening: [973.1, 52], icon: 1006.5, text: 1018, mic: 1034.5 },
  { y: 128.7, opening: [980.1, 52], icon: 1012.5, text: 1024, mic: 1041 },
];

export function drawSearchbar(stage: Stage, time: number): void {
  for (const { y, opening, icon, text, mic } of FIELDS) {
    const width = FIELD.width * arrived(time, opening);
    if (width > 0) stage.fill(roundRect(FIELD.x - width / 2, y, width, FIELD.height, Math.min(FIELD.height, width) / 2), "#fdfdfd");
    const middle = y + FIELD.height / 2;
    appear(stage, time, FIELD.icon.x, middle, { span: [icon, FIELD_ICON_TAKE], way: [0, 6.8], turn: 45 }, () => {
      drawIcon(stage, "search", 0, 0, FIELD.icon.size, "#444444", { width: 2.6 });
    });
    const style = { size: FIELD.text.size, color: "#b8b8b8" };
    write(stage, time, { text: "Search", x: FIELD.text.x, y: middle + 7.4, from: text, per: FIELD.text.per, style });
    appear(stage, time, FIELD.mic.x, middle, { span: [mic, FIELD_ICON_TAKE], way: [0, 5] }, () => {
      drawIcon(stage, "mic", 0, 0, FIELD.mic.size, "#999999");
    });
  }
}

const WHEEL: readonly Line[] = [
  { text: "August 2025", x: 250.8, y: 160, from: 973.5, per: 0.94, style: { size: 15.85, color: "rgba(60,40,60,0.36)" } },
  { text: "2.456,32€", x: 178.1, y: 216.8, from: 991.8, per: 1.46, style: { size: 47.4, color: "#3a3038" } },
];

export function drawWheel(stage: Stage, time: number): void {
  for (const line of WHEEL) write(stage, time, line);
}

/** Two rows of four, one after the other from the top left. */
const ICONS: ReadonlyArray<readonly [name: IconName | "filter", from: number]> = [
  ["homeSharp", 972.7], ["globeSharp", 975.8], ["repeat", 978.6], ["chartPieSharp", 981.7],
  ["search", 982.2], ["mic", 986.8], ["filter", 988.8], ["card", 992],
];
const ICON = { x: 143.5, y: 110, across: 88, down: 81.4, size: 36.5, take: 17, drop: 18.8 };

export function drawIcons(stage: Stage, time: number): void {
  ICONS.forEach(([name, from], i) => {
    const x = ICON.x + (i % 4) * ICON.across;
    const y = ICON.y + Math.floor(i / 4) * ICON.down;
    appear(stage, time, x, y, { span: [from, ICON.take], way: [0, ICON.drop] }, () => {
      if (name === "filter") stage.at(0, 0, 1.55, () => drawSign(stage, "filter", C.black));
      else drawIcon(stage, name, 0, 0, ICON.size, C.black, { width: name === "search" ? 2.4 : 1.75 });
    });
  });
}
