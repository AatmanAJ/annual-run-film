/** The design tool's inspector with its Fill section in the middle. In CSS pixels, from the left end of the Fill header's top edge. */
import { ellipse, polyline, rect, roundRect, svg } from "../engine/shape.ts";
import type { Paint, Stage, TextStyle } from "../engine/stage.ts";
import type { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawGhostButton, type GhostPose } from "./ghost-button.ts";
import { drawIcon } from "./icons.ts";
import { settling } from "./settling.ts";
import { drawFillName, drawSwatch, isBoxed } from "./swatch.ts";

const PANEL = { right: 245.7, top: -190, bottom: 260 };
const BAND = "#fafafc";
const RULE = "#e8e8eb";
const INK = "#666b78";

/** The grey headers, from line to line. */
const HEADERS = [[-145.3, -111.1], [0, 34.2], [111.35, 145.3], [145.3, 179.2]] as const;
const BODY = { top: 34.2, height: 77.15 };

type Look = "label" | "value" | "quiet" | "title" | "option";
const LOOKS: Readonly<Record<Look, TextStyle>> = {
  label: { size: 10.55, tracking: -0.01, color: "#9da1ac" },
  value: { size: 11.5, tracking: -0.01, color: "#0a0c14" },
  quiet: { size: 11.45, tracking: -0.012, color: INK },
  title: { size: 11.4, tracking: -0.005, font: "interMedium", color: "#434857" },
  option: { size: 11.4, color: "#434857" },
};

interface Word {
  text: string;
  look: Look;
  x: number;
  y: number;
  /** Frames when its first letter appears, and between two letters. */
  start?: number;
  per?: number;
  /** Set in the regular weight until the camera jumps. */
  light?: boolean;
}
const WORDS: readonly Word[] = [
  { text: "Appearance", look: "title", x: 11.9, y: -123.9 },
  { text: "Distribute", look: "label", x: 11.9, y: -164 },
  { text: "Start", look: "value", x: 87.4, y: -163.7 },
  { text: "Overflow", look: "label", x: 11.9, y: -83.5 },
  { text: "Hidden", look: "value", x: 87.4, y: -83.1 },
  { text: "Opacity", look: "label", x: 11.9, y: -51.3 },
  { text: "1", look: "value", x: 106.4, y: -50.75 },
  { text: "%", look: "quiet", x: 213.95, y: -51.1 },
  { text: "Radius", look: "label", x: 11.9, y: -19.1, start: 633.8, per: 2 },
  { text: "Fill", look: "title", x: 11.9, y: 21.5, start: 638, per: 4 },
  { text: "Gradient", look: "option", x: 11.9, y: 61.1, start: 633.8, per: 1.83 },
  { text: "Fill", look: "label", x: 11.9, y: 92, start: 633.6, per: 4 },
  { text: "Border", look: "title", x: 11.9, y: 132.8, start: 630, per: 2.4, light: true },
  { text: "Shadow", look: "title", x: 11.9, y: 166.7, start: 640, per: 2 },
];
/** What comes in together with the radius field and with the fill field. */
const RADIUS_WORDS: readonly Word[] = [
  { text: "0", look: "value", x: 106.3, y: -19 },
  { text: "Normal", look: "quiet", x: 175.3, y: -19 },
];
const FILL_WORDS: readonly Word[] = [
  { text: "100", look: "quiet", x: 190.8, y: 92.3 },
  { text: "%", look: "quiet", x: 214.1, y: 92.15 },
];
/** How far to the right of its place a letter starts. */
const SLIDE = 4.4;

const CONTROL = { x: 219.45, size: 17.3, width: 1.3 };
const ICONS = [
  ["eye", 219.3, -127.9, 15, 1.6], ["eye", 195, 56.95, 15, 1.6],
  ["plus", CONTROL.x, 17.3, CONTROL.size, CONTROL.width], ["minus", CONTROL.x, 56.95, CONTROL.size, CONTROL.width],
  ["plus", CONTROL.x, 128.6, CONTROL.size, CONTROL.width], ["plus", CONTROL.x, 162.55, CONTROL.size, CONTROL.width],
  ["chevronDown", 221.4, -86.85, 7.6, 3], ["chevronDown", 69.95, 57.4, 7.7, 3],
] as const;

const FIELD = { x: 80.1, width: 150.7, height: 24.1, radius: 5.4, line: 0.55, fill: "#fcfcfc", edge: "#e6e6e8" };
const FIELDS = [-180.2, -99.6, -67.4];
const RADIUS_FIELD = { y: -35.3, chevron: [221.4, -22.75] } as const;
/** The box round the swatch, where it is drawn, has a darker outline than the rest of its field. */
const FILL_FIELD = { y: 76.05, split: 227.4, box: { width: 24.6, edge: "#d4d4d7" } };
/** Half the width of the soft edge behind which a field appears from left to right. */
const SOFT = 14;

/** The corner a radius rounds, and the dots of the opacity control. */
const CORNER = svg("M88.2 -18.1V-21.6A6.8 6.8 0 0 1 95 -28.4H98.4");
const OPACITY = { box: roundRect(88.25, -60.35, 10.05, 10.05, 1.9), x: 96.6, y: -51.9, step: 1.93, radius: 0.42 };

/** The rows glow while a picture is made: lavender to pink for the first, pink to lavender for the second. */
const SHIMMERS = {
  first: ["#e9effb", "#f2eafa", "#fde5f7"],
  second: ["#fae6f8", "#f3eaf9", "#ecedfa"],
} as const;

