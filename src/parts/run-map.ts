/**
 * The night map behind the first run: Berlin, with lakes in the west and forests around it. Redrawn by hand in few, straight lines after
 * the map in the original film, without map data, so it is a picture and no good for finding the way.
 * In points of a phone screen 390 wide and 844 tall. Roads and shores are written as "x y, x y, ..." and drawn as straight pieces.
 */
import { withAlpha } from "../engine/color.ts";
import { ellipse, polygon, polyline, rect, roundRect, softened } from "../engine/shape.ts";
import type { Picture, Stage } from "../engine/stage.ts";
import { pointsOf } from "./curve.ts";

/** Where the map lies on the screen, and how round its corners are. */
export const MAP = { x: 11.4, y: 167.3, width: 365.7, height: 579, radius: 42 } as const;

const INK = {
  land: "#202a3d", lake: "#0d1731", forest: "#28353c", river: "#121b35",
  motorway: "#8b91a0", road: "#59627a", lane: "#343d50", ground: "#05070b",
} as const;

/** Forests and parks. */
const PARKS = [
  `92 251.5, 118 247.5, 137 251, 146.5 262, 142.5 274, 127.5 290.5, 137 304.5, 115.5 311.5, 101.5 315, 82.5 321, 63.5 323.5, 55.5 334,
    54.5 311.5, 71 296, 82.5 285.5, 81.5 262`,
  "10.5 198.5, 33 197.5, 59 205.5, 80 222, 67.5 238.5, 26 259.5, 10.5 262",
  "10.5 321, 33 318.5, 37.5 335, 23.5 341, 10.5 342",
  "148.5 185.5, 165 176, 177 180, 170 192.5, 151 192.5",
  "102.5 229, 119 220, 129.5 229, 122.5 238.5, 106 241",
  "195.5 203, 212 199.5, 213.5 217.5, 198 218",
  "198 246, 217 248, 212 261, 200.5 257.5",
  "287.5 170, 294.5 189, 278 205.5, 269 184.5",
  "306.5 271.5, 323 271.5, 320.5 290.5, 304 288",
  "356 209, 377 222, 377 241, 360.5 229",
  "337 311.5, 351 309, 346.5 323.5, 337 321",
  "294.5 333, 303 328, 304 354, 298 355",
  "200.5 302, 219.5 300, 214.5 318.5, 200.5 314",
  "10.5 351, 47 351, 56.5 357, 38 372.5, 10.5 374.5",
  "316 345.5, 367.5 345.5, 377 363, 360.5 386.5, 342 379.5, 320.5 367.5",
  "353.5 400.5, 377 398.5, 377 450, 358.5 438.5",
  "10.5 351, 19 349, 26 345.5, 10.5 345.5",
];

/** Lakes, and the wide river that joins them. */
const LAKES = [
  `131 181, 115.5 201, 105 206.5, 101.5 225.5, 87.5 232.5, 80 245.5, 75 255, 73.5 276, 67.5 290.5, 49.5 297, 33 304.5, 10.5 309, 10.5 320,
    33 314.5, 42.5 323.5, 37.5 335.5, 47 339.5, 53.5 332.5, 55 307.5, 68.5 294, 77.5 284.5, 80.5 258.5, 89.5 251.5, 106 239, 101 236,
    95 243.5, 91.5 237.5, 104.5 226.5, 105.5 209, 122.5 201.5, 134.5 185.5`,
  "131 181, 132.5 172.5, 140.5 169.5, 158 168.5, 160 172.5, 148.5 181, 137 184",
  "294.5 307.5, 303 314, 309.5 333, 307 354, 303 354.5, 304 334, 297.5 321",
  "177 182, 185 180, 182.5 185, 178 186",
  "30.5 411, 33.5 411, 33.5 418.5, 31.5 418.5",
];

/** Narrow rivers and canals. */
const RIVERS = [
  "104 206.5, 118 207.5, 134.5 213",
  "138 184.5, 151 201, 174.5 203.5, 195.5 215",
  "129.5 218.5, 144 226.5, 156 228",
  "172.5 231.5, 172.5 241, 186.5 248.5",
  "259.5 277.5, 271 291.5, 291 311.5",
  "67.5 325, 82.5 321.5, 91 323.5, 104 314.5",
  "307.5 351, 311 363, 320.5 375, 334.5 380.5, 349 386.5, 358.5 396.5, 372.5 397",
  "351 391, 349.5 424, 354 438.5, 365.5 448, 377 453.5",
  "52 380.5, 80 382, 106 380.5",
  "125 302, 133 296",
  "12 269, 16 263",
];

/** The motorways, the brightest lines on the map. */
const BRIGHT = [
  "18 185, 28.5 191.5, 38 195",
  "191 165.5, 193 172.5, 197 182, 197 196, 193.5 201, 181 212.5",
  "318 165.5, 314.5 176, 310 183, 293.5 197.5",
  "227 239.5, 228.5 249, 227 262",
  "145 266.5, 115.5 288, 61.5 328, 57.5 338.5, 58 356.5, 56.5 357, 40 373.5, 21.5 376.5",
  "167.5 330, 190 315",
  "160.5 307, 162 314",
  "234.5 343.5, 254.5 346.5, 271 349, 273 363, 278 374.5",
  "346 382, 342 405.5",
];

