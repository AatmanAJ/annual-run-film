/** The selected slot of the finance app's tab bar, where a heart is generated in a pastel glow. In points of the phone's screen. */
import { mixColor } from "../engine/color.ts";
import { blendMesh, drawMesh, mesh } from "../engine/mesh.ts";
import { polyline, rect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import type { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawIcon } from "./icons.ts";

const LINE = 1.06;
const VIOLET = "#c068ea";
/** The squares on the corners of a selection, and how far inside the outline their centres lie. */
const HANDLE = { size: 8.2, inset: 0.47 };
const SLOT = { x: 166.7, y: 749.75, width: 56.85, height: 52.9 };
const HEART = { x: 195, y: 777.4, size: 24 };

/** The glow inside the slot when it is brightest, and the same colours after they have turned a quarter round. */
const GLOW = mesh([
  "c5e4f8 c2dcf6 c9d0f2 ddcbee e8c2de efbbc8 f1c1c6",
  "c6e0f6 cedcf0 d1d5ee dccce7 e6c5d9 edc0cb f3b6be",
  "cddef6 d4dbf0 d4d0e9 ddc6e2 e6c0d6 ecbcc9 f4afc6",
  "d6dcf4 dbd7ed dbceea e2c5e3 e6c0d8 eebccf f2b0d1",
  "e1dcf4 e2d4ee e3cae9 e6c3e4 e8beda edbfd9 f3b3dd",
  "e9def2 e8d4ed e8c7ea eac0e7 ebbfe2 eec0df f2b9e5",
  "ecdaf0 edd2f1 eec3f1 efb9ee f1b6ec f3b9ee f2c1e5",
]);
const TURNED = mesh([
  "dae2f3 d1e0f6 d0d9f4 dbd6f3 dfd1ec e2ccd8 e0d1de",
  "d3e0f3 dbdff1 d9dbee dbd8ec dcd3e8 dfd1e0 eacbd2",
  "d6daf3 dcd6ed dfd2ea e0cfe5 e3cbde e4cbdb ecbad2",
  "ddd4f1 dfd0eb e1cae8 e3c9e2 e5c5da e8c5d6 edb6d2",
  "e3d2ef e6cce8 e5c7e5 e7c6e1 eac3d7 ecc1d7 f1b3d4",
  "ead4ef e9cbe8 e9c5e3 ebc4dd edc3d8 f0c2d2 f1bbd8",
  "ebd0ea edccec eec0eb f0bce9 f2bae5 f4bade f1c4d4",
]);
/** The light around the slot, in layers: its blur in film pixels, its strength, and how much larger than the slot it is. */
const HALO = [[87, 0.13, 11], [45, 0.9, 2], [13, 0.6, 0]] as const;
/** The outline glows too. */
const LINE_GLOW = { width: 2.35, blur: 4, alpha: 0.65 };

type Stops = ReadonlyArray<readonly [offset: number, color: string]>;
/** The glowing outline: one gradient for each side, clockwise from the top left corner. */
const SIDES: readonly Stops[] = [
  [[0, "#bfe4fe"], [0.25, "#c0d5f8"], [0.5, "#d4b6e4"], [0.75, "#e6a9cb"], [1, "#f2b8be"]],
  [[0, "#f2b8be"], [0.25, "#eea8c3"], [0.5, "#eea8da"], [0.75, "#edaae6"], [1, "#e6b2e8"]],
  [[0, "#e6b2e8"], [0.25, "#eab1ec"], [0.5, "#efb8f0"], [0.75, "#f0d0f7"], [1, "#f8ecfb"]],
  [[0, "#f8ecfb"], [0.25, "#ece4f9"], [0.5, "#dbe4fb"], [0.75, "#c6e4fc"], [1, "#bfe4fe"]],
];

export function drawSlot(stage: Stage, tracks: Tracks, time: number): void {
  const { x, y, width, height } = SLOT;
  const at = (channel: string) => tracks.at(`slot.${channel}`, time);
  const [glow, lit] = [at("glow"), at("lit")];
  if (glow > 0) {
    const colors = blendMesh(GLOW, TURNED, at("turned"));
    // One coarse sheet for all the soft light: it is put on the film only once.
    stage.layer({ alpha: glow, detail: 0.25 }, () => {
      for (const [blur, alpha, outset] of HALO) {
        stage.layer({ blur, alpha }, () => drawMesh(stage, colors, x - outset, y - outset, width + 2 * outset, height + 2 * outset));
      }
      stage.layer({ blur: LINE_GLOW.blur, alpha: LINE_GLOW.alpha }, () => drawSides(stage, LINE_GLOW.width, lit));
    });
    drawMesh(stage, colors, x, y, width, height, at("fill"));
  }
  drawIcon(stage, "heartSharp", HEART.x, HEART.y, HEART.size * at("heart.scale"), C.black, { alpha: at("heart.shown") });
  drawOutline(stage, lit, at("eaten"));
}

/** A violet outline with a white square on each corner: how the editor shows what is selected. */
export function drawSelection(stage: Stage, x: number, y: number, width: number, height: number): void {
  stage.stroke(rect(x, y, width, height), LINE, VIOLET);
  for (const centre of handles(x, y, width, height)) drawHandle(stage, centre, VIOLET);
}

type Corner = readonly [x: number, y: number];
const corners = (x: number, y: number, width: number, height: number): readonly Corner[] =>
  [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];
const handles = (x: number, y: number, width: number, height: number, inset = HANDLE.inset): readonly Corner[] =>
  corners(x + inset, y + inset, width - 2 * inset, height - 2 * inset);

/** The slot's own outline turns from violet to pastels. The last of the violet is eaten up clockwise, from the top left corner. */
function drawOutline(stage: Stage, lit: number, eaten: number): void {
  const { x, y, width, height } = SLOT;
  drawSides(stage, LINE, lit);
  const round = 2 * (width + height);
  const violet = { dash: [round * (1 - eaten), round], offset: -round * eaten, alpha: 1 - 0.3 * lit };
  if (eaten < 1) stage.stroke(rect(x, y, width, height), LINE, VIOLET, violet);
  handles(x, y, width, height).forEach((centre, i) => drawHandle(stage, centre, mixColor(VIOLET, SIDES[i][0][1], lit)));
}

function drawSides(stage: Stage, thickness: number, lit: number): void {
  const points = corners(SLOT.x, SLOT.y, SLOT.width, SLOT.height);
  points.forEach((from, i) => {
    const to = points[(i + 1) % 4];
    const stops = SIDES[i].map(([offset, color]) => [offset, mixColor(VIOLET, color, lit)] as const);
    stage.stroke(polyline([from, to]), thickness, { from, to, stops });
  });
}

function drawHandle(stage: Stage, [x, y]: Corner, edge: string): void {
  const side = HANDLE.size - LINE;
  const square = rect(x - side / 2, y - side / 2, side, side);
  stage.fill(square, C.white);
  stage.stroke(square, LINE, edge);
}
