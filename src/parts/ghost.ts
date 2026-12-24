/** The product's mark: a soft four-lobed creature with two eyes, 100 units wide and centred on its own origin. */
import { ellipse, svg, type Shape } from "../engine/shape.ts";
import type { Paint, Stage } from "../engine/stage.ts";

/** The right half, from the top of the head round to the belly; the left half is its mirror image. */
const HALF: ReadonlyArray<readonly [x: number, y: number]> = [
  [0, -46.2], // crown
  [5.8, -46.2], [10.1, -43], [13, -39.6],
  [14.3, -36.1], [17.8, -36.6], [18.7, -38.6], // the dip beside the ear
  [23.2, -45.6], [28.8, -49.4], [34, -49.4], // top of the ear
  [44.6, -49.4], [50, -42.3], [50, -34.8],
  [50, -23.4], [40.6, -11.5], [40.6, 3.5], // waist
  [40.6, 15], [44.9, 20], [44.9, 27.5],
  [44.9, 39.8], [35.3, 49.3], [24.3, 49.3], // foot
  [14.3, 49.3], [10.2, 40.3], [0, 40.3], // belly
];

const outline = ((): Shape => {
  const left = HALF.slice(0, -1).reverse().map(([x, y]) => [-x, y] as const);
  const [start, ...rest] = [...HALF, ...left].map((p) => p.join(" "));
  return svg(`M${start}C${rest.join(" ")}Z`);
})();

const EYE = { x: 13.5, y: -4.25, rx: 6.85, ry: 12.95 };

/** The two eyes. `open` is 1 when awake and 0 when shut. */
export const ghostEyes = (open = 1): Shape =>
  [-1, 1].flatMap((side) => ellipse(side * EYE.x, EYE.y, EYE.rx, EYE.ry * open));

/** The mark with its eyes cut out; fill it with the even-odd rule. */
export const ghostShape = (open = 1): Shape => [...outline, ...ghostEyes(open)];

/** Draws the mark centred on (x, y), `size` wide. */
export function drawGhost(stage: Stage, x: number, y: number, size: number, paint: Paint, open = 1): void {
  stage.at(x, y, size / 100, () => stage.fill(ghostShape(open), paint, 1, "evenodd"));
}

/** Draws the mark as a line drawing: its outline `width` thick (in hundredths of its size) and the eyes filled in. */
export function drawGhostLine(stage: Stage, x: number, y: number, size: number, width: number, paint: Paint): void {
  stage.at(x, y, size / 100, () => {
    stage.stroke(outline, width, paint);
    stage.fill(ghostEyes(), paint);
  });
}