/** Main roads. */
const MAIN = [
  "38 195, 59 206.5, 80 223, 115.5 246.5, 153.5 254, 212 263, 224 266.5",
  "293.5 197.5, 287.5 217.5, 284 234, 271 252.5, 260.5 265.5",
  "227.5 165.5, 230 188, 237.5 192.5, 237 215, 233.5 235, 227 239.5",
  "224 275, 225 287, 233 294, 227.5 305.5, 220.5 323.5, 214.5 338.5, 212 365.5, 211 417, 208.5 429",
  "211.5 450, 214 469, 216.5 483, 221 490.5, 219.5 503",
  `280 165.5, 277 179.5, 273.5 192, 269 193.5, 266.5 203, 272.5 217.5, 273 229, 267 243, 276 249, 286.5 262, 289 285.5, 278 299.5, 290 309,
    283 314.5, 292.5 331.5, 301.5 353.5, 316 384, 330 412.5, 340.5 431.5`,
  "372.5 188.5, 342 201, 334.5 209, 331 221, 316 231.5, 312.5 241, 293.5 245.5, 273.5 258.5, 261 269",
  "205 199.5, 211 199.5, 223 217.5, 233.5 235",
  "182 228.5, 205 227.5, 236 214.5, 281.5 234, 292.5 245.5",
  "260.5 263.5, 269 269, 286.5 270.5, 313.5 267.5, 349 274, 377 271",
  "377 258, 360.5 276, 356 290.5, 358 302, 355 311.5",
  "261 271, 289 285.5, 313.5 296, 337 305.5, 356 311.5, 377 323.5",
  "261 267, 257 271.5, 250 278, 238 278, 224 275.5, 212 288, 207.5 297.5, 195.5 304.5, 194.5 301, 200.5 282, 208.5 275, 209.5 263",
  "195.5 304.5, 199 312.5",
  "10.5 339.5, 40 341, 54.5 346.5, 89.5 341.5, 115.5 343.5, 162.5 332.5",
  "284 383, 298 402, 307.5 410, 306 426.5, 296 444, 299.5 458.5, 307.5 475, 308.5 482, 306.5 497.5, 305.5 521, 298 537, 292.5 560.5, 292.5 617, 294 659.5",
  "10.5 396.5, 21.5 397, 29.5 405.5, 47 411, 59 422, 80 435, 94.5 440.5, 100.5 449",
  "211 365, 205 366, 188.5 385.5, 170 403, 153.5 418.5",
  "139 422.5, 129.5 426.5, 118 435, 108.5 450, 99 459.5, 95.5 473.5, 92 492.5, 88.5 508, 82.5 521, 73 535",
  "10.5 495, 21.5 495, 42.5 502, 52 507, 78 504.5, 92 508, 111 516, 146 523",
  "63.5 544, 58 554.5, 47 559, 34.5 555, 26 559, 23.5 573.5, 19.5 585, 30.5 605, 32 619.5, 28.5 629",
  "244 541, 261.5 541.5, 294.5 551, 316 557, 325.5 565, 332.5 572, 351 579.5, 377 582.5",
  "325.5 448, 329 462, 323 478.5, 309.5 493.5",
  "280.5 485, 306.5 482.5",
];

/** Quiet roads and railway lines. */
const MINOR = [
  `340.5 431.5, 325.5 443, 311 450, 292.5 453, 273.5 459.5, 266.5 464.5, 257 472.5, 243 472.5, 231 475.5, 221.5 465.5, 210 461, 191 455.5,
    174.5 450, 153.5 437, 145 429`,
  "307.5 410, 325.5 416.5, 330 413.5",
  "12 261, 26 259.5, 52 241, 80 223",
  "49.5 172.5, 42.5 193.5, 56.5 215, 68.5 229",
  "45 203, 82.5 198.5, 111 202, 134.5 209, 174.5 203",
  "238 295, 278 300",
  "153.5 254, 144 236, 125 217.5, 111 203",
  "101.5 337.5, 89.5 356.5",
  "144 360.5, 134.5 391, 139 422.5",
  "250 356, 261.5 407.5, 257 469",
  "236 343.5, 243 311.5, 257 281",
  "318 269, 316 297.5, 323 337.5, 316 384",
  "134.5 215, 162.5 229, 205 227.5",
];

const LABELS: ReadonlyArray<readonly [name: string, x: number, baseline: number, size: number, color: string]> = [
  ["Berlin", 239.9, 271.8, 13, "#ffffff"], ["Grunewald", 93.4, 298.2, 8.4, "#97a596"], ["Kleinmachnow", 75, 373.6, 8.7, "#a9adb6"],
  ["Teltow", 104.3, 388.4, 8.7, "#a9adb6"], ["Stahnsdorf", 55.8, 394.2, 8.7, "#a9adb6"], ["Großbeeren", 119.7, 456.8, 8.7, "#8e939e"],
  ["Ludwigsfelde", 65.5, 511.5, 8.7, "#747a86"], ["BER", 271.8, 496.8, 7.6, "#5d5fa0"], ["Zeuthen", 362.4, 530.3, 8.7, "#646a76"],
  ["Königs", 340.6, 590, 8.2, "#5b606b"], ["Wusterhausen", 340.6, 598.7, 8.2, "#5b606b"],
];

