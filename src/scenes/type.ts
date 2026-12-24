/** 0:03.1 - 0:04.9. The cursor becomes a text cursor and types ANNUAL RUN, taller than the frame can hold. */
import { progress } from "../engine/ease.ts";
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { advances, glyph } from "../engine/type.ts";
import { C } from "../palette.ts";
import { drawBeam } from "../parts/ibeam.ts";
import { cursorAt, drawCursor } from "../parts/cursor.ts";
import keys from "../tracks/type.json" with { type: "json" };

export const TRACK = new Tracks(keys);

const TITLE = "ANNUAL RUN";
const CAPITALS = 806.5;
const BASELINE = 943;
/** The frame where the arrow turns into the text cursor. */
const TEXT_TOOL = 114;
/** The first letter starts to grow here, the next ones follow at this distance, and each takes this long. In frames. */
const TYPING = 120.19;
const PER_LETTER = 2.8;
const GROWTH = 2.8;
/** From the text cursor's middle to the first letter. */
const GAP = 152.5;

export const shutter = (frame: number): number => (frame < 104 || frame > 120 ? 16 : 1);

export function draw(stage: Stage, time: number): void {
  stage.background(C.slate);
  if (time < TEXT_TOOL - 0.5) {
    drawCursor(stage, cursorAt(TRACK, "cursor", time));
    return;
  }
  drawBeam(stage, TRACK.at("beam.x", time), TRACK.at("beam.y", time), TRACK.at("beam.size", time));
  const left = TRACK.at("beam.x", time) + GAP;
  const { starts } = advances("poster", TITLE);
  // Each letter grows out of the middle of its foot while the next one waits. It is stretched upwards smoothly, and
  // widened once a frame: its sides smear no more than those of its neighbours.
  [...TITLE].forEach((char, i) => {
    const start = TYPING + i * PER_LETTER;
    const height = progress(time, start, start + GROWTH);
    const width = progress(Math.round(time), start, start + GROWTH);
    if (height <= 0 || width <= 0) return;
    const middle = glyph("poster", char).advance / 2;
    stage.at(left + (starts[i] + middle) * CAPITALS, BASELINE, CAPITALS * width, () =>
      stage.text(char, -middle, 0, { font: "poster", size: 1, color: C.white }), 0, CAPITALS * height);
  });
}
