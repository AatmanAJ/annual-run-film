/** The phone in the design system: the home screen of a finance app. In points of an iPhone screen. */
import { drawMesh, mesh, type Mesh } from "../engine/mesh.ts";
import { ellipse, rect, roundRect } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawAppLogo, type AppLogo } from "./app-logos.ts";
import { drawAvatar } from "./avatars.ts";
import { appear, arrived, DONE, overshooting, write, type Entrance, type Line, type Span } from "./generating.ts";
import { drawIcon, type IconName } from "./icons.ts";
import { drawFilterIcon } from "./round-buttons.ts";
import { drawStatusPieces, type StatusPiece } from "./status.ts";

export const FINANCE = { width: 389.5, height: 842.4 } as const;
const MIDDLE = FINANCE.width / 2;

const GREY = "#999999";
const DARK = "#333333";

/** From blue-white at the top through pink to peach at the bottom. */
const FILL = mesh([
  "f2f0f7 efeff6 eef0f7 e9f0f7 e4f0f8 ddeefa d5ecf9",
  "eeedf4 eeedf6 eaeef4 e5edf7 e1eef8 dbedf8 d3ebf8",
  "eae6f5 eae6f5 e6e7f4 e3e8f5 dfe7f5 dce8f5 d5e8f7",
  "ebdbf1 e8dcf2 e5dff2 e3def2 e0dff2 dbe1f2 d5e1f3",
  "e9ceeb e8d0ed e7d2ee e4d4ed e2d4ed e0d7ee dcd7ee",
  "ebc8eb ebc8e9 e9c8e8 e8c9e7 e5cae6 e5cce6 e4cde7",
  "edc3e3 eec3e1 eec4e0 edc4de edc4db ecc4db ebc4d9",
  "f1c3e0 f1c4de f1c4da f1c3d6 f1c2d1 f2c2cf f1c2cd",
  "f3c8e2 f3c8dd f4c8d8 f4c7d1 f5c5cc f6c4c6 f5c2c1",
  "f4c9e3 f4cbe0 f5cbd9 f6cacf f6c7c6 f7c5be f7c3b9",
  "f4c9e6 f4cbdf f5cbdb f6cad1 f7c9c6 f9c6bb fbc3b2",
]);
/** What the glass of the tab bar lets through. */
const GLASS = mesh([
  "eee1ea e2e1e6 e4e6ee ececec efefef efefef eeeeee eeeeee f1e2dc",
  "ece1e9 e8e6ea ebedf0 ededee efefef efefef eeeeee eeeaea eee0dd",
  "ece1e9 eeeeee eeeeee ededed eeeeee f0f0f0 eeeeee ede9e8 eee0df",
  "ebe0e9 efefef ececec e8e8e8 ececec f0f0f0 eaeaea ececec eee1dd",
  "ede0ec eff0f1 eeeeef efeff0 f0f0f1 f1f1f1 edecec edeceb eee4e1",
]);

/** Where the bar of the search field is, and its first frames. */
const FIELD = { x: 195.8, y: 64.8, width: 243.5, height: 43.9, radius: 17.5, opening: [970.5, 33] as Span };
/** The two round buttons beside it. */
const ROUND: { y: number; radius: number; menu: Entrance; card: Entrance } = {
  y: 86.8, radius: 21.9, menu: { span: [984.2, 26.8], way: [0, 25.8] }, card: { span: [992.2, 29, 2], way: [0, 32] },
};
const FIELD_ICONS: Record<"search" | "mic", { x: number; y: number; size: number; entrance: Entrance }> = {
  search: { x: 96.7, y: 86.7, size: 23.4, entrance: { span: [988.3, 24], way: [0, 5.3], turn: 45 } },
  mic: { x: 293.9, y: 86, size: 19.8, entrance: { span: [1008.4, 24], way: [0, 4.3] } },
};
const SEARCH: Line = { text: "Search", x: 113.4, y: 93.4, from: 993.8, per: 2, style: { size: 17.7, tracking: -0.02, color: GREY } };

/** The date and what is left of the budget. */
const FIGURES: readonly Line[] = [
  { text: "August 2025", x: 145.4, y: 265.9, from: 979.2, per: 1.41, style: { font: "interMedium", size: 17, tracking: -0.036, color: "rgba(60,60,67,0.6)" } },
  {
    text: "$2.456,32", x: 76.9, y: 323.2, from: 989.5, per: 1.86, drop: 25,
    style: { font: "interMedium", size: 47.9, tracking: -0.051, color: "rgba(0,0,0,0.78)" },
  },
  {
    text: "within your budget", x: 125.6, y: 361.1, from: 1005.7, per: 0.91,
    style: { font: "interMedium", size: 17.2, tracking: -0.053, color: "rgba(60,60,67,0.5)" },
  },
];
/** An earlier version of the design gave the amount in euros, inside a pale ring. */
const EUROS: Line = { ...FIGURES[1], text: "2.456,32 €", x: 90, y: 322, style: { ...FIGURES[1].style, size: 46 } };
const RING = { y: 304, radius: 155, line: 20 };

