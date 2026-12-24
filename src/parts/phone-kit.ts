/** What the screens of the running app share: the tab bar, buttons, round icon buttons and lines of words that arrive one by one. */
import { progress } from "../engine/ease.ts";
import { ellipse, polygon, roundRect } from "../engine/shape.ts";
import type { Paint, Picture, Stage, TextStyle } from "../engine/stage.ts";
import { advances } from "../engine/type.ts";
import { C } from "../palette.ts";
import { drawAvatar } from "./avatars.ts";
import { drawIcon, type IconName } from "./icons.ts";
import { grown, settle, type Poses, type Span } from "./settle.ts";
import { drawStatusPieces, type StatusPiece } from "./status.ts";
import { drawTabIcon, type TabIcon } from "./tab-icons.ts";

/** The tabs from left to right; the last one is the runner's own portrait. */
export type Tab = TabIcon | "profile";
const TAB_X: Record<Tab, number> = { map: 50.6, calendar: 122.2, runner: 193.8, chart: 265.4, profile: 336.5 };
/** Two tabs stand out, the others are dimmed. */
const TAB_COLOR: Record<TabIcon, string> = { map: "#ffffff", calendar: "#ffffff", runner: "#ffffff63", chart: "#ffffff63" };
const PROFILE = { radius: 15, ring: { width: 0.7, color: "#8a8a8e" } };

export function drawTabs(stage: Stage, tabs: readonly Tab[], y: number, pose: Poses<Tab>): void {
  for (const tab of tabs) {
    settle(stage, pose(tab), () => {
      if (tab === "profile") drawAvatar(stage, "runner", TAB_X.profile, y, PROFILE.radius, PROFILE.ring);
      else drawTabIcon(stage, tab, TAB_X[tab], y, TAB_COLOR[tab]);
    });
  }
}

/** The status line of a screen that a picture fills: a trace higher than on the first phone. */
export const drawStatusLine = (stage: Stage, pose: Poses<StatusPiece>): void =>
  stage.at(0, -0.7, 1, () => drawStatusPieces(stage, C.white, pose));

const HOME_BAR = { x: 121.6, width: 144.8, height: 5.5 };

/** The bar at the foot of every phone; `y` is its middle. */
export const drawHomeBar = (stage: Stage, y: number, color: string = C.white, alpha = 1): void =>
  stage.fill(roundRect(HOME_BAR.x, y - HOME_BAR.height / 2, HOME_BAR.width, HOME_BAR.height, HOME_BAR.height / 2), color, alpha);

export function drawIconButton(stage: Stage, icon: IconName, x: number, y: number, radius: number, size: number): void {
  stage.fill(ellipse(x, y, radius), "#1d1e23");
  drawIcon(stage, icon, x, y, size, "#8f8f94", { width: 1.8 });
}

/** One line of text whose words arrive one after the other. A word that has not come yet leaves its gap. */
export function drawWords<Word extends string>(
  stage: Stage, words: ReadonlyArray<readonly [name: Word, text: string]>, x: number, y: number, style: TextStyle, pose: Poses<Word>,
): void {
  const { font = "inter", size, tracking = 0 } = style;
  const { starts } = advances(font, words.map(([, text]) => text).join(" "), tracking);
  let index = 0;
  for (const [name, text] of words) {
    const left = x + starts[index] * size;
    settle(stage, pose(name), () => stage.text(text, left, y, style));
    index += text.length + 1;
  }
}

export interface Card {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

/**
 * A card that opens from one of its edges. It keeps its round corners from the start, so while it is still low its ends are pointed.
 * What is painted on it hangs on the edge that moves and slides in with it; `paint` draws from the card's top left corner.
 */
export function drawCard(stage: Stage, card: Card, open: number, from: "top" | "bottom", paint: () => void): void {
  const { x, y, width, height, radius } = card;
  const shown = Math.min(1, open) * height;
  if (shown < 1) return;
  const top = from === "top" ? y : y + height - shown;
  const [hung, stood] = [top, top + shown - height].map((edge) => roundRect(x, edge, width, height, radius));
  stage.clipped(hung, () => stage.clipped(stood, () => stage.at(x, from === "top" ? top + shown - height : top, 1, paint)));
}

export interface Button {
  /** Its middle. */
  x: number;
  y: number;
  width: number;
  height: number;
}

/** How far out of focus things are behind frosted glass. */
const FROST = 16;

/**
 * What shows through a button of frosted glass once it has its full size. It is painted once; `behind` paints the screen without
 * the button.
 */
export function frosted({ x, y, width, height }: Button, behind: (stage: Stage) => void): (stage: Stage) => Picture {
  let picture: Picture | undefined;
  return (stage) => picture ??= stage.picture(width, height, (sheet) =>
    sheet.layer({ blur: FROST }, () => sheet.at(width / 2 - x, height / 2 - y, 1, () => behind(sheet))));
}

interface Glass {
  tint: Paint;
  edge?: Paint;
  /** What shows through it out of focus; without it the glass is clear. */
  frost?: Picture;
}

/** The body of a button, dark glass that grows out of its middle. */
export function drawButtonBody(stage: Stage, { x, y, width, height }: Button, open: number, { tint, edge, frost }: Glass): void {
  if (open <= 0) return;
  const [w, h] = [width * open, height * open];
  const body = roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  if (frost) stage.clipped(body, () => stage.image(frost, x - width / 2, y - height / 2, width, height));
  stage.fill(body, tint);
  if (edge) stage.stroke(body, 0.8, edge);
}

/** How a button with a word on it stands at the moment, each part from 0 to 1. */
export interface Growth {
  body: number;
  word: number;
  /** The play mark before the word. */
  arrow: number;
}
type GrowthCue = Readonly<{ body: Span; word: Span; arrow?: Span }>;

export const growing = (time: number, { body, word, arrow }: GrowthCue): Growth => ({
  body: grown(time, body), word: grown(time, word), arrow: arrow ? progress(time, arrow[0], arrow[0] + arrow[1]) : 0,
});

/** The word on a button lights up while it is still `dy` below its place. */
export const lightUp = (stage: Stage, lit: number, dy: number, draw: () => void): void =>
  settle(stage, { alpha: lit, dy, blur: 1.3 * (1 - lit) }, draw);

/** Where the large button of a run is. */
export const GO_BUTTON: Button = { x: 193, y: 700.5, width: 304, height: 54 };
const GO = {
  text: { x: 152.5, baseline: 712.4, size: 24.8, tracking: 0.002, drop: 6.7 },
  arrow: { shape: polygon([[135.2, 699.5], [148.6, 706.8], [135.2, 714]]), drop: 5 },
};

/** The large button of a run: a word with a small play mark before it, on frosted glass. */
export function drawGoButton(stage: Stage, word: string, { body, word: lit, arrow }: Growth, frost: Picture): void {
  drawButtonBody(stage, GO_BUTTON, body, { tint: "#8fccc308", edge: "#ffffff0a", frost });
  const { x, baseline, size, tracking, drop } = GO.text;
  lightUp(stage, lit, drop * (1 - lit), () => stage.text(word, x, baseline, { font: "interBold", size, tracking, color: "#dfe1ea" }));
  if (arrow > 0) stage.at(0, GO.arrow.drop * (1 - arrow) ** 3, 1, () => stage.fill(GO.arrow.shape, "#aeb3c2", arrow));
}
