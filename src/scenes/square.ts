/** 0:00.0 - 0:01.3. The cursor takes a corner of a dark artboard and drags it over the whole frame. */
import { rect } from "../engine/shape.ts";
import { WIDTH, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { cursorAt, drawCursor } from "../parts/cursor.ts";
import keys from "../tracks/square.json" with { type: "json" };

export const TRACK = new Tracks(keys);

/** The outline is a shade brighter than the cursor. */
const OUTLINE = "#e05cfb";
const LINE = 6.3;
/** The square handle sits up and to the right of the corner it belongs to. */
const HANDLE = { side: 65.5, dx: 8, dy: -8.6 };
/** Light around the outline while the cursor is near: white at the handle, violet along the lines. */
const GLOW = { white: { blur: 64, alpha: 0.8 }, violet: { blur: 40, alpha: 1, line: 13 } };
/** Soft shadow of the cursor, only seen where it crosses the handle. */
const SHADOW = { dx: 0, dy: 6, blur: 14, alpha: 0.3 };
/** Outside the frame, for shapes that run off it. */
const BEYOND = 200;

export const shutter = (frame: number): number => (frame < 14 || frame > 24 ? 16 : 1);

export function draw(stage: Stage, time: number): void {
  stage.background(C.black);
  const [x, y] = [TRACK.at("corner.x", time), TRACK.at("corner.y", time)];
  const glow = TRACK.at("glow", time);
  const lines = (width: number) => {
    stage.fill(rect(x - width / 2, -BEYOND, width, y + BEYOND + width / 2), OUTLINE);
    stage.fill(rect(x - width / 2, y - width / 2, WIDTH - x + BEYOND, width), OUTLINE);
  };
  const { side, dx, dy } = HANDLE;
  const handle = rect(x + dx - side / 2, y + dy - side / 2, side, side);

  stage.fill(rect(x, -BEYOND, WIDTH - x, y + BEYOND), C.slate);
  if (glow > 0) {
    stage.layer({ blur: GLOW.violet.blur, alpha: glow * GLOW.violet.alpha, detail: 0.25 }, () => lines(GLOW.violet.line));
    stage.layer({ blur: GLOW.white.blur, alpha: glow * GLOW.white.alpha, detail: 0.25 }, () => stage.fill(handle, C.white));
  }
  lines(LINE);
  stage.fill(handle, OUTLINE);
  stage.fill(rect(x + dx - side / 2 + LINE, y + dy - side / 2 + LINE, side - 2 * LINE, side - 2 * LINE), C.white);
  drawCursor(stage, cursorAt(TRACK, "cursor", time), SHADOW);
}