/** How the panel is cut off on the left, and where the mark's button is. */
export interface InspectorView {
  left: number;
  ghost: GhostPose;
  /** Whether the camera has not jumped yet. */
  early: boolean;
}

export function drawInspector(stage: Stage, tracks: Tracks, time: number, { left, ghost, early }: InspectorView): void {
  const at = (channel: string) => tracks.at(channel, time);
  drawShadow(stage);
  stage.fill(rect(left, PANEL.top, PANEL.right - left, PANEL.bottom - PANEL.top), C.white);
  drawShimmer(stage, left, at("shimmer.first"), SHIMMERS.first);
  drawShimmer(stage, left, at("shimmer.second"), SHIMMERS.second);
  stage.fill(rect(left, BODY.top, FIELD.line, BODY.height), RULE);
  for (const [top, bottom] of HEADERS) {
    stage.fill(rect(left, top, PANEL.right - left, bottom - top), BAND);
    for (const y of [top, bottom]) stage.fill(rect(left, y - FIELD.line / 2, PANEL.right - left, FIELD.line), RULE);
  }
  for (const y of FIELDS) drawField(stage, y);
  drawOpacity(stage);
  for (const [name, x, y, size, width] of ICONS) drawIcon(stage, name, x, y, size, INK, { width });
  drawGhostButton(stage, tracks, time, { ...ghost, x: ghost.x + at("ghost.dx") }, INK);
  drawWords(stage, WORDS, time, early);
  revealed(stage, at("wipe.radius"), () => drawRadius(stage, time));
  revealed(stage, at("wipe.fill"), () => drawFill(stage, time));
  drawSwatch(stage, 83.9, 79.6, time, early);
  drawFillName(stage, time, LOOKS.value);
}

function drawWords(stage: Stage, words: readonly Word[], time: number, early = false): void {
  for (const { text, look, x, y, start, per = 0, light } of words) {
    const letter = start === undefined ? undefined : settling(time, { start, per, count: text.length, slide: SLIDE });
    stage.text(text, x, y, { ...LOOKS[light && early ? "option" : look], letter });
  }
}

/** The panel lies on a slightly darker desk and throws a soft shadow on it. */
function drawShadow(stage: Stage): void {
  const x = PANEL.right;
  const reach = 12;
  const shade: Paint = { from: [x, 0], to: [x + reach, 0], stops: [[0, "#efeff0"], [0.3, "#f5f5f5"], [1, "#fafafa"]] };
  stage.fill(rect(x, PANEL.top, 200, PANEL.bottom - PANEL.top), "#fafafa");
  stage.fill(rect(x, PANEL.top, reach, PANEL.bottom - PANEL.top), shade);
  stage.fill(rect(x - 0.1, PANEL.top, 0.6, PANEL.bottom - PANEL.top), "#d6d6d8");
}

function drawShimmer(stage: Stage, left: number, alpha: number, [from, middle, to]: readonly string[]): void {
  const colors: Paint = { from: [left, 0], to: [PANEL.right, 0], stops: [[0, from], [0.5, middle], [1, to]] };
  stage.fill(rect(left, BODY.top, PANEL.right - left, BODY.height), colors, alpha);
}

/** Shows what `draw` paints up to `front`, where it ends in a soft edge. */
function revealed(stage: Stage, front: number, draw: () => void): void {
  if (front - SOFT > PANEL.right) return draw();
  stage.layer({}, () => {
    draw();
    const mask: Paint = { from: [front - SOFT, 0], to: [front + SOFT, 0], stops: [[0, C.black], [1, "rgba(0,0,0,0)"]] };
    stage.layer({ blend: "destination-in" }, () => stage.fill(rect(0, PANEL.top, PANEL.right, PANEL.bottom - PANEL.top), mask));
  });
}

function drawField(stage: Stage, y: number): void {
  const { x, width, height, radius, line, fill, edge } = FIELD;
  const box = roundRect(x, y, width, height, radius);
  stage.fill(box, fill);
  stage.stroke(box, line, edge);
}

function drawOpacity(stage: Stage): void {
  const { box, x, y, step, radius } = OPACITY;
  stage.stroke(box, 0.85, INK);
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 4 - row; column++) stage.fill(ellipse(x - column * step, y - row * step, radius), INK);
  }
}

function drawRadius(stage: Stage, time: number): void {
  drawField(stage, RADIUS_FIELD.y);
  stage.stroke(CORNER, 0.85, INK, { cap: "round" });
  drawIcon(stage, "chevronDown", ...RADIUS_FIELD.chevron, 7.6, INK, { width: 3 });
  drawWords(stage, RADIUS_WORDS, time);
}

/** The colour's name and its strength are two inputs in one box, with a gap in the outline between them. */
function drawFill(stage: Stage, time: number): void {
  const { x, width, height, radius, line, edge } = FIELD;
  const { y, split, box } = FILL_FIELD;
  const bottom = y + height;
  const outline = (right: number) =>
    svg(`M${right} ${y}H${x + radius}Q${x} ${y} ${x} ${y + radius}V${bottom - radius}Q${x} ${bottom} ${x + radius} ${bottom}H${right}`);
  stage.fill(roundRect(x, y, width, height, radius), C.white);
  stage.stroke(outline(split), line, edge);
  if (isBoxed(time)) stage.stroke(outline(x + box.width), line, box.edge);
  stage.stroke(polyline([[x + width, y + 3.4], [x + width, bottom - 3.4]]), line, edge);
  drawWords(stage, FILL_WORDS, time);
}