const DOTS = { x: 171.3, y: 501.4, step: 15.94, radius: 4.3, from: 1017.7, per: 1.5, take: 16, drop: 34 };

const SHEET = { x: 16.8, y: 521, width: 355.9, radius: 26.6, opening: [972.4, 44] as Span };
const HANDLE = { y: 527.7, width: 48, height: 3.5, opening: [1010.3, 20] as Span };

interface Row {
  logo: AppLogo | undefined;
  name: string;
  /** Where the name starts. */
  x: number;
  at: string;
  amount: string;
  /** The first frames of its parts: the rows are written from the bottom of the list to the top. */
  from: { name: number; at: number; amount: number; logo: number; chevron: number; divider: number };
}

const ROWS: readonly Row[] = [
  {
    logo: "chatgpt", name: "ChatGPT", x: 97, at: "03:01", amount: "-$20,00",
    from: { name: 1001, at: 1007.6, amount: 1013, logo: 1015.2, chevron: 1001.8, divider: 1000.8 },
  },
  {
    logo: "wolt", name: "Wolt", x: 96, at: "14:32", amount: "-$12,33",
    from: { name: 992.4, at: 998, amount: 1002.8, logo: 1006.9, chevron: 994.2, divider: 990.4 },
  },
  {
    logo: "apple", name: "App Store", x: 95.6, at: "09:45", amount: "+$3.350,00",
    from: { name: 981.2, at: 989, amount: 993.4, logo: 991.7, chevron: 988.1, divider: 977 },
  },
  {
    logo: undefined, name: "Accountable", x: 96.5, at: "11:20", amount: "-$30,00",
    from: { name: 973.2, at: 980, amount: 984, logo: 0, chevron: 977, divider: 0 },
  },
];
/** Offsets inside a row are from the top of its logo. */
const ROW = {
  y: 538.4, step: 85.3, logo: { x: 33.7, size: 50.2, take: 28, drop: 11 }, amount: 335.4,
  name: { y: 20.1, per: 1.4 }, at: { x: 98.2, y: 40.1, per: 2 }, sum: { y: 30.2, per: 1.38 },
  chevron: { x: 352.4, y: 22.9, take: 15 }, divider: { y: 65.2, width: 324.5, take: 20 },
};

const TABS = { y: 741.2, icons: 775.2, line: 0.7 };
/** The tab bar rises from below the screen, and is there before it has arrived. */
const TABS_IN = { drop: 43.5, rise: [985.1, 33] as Span, fade: [985.6, 15.3] as Span };
const TAB_ICONS: ReadonlyArray<readonly [name: IconName, x: number, color: string]> = [
  ["homeSharp", 44.6, C.black], ["globeSharp", 119.9, GREY], ["repeat", 195.2, GREY], ["chartPieSharp", 270.6, GREY],
];
const AVATAR = { x: 345.6, radius: 16.6 };
/** It opens a little too far at first. */
const HOME_BAR = { y: 832, width: 141.8, height: 5.2, from: 1008.2 };

/** The status line's first frames. The time is written digit by digit. */
const STATUS: Record<Exclude<StatusPiece, "time"> | "take" | "drop", number> = { signal: 992.8, wifi: 998.6, battery: 1005.1, take: 15, drop: 9 };
const CLOCK: Line = { text: "9:41", x: 50.4, y: 40, from: 979.3, per: 3.95, style: { font: "interSemibold", size: 16.8, tracking: -0.01, color: C.black } };

export function drawFinanceHome(stage: Stage, time: number): void {
  stage.clipped(rect(0, 0, FINANCE.width, FINANCE.height), () => {
    drawMesh(stage, FILL, 0, 0, FINANCE.width, FINANCE.height);
    drawStatus(stage, time);
    drawTopBar(stage, time);
    for (const line of FIGURES) write(stage, time, line);
    drawDots(stage, time);
    drawTransactions(stage, time);
    drawTabBar(stage, time);
  });
}

/** The finished earlier version, as it looks in a small preview: no status line, brighter, and the amount in euros. */
export function drawFinancePreview(stage: Stage, fill: Mesh): void {
  drawMesh(stage, fill, 0, 0, FINANCE.width, FINANCE.height);
  stage.stroke(ellipse(MIDDLE, RING.y, RING.radius), RING.line, C.white, { alpha: 0.32 });
  drawTopBar(stage, DONE);
  for (const line of [FIGURES[0], EUROS, FIGURES[2]]) write(stage, DONE, line);
  drawDots(stage, DONE);
  drawTransactions(stage, DONE);
  drawTabBar(stage, DONE);
}

function drawStatus(stage: Stage, time: number): void {
  write(stage, time, CLOCK);
  stage.at(1.9, -1.8, 1, () => drawStatusPieces(stage, C.black, (piece) => {
    const p = piece === "time" ? 0 : arrived(time, [STATUS[piece], STATUS.take]);
    return { alpha: p, dy: STATUS.drop * (1 - p), blur: 0 };
  }));
}

