/** A frame on the canvas that the agent is still filling: white, with a light going round inside it, grey blocks and a violet border. */
import { mixColor } from "../engine/color.ts";
import { lerp, progress } from "../engine/ease.ts";
import { drawMesh } from "../engine/mesh.ts";
import { rect, roundRect, type Shape } from "../engine/shape.ts";
import type { Paint, Stage } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { draftGlow } from "./draft-glow.ts";
import type { Lens } from "./lens.ts";
import { drawHomeBar } from "./phone-kit.ts";

/** Frames are measured in the units of the phones they become. */
export const FRAME = { width: 390, height: 848, radius: 8 } as const;

export interface DraftPose {
  /** The first frame's own time: later frames go through the same stages some film frames after it. */
  clock: number;
  /** Top edge of the grey block at the foot. */
  block: number;
}

/** The grey bars, each with the film frame it starts to rise. */
const BARS: ReadonlyArray<readonly [start: number, x: number, y: number, width: number, height: number, radius: number]> = [
  [351.8, 166, 62.5, 59, 10.8, 2.5], [356.8, 75, 185, 242, 21, 4.5], [361, 50.5, 238, 287, 46, 12], [364, 52.5, 317, 287, 46, 12],
];
/** A bar starts this far below its place, slows down with this many frames as its time constant and is solid after `fade` frames. */
const RISE = { drop: 60, slow: 10.4, fade: 9 };
/** Bars and block are a thin shade, bluish at the left and pink at the right; the pink spreads as the screen comes down. */
const SHADE = { grey: "#6e64a4", blue: "#5252a4", pink: "#ac24a0", alpha: 0.11 };
/** Where the pink sets in, in widths of the frame, and when it moves from there to there. */
const PINK = { from: 0.42, to: 0.08, breadth: 0.45, moves: [397, 413] } as const;
/** The light inside goes out while the finished screen comes down over it. */
const LIGHT_OUT = [403.5, 407] as const;
const HOME_BAR = "#28144f";

function shadeAt(clock: number): Paint {
  const start = lerp(PINK.from, PINK.to, progress(clock, ...PINK.moves));
  return { from: [0, 0], to: [FRAME.width, 0], stops: [[0, SHADE.grey], [start, SHADE.blue], [start + PINK.breadth, SHADE.pink]] };
}

/** The inside of the frame, on a flat canvas. */
export function drawDraft(stage: Stage, { clock, block }: DraftPose): void {
  const { width, height, radius } = FRAME;
  const shade = shadeAt(clock);
  stage.clipped(roundRect(0, 0, width, height, radius), () => {
    stage.faded(1 - progress(clock, ...LIGHT_OUT), () => drawMesh(stage, draftGlow(clock), 0, 0, width, height));
    for (const [start, x, y, w, h, r] of BARS) {
      if (clock <= start) continue;
      const below = RISE.drop * Math.exp(-(clock - start) / RISE.slow);
      stage.fill(roundRect(x, y + below, w, h, r), shade, SHADE.alpha * Math.min(1, (clock - start) / RISE.fade));
    }
    stage.fill(roundRect(0, block, width, height, [radius, radius, 0, 0]), shade, SHADE.alpha);
    drawHomeBar(stage, 836, HOME_BAR, 0.05);
  });
}

/** Where the dashes of the border lie: on every side the middle of the first one, and the distance to the next. */
const DASHES = { top: [0.8, 13.87], right: [10.1, 13.8], bottom: [10.9, 13.9], left: [2.3, 13.82] } as const;
const DASH = { length: 6.45, width: 2.1 };
/** A hair line runs on between them. */
const HAIR = { width: 0.5, alpha: 0.2 };
/** At the start they are pinker and thinner, and the hair line is fainter. */
const FRESH = { color: "#ec7efe", width: 1.35, hair: 0.09 };
/** And they glow, close by and far out. The blurs are in film pixels. */
const HALO = [{ blur: 26, alpha: 1 }, { blur: 75, alpha: 0.6 }];
/** The continuous line that takes their place, and the bolder one over it while the agent works on the frame. */
const LINE = { width: 1.1, alpha: 0.45 };
const BOLD = { width: 2, color: "#c25ad0" };
/** The dark metal of the finished phone, on the rim of its screen: how far it stands out and in. */
const CASE = { out: 0.3, in: 2.1, color: "#231d22" };
/** Side of a corner handle, with its outline, and the width of that. */
const HANDLE = 8.4;
const OUTLINE = 1.1;

/** Violet lines this thin turn grey as the camera falls back: from the first of these zooms to the second. */
const FADED = { from: 3, to: 0.95, line: "#b380ce", handle: "#b8a5c7", inner: "#fff2ff" };
/** On the last two frames hardly any violet is left in them. */
const PALE = { dash: "#d3c8d4", line: "#ece0ec" };
const fading = (color: string, faded: string, zoom: number): string => mixColor(color, faded, progress(zoom, FADED.from, FADED.to));
export const thin = (color: string, zoom: number): string => fading(color, FADED.line, zoom);

