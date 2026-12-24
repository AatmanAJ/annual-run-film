/** The line above each frame of the row: "Wondering..." drops in letter by letter, then a light runs through it. */
import { clamp, easeOut } from "../engine/ease.ts";
import type { Letter, Stage } from "../engine/stage.ts";
import type { Lens } from "./lens.ts";
import { drawWondering, VIOLET_TO_PINK, type WonderingLook } from "./wondering.ts";

const ROSE = "#f5e8ee";
const PINK_TO_RED = ["#ee52b4", "#ee4050"];
const MAGENTA: WonderingLook = {
  before: ["#cdb9d9", "#d3bfdc", "#dcc8e2", "#e4d3e6"],
  light: ["#dd90cb", "#e08cc6", "#e889b9", "#ea8bb6"],
  wake: "#d3a8d8", after: "#c8c0d2", glow: PINK_TO_RED,
};
const RED: WonderingLook = {
  before: ["#d9b3cf", "#dcbdd6", "#e2cbdf", "#ecdbe8"],
  light: ["#e98aa6", "#eb8ba7", "#ec8eac", "#ea91ad"],
  wake: "#dda5c0", after: "#d2bfcf", glow: PINK_TO_RED,
};
const CERISE: WonderingLook = {
  before: ["#dcbcd3", "#dcc2d8", "#e0cadd", ROSE],
  light: ["#e48cc0", "#e18cbd", "#e58abc", "#e68cbc"],
  wake: "#d8a7cc", after: "#cfc2d2", glow: PINK_TO_RED,
};
const VIOLET: WonderingLook = {
  before: ["#cfc8e6", "#cfcce8", "#d5d3ec", "#dfddf0"],
  light: ["#b99ce6", "#bda2ea", "#bb9fe8", "#b89ce4"],
  wake: "#c2b3e0", after: "#c8c9db", glow: ["#6f68f0", "#9a5ae8"],
};

/** Colours of a label, and the film frame its first letter comes in. */
export interface Label {
  start: number;
  look: WonderingLook;
  /** How far off its place the mark comes in. */
  markFrom?: { dx: number; dy: number };
}

export const LABELS = {
  first: { start: 295.2, look: VIOLET_TO_PINK, markFrom: { dx: 3.3, dy: -10 } }, second: { start: 368.2, look: MAGENTA }, third: { start: 376.2, look: RED },
  fourth: { start: 437.2, look: CERISE }, fifth: { start: 445.7, look: VIOLET },
} satisfies Record<string, Label>;

/** Where the label stands from the top left corner of its frame, and its size, in the frame's units. */
const PLACE = { x: 4.24, y: -13.34, size: 21.3 };
/** Its middle line is this far above the frame. */
const MIDDLE = 21;
/** The light reaches the first letter this long after that letter started, and needs so many frames to the last dot. */
const LIGHT = { after: 24.5, frames: 19 };
/** Over the last letters it slows down, from this place on and to this part of its speed. */
const SLOWS = { from: 0.7, to: 0.6 };

/**
 * A letter comes in from above: it is there after a few frames, and needs more to fall into the line and to get sharp.
 * The first two fall less far than the others.
 */
const LETTER = { per: 2.19, fade: 4, fall: 20.2, drop: 15.5, blur: 3 };
/** The mark is solid after so many frames, and nears its place with this time constant. */
const MARK = { fade: 7, slow: 8.5 };

function lightAt(since: number): number {
  const steady = (since - LIGHT.after) / LIGHT.frames;
  return steady < SLOWS.from ? steady : SLOWS.from + (steady - SLOWS.from) * SLOWS.to;
}

export function drawFrameLabel(stage: Stage, lens: Lens, label: Label, x: number, y: number, alpha: number, time: number): void {
  const { start, look, markFrom = { dx: 0, dy: 0 } } = label;
  if (alpha <= 0 || time < start) return;
  const zoom = lens.scale(x, y);
  const arriving = (index: number): Letter => {
    const since = time - start - index * LETTER.per;
    const away = 1 - easeOut(clamp(since / LETTER.fall));
    return { alpha: clamp(since / LETTER.fade), dy: -LETTER.drop * Math.min(1, (index + 1) / 3) * away, blur: LETTER.blur * zoom * away };
  };
  const behind = Math.exp((start - time) / MARK.slow);
  drawWondering(stage, {
    x: x + PLACE.x, y: y + PLACE.y, size: PLACE.size, light: lightAt(time - start), look, alpha,
    letter: time < start + LETTER.per * 12 + LETTER.fall ? arriving : undefined,
    mark: { alpha: clamp((time - start) / MARK.fade), dx: markFrom.dx * behind, dy: markFrom.dy * behind },
    plane: (at) => lens.near(at, y - MIDDLE),
  });
}
