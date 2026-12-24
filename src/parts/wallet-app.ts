/** The finance app of the first shot: a budget ring over a sheet of transactions. In points of a phone screen 390 wide and 844 tall. */
import { ellipse, polyline, rect, roundRect } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawIcon } from "./icons.ts";
import { drawMerchant, type Merchant } from "./merchants.ts";

export const SCREEN = { width: 390, height: 844 };
const MIDDLE = SCREEN.width / 2;

const GROUND = "#f1f2f7";
const GREY = "#8c8c8c";

/** Ticks all round, clockwise from the top: blue for the three quarters of the budget that are spent, white for the rest. */
const RING = { y: 306.15, inner: 144.7, outer: 164.15, line: 2.14, step: 2.4, spent: 272, color: "#5aa3f1" };

const FIGURES: ReadonlyArray<readonly [text: string, baseline: number, style: TextStyle]> = [
  ["August 2025", 265.8, { font: "grotesk", size: 16.2, tracking: 0.025, color: GREY, align: "center" }],
  ["2.456,32 €", 324.4, { font: "grotesk", size: 49.6, tracking: -0.0055, color: C.black, align: "center" }],
  ["within your budget", 360.9, { font: "grotesk", size: 16.35, tracking: 0.008, color: GREY, align: "center" }],
];

const DOTS = { x: 171.3, y: 502.9, step: 16, radius: 4.05 };
/** Its lower end lies out of sight behind the tab bar. */
const SHEET = { x: 16.4, y: 526.8, width: 357.2, height: 280, radius: 26 };
/** The soft edge around the sheet: how far each layer reaches and how dark it is. */
const SHADOW = [[4.5, 0.008], [2.5, 0.01], [1, 0.018]] as const;
const HANDLE = { y: 532.5, width: 47.2, height: 4 };

interface Row {
  merchant: Merchant;
  name: string;
  at: string;
  amount: string;
  /** The icon's top left corner and side. */
  icon: readonly [x: number, y: number, size: number];
  /** Letter spacing in em. */
  tracking: readonly [name: number, at: number, amount: number];
}
const ROWS: readonly Row[] = [
  { merchant: "on", name: "On Running", at: "3:01 AM", amount: "–$20.00", icon: [31.9, 542.4, 52.4], tracking: [-0.016, 0.006, 0.017] },
  { merchant: "strava", name: "Strava", at: "2:32 PM", amount: "–$12.33", icon: [32.1, 627.1, 52.6], tracking: [-0.002, 0.005, 0.01] },
  { merchant: "nike", name: "Nike", at: "", amount: "–$89.99", icon: [32.3, 711.1, 52.1], tracking: [0.013, 0, 0.012] },
];
/** Where the rest of a row lies; heights are from the top of the row. */
const ROW = { y: 542.4, step: 84.57, textX: 96.6, name: 21.85, at: 42.3, amount: 31.8, amountX: 339, chevronX: 353.2, chevronY: 26.1, divider: 67.1 };

export function drawApp(stage: Stage): void {
  stage.fill(rect(0, 0, SCREEN.width, SCREEN.height), GROUND);
  drawRing(stage);
  for (const [text, y, style] of FIGURES) stage.text(text, MIDDLE, y, style);
  for (let i = 0; i < 4; i++) stage.fill(ellipse(DOTS.x + i * DOTS.step, DOTS.y, DOTS.radius), i ? "#a9abae" : C.black);
  for (const [reach, dark] of SHADOW) {
    stage.fill(roundRect(SHEET.x - reach, SHEET.y - reach, SHEET.width + 2 * reach, SHEET.height, SHEET.radius + reach), C.black, dark);
  }
  stage.fill(roundRect(SHEET.x, SHEET.y, SHEET.width, SHEET.height, SHEET.radius), C.white);
  stage.fill(roundRect(MIDDLE - HANDLE.width / 2, HANDLE.y, HANDLE.width, HANDLE.height, HANDLE.height / 2), "#bdbdbf");
  ROWS.forEach((_, i) => drawRow(stage, i));
}

function drawRing(stage: Stage): void {
  for (let degrees = 0; degrees < 360; degrees += RING.step) {
    const color = degrees < RING.spent ? RING.color : C.white;
    stage.at(MIDDLE, RING.y, 1, () => stage.stroke(polyline([[0, -RING.inner], [0, -RING.outer]]), RING.line, color), degrees);
  }
}

function drawRow(stage: Stage, index: number): void {
  const { merchant, name, at, amount, icon, tracking } = ROWS[index];
  const y = ROW.y + index * ROW.step;
  drawMerchant(stage, merchant, ...icon);
  stage.text(name, ROW.textX, y + ROW.name, { font: "grotesk", size: 17.9, tracking: tracking[0], color: C.black });
  stage.text(at, ROW.textX, y + ROW.at, { font: "grotesk", size: 15.7, tracking: tracking[1], color: GREY });
  stage.text(amount, ROW.amountX, y + ROW.amount, { font: "grotesk", size: 17.85, tracking: tracking[2], color: GREY, align: "right" });
  drawIcon(stage, "chevronRight", ROW.chevronX, y + ROW.chevronY, 21, "#c4c4c4", { width: 2.05 });
  if (index < ROWS.length - 1) stage.fill(rect(32.2, y + ROW.divider, 325.4, 0.9), "#e5e5e5");
}
