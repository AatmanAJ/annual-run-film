/** The floating prompt window: a mention button, the attached frame, the line being typed and "send". */
import { roundRect } from "../engine/shape.ts";
import { mesh } from "../engine/mesh.ts";
import { toScreen, type Plane } from "../engine/geometry.ts";
import type { Letter, Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawFinancePreview, FINANCE } from "./finance-home.ts";
import { drawIcon } from "./icons.ts";

/** Measures of the window at rest, in film pixels. Its middle is the origin. */
export const PANEL = { width: 1809, height: 650, radius: 62 } as const;
const CARD = "#ffffff";
const LINE = "#e5e5e5";
const INK = "#3f3f46";
const GREY = "#a1a1aa";

/** How a part of the window stands off from its place while it comes in. */
export interface Part {
  /** How far below its place it is. */
  dy: number;
  alpha: number;
  /** In film pixels. */
  blur: number;
  scale?: number;
}

const inPlace = (stage: Stage, x: number, y: number, { dy, alpha, blur, scale = 1 }: Part, draw: () => void): void => {
  const paint = () => stage.at(x, y + dy, scale, draw);
  if (alpha >= 1 && blur < 0.15) paint();
  else stage.layer({ alpha, blur }, paint);
};

/** How far the light behind the card reaches into it before it is solid. */
const SEEP = 50;

/** The white card with its hairline and the brighter rim outside it. While it is new the light behind it still shines through along its edge. */
export function drawCard(stage: Stage, solid: number): void {
  const { width: w, height: h, radius } = PANEL;
  const card = roundRect(-w / 2, -h / 2, w, h, radius);
  if (solid < 1) stage.clipped(card, () => stage.layer({ blur: SEEP, detail: 0.25 }, () => stage.fill(card, CARD)));
  stage.stroke(card, 7, C.white, { alpha: 0.7 * solid });
  stage.fill(card, CARD, solid);
  stage.stroke(card, 1.5, "#d4d0d8", { alpha: solid });
}

const BUTTON = { x: -760, y: -188.5, side: 151.5, radius: 27, line: 5.6 } as const;

export function drawMentionButton(stage: Stage, part: Part): void {
  const { x, y, side, radius, line } = BUTTON;
  inPlace(stage, x, y, part, () => {
    stage.stroke(roundRect(-side / 2, -side / 2, side, side, radius), line, LINE);
    stage.text("@", -38.6, 18.3, { font: "interMedium", size: 77.4, color: INK });
  });
}

const CHIP = { x: -275, y: -188.5, width: 733, height: 151.5, radius: 27, line: 5.6 } as const;

export function drawChip(stage: Stage, part: Part): void {
  const { x, y, width, height, radius, line } = CHIP;
  inPlace(stage, x, y, part, () => {
    stage.stroke(roundRect(-width / 2, -height / 2, width, height, radius), line, LINE);
    drawThumbnail(stage);
    stage.text("Home Screen v4", -247.3, 26.6, { font: "inter", size: 71.1, tracking: 0.0086, color: INK });
  });
}

/** The home screen of the finance app, cut off above its search field and below its tabs. In the chip's units. */
const THUMBNAIL = { x: -344.4, y: -57, width: 61.5, height: 115.8, radius: 5, top: 48 } as const;
const VIVID = mesh([
  "eceef0 ecf1f6 e0ecf6 cfe7f5", "e6e5f3 e2e8f4 d3e6f5 c0e4f8", "e2cfee d9d4eb cdd5ea c4dff6", "e4bde8 dcc0e3 d3c6df cdcce2", "e8b0e3 e7b3da e6b4cc deafbc",
  "e6b2e0 e9b2d2 ecafbf e8a8a9", "eab8da f0b8c8 f3b5b0 f0a99f", "eebcd6 f2bcc6 f5b8aa f2ae98",
]);

/** So small that the slant of the window shows only as a shear: it is drawn on a flat plane that agrees with the slanted one at three corners. */
function drawThumbnail(stage: Stage): void {
  const { x, y, width, height, radius, top } = THUMBNAIL;
  const [o, u, v] = ([[x, y], [x + width, y], [x, y + height]] as const).map(([px, py]) => toScreen(stage.plane, px, py));
  const flat: Plane = [(u[0] - o[0]) / width, (v[0] - o[0]) / height, o[0], (u[1] - o[1]) / width, (v[1] - o[1]) / height, o[1], 0, 0, 1];
  const shape = roundRect(0, 0, width, height, radius);
  const scale = width / FINANCE.width;
  stage.onScreen(() => stage.within(flat, () => {
    stage.clipped(shape, () => stage.at(0, -top * scale, scale, () => drawFinancePreview(stage, VIVID)));
    stage.stroke(shape, 2, "#c9c4cc", { alpha: 0.75 });
  }));
}

type Letters = (index: number, char: string) => Letter;

export function drawPlaceholder(stage: Stage, letter: Letters): void {
  stage.text("What would you like to design?", -825.8, 23.4, { font: "inter", size: 76.3, tracking: 0.0027, color: GREY, letter });
}

const MENTION = "@Wonder";

export function drawRequest(stage: Stage, letter: Letters): void {
  stage.text(`${MENTION} build components from this design`, -829.5, 8.3, {
    font: "inter", size: 76.46, tracking: 0.0034, color: INK,
    letter: (i, char) => ({ color: i < MENTION.length ? "#d572fb" : INK, ...letter(i, char) }),
  });
}

export function drawSend(stage: Stage, arrow: Part, word: Part): void {
  inPlace(stage, 548.7, 168.5, arrow, () => drawIcon(stage, "reply", 0, 0, 97.3, GREY, { width: 1.56 }));
  inPlace(stage, 712.1, 160.3, word, () =>
    stage.text("send", 0, 27, { font: "inter", size: 77.8, tracking: 0.002, color: GREY, align: "center" }));
}