export interface BorderPose {
  x: number;
  y: number;
  /** Strength of the dashes, and of the continuous line that takes their place. */
  dashes: number;
  line: number;
  /** Strength of the bolder line on top. */
  bold?: number;
  /** How much of the way round, clockwise from the top left corner, the dark case has been drawn. */
  cased?: number;
  /** 1 while the dashes are new. */
  fresh?: number;
  alpha: number;
  /** For the frames that come last. */
  pale?: boolean;
}

/** The violet border with its handles, wherever the lens shows it. */
export function drawBorder(stage: Stage, lens: Lens, { x, y, dashes, line, bold = 0, cased = 0, fresh = 0, alpha, pale = false }: BorderPose): void {
  if (alpha <= 0) return;
  const violet = thin(mixColor(C.violet, FRESH.color, fresh), lens.pose.zoom);
  const around = (width: number) => lens.bent(ring(x, y, FRAME.width, FRAME.height, FRAME.radius, width));
  if (line > 0) stage.fill(around(LINE.width), pale ? PALE.line : violet, LINE.alpha * alpha * line, "evenodd");
  stage.fill(around(BOLD.width), BOLD.color, alpha * bold, "evenodd");
  if (cased > 0) stage.within(lens.near(x, y), () => drawCase(stage, x, y, cased));
  if (dashes > 0) {
    if (!pale) stage.fill(around(HAIR.width), C.violet, lerp(HAIR.alpha, FRESH.hair, fresh) * alpha * dashes, "evenodd");
    const row = lens.bent(dashed(x, y, lerp(DASH.width, FRESH.width, fresh)));
    if (fresh > 0) for (const { blur, alpha: most } of HALO) stage.layer({ blur, alpha: most * fresh, detail: 0.25 }, () => stage.fill(row, violet));
    stage.fill(row, pale ? PALE.dash : violet, alpha * dashes);
  }
  for (const cx of [x, x + FRAME.width]) for (const cy of [y, y + FRAME.height]) drawHandle(stage, lens, cx, cy, alpha);
}

function drawCase(stage: Stage, x: number, y: number, done: number): void {
  const inset = (CASE.in - CASE.out) / 2;
  const [width, height] = [FRAME.width - 2 * inset, FRAME.height - 2 * inset];
  const around = 2 * (width + height);
  stage.stroke(roundRect(x + inset, y + inset, width, height, FRAME.radius - inset), CASE.in + CASE.out, CASE.color, {
    dash: [done * around, around],
  });
}

export interface EdgeGlow {
  /** How far it reaches into the frame, in the frame's units. */
  reach: number;
  alpha: number;
}

/** The violet light that falls into a frame from its edges when it is new. */
export function drawEdgeGlow(stage: Stage, lens: Lens, x: number, y: number, { reach, alpha }: EdgeGlow): void {
  if (alpha <= 0) return;
  const { width, height, radius } = FRAME;
  const edge = lens.bent(roundRect(x, y, width, height, radius));
  stage.clipped(edge, () => stage.layer({ blur: reach * lens.pose.zoom, alpha, detail: 0.25 }, () => {
    const outside = 4 * reach;
    stage.fill([...lens.bent(roundRect(x - outside, y - outside, width + 2 * outside, height + 2 * outside, radius)), ...edge], C.violet, 1, "evenodd");
  }));
}

export function drawHandle(stage: Stage, lens: Lens, x: number, y: number, alpha: number): void {
  stage.fill(lens.bent(rect(x - HANDLE / 2, y - HANDLE / 2, HANDLE, HANDLE)), fading(C.violet, FADED.handle, lens.pose.zoom), alpha);
  const inner = HANDLE - 2 * OUTLINE;
  stage.fill(lens.bent(rect(x - inner / 2, y - inner / 2, inner, inner)), fading(C.white, FADED.inner, lens.pose.zoom), alpha);
}

/** A line of the given width along a rounded rectangle, to be filled with the even-odd rule. */
export const ring = (x: number, y: number, w: number, h: number, radius: number, line: number): Shape => [
  ...roundRect(x - line / 2, y - line / 2, w + line, h + line, radius + line / 2),
  ...roundRect(x + line / 2, y + line / 2, w - line, h - line, radius - line / 2),
];

function dashed(x: number, y: number, breadth: number): Shape {
  const { width, height, radius } = FRAME;
  const along = ([first, step]: readonly [number, number], length: number): number[] =>
    Array.from({ length: Math.ceil(length / step) }, (_, i) => first + i * step).filter((at) => at > radius && at < length - radius);
  const across = (at: number, edge: number) => rect(x + at - DASH.length / 2, y + edge - breadth / 2, DASH.length, breadth);
  const down = (at: number, edge: number) => rect(x + edge - breadth / 2, y + at - DASH.length / 2, breadth, DASH.length);
  return [
    along(DASHES.top, width).map((at) => across(at, 0)), along(DASHES.bottom, width).map((at) => across(at, height)),
    along(DASHES.left, height).map((at) => down(at, 0)), along(DASHES.right, height).map((at) => down(at, width)),
  ].flat(2);
}
