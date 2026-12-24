/** The violet arrow that does all the work, drawn pointing up with its tip near the origin. */
import { roundedPolygon } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import type { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";

/** A drop shadow: how far it falls, how soft and how strong it is. Distances are in film pixels. */
export interface Shadow {
  dx: number;
  dy: number;
  blur: number;
  alpha: number;
}

export interface CursorPose {
  x: number;
  y: number;
  /** From tip to wings, in film pixels, before the corners are rounded. */
  size: number;
  /** Clockwise, in degrees, from straight up. */
  angle: number;
  /** How much wider than usual it is on screen: in fast flight it is pulled sideways. */
  stretch: number;
  /** And how far it leans: the pixels its bottom trails to the right for each pixel of height. */
  lean: number;
}

/** Reads a pose from the channels under `name`; `stretch` and `lean` may be left out. */
export const cursorAt = (tracks: Tracks, name: string, time: number): CursorPose => ({
  ...tracks.group(name, ["x", "y", "size", "angle"], time),
  stretch: tracks.has(`${name}.stretch`) ? tracks.at(`${name}.stretch`, time) : 1,
  lean: tracks.has(`${name}.lean`) ? tracks.at(`${name}.lean`, time) : 0,
});

const HALF_WIDTH = 44.7;
/** The arrow's corners, on a grid where it is 100 units tall, with the radius of each. */
const OUTLINE = roundedPolygon([[0, 0], [HALF_WIDTH, 100], [0, 82.35], [-HALF_WIDTH, 100]], [11.4, 10.6, 8, 10.6]);
const EDGE = 3.37;

export function drawCursor(stage: Stage, { x, y, size, angle, stretch, lean }: CursorPose, shadow?: Shadow): void {
  const paint = (fill: string, edge: string) => stage.within([stretch, lean, x, 0, 1, y, 0, 0, 1], () => stage.at(0, 0, size / 100, () => {
    stage.stroke(OUTLINE, EDGE * 2, edge, { join: "round" });
    stage.fill(OUTLINE, fill);
  }, angle));
  if (shadow) {
    const { dx, dy, blur, alpha } = shadow;
    stage.layer({ blur, alpha }, () => stage.at(dx, dy, 1, () => paint(C.black, C.black)));
  }
  paint(C.violet, C.white);
}
