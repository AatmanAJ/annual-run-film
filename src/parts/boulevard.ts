/** The picture behind the sixth phone: a boulevard at night, from the air, running away to the top. In units of the phone's frame. */
import { polygon, polyline, rect } from "../engine/shape.ts";
import type { Picture, Stage } from "../engine/stage.ts";
import { FRAME } from "./draft-frame.ts";
import { pointsOf } from "./curve.ts";
import { drawHouse, drawRoads, drawTrees, type AirView, type House, type HouseInk, type Road } from "./skyline.ts";

/** Pixels of the picture for one unit: few, for a soft picture. */
const DETAIL = 1;
const VIEW: AirView = { nadir: [195, 1700], horizon: -140 };
const GROUND = "#2c2d40";
const INK: HouseInk = { roof: "#343645", wall: "#050f22", shade: "#04101f", yard: "#04101f", ridge: "#10131f" };
const ASPHALT = "#5f6276";

/** Both carriageways and the street they come from, as areas: they widen towards the camera. */
const CARRIAGEWAYS = [
  `120 -10, 140 50, 155 100, 168 142, 178 176, 166 198, 163 240, 155 390, 150 480, 146 560, 141 660, 137 745, 138 775, 155 806, 167 850,
    214 850, 216 812, 249 772, 251 700, 251 640, 248 560, 241 480, 233 390, 217 245, 212 200, 196 180, 190 162, 179 130, 168 90, 158 50,
    146 -10`,
];
/** The planted strip between them. */
const MEDIAN = `187 188, 179 200, 180 245, 177 390, 175 480, 174 560, 172 660, 172 750, 187 797, 217 760, 218 700, 220 620, 219 560,
  216 480, 211 390, 202 245, 196 204`;
/** The street that crosses it, one area for each direction. */
const CROSS_STREETS = [
  "117 154, 128 157, 180 179, 205 183, 270 207, 262 213, 190 187, 117 160",
  "117 176, 126 179, 162 196, 212 218, 277 242, 277 248, 205 223, 150 198, 117 182",
];

const PAVED = "#4d5063";
const LINES: readonly Road[] = [
  // Pavements along the houses.
  [3, "#565a6e", "114 270, 111 300, 101 380, 91 460, 82 508"], [5, "#50536a", "82 508, 74 535, 65 575, 54 640, 42 700, 28 770"],
  [3, "#565a6e", "262 318, 275 390, 290 472, 299 522"], [5, "#50536a", "299 522, 312 562, 325 640, 338 710, 350 770"],
  [2.6, "#6a6e84", "164 58, 186 110, 200 146, 208 166"], [1.4, "#6a6e84", "146 112, 153 138, 160 161"], [1.5, "#6a6e84", "222 172, 224 184, 262 200, 290 206"],
  // Crossings.
  [2.2, "#7d8197", "118 149.5, 171 149"], [2.4, "#6a6e84", "125 172.7, 231 172.5"], [1.6, PAVED, "180 134, 194 134"], [1.6, PAVED, "128 230, 118 246"],
  [2, PAVED, "100 306, 121 306"], [2, PAVED, "85 385, 114 385"], [2, PAVED, "265 365, 297 365"], [2, PAVED, "280 391, 295 391"],
  [3, PAVED, "177 448, 213 448"], [3, PAVED, "237 448, 245 448"], [3, PAVED, "276 447, 311 447"], [2.4, "#45485a", "56 500, 148 500"],
  [2.6, PAVED, "82 506, 148 506"], [2.6, PAVED, "177 506, 217 506"], [2.6, PAVED, "243 506, 323 507"], [8.5, "#565a6e", "55 526, 148 526"],
  [8.5, "#565a6e", "245 527, 332 528"], [2, PAVED, "177 529, 198 531, 219 528"], [3, PAVED, "57 547, 147 547"], [3, PAVED, "249 547, 331 548"],
];
/** Markings on the road, as "x y width": the narrow ones are arrows, the wide ones stop lines of short bars. */
const SPARKS = `170 202 4, 187 184 4, 205 213 4, 182 162 5, 170 235 4, 247 204 7, 245 232 6, 222 172 5, 128 150 8, 180 180 4, 163 452 7,
  227 475 7, 161 506 11, 229 506 11, 160 547 11, 233 548 11, 221 399 4, 235 704 8, 275 525 9, 75 525 8, 302 527 7`;