function drawTopBar(stage: Stage, time: number): void {
  const button = (x: number, entrance: Entrance, icon: () => void) => appear(stage, time, x, ROUND.y, entrance, () => {
    stage.fill(ellipse(0, 0, ROUND.radius), C.white);
    icon();
  });
  button(38.5, ROUND.menu, () => drawFilterIcon(stage, DARK));
  drawField(stage, time);
  button(351.8, ROUND.card, () => drawIcon(stage, "card", 0, 0, 27, DARK, { width: 1.85 }));
}

function drawField(stage: Stage, time: number): void {
  const { x, y, width, height, radius, opening } = FIELD;
  const w = width * arrived(time, opening);
  if (w <= 0) return;
  stage.fill(roundRect(x - w / 2, y, w, height, Math.min(radius, w / 2)), C.white);
  const { search, mic } = FIELD_ICONS;
  appear(stage, time, search.x, search.y, search.entrance, () => drawIcon(stage, "search", 0, 0, search.size, "#444444", { width: 2.6 }));
  write(stage, time, SEARCH);
  appear(stage, time, mic.x, mic.y, mic.entrance, () => drawIcon(stage, "mic", 0, 0, mic.size, GREY, { width: 2.6 }));
}

function drawDots(stage: Stage, time: number): void {
  for (let i = 0; i < 4; i++) {
    appear(stage, time, DOTS.x + i * DOTS.step, DOTS.y, { span: [DOTS.from + i * DOTS.per, DOTS.take], way: [0, DOTS.drop] }, () =>
      stage.fill(ellipse(0, 0, DOTS.radius), C.black, i ? 0.27 : 1));
  }
}

function drawTransactions(stage: Stage, time: number): void {
  const below = FINANCE.height - SHEET.y;
  const top = FINANCE.height - below * arrived(time, SHEET.opening);
  if (top >= FINANCE.height) return;
  stage.fill(roundRect(SHEET.x, top, SHEET.width, below, [SHEET.radius, SHEET.radius, 0, 0]), C.white);
  drawBar(stage, HANDLE.y, HANDLE.width * arrived(time, HANDLE.opening), HANDLE.height, "#bdbdbf");
  ROWS.forEach((row, i) => stage.at(0, ROW.y + i * ROW.step, 1, () => drawRow(stage, time, row)));
}

/** A thin bar with round ends, in the middle of the screen. */
function drawBar(stage: Stage, y: number, width: number, height: number, color: string): void {
  if (width > 0) stage.fill(roundRect(MIDDLE - width / 2, y, width, height, Math.min(width, height) / 2), color);
}

function drawRow(stage: Stage, time: number, { logo, name, x, at, amount, from }: Row): void {
  const { chevron, divider } = ROW;
  const text = (style: Partial<TextStyle>): TextStyle => ({ size: 16, color: GREY, ...style });
  if (logo) {
    const { take, drop, size } = ROW.logo;
    appear(stage, time, ROW.logo.x, 0, { span: [from.logo, take], way: [0, drop] }, () => drawAppLogo(stage, logo, 0, 0, size));
  }
  const nameStyle = text({ font: "interMedium", color: "#0a0a0a", tracking: -0.01 });
  write(stage, time, { text: name, x, y: ROW.name.y, from: from.name, per: ROW.name.per, style: nameStyle });
  write(stage, time, { text: at, x: ROW.at.x, y: ROW.at.y, from: from.at, per: ROW.at.per, style: text({ size: 14 }) });
  write(stage, time, { text: amount, x: ROW.amount, y: ROW.sum.y, from: from.amount, per: ROW.sum.per, style: text({ size: 16.8, align: "right" }) });
  appear(stage, time, chevron.x, chevron.y, { span: [from.chevron, chevron.take] }, () => drawIcon(stage, "chevronRight", 0, 0, 21, "#c4c4c4", { width: 1.7 }));
  if (logo) drawBar(stage, divider.y, divider.width * arrived(time, [from.divider, divider.take]), 0.9, "#dedede");
}

function drawTabBar(stage: Stage, time: number): void {
  const { y, icons, line } = TABS;
  const rise = TABS_IN.drop * (1 - arrived(time, TABS_IN.rise));
  stage.layer({ alpha: arrived(time, TABS_IN.fade) }, () => stage.at(0, rise, 1, () => {
    drawMesh(stage, GLASS, 0, y, FINANCE.width, FINANCE.height - y);
    stage.fill(rect(0, y, FINANCE.width, line), "#d9d9d9");
    for (const [name, x, color] of TAB_ICONS) drawIcon(stage, name, x, icons, 24, color);
    drawAvatar(stage, "runner", AVATAR.x, icons, AVATAR.radius, { width: 0.6, color: "#c9b9b4" });
  }));
  drawBar(stage, HOME_BAR.y - HOME_BAR.height / 2, HOME_BAR.width * overshooting(time, HOME_BAR.from), HOME_BAR.height, C.black);
}
