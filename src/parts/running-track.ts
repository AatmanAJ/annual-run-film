/**
 * The picture on two of the running app's cards: the bend of a running track from high above, with a post and a net on the green infield.
 * Painted once. In units of the card it fills, 366 wide and 578 tall; the smaller card shows the upper part of it.
 */
import type { Vec2 } from "../engine/geometry.ts";
import { drawMesh, mesh } from "../engine/mesh.ts";
import { seeded } from "../engine/random.ts";
import { polygon, rect, type Shape } from "../engine/shape.ts";
import type { Picture, Stage } from "../engine/stage.ts";
import { curve, pointsOf } from "./curve.ts";

const TRACK_PICTURE = { width: 366, height: 578 } as const;
const DETAIL = 2;

/** The white kerb round the infield. */
const KERB = curve(pointsOf(`255 -5, 265.5 0, 289.3 9.5, 314.3 22, 336.8 39.5, 349.3 55.8, 352.6 67, 349.3 79.5, 339.3 94.5, 321.8 112,
  299.3 128.3, 264.3 149.5, 214.3 170.8, 164.3 188.5, 114.3 203.6, 46.8 221.6, -8 235.5`));
/** The lines between the lanes, from the infield outwards. */
const LANES = [
  "270 -8, 291.8 3.3, 326.8 17, 352 30, 380 48",
  "300 -5, 314.3 2, 340 11.5, 361.8 20.8, 380 30",
  "380 104, 364.3 117.5, 349.3 129.5, 314.3 152, 264.3 175.8, 201.8 199.8, 129.3 222.4, -8 259",
  "380 143, 366 151.2, 326.8 173.3, 264.3 202, 204.3 225, 110 253.5, -8 284.5",
  "380 174, 366 181.7, 319.3 206.5, 274.3 225, 151 271.5, -8 311",
  "380 209.5, 366 216, 250 265, 151.5 297.5, -8 342",
  "380 242.5, 366 248.5, 292.8 278.8, 241.5 298, 129 335.5, -8 374",
  "380 277.5, 366 283.5, 331.5 298, 264 328, 139 369.3, -8 411.5",
  "380 316, 366 321.8, 301.5 349.3, 176.5 395, 96.5 421.8, -8 452",
  "380 359.5, 366 365.5, 301.5 393, 204 429.3, 131.5 456.8, -8 501",
].map((line) => curve(pointsOf(line)));
/** The track's outer edge; beyond it lies the lawn. */
const EDGE = curve(pointsOf("380 371, 366 377.5, 289 409.3, 196.5 445.5, 124 470.5, -8 515"));

/** The grass and the track darken towards the foot, where the words of the screen stand. */
const INFIELD = mesh([
  "abcdb3 afd0b5 b1d1b6 b0d1b5 aecfb4 aecfb3 b1d2b6 b2d3b8 b1cfb4",
  "abccb1 aed0b4 b1d3b7 b0d2b5 a4c7a8 9bbd9f 9cbea0 a2c5a7 a4c5a8",
  "a5c8ab a8cbad a5c9aa a1c6a7 9bbea0 99bc9e 9cc09f a6c9ab a4c4a7",
  "a6c8ae a4c5ad a0c1a9 9cbea6 a1c3ab a9cbaf aaceae a7cbab a3c6a7",
  "a1c3ac a5c6b1 a4c6b0 9ec1a9 9bbda6 98ba9f 97b99b 95b799 97b89a",
  "92b19f 95b3a1 9abba5 96b89d 89aa93 88a990 84a28b 8fad93 93b196",
  "a2c4a6 a0c2a5 9ec0a2 9abc9e 96b89a 97b99b 95b799 95b799 95b799",
  "9dbfa0 9dbf9f 9bbd9e 99bb9b 98ba99 96b897 95b796 95b796 95b796",
]);
const TRACK = mesh([
  "bc7262 bc7262 bc7262 bb705f bb705f", "ae6757 ae6757 b06a5a b26a5a b16655", "a45f4f a35e4e a25d4d a45f4f a76252",
  "945849 985849 9b5949 9f5c4c a46152", "7f4b3f 824d40 864f42 8d5445 915748", "704337 704337 714338 76463a 7e4c40",
  "693f35 6a3f35 6b4037 6d4037 6f4238", "5c352f 5f372f 63392f 6a3e35 6b4037", "52302a 53312b 56332d 5b3830 5e3b33", "4b2c27 4c2d28 4d2e29 4f302a 50312b",
]);
const LAWN = mesh([
  "5f7365 5f7365 607365 647466 67786a", "56665b 57675c 58675c 59675c 5b695e", "4a5a50 4c5c52 4d5c53 4d5b52 4f5d54", "3e4b45 414e47 424f48 434f47 454f48",
  "333f39 343f39 35413b 37423d 38433e", "2a332f 2b3430 2c3531 2d3632 2e3733",
]);

