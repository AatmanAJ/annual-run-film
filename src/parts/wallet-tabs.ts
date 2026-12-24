/** The finance app's tab bar: frosted, empty at first but for one selected slot, then filled with icons. In points of the phone's screen. */
import { mesh, drawMesh } from "../engine/mesh.ts";
import { ellipse, rect, roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import type { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { art } from "./art.ts";
import { drawGhostLine } from "./ghost.ts";
import { drawIcon, type IconName } from "./icons.ts";
import { SCREEN } from "./wallet-app.ts";
import { drawSelection, drawSlot } from "./wallet-slot.ts";

const BAR = { y: 742.2, edge: 0.9, shadow: 10 };
/** The transactions behind the glass, blurred beyond recognition. */
const FROST = mesh([
  "ebebeb dadada cecece d6d6d6 e5e5e5 ececec ececec ececec eeeeee f0f0f0 f0f0f0 efefef eeeeee efefef f0f0f0",
  "ebebeb dcdcdc d2d2d2 d9d9d9 e5e5e5 e9e9e9 eaeaea ebebeb ececec ececec ececec ececec ececec ececec f0f0f0",
  "eaeaea dadada d0d0d0 d7d7d7 e3e3e3 e8e8e8 eaeaea ebebeb ececec ebebeb ececec ececec eaeaea ececec efeff0",
  "ebebeb e0e0e0 d7d7d7 dfdfdf e7e7e7 ececec eeeeee efefef efefef efefef efefef efefef eeeeee efefef f0f0f0",
]);
const INDICATOR = { x: 121.9, y: 832.7, width: 152.9, height: 5.6 };

/** The icons and their channels: each rises from below its place while it fades in. The house comes before its door. */
const ICONS: ReadonlyArray<readonly [name: IconName, x: number, y: number, color: string, below: string, shown: string]> = [
  ["wallsSharp", 44.35, 777.4, C.black, "home.y", "home.shown"],
  ["doorSharp", 44.35, 777.4, C.black, "home.y", "door.shown"],
  ["globeSharp", 119.7, 777.4, "#8c8c8c", "globe.y", "globe.shown"],
  ["chartPieSharp", 270.3, 777.4, "#8c8c8c", "pie.y", "pie.shown"],
];
const AVATAR = { x: 345.5, y: 777.4, radius: 16.1, ring: 2, picture: { x: -16.8, y: -17.3, size: 33.4 } };

const BUTTON = { y: 760.8, size: 22.75, radius: 2.8, mark: 12, line: 7.4 };
/** The button's face once it has been pressed. */
const PRESSED = mesh([
  "abc6d4 aac8da aecad5 abcad6 92c5dc 80bfda",
  "a8b8d2 adbed2 b1c1d1 aec3d1 8dbcd5 68b4dd",
  "b5a6cf b0aeca a9aece 9cafd1 93add5 77a1d7",
  "d0a7ca c5a8ca bfa7cb b1a0cb aa9ad0 aa93cf",
  "e5b8c6 dfb8c8 d4b0c8 cfaac8 c79fc4 d29ac6",
  "f0cbca edc9c9 e6c4c9 dfb9c9 dbb0c9 e0b0c8",
  "edd1c9 eed1c7 ecd0c9 e9cbc9 e6c6c9 e6c4c8",
]);

export function drawTabs(stage: Stage, tracks: Tracks, time: number): void {
  const at = (channel: string) => tracks.at(channel, time);
  drawBar(stage);
  for (const [name, x, y, color, below, shown] of ICONS) drawIcon(stage, name, x, y + at(below), 24, color, { alpha: at(shown) });
  drawAvatar(stage, at("avatar.y"), at("avatar.shown"));
  drawSlot(stage, tracks, time);
  drawButton(stage, at("button.x"), at("button.lit"), at("button.scale"));
}

function drawBar(stage: Stage): void {
  stage.fill(rect(0, BAR.y - BAR.shadow, SCREEN.width, BAR.shadow), {
    from: [0, BAR.y - BAR.shadow], to: [0, BAR.y], stops: [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.03)"]],
  });
  drawMesh(stage, FROST, 0, BAR.y, SCREEN.width, SCREEN.height - BAR.y);
  stage.fill(rect(0, BAR.y, SCREEN.width, BAR.edge), "#d5d5d5");
  stage.fill(roundRect(INDICATOR.x, INDICATOR.y, INDICATOR.width, INDICATOR.height, INDICATOR.height / 2), C.black);
}

function drawAvatar(stage: Stage, below: number, alpha: number): void {
  const { x, radius, ring, picture } = AVATAR;
  const y = AVATAR.y + below;
  stage.layer({ alpha }, () => {
    stage.fill(ellipse(x, y, radius + ring), "#b8b8b8");
    stage.clipped(ellipse(x, y, radius), () => stage.image(art("runner"), x + picture.x, y + picture.y, picture.size, picture.size));
  });
}

function drawButton(stage: Stage, x: number, lit: number, scale: number): void {
  const { y, size, radius, mark, line } = BUTTON;
  stage.at(x, y, scale, () => {
    const face = roundRect(-size / 2, -size / 2, size, size, radius);
    stage.layer({ blur: 7.5, alpha: 0.1 * lit }, () => stage.at(0, 3.3, 1, () => stage.fill(face, C.black)));
    stage.fill(face, C.violet, 1 - lit);
    stage.clipped(face, () => drawMesh(stage, PRESSED, -size / 2, -size / 2, size, size, lit));
    drawGhostLine(stage, 0, 0, mark, line, C.white);
  });
}

/** The violet frame round the whole screen, selected in the editor. */
export function drawFrame(stage: Stage): void {
  drawSelection(stage, 0, 0, SCREEN.width, SCREEN.height + 0.6);
}