/** The deep shade between the houses on either side. */
const SHADES = [
  "-10 -10, 112 -10, 143 60, 143 112, 112 112, 117 160, 114 210, 104 270, 92 340, 74 440, 60 500, 52 580, 26 700, -10 800",
  "172 -10, 410 -10, 410 800, 386 760, 350 640, 332 560, 312 505, 316 450, 296 400, 284 320, 278 250, 262 238, 262 212, 290 206, 231 180, 231 142, 205 142",
];

/** From the far end to the near one, so that every house covers what is behind it. */
const HOUSES: readonly House[] = [
  { roof: "-10 8, 88 10, 96 26, -10 26", height: 30 },
  { roof: "196 6, 300 4, 310 22, 204 26", height: 34 },
  { roof: "318 22, 400 20, 400 40, 326 42", height: 26 },
  { roof: "-10 48, 66 50, 66 64, -10 66", height: 40 },
  { roof: "72 62, 143 60, 143 72, 74 74", height: 42 },
  { roof: "186 70, 222 70, 239 101, 204 101", height: 52 },
  { roof: "234 66, 284 70, 280 82, 232 80", height: 20 },
  { roof: "300 60, 400 64, 400 82, 296 78", height: 20 },
  { roof: "232 87, 288 84, 271 100, 240 99", height: 32 },
  {
    roof: "272 92, 298 91, 306 84, 331 84, 328 91, 400 92, 400 97, 345 97, 357 114, 306 115, 300 101, 270 99", height: 26,
    yards: ["315 95, 332 95, 333 104, 317 104"],
  },
  { roof: "268 113, 284 112, 285 108, 301 108, 307 120, 268 120", height: 20 },
  { roof: "357 120, 359 112, 375 110, 376 103, 400 101, 400 120", height: 24 },
  { roof: "231 135, 262 131, 400 130, 400 140, 330 139, 300 146, 276 141, 274 149", height: 74 },
  { roof: "299 157, 318 152, 400 152, 400 190, 362 176, 328 165", height: 40, yards: ["355 160, 372 156, 400 157, 400 161"] },
  { roof: "-10 114, 20 116, 14 126, -10 126", height: 30 },
  { roof: "22 118, 112 119, 114 123, 108 141, 15 141", height: 48 },
  { roof: "-10 168, 20 168, 17 180, 60 180, 61 168, 109 167, 106 185, -10 185", height: 26 },
  { roof: "-10 199, 52 199, 55 192, 101 192, 102 208, -10 208", height: 30 },
  { roof: "262 211, 306 206, 393 241, 348 251, 285 251, 264 238", height: 80, yards: ["321 240, 347 241, 346 246, 325 246"] },
  { roof: "-10 230, 98 229, 95 248, 40 248, 46 237, -10 238", height: 26 },
  { roof: "292 316, 340 312, 352 312, 362 320, 370 318, 373 341, 368 350, 367 360, 300 360, 296 332", height: 24 },
  { roof: "374 310, 400 306, 400 322, 375 322", height: 30 },
  {
    roof: "-10 261, 96 261, 78 340, 62 416, 46 421, -10 421", height: 62,
    yards: ["3 268, 43 268, 42 271, 3 272", "-10 280, 31 280, 18 320, -10 322", "-10 330, 14 330, 8 351, -10 352"],
  },
  { roof: "313 374, 370 373, 371 362, 382 362, 390 375, 410 375, 410 455, 316 456, 325 431", height: 30 },
  { roof: "-10 467, 38 467, 51 478, 34 560, 14 680, -10 770", height: 60 },
  { roof: "340 477, 346 473, 410 472, 410 760, 388 690, 361 565, 345 520", height: 60 },
];

