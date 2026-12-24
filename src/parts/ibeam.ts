/** The text cursor: a black I-beam with a heavy white edge. */
import { svg } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";

/** Height of the black part in the units of the drawing. */
const HEIGHT = 340;
const EDGE = 21;
const OUTLINE = svg(`M0 -136.5C18 -155 38 -169.5 61 -170L76.5 -169L74.5 -148C44 -149 22 -136 10.5 -108V-1H32V20.5H10.5V108
  C22 136 44 149 74.5 148L76.5 169L61 170C38 169.5 18 155 0 136.5
  C-18 155 -38 169.5 -61 170L-76.5 169L-74.5 148C-44 149 -22 136 -10.5 108V20.5H-32V-1H-10.5V-108
  C-22 -136 -44 -149 -74.5 -148L-76.5 -169L-61 -170C-38 -169.5 -18 -155 0 -136.5Z`);

/** Draws the beam centred on (x, y); `size` is the height of its black part. */
export function drawBeam(stage: Stage, x: number, y: number, size: number): void {
  stage.at(x, y, size / HEIGHT, () => {
    stage.stroke(OUTLINE, EDGE * 2, C.white);
    stage.fill(OUTLINE, C.black);
  });
}
