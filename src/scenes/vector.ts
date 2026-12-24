/** 0:01.3 - 0:03.1. The cursor draws the outline of a folded map; anchor points pop out along it as the camera pulls back. */
import type { Vec2 } from "../engine/geometry.ts";
import { ellipse, type Command, type Shape } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { sample, Tracks, type Keys } from "../engine/track.ts";
import { C } from "../palette.ts";
import { cursorAt, drawCursor } from "../parts/cursor.ts";
import keys from "../tracks/vector.json" with { type: "json" };

export const TRACK = new Tracks(keys);

/** An anchor point: where it sits on the drawing, and the radius of its white middle. */
type Anchor = readonly [x: number, y: number, radius: number];

/** The map's outer edge, from the left side round the first fold. The drawing's unit is one pixel of frame 80. */
const OUTER = {
  side: [4.1, 707.3, 17.3], corner: [44.5, 537.4, 16.2], cornerEnd: [181.2, 418.5, 15],
  crestStart: [794.2, 72.8, 14.4], crest: [999.4, 27.2, 14.6], crestEnd: [1224.6, 105, 14.5], valley: [1861.4, 479.5, 17.1],
} as const satisfies Record<string, Anchor>;
/** The middle and right panels inside it. */
const INNER = { top: [1181.5, 468.5, 15.8], fold: [1733.1, 790.1, 16.3], next: [2058.8, 748.7, 16.7] } as const satisfies Record<string, Anchor>;
/** The left panel: where its side ends, where its top edge starts, and where the upright under the dragged corner stands. */
const PANEL = { x: 319.8, side: 791, shoulder: [376.8, 702.3] as Vec2, foot: 858 };
/** How far down the uprights run, out of the frame. */
const FOOT = 2000;
/** Direction of the edges that run on beyond the frame. */
const RISE = -0.563;
/** Width of the violet ring round a point. */
const RIM = 10.4;
/** Every line is two: a deep violet one, and on it the bright one, a little narrower. Both are softer than the points' white middles. */
const INKS = [{ color: "#5f0ea2", wider: 2, blur: 2 }, { color: C.violet, wider: -2, blur: 2.3 }] as const;
/** The corner the cursor drags is a point too, a little smaller than its neighbours at this size. */
const DRAGGED = 15.6;
const SHADOW = { dx: 4, dy: 8, blur: 22, alpha: 0.35 };
/** The points grow past their size and settle, as a share of it. */
const POP: Keys = [[57, 0], [62, 1], [64, 1.08], [66.5, 1]];

export const shutter = (frame: number): number => ((frame > 41 && frame < 74) || frame > 88 ? 16 : 1);

const pull = (from: Vec2 | Anchor, angle: number, reach: number): Vec2 =>
  [from[0] + Math.cos((angle * Math.PI) / 180) * reach, from[1] + Math.sin((angle * Math.PI) / 180) * reach];

/** The outer edge as curves: up the side, round the corner, along the first panel and over the crest. */
const outerEdge = (): Shape => {
  const { side, corner, cornerEnd, crestStart, crest, crestEnd, valley } = OUTER;
  const curve = (a: Anchor, out: Vec2, into: Vec2, b: Anchor): Command => ["C", ...out, ...into, b[0], b[1]];
  const [up, turn, along, over, down] = [-90, -57.9, -31.1, 3.6, 31.7];
  return [
    ["M", side[0], FOOT], ["L", side[0], side[1]],
    curve(side, pull(side, up, 85.9), pull(corner, turn + 180, 43.3), corner),
    curve(corner, pull(corner, turn, 74.1), pull(cornerEnd, along + 180, 52.6), cornerEnd),
    ["Q", 489.3, 248.5, crestStart[0], crestStart[1]],
    curve(crestStart, [crestStart[0], crestStart[1]], pull(crest, over + 180, 114), crest),
    curve(crest, pull(crest, over, 66), pull(crestEnd, down + 180, 117), crestEnd),
    ["L", valley[0], valley[1]], ["L", valley[0] + 900, valley[1] + 900 * RISE],
  ];
};

/** The left panel inside the edge: its top right corner follows the cursor. */
function leftPanel(tip: Vec2): Shape {
  const { x, side, shoulder, foot } = PANEL;
  return [
    ["M", x, FOOT], ["L", x, side], ["C", x, 742, 341, 722.7, shoulder[0], shoulder[1]],
    ["L", ...tip], ["L", foot, FOOT],
  ];
}

export function draw(stage: Stage, time: number): void {
  stage.background(C.slate);
  const at = (channel: string) => TRACK.at(channel, time);
  const zoom = at("cam.zoom");
  const pop = sample(POP, time);
  const tip: Vec2 = [at("tip.x"), at("tip.y")];
  const anchors: Anchor[] = [...Object.values(OUTER), ...Object.values(INNER), [...tip, DRAGGED]];
  for (const { color, wider, blur } of INKS) stage.layer({ blur }, () => stage.at(at("cam.x"), at("cam.y"), zoom, () => {
    const line = (at("line") + wider) / zoom;
    stage.stroke(outerEdge(), line, color, { dash: [at("pen"), FOOT * 4] });
    if (time < TRACK.start("tip.x")) return;
    stage.stroke(leftPanel(tip), line, color, { join: "round" });
    const { top, fold, next } = INNER;
    stage.stroke([["M", top[0], FOOT], ["L", top[0], top[1]], ["Q", 1459.3, 626.9, fold[0], fold[1]], ["L", fold[0], FOOT]], line, color);
    stage.stroke([["M", next[0], FOOT], ["L", next[0], next[1]], ["L", next[0] + 900, next[1] + 900 * RISE]], line, color);
    for (const [x, y, radius] of anchors) stage.fill(ellipse(x, y, (radius + RIM + wider / 2 / zoom) * pop), color);
  }));
  stage.at(at("cam.x"), at("cam.y"), zoom, () => {
    for (const [x, y, radius] of anchors) stage.fill(ellipse(x, y, radius * pop), C.white);
  });
  drawCursor(stage, cursorAt(TRACK, "cursor", time), SHADOW);
}