const LAWN = "112 113, 146 113, 150 144, 119 144";
const TREES = `28 90 9, 44 96 9, 52 110 7, 36 104 8, 86 108 7, 104 111 6, 62 108 5, 150 134 5, 148 190 9, 144 184 6, 144 216 11,
  162 222 9, 139 232 10, 150 238 8, 236 244 10, 243 170 9, 240 178 7, 124 372 10, 122 392 13, 114 412 13, 130 412 12, 112 432 14,
  256 446 8, 268 452 8, 248 456 8, 114 532 11, 102 560 14, 120 566 14, 88 584 12, 108 584 13, 98 604 11, 196 540 11, 212 546 9, 178 554 9,
  196 562 13, 188 578 12, 206 580 12, 262 536 11, 280 532 12, 292 546 11, 268 556 14, 284 566 14, 272 588 15, 298 596 14, 312 610 16,
  292 628 15, 270 620 13, 284 652 13, 292 676 13, 276 690 10, 300 684 10, 330 466 8, 318 486 9, 324 508 8, 196 606 10, 192 626 9`;
/** Palms lit from below, on the roof terraces and in the park. */
const PALMS = "360 204 9, 372 202 6, 86 108 5, 40 92 6";
/** Trunks that stand clear of the crowns: x, top, bottom. */
const TRUNKS: ReadonlyArray<readonly [x: number, top: number, bottom: number]> = [
  [125, 430, 468], [150, 138, 152], [242, 178, 197], [259, 456, 488], [251, 380, 406], [97, 604, 640], [192, 620, 672], [285, 690, 722], [147, 196, 208],
];

/** The street darkens towards the camera, where the words of the screen stand. */
const NIGHT = {
  from: [0, 0], to: [0, FRAME.height],
  stops: [
    [0, "#05070d8c"], [0.09, "#05070d33"], [0.17, "#05070d00"], [0.3, "#05070d40"], [0.5, "#05070d6b"], [0.66, "#05070d94"],
    [0.85, "#05070dc0"], [1, "#05070dd6"],
  ],
} as const;

function paint(stage: Stage): void {
  const { width, height } = FRAME;
  stage.fill(rect(0, 0, width, height), GROUND);
  stage.fill(polygon(pointsOf(LAWN)), "#3f5145");
  for (const area of [...CROSS_STREETS, ...CARRIAGEWAYS]) stage.fill(polygon(pointsOf(area)), ASPHALT);
  stage.fill(polygon(pointsOf(MEDIAN)), "#2d2f45");
  stage.fill(polygon(pointsOf("185 473, 200 473, 199 499, 182 499")), "#474b52");
  drawRoads(stage, LINES);
  for (const [x, y, w] of pointsOf(SPARKS) as unknown as ReadonlyArray<readonly [number, number, number]>) drawMarking(stage, x, y, w);
  for (const shade of SHADES) stage.fill(polygon(pointsOf(shade)), INK.wall);
  for (const house of HOUSES) drawHouse(stage, VIEW, house, INK);
  for (const [x, top, bottom] of TRUNKS) stage.stroke(polyline([[x, top], [x, bottom]]), 2.4, "#0b1017");
  drawTrees(stage, TREES, { dark: "#0f181e", light: "#2a3636" });
  drawTrees(stage, PALMS, { dark: "#2d3c33", light: "#5c6f58" });
  stage.fill(rect(0, 0, width, height), NIGHT);
}

const PAINT = { color: "#a4a8bc", alpha: 0.6 };

function drawMarking(stage: Stage, x: number, y: number, width: number): void {
  const bar = (dx: number, dy: number, w: number, h: number) => stage.fill(rect(x + dx - w / 2, y + dy - h / 2, w, h), PAINT.color, PAINT.alpha);
  if (width < 6) {
    bar(0, 0, 1.1, width * 1.4);
    bar(0, -width * 0.2, width * 1.6, 1.3);
  } else for (let dx = -width * 0.6; dx <= width * 0.6; dx += 1.9) bar(dx, 0, 1, 3);
}

let picture: Picture | undefined;

/** Lays the boulevard down in the frame; whoever calls it clips it. */
export function drawBoulevard(stage: Stage): void {
  const { width, height } = FRAME;
  picture ??= stage.picture(width * DETAIL, height * DETAIL, (sheet) => sheet.at(0, 0, DETAIL, () => paint(sheet)));
  stage.image(picture, 0, 0, width, height);
}