const NET = polygon(pointsOf("0 96, 65 88, 162.5 74, 205 66, 208 150, 0 153"));
const NET_EDGES = [curve(pointsOf("0 97, 65 88.3, 162.5 74")), curve(pointsOf("0 151.5, 110 151.5, 190 148.3"))];
const POST = polygon(pointsOf("201 48, 203.6 48, 206.4 151, 203.2 151"));
const PLATES = [polygon(pointsOf("204.8 48.3, 225.5 49, 229.8 54.5, 209.3 53.3")), polygon(pointsOf("194.5 149.5, 217.3 150.8, 215.5 157.5, 193 155.8"))];
const ROPE = curve(pointsOf("191 65, 195 67, 199.5 82, 202 108"));
const SPOT = polygon(pointsOf("303 117, 308 114.5, 312 113.5, 309 117.5, 306 119.5"));

/** The lanes' white lines, warmer and dimmer towards the foot. */
const LANE_PAINT = {
  from: [0, 0], to: [0, 500], stops: [[0, "#e8cbb9"], [0.45, "#d9b8a8"], [0.7, "#b99b8d"], [1, "#a08278"]],
} as const;
/** Short marks across the lanes: colour, width and line. */
const MARKS: ReadonlyArray<readonly [color: string, width: number, line: string]> = [
  ["#e3c7b4", 1.1, "319.3 207, 330 209.6, 354.3 215"], ["#cfb3a4", 1, "250 265.4, 262 268, 292.8 278.5"], ["#a5907f", 0.9, "264.3 309.8, 276.5 311.8"],
  ["#a5907f", 0.9, "88.5 320.5, 98 328, 113.5 333"], ["#b9a05f", 1.2, "169 401.8, 214 429"], ["#a39d9b", 1.2, "187.8 395, 235.3 421.8"],
];

/** Everything on one side of a line that runs down across the picture. */
const beyond = (line: Shape, corners: readonly Vec2[]): Shape => [...line, ...corners.map(([x, y]) => ["L", x, y] as const), ["Z"]];

function paint(stage: Stage): void {
  const { width, height } = TRACK_PICTURE;
  drawMesh(stage, TRACK, 0, 0, width, 520);
  drawGrain(stage, { count: 900, length: [4, 26], breadth: [0.5, 1.3], light: 0.05, dark: 0.07 });
  stage.clipped(beyond(KERB, [[-8, -8]]), () => paintInfield(stage));
  // The kerb throws a thin shadow on the first lane.
  stage.at(0.8, 2.6, 1, () => stage.stroke(KERB, 2.8, "#4a2c26", { alpha: 0.65 }));
  stage.stroke(KERB, 3, "#e9e3df");
  for (const lane of LANES) stage.stroke(lane, 1.35, LANE_PAINT);
  for (const [color, w, line] of MARKS) stage.stroke(curve(pointsOf(line)), w, color);
  stage.clipped(beyond(EDGE, [[-8, height + 8], [width + 14, height + 8]]), () => {
    drawMesh(stage, LAWN, 0, 370, width, height - 370);
    stage.stroke(EDGE, 3, "#33453b", { alpha: 0.35 });
  });
  drawGrain(stage, { count: 2400, length: [0.5, 1.2], breadth: [0.5, 1.3], light: 0.05, dark: 0.05 });
}

function paintInfield(stage: Stage): void {
  drawMesh(stage, INFIELD, 0, 0, TRACK_PICTURE.width, 242);
  stage.layer({ blur: 3 * DETAIL }, () => drawGrain(stage, { count: 90, length: [50, 190], breadth: [3, 9], light: 0.16, dark: 0.1 }));
  drawGrain(stage, { count: 420, length: [14, 90], breadth: [0.5, 1.3], light: 0.06, dark: 0.04 });
  stage.fill(NET, "#86a3a4", 0.16);
  for (const edge of NET_EDGES) stage.stroke(edge, 0.8, "#4f6b60", { alpha: 0.42 });
  stage.stroke(ROPE, 0.8, "#4b6156", { alpha: 0.7 });
  for (const plate of PLATES) stage.fill(plate, "#4e6b56", 0.85);
  stage.fill(POST, "#22392f");
  stage.fill(SPOT, "#33473c", 0.8);
}

interface Grain {
  count: number;
  /** Shortest and longest streak. */
  length: readonly [number, number];
  /** Thinnest and thickest. */
  breadth: readonly [number, number];
  /** Opacity of the light and of the dark ones. */
  light: number;
  dark: number;
}

/** Wear and dust: level streaks, half of them lighter than the ground and half darker. */
function drawGrain(stage: Stage, { count, length: [short, long], breadth: [thin, thick], light, dark }: Grain): void {
  const random = seeded(count);
  for (let i = 0; i < count; i++) {
    const [x, y] = [random() * (TRACK_PICTURE.width + long) - long, random() * TRACK_PICTURE.height];
    const streak = rect(x, y, short + random() * (long - short), thin + random() * (thick - thin));
    if (i % 2) stage.fill(streak, "#ffffff", light * random());
    else stage.fill(streak, "#000000", dark * random());
  }
}

let picture: Picture | undefined;

/** Lays the picture down at its own size; whoever calls it clips it. */
export function drawRunningTrack(stage: Stage): void {
  const { width, height } = TRACK_PICTURE;
  picture ??= stage.picture(width * DETAIL, height * DETAIL, (sheet) => sheet.at(0, 0, DETAIL, () => paint(sheet)));
  stage.image(picture, 0, 0, width, height);
}
