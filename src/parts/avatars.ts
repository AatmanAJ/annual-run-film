/** Portraits as the running app shows them: in circles, in a row with a count, and in small square pins on a map. */
import { ellipse, polygon, roundRect, type Shape } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { art, type ArtName } from "./art.ts";

/** The part of each portrait that is shown: its middle and its side, as shares of the picture. */
const FRAMING: Record<ArtName, readonly [x: number, y: number, side: number]> = {
  runner: [0.5215, 0.5215, 0.957], friendA: [0.5, 0.42, 0.9], friendB: [0.5, 0.46, 0.92],
};

/** Fills a shape around the origin, `side` wide, with a portrait. */
function drawPortrait(stage: Stage, name: ArtName, shape: Shape, side: number): void {
  const picture = art(name);
  const [x, y, share] = FRAMING[name];
  const [w, left, top] = [picture.width * share, picture.width * (x - share / 2), picture.height * (y - share / 2)];
  stage.clipped(shape, () => stage.clippedImage(picture, left, top, w, w, -side / 2, -side / 2, side, side));
}

export interface Ring {
  width: number;
  color: string;
}

/** A round portrait; `radius` includes its ring. */
export function drawAvatar(stage: Stage, name: ArtName, x: number, y: number, radius: number, ring: Ring): void {
  stage.at(x, y, 1, () => {
    stage.fill(ellipse(0, 0, radius), ring.color);
    drawPortrait(stage, name, ellipse(0, 0, radius - ring.width), 2 * (radius - ring.width));
  });
}

const ROW: readonly ArtName[] = ["friendA", "friendB", "runner"];
const WHITE_RING: Ring = { width: 1.2, color: C.white };

/** Three runners and how many more there are. (x, y) is the middle of the first circle. */
export function drawAvatarRow(stage: Stage, x: number, y: number, step: number, radius: number): void {
  const last = x + ROW.length * step;
  stage.fill(ellipse(last, y, radius), C.white);
  stage.text("+7", last + 1.2, y + radius * 0.27, { font: "interBold", size: radius * 0.76, color: "#17171b", align: "center" });
  ROW.forEach((name, i) => drawAvatar(stage, name, x + i * step, y, radius, WHITE_RING));
}

/** A portrait in a rounded square with a white edge. `side` includes the edge. */
export function drawSquareAvatar(stage: Stage, name: ArtName, x: number, y: number, side: number, radius: number, edge: number): void {
  stage.at(x, y, 1, () => {
    stage.fill(roundRect(-side / 2, -side / 2, side, side, radius), C.white);
    const inner = side - 2 * edge;
    drawPortrait(stage, name, roundRect(-inner / 2, -inner / 2, inner, inner, radius - edge), inner);
  });
}

/** The same with a small point underneath that marks a place on the map. */
export function drawPin(stage: Stage, name: ArtName, x: number, y: number, side: number, radius: number, edge: number, point: number): void {
  const foot = y + side / 2;
  stage.fill(polygon([[x - point, foot - 1], [x + point, foot - 1], [x, foot + point]]), C.white);
  drawSquareAvatar(stage, name, x, y, side, radius, edge);
}
