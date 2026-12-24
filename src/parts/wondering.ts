/** "Wondering..." above a frame while the agent works on it: the pink mark, and pale words that a coloured light runs through once. */
import { mixColor, withAlpha } from "../engine/color.ts";
import { clamp } from "../engine/ease.ts";
import type { Plane } from "../engine/geometry.ts";
import { ellipse } from "../engine/shape.ts";
import type { Letter, Paint, Stage } from "../engine/stage.ts";
import { advances } from "../engine/type.ts";
import { drawGhost } from "./ghost.ts";

/** The colours of the words, evenly spread from the first letter to the last dot. */
export interface WonderingLook {
  /** Before the light has come, in the light itself, just behind it, and after it. */
  before: readonly string[];
  light: readonly string[];
  wake: string;
  after: string;
  /** What the light throws on the ground around the words. */
  glow: readonly string[];
}

export interface WonderingPose {
  /** Left edge of the mark, and the baseline of the words. */
  x: number;
  y: number;
  /** Size of the type. */
  size: number;
  /** Where the light is along the words: 0 at the first letter, 1 at the last. */
  light: number;
  look?: WonderingLook;
  alpha?: number;
  letter?: (index: number) => Letter;
  /** How far the mark still is from its place, and how solid it is. */
  mark?: Letter;
  /** On a bent surface: the plane that touches it at `x`. */
  plane?: (x: number) => Plane;
}

const WORDS = [..."Wondering..."];
const FONT = "interMedium";
/** Measures in units of the type size. */
const MARK = { size: 1.05, rise: 0.435 };
/** The mark's own colours, in hundredths of its size around its middle. */
const PINK: Paint = {
  from: [-50, -30], to: [50, 20], stops: [[0, "#d9d0ec"], [0.18, "#e3ceea"], [0.45, "#f1cae8"], [0.7, "#f1cde8"], [1, "#f4d5e9"]],
};
const TEXT = { x: 1.68, tracking: 0.076 };
const GLOW = { blur: 0.25, alpha: 1 };
/** How far the light reaches ahead and behind, and how long its wake is, as shares of the words. */
const REACH = { ahead: 0.4, behind: 0.25, wake: 0.36 };
/**
 * The patch of coloured light on the ground: how far it leads, its size, how fast it fades from its middle, and how
 * soon it is gone before the first letter and after the last.
 */
const PATCH = { lead: 0.05, radius: 2.6, spread: 1.05, height: 0.4, alpha: 0.09, away: 0.25 };
/** The colours are worked out at this many places along the words. */
const STOPS = 12;

export const VIOLET_TO_PINK: WonderingLook = {
  before: ["#cfd6f3", "#ced3ee", "#ead1ed", "#f3cbea", "#f4dcec", "#f5e4ec", "#f5e8ee"],
  light: ["#c6a8f9", "#c9a4f9", "#eda0e0", "#f99cc6", "#fa9fc0", "#faa1c2", "#faa2c3"],
  wake: "#c3aaf5",
  after: "#cacfea",
  glow: ["#6f68f0", "#8a62ea", "#ee52a8", "#ee4058", "#ee4050"],
};

export function drawWondering(stage: Stage, pose: WonderingPose): void {
  const { x, y, size, alpha = 1, letter, mark, plane } = pose;
  if (alpha <= 0) return;
  const { starts, width } = advances(FONT, WORDS.join(""), TEXT.tracking);
  const left = x + TEXT.x * size;
  const color = tint(pose, left, width * size);
  const onSurface = (at: number, draw: () => void) => (plane ? stage.within(plane(at), draw) : draw());
  const words = (own?: (index: number) => Letter) => WORDS.forEach((char, i) => {
    const at = left + starts[i] * size;
    const middle = left + ((starts[i] + (starts[i + 1] ?? width)) / 2) * size;
    onSurface(middle, () => stage.text(char, at, y, { font: FONT, size, color, letter: own && (() => own(i)) }));
  });
  const unit = Math.abs((plane?.(left) ?? stage.plane)[0]);
  stage.faded(alpha, () => {
    const patch = left + clamp(pose.light + PATCH.lead) * width * size;
    onSurface(patch, () => drawPatch(stage, pose, patch));
    const middle = x + (MARK.size * size) / 2;
    if (mark?.alpha !== 0) {
      onSurface(middle, () => stage.faded(mark?.alpha ?? 1, () => {
        drawGhost(stage, middle + (mark?.dx ?? 0), y - MARK.rise * size + (mark?.dy ?? 0), MARK.size * size, PINK);
      }));
    }
    stage.layer({ blur: GLOW.blur * size * unit, alpha: GLOW.alpha, detail: 0.5 }, () => words(letter && ((i) => ({ ...letter(i), blur: 0 }))));
    words(letter);
  });
}

function drawPatch(stage: Stage, { light, look = VIOLET_TO_PINK, y, size }: WonderingPose, x: number): void {
  const { lead, radius, spread, height, alpha, away } = PATCH;
  const at = light + lead;
  const strength = alpha * Math.exp(-(((at - clamp(at)) / away) ** 2));
  const color = along(look.glow, at);
  const stops = Array.from({ length: STOPS + 1 }, (_, i) => {
    const out = i / STOPS;
    return [out, withAlpha(color, strength * Math.exp(-(((out * radius) / spread) ** 2) / 2) * (1 - out))] as const;
  });
  stage.at(x, y - height * size, size, () => stage.fill(ellipse(0, 0, radius, radius), { centre: [0, 0], radius, stops }));
}

/** The words' colours at the moment, as one gradient that runs through all of them. */
function tint({ light, look = VIOLET_TO_PINK, y }: WonderingPose, left: number, width: number): Paint {
  const stops = Array.from({ length: STOPS + 1 }, (_, i) => {
    const at = i / STOPS;
    const past = light - at;
    const passed = clamp(past / REACH.wake);
    const lit = Math.exp(-((past / (past > 0 ? REACH.behind : REACH.ahead)) ** 2));
    const unlit = past > 0 ? mixColor(look.wake, look.after, passed) : along(look.before, at);
    return [at, mixColor(unlit, along(look.light, at), lit)] as const;
  });
  return { from: [left, y], to: [left + width, y], stops };
}

function along(colors: readonly string[], at: number): string {
  const place = clamp(at) * (colors.length - 1);
  const index = Math.min(colors.length - 2, Math.floor(place));
  return mixColor(colors[index], colors[index + 1], place - index);
}
