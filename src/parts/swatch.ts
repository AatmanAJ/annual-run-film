/** What the card is filled with, as the inspector shows it: a small swatch and a name. In CSS pixels. */
import { progress } from "../engine/ease.ts";
import { drawMesh, mesh } from "../engine/mesh.ts";
import { roundRect } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { hold } from "../engine/track.ts";
import { C } from "../palette.ts";

const SWATCH = { size: 17, radius: 4.1 };
/** The light the many colours throw on the field, and the soft dark rim inside the swatch. Blur in film pixels. */
const GLOW = { blur: 8, alpha: 0.5 };
const RIM = { width: 1.8, blur: 1.5, alpha: 0.13 };
const BLUE = { from: [0, 0], to: [SWATCH.size, 0], stops: [[0, "#00a0f5"], [0.55, "#007cbc"], [1, "#00598a"]] } as const;
const MULTI = mesh([
  "f2f2f4 eef1f6 d5ebfb bae5fd b7e3fc",
  "f0e5f4 ebe0f4 dde2f3 c8e2f4 c0def0",
  "edc7f3 efcbf0 eccbe4 e8c6cf e6c2c4",
  "e5a5f4 ecb8ea f5c0d0 fcb98d fdb27a",
  "de96f2 e6a9ec f3b9cd fdb074 ff9f4d",
]);

/** The name changes at once; the new colours take a few frames to come through. A box is drawn round all swatches but the blue one. */
const TO_LINEAR = 666;
const NAMES = [
  [0, { text: "EBEBEB", x: 108.55, y: 91.8, size: 10.1, tracking: 0.028, boxed: true }],
  [TO_LINEAR, { text: "Linear", x: 108.35, y: 92.2, size: 11.44, tracking: -0.01, boxed: false }],
  [722, { text: "Multi", x: 108.55, y: 92.1, size: 10.9, tracking: 0.023, boxed: true }],
] as const;
const TO_MULTI = [722, 725] as const;
/** The blue stays a little pale until the camera jumps. */
const PALE = 0.8;

const fillAt = (time: number) => hold<(typeof NAMES)[number][1]>(NAMES, Math.round(time));

export const isBoxed = (time: number): boolean => fillAt(time).boxed;

export function drawFillName(stage: Stage, time: number, look: TextStyle): void {
  const { text, x, y, size, tracking } = fillAt(time);
  stage.text(text, x, y, { ...look, size, tracking });
}

export function drawSwatch(stage: Stage, x: number, y: number, time: number, early: boolean): void {
  const { size, radius } = SWATCH;
  const box = roundRect(0, 0, size, size, radius);
  const blue = time < TO_LINEAR - 0.5 ? 0 : early ? PALE : 1;
  const multi = progress(time, ...TO_MULTI);
  stage.at(x, y, 1, () => {
    if (multi > 0) stage.layer({ blur: GLOW.blur, alpha: GLOW.alpha * multi }, () => drawMesh(stage, MULTI, 0, 0, size, size));
    if (multi < 1) {
      stage.fill(box, "#ebebeb");
      stage.fill(box, BLUE, blue);
    }
    stage.clipped(box, () => {
      drawMesh(stage, MULTI, 0, 0, size, size, multi);
      stage.layer({ blur: RIM.blur, alpha: RIM.alpha }, () => stage.stroke(box, RIM.width, C.black));
    });
  });
}
