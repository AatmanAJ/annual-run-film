/**
 * The picture behind the fifth phone: a quarter of a city at night from almost straight above, with its streets where the original film
 * has them. In units of the phone's frame.
 */
import { polygon, polyline, rect, softened } from "../engine/shape.ts";
import type { Picture, Stage } from "../engine/stage.ts";
import { FRAME } from "./draft-frame.ts";
import { curve, pointsOf } from "./curve.ts";
import { drawHouse, drawRoads, drawSeams, drawTrees, type AirView, type House, type HouseInk, type Road } from "./skyline.ts";

/** Pixels of the picture for one unit: few, for a soft picture. */
const DETAIL = 1;
const VIEW: AirView = { nadir: [500, 1600], horizon: -4000 };
const GROUND = "#2c2f42";
const INK: HouseInk = { roof: "#363749", wall: "#191b2c", shade: "#070e22", yard: "#10172c", ridge: "#10131f" };
const ASPHALT = "#666a80";
const PAVED = "#5d6176";
/** The boulevard lies in the darker half, and still shines. */
const MOONLIT = "#74778b";
const LANE = "#34364a";

/** From the ground up: the strips the streets lie in, then the roadways, then lanes and paths between the houses. */
const ROADS: readonly Road[] = [
  [30, "#33354a", "-10 158, 60 181, 160 224, 300 283, 400 322"],
  [30, LANE, "176 -10, 169 80, 162 180, 155 250, 148 310, 139 400, 129 490, 122 580"],
  [22, LANE, "400 180, 344 252, 292 325, 240 400"],
  [46, "#34364a", "-10 508, 60 556, 125 602, 200 648, 300 708, 400 776"],
  // The avenue that falls from the left to the right edge, with its side lane.
  [12.5, ASPHALT, "-10 151, 45 173, 100 193, 160 218, 240 250, 300 276, 400 314"],
  [2.8, "#7c8096", "-10 167, 60 191, 120 212, 180 245, 280 285, 300 293, 340 308, 400 336"],
  // The street from top to bottom, and the two that meet the avenue.
  [10, PAVED, "173 -10, 168 80, 162 180, 155 250, 150 310, 143 380, 133 480, 126 560, 122.5 640, 121.5 740, 122 860"],
  [2, PAVED, "135 270, 128 350, 122 440, 115 540"],
  [1.6, PAVED, "171 290, 166 340, 157 420, 152 500, 148 575"],
  [9, "#585c71", "65 -10, 60 60, 54 110, 48 142, 38 168"],
  [10.5, ASPHALT, "400 172, 340 246, 314 280, 288 322, 250 378, 237 398"],
  // The boulevard at the foot: two carriageways with a green strip in between.
  [13, MOONLIT, "-10 496, 60 548, 125 586, 200 629, 270 670, 330 712, 400 757"],
  [13, MOONLIT, "-10 524, 60 572, 100 603, 125 620, 200 664, 300 726, 400 794"],
  [3, "#6b6f85", "-10 485, 30 508, 70 535, 112 562"],
  [3.6, PAVED, "250 394, 292 420, 330 446, 400 494"],
  [4, PAVED, "310 449, 340 470, 400 510"],
  [2.6, "#5b5f74", "291 482, 280 493, 268 497, 252 499, 247 508, 257 519"],
];
/** The path round the square, and short crossings from kerb to kerb. */
const PATH = "134 533, 183 535, 180 578, 163 602, 148 578";
const CROSSINGS = [
  "130 330, 150 330", "118 378, 143 378", "117 459, 137 459", "116 482, 131 482", "116 487, 131 487", "148 366, 160 366",
  "146 403, 160 403", "168 110, 184 110", "118 657, 100 657", "210 636, 215 626",
];

