/** 0:07.9 - 0:09.6. "@Wonder Explore new screen" is typed, very close, while the line runs off to the left faster and faster. */
import { polyline } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawBeam } from "../parts/ibeam.ts";
import keys from "../tracks/prompt.json" with { type: "json" };

/** `x` is the left end of the line. */
export const TRACK = new Tracks(keys);

const BASELINE = 615;
const NAME = "@Wonder";
const REQUEST = " Explore new screen";

/** The "@" sits a little higher and smaller before a capital, and the name closes up to it. */
const NAME_STYLE: TextStyle = {
  font: "interMedium", size: 262.2, tracking: 0.027, color: C.violet,
  letter: (index) => (index === 0 ? { dx: 14, dy: -17.5, scale: 0.929 } : { dx: -6 }),
};

/** How far each letter of the request sits from where Inter would put it, in pixels. */
const NUDGE = [0, -4.4, -4.8, -6.3, -3.8, -3.3, -4.6, -1.1, 0, -4.7, -5, -4.2, 0, -11.3, -12.7, -12.1, -8.7, -8.7, -7.9];
const REQUEST_STYLE: TextStyle = {
  font: "interLight", size: 259.3, tracking: 0.028, color: C.black,
  letter: (index) => ({ dx: NUDGE[index] }),
};

/** From which film frame on how many letters stand there, and how far behind the last one the caret is, in pixels. */
const TYPED: ReadonlyArray<readonly [frame: number, letters: number, gap: number]> = [
  [238, 0, 0], [239, 1, 64], [241, 2, 35.6], [243, 3, 30.5], [245, 4, 30.9], [246, 5, 25.7],
  [248, 6, 30.5], [250, 7, 41.9], [253, 9, 33.1], [255, 10, 30.1], [257, 11, 7.5], [259, 12, 22.6],
  [260, 13, 32.5], [262, 14, 29], [264, 15, 34.7], [267, 17, 28.9], [269, 18, 32.5], [271, 19, 66.9],
  [274, 21, 12], [276, 22, 28], [278, 23, 32.7], [279, 24, 26.6], [281, 25, 23.1], [283, 26, 22],
];

/** The violet bar behind the last letter. It grows to its full width in three frames. */
const CARET = { width: 22, top: 366.5, bottom: 674.5, from: 238, frames: 3 };
/** The mouse's text cursor, left behind where the typing starts. */
const BEAM = { dx: -11.5, y: 547.4, size: 174.3 };

export function draw(stage: Stage, time: number): void {
  const frame = Math.round(time);
  const x = TRACK.at("x", time);
  const [, letters, gap] = TYPED.findLast(([from]) => from <= frame) ?? TYPED[0];
  stage.background(C.white);
  drawBeam(stage, x + BEAM.dx, BEAM.y, BEAM.size);
  if (letters === 0) return;
  const nameEnd = x + stage.text(NAME.slice(0, letters), x, BASELINE, NAME_STYLE);
  const lineEnd = nameEnd + stage.text(REQUEST.slice(0, Math.max(0, letters - NAME.length)), nameEnd, BASELINE, REQUEST_STYLE);
  drawCaret(stage, lineEnd + gap, Math.min(1, (frame - CARET.from) / CARET.frames));
}

function drawCaret(stage: Stage, x: number, grown: number): void {
  const width = CARET.width * grown;
  const inset = CARET.width - width / 2;
  stage.stroke(polyline([[x, CARET.top + inset], [x, CARET.bottom - inset]]), width, C.violet, { cap: "round" });
}
