/** 0:09.6 - 0:17.2. The camera falls back from one dashed line until a whole row of phones stands on the canvas, and the agent fills them one by one. */
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { cursorAt, drawCursor } from "../parts/cursor.ts";
import { drawFirstPhone } from "../parts/first-phone.ts";
import { drawHaze } from "../parts/haze.ts";
import { Lens } from "../parts/lens.ts";
import { drawFrames } from "../parts/phone-row.ts";
import { drawPill } from "../parts/pill.ts";
import keys from "../tracks/screens.json" with { type: "json" };

export const TRACK = new Tracks(keys);

/** Where the picture smears, and how many instants that takes: the camera falls, sweeps along the row, and the row flies off. */
const SMEARED = [[288, 301, 16], [330, 351, 4], [396, 416, 3], [416, 446, 6], [446, 458, 4], [488, 500, 4], [500, 515, 16]] as const;
export const shutter = (frame: number): number => SMEARED.find(([from, to]) => frame >= from && frame < to)?.[2] ?? 1;

/** While the agent's cursor and its capsule are in the picture. */
const CURSOR = { from: 355, to: 448 };
const PILL = { from: 356, to: 397 };

/** The canvas is a trace off white; the last frames of the shot, already empty, are pure white. */
const LAST_PAPER = 512.5;

export function draw(stage: Stage, time: number): void {
  const at = (channel: string) => TRACK.at(channel, time);
  const lens = new Lens(TRACK.group("lens", ["x", "y", "zoom", "pitch", "bulge"], time));
  stage.background(time < LAST_PAPER ? C.paper : C.white);
  drawHaze(stage, time, at("haze.alpha"));
  drawFrames(stage, lens, TRACK, time);
  drawFirstPhone(stage, lens, at("frame2.y"), time);
  if (time > PILL.from && time < PILL.to) drawPill(stage, { ...TRACK.group("pill", ["x", "y", "height", "open", "mark", "word", "alpha"], time) });
  if (time > CURSOR.from && time < CURSOR.to) drawCursor(stage, cursorAt(TRACK, "cursor", time));
}