const HOUSES: readonly House[] = [
  {
    roof: "-20 -20, 46 -20, 40 85, 33 130, -20 114", height: 16,
    yards: ["-5 66, 21 68, 20 89, -5 88", "0 101, 17 104, 17 112, 0 111", "0 20, 24 20, 22 38, 0 38"],
  },
  {
    roof: "80 -20, 146 -20, 141 60, 138 176, 62 143, 69 80", height: 17,
    yards: ["104 57, 126 57, 125 76, 103 75", "90 92, 124 92, 120 134, 84 130, 87 110", "98 18, 130 22, 128 36, 97 34"],
  },
  {
    roof: "196 -20, 420 -20, 420 100, 306 246, 180 200, 184 100", height: 18,
    yards: [
      "208 85, 241 85, 240 104, 207 104", "207 107, 218 117, 251 118, 250 134, 206 134", "325 83, 354 90, 345 104, 323 97",
      "358 93, 388 100, 380 116, 355 108", "345 120, 373 130, 355 149, 338 139", "313 155, 346 165, 336 184, 308 178",
      "262 193, 291 200, 283 220, 256 208", "292 196, 319 202, 304 224, 288 216", "210 176, 247 180, 240 197, 212 192",
      "210 38, 252 48, 246 66, 208 58",
    ],
  },
  { roof: "355 256, 398 206, 420 216, 420 296, 352 272", height: 14 },
  {
    roof: "-20 165, 138 227, 131 300, 121 358, 115 365, 106 486, 98 512, 86 512, -20 464", height: 16,
    yards: [
      "2 190, 26 198, 23 213, 2 208", "35 203, 78 219, 64 239, 52 235, 46 249, 40 248, 42 216, 33 214", "-5 235, 23 235, 20 255, -5 254",
      "95 229, 114 236, 109 270, 90 268, 92 254, 80 270, 76 266", "30 263, 56 263, 52 281, 26 279", "73 284, 111 284, 107 304, 70 303",
      "-5 276, 33 284, 30 292, 22 300, 20 319, -5 318", "25 309, 62 309, 85 314, 83 321, 60 327, 25 327", "66 337, 90 337, 88 350, 67 350",
      "108 305, 128 305, 126 314, 107 314", "47 452, 87 452, 85 470, 44 470",
    ],
  },
  {
    roof: "179 250, 283 290, 236 348, 222 372, 164 352, 170 300", height: 15,
    yards: [
      "192 273, 216 276, 226 290, 210 296, 194 290", "241 289, 253 292, 236 307, 229 302", "193 300, 218 303, 215 322, 193 318",
      "168 322, 186 322, 180 332, 167 331",
    ],
  },
  {
    roof: "312 302, 420 338, 420 432, 390 434, 370 456, 258 382", height: 14,
    yards: [
      "320 325, 341 335, 326 347, 308 344", "345 337, 371 347, 361 362, 337 352", "296 360, 313 362, 338 384, 328 396, 287 374",
      "357 396, 386 410, 389 426, 382 434, 339 408", "374 350, 396 352, 396 366, 380 362", "370 378, 396 386, 396 392",
    ],
  },
  { roof: "200 396, 256 401, 312 447, 296 467, 228 420", height: 17 },
  {
    roof: "157 408, 229 420, 250 470, 262 575, 304 658, 180 580, 187 534, 152 530", height: 12,
    yards: [
      "181 418, 229 420, 227 438, 183 436", "158 436, 183 436, 180 443, 157 443", "182 442, 203 442, 197 461, 181 464",
      "180 483, 207 483, 204 501, 179 501", "218 487, 238 487, 236 508, 216 508", "153 503, 181 503, 180 522, 153 522",
      "205 500, 219 500, 217 517, 205 516",
    ],
  },
  {
    roof: "258 480, 296 468, 313 452, 420 520, 420 760, 340 702, 304 656, 262 574", height: 11,
    yards: [
      "285 513, 306 513, 305 532, 282 532", "307 525, 330 526, 327 544, 304 541", "286 574, 350 574, 347 592, 285 592",
      "360 553, 400 551, 400 562, 350 575", "325 493, 376 523, 358 530, 325 506", "300 619, 341 619, 340 656, 320 636, 300 635",
      "353 613, 400 613, 400 630, 353 630", "365 660, 400 662, 400 676, 358 674",
    ],
  },
  {
    roof: "-20 536, 22 552, 98 616, 98 690, 95 760, 90 870, -20 870", height: 12,
    yards: ["24 595, 70 622, 68 652, 22 654", "40 747, 72 747, 69 764, 40 763", "-5 665, 10 690, 8 706, -5 706"],
  },
  {
    roof: "142 672, 176 655, 290 726, 420 802, 420 870, 140 870", height: 12,
    yards: [
      "172 765, 189 765, 188 772, 223 772, 220 783, 172 781", "220 733, 258 755, 250 761, 218 746", "280 768, 312 776, 306 788, 280 782",
    ],
  },
];