/** Road numbers: blue on motorways, yellow on other roads. */
const BADGES: ReadonlyArray<readonly [number: string, x: number, y: number, kind: keyof typeof BADGE]> = [
  ["100", 194.5, 228.5, "motorway"], ["115", 16.6, 379, "motorway"], ["113", 279.4, 377.8, "motorway"],
  ["101", 146.8, 422.5, "road"], ["96", 218.1, 505.8, "road"], ["101", 69.1, 540, "road"], ["101", 19, 647, "road"],
];
const BADGE = {
  motorway: { width: 19.5, height: 10.8, radius: 5.4, fill: "#495794", ink: "#c6cdec" },
  road: { width: 16.2, height: 9.2, radius: 2, fill: "#8d8450", ink: "#38351d" },
} as const;

/** How much of the map has sunk into the dark, from the upper half down to the lower edge of its card. */
const DUSK: ReadonlyArray<readonly [y: number, darkness: number]> = [
  [290, 0], [356, 0.16], [385, 0.28], [442, 0.41], [500, 0.56], [557, 0.68], [615, 0.8], [672, 0.89], [730, 1],
];

/** Paints the whole map with outlines, so that it stays sharp at any size. `drawDusk` goes on top. */
function paintRunMap(stage: Stage): void {
  const { x, y, width, height } = MAP;
  stage.clipped(roundRect(x, y, width, height, MAP.radius), () => {
    stage.fill(rect(x, y, width, height), INK.land);
    for (const park of PARKS) stage.fill(softened(polygon(pointsOf(park)), 5), INK.forest);
    for (const lake of LAKES) stage.fill(softened(polygon(pointsOf(lake)), 1.5), INK.lake);
    const lines = (all: readonly string[], line: number, color: string) => {
      for (const one of all) stage.stroke(polyline(pointsOf(one)), line, color, { cap: "round", join: "round" });
    };
    lines(RIVERS, 1.9, INK.river);
    lines(MINOR, 0.9, INK.lane);
    lines(MAIN, 1.7, INK.road);
    lines(BRIGHT, 1.9, INK.motorway);
    drawForestSign(stage);
    drawAirport(stage);
    for (const badge of BADGES) drawBadge(stage, ...badge);
    for (const [name, cx, baseline, size, color] of LABELS) {
      stage.text(name, cx, baseline, { font: "interMedium", size, color, align: "center" });
    }
  });
}

/** Lets the lower part of the map, and whatever has been drawn on it, sink into the dark. */
export function drawDusk(stage: Stage): void {
  const [top, foot] = [DUSK[0][0], DUSK[DUSK.length - 1][0]];
  const { x, y, width, height, radius } = MAP;
  stage.fill(roundRect(x, top, width, y + height - top, [0, 0, radius, radius]), {
    from: [0, top], to: [0, foot], stops: DUSK.map(([at, dark]) => [(at - top) / (foot - top), withAlpha(INK.ground, dark)]),
  });
}

function drawBadge(stage: Stage, number: string, x: number, y: number, kind: keyof typeof BADGE): void {
  const { width: w, height: h, radius, fill, ink } = BADGE[kind];
  stage.fill(roundRect(x - w / 2, y - h / 2, w, h, radius), fill);
  stage.text(number, x, y + 2.7, { font: "interBold", size: 7.4, color: ink, align: "center" });
}

/** A tree in a pale disc marks the forest. */
function drawForestSign(stage: Stage): void {
  stage.fill(ellipse(93.2, 282.8, 5.9), "#abcda0");
  stage.fill(ellipse(93.2, 281.6, 2.9), "#1f3a22");
  stage.fill(rect(92.6, 283, 1.2, 3.2), "#1f3a22");
}

function drawAirport(stage: Stage): void {
  stage.fill(roundRect(267.4, 480.6, 8.8, 8.4, 1.6), "#4a4d92");
  stage.stroke(polyline([[271.8, 482], [271.8, 487.6]]), 1.2, "#b9bce6");
  stage.stroke(polyline([[269, 485], [271.8, 483.6], [274.6, 485]]), 1.2, "#b9bce6");
  stage.stroke(polyline([[278, 483.6], [282, 485.4], [278, 487.2]]), 0.9, INK.road);
}

const pictures = new Map<number, Picture>();

/** The map as a picture that covers `MAP`, painted once at `detail` pixels per point. */
export function runMap(stage: Stage, detail: number): Picture {
  let picture = pictures.get(detail);
  if (!picture) {
    picture = stage.picture(Math.ceil(MAP.width * detail), Math.ceil(MAP.height * detail), (sheet) =>
      sheet.at(-MAP.x * detail, -MAP.y * detail, detail, () => paintRunMap(sheet)));
    pictures.set(detail, picture);
  }
  return picture;
}