/** Open ground behind the houses: a sports field with its green pitch, and paved yards that keep a little red. */
const FIELD = "252 92, 268 85, 290 97, 313 105, 313 120, 320 146, 300 142, 250 134";
const PITCH = "269 115, 285 115, 286 132, 269 132";
const RED_YARDS = [
  "95 112, 121 112, 120 133, 93 131", "103 253, 111 254, 109 270, 93 268", "315 175, 332 178, 325 188, 312 184",
  "290 212, 306 217, 300 224, 285 220", "62 478, 82 482, 78 488, 60 484", "38 612, 70 626, 68 650, 36 651", "322 636, 340 637, 340 654",
  "222 548, 231 548, 230 588, 221 590",
];

const SEAMS = [
  "36 210, 34 262", "60 250, 58 330", "0 330, 62 332", "84 322, 80 420, 86 440, 84 512", "0 440, 108 440", "240 60, 262 62",
  "300 340, 380 390", "350 420, 366 430", "210 440, 212 500", "158 472, 216 472", "268 520, 268 600", "300 545, 296 612",
  "350 592, 350 660", "245 600, 246 625", "20 640, 98 640", "150 700, 300 760",
];
/** Things on the roofs that catch the moon. */
const GLINTS = [
  "56 375, 84 376", "76 371, 85 371", "20 451, 37 451", "216 192, 228 181", "26 688, 20 758, 6 778, 4 800", "221 574, 221 588",
  "312 636, 317 644",
];
const TREES = `15 158 5, 34 167 4, 70 183 6, 92 193 6, 113 200 5, 122 208 5, 184 222 5, 196 225 5, 210 240 6, 238 252 5, 255 261 6,
  268 263 6, 277 268 6, 59 114 6, 60 125 5, 175 117 7, 72 165 5, 163 262 7, 164 281 7, 162 291 6, 155 332 5, 128 378 7, 124 390 5,
  127 428 7, 150 452 8, 118 440 4, 140 542 9, 85 540 9, 36 508 5, 27 553 7, 40 555 5, 360 308 9, 271 346 5, 260 362 4, 178 655 6,
  168 652 5, 330 752 6, 256 767 5, 136 762 8, 368 230 5, 340 226 4, 355 206 4, 376 217 4`;

/** The moon only reaches the middle of the picture: it darkens towards the foot and a little at the top. */
const NIGHT = {
  from: [0, 0], to: [0, FRAME.height],
  stops: [
    [0, "#080a127a"], [0.12, "#080a122a"], [0.27, "#080a122a"], [0.41, "#080a1250"], [0.51, "#080a1268"], [0.66, "#080a1280"],
    [0.83, "#080a129e"], [1, "#080a12c4"],
  ],
} as const;

function paint(stage: Stage): void {
  const { width, height } = FRAME;
  stage.fill(rect(0, 0, width, height), GROUND);
  drawRoads(stage, ROADS);
  stage.stroke(polyline(pointsOf(PATH)), 3, PAVED);
  for (const crossing of CROSSINGS) stage.stroke(polyline(pointsOf(crossing)), 1.6, "#6d7187");
  for (const house of HOUSES) drawHouse(stage, VIEW, house, INK);
  stage.fill(polygon(pointsOf(FIELD)), "#403f48");
  stage.fill(softened(polygon(pointsOf(PITCH)), 1), "#556b58");
  for (const yard of RED_YARDS) stage.fill(polygon(pointsOf(yard)), "#463f52", 0.9);
  drawSeams(stage, SEAMS, "#1d2031");
  for (const glint of GLINTS) stage.stroke(curve(pointsOf(glint)), 2.2, "#777b8f", { alpha: 0.7 });
  drawTrees(stage, TREES, { dark: "#141f28", light: "#3a4746" });
  stage.fill(rect(0, 0, width, height), NIGHT);
}

let picture: Picture | undefined;

/** Lays the quarter down in the frame; whoever calls it clips it. */
export function drawCityBlocks(stage: Stage): void {
  const { width, height } = FRAME;
  picture ??= stage.picture(width * DETAIL, height * DETAIL, (sheet) => sheet.at(0, 0, DETAIL, () => paint(sheet)));
  stage.image(picture, 0, 0, width, height);
}
