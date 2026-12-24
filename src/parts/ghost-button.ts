/** The mark as a button of the inspector: once pressed, pastel colours run round its outline and stay until the picture is done. */
import { mixColor } from "../engine/color.ts";
import { polygon, type Shape } from "../engine/shape.ts";
import type { Paint, Stage } from "../engine/stage.ts";
import { hold, type Tracks } from "../engine/track.ts";
import { drawGhostLine } from "./ghost.ts";

export interface GhostPose {
  x: number;
  y: number;
  size: number;
  /** Thickness of the outline in hundredths of the size. */
  line: number;
}

interface Tint {
  from: readonly [x: number, y: number];
  to: readonly [x: number, y: number];
  colors: readonly [string, string, string];
}
/** The colours on the mark from a frame on, spread along a line across it (it is 100 units wide). */
const TINTS: ReadonlyArray<readonly [frame: number, tint: Tint]> = [
  [0, { from: [45, 20], to: [-45, -10], colors: ["#a3d6ee", "#b9b6cc", "#dfdce2"] }],
  [670, { from: [45, 20], to: [-45, -10], colors: ["#a9cfe2", "#c9a9bd", "#e6e3e6"] }],
  [673, { from: [0, 50], to: [20, -50], colors: ["#d27f97", "#d9a6bd", "#e2e0e6"] }],
  [676, { from: [-10, 50], to: [40, -50], colors: ["#d97a7a", "#c79cc6", "#aedcea"] }],
  [684, { from: [-50, 15], to: [50, 20], colors: ["#d48f9c", "#c6a0c4", "#a9d3e4"] }],
  [710, { from: [50, -20], to: [-45, -45], colors: ["#d77f80", "#b6a4c4", "#b5cfdb"] }],
  [734, { from: [45, 35], to: [-10, -50], colors: ["#cc858a", "#b8a5c2", "#b6ced8"] }],
  [742, { from: [-50, 25], to: [45, -45], colors: ["#ca90b4", "#b7a3c6", "#a8d2df"] }],
];

/** The colours fill the sector from `ghost.from` to `ghost.to`, clockwise in degrees from the top, and fade with `ghost.lit`. */
export function drawGhostButton(stage: Stage, tracks: Tracks, time: number, { x, y, size, line }: GhostPose, ink: string): void {
  const { from, to, lit } = tracks.group("ghost", ["from", "to", "lit"], time);
  const draw = (paint: Paint) => drawGhostLine(stage, x, y, size, line, paint);
  if (lit < 1 || to - from < 360) draw(ink);
  if (lit <= 0) return;
  const tint = hold(TINTS, Math.round(time));
  const colors: Paint = { from: tint.from, to: tint.to, stops: tint.colors.map((color, i) => [i / 2, mixColor(ink, color, lit)] as const) };
  if (to - from >= 360) return draw(colors);
  stage.clipped(sector(x, y, size, from, to), () => draw(colors));
}

/** A slice of a disc large enough to hold the mark. */
function sector(x: number, y: number, radius: number, from: number, to: number): Shape {
  const steps = 24;
  const rim = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / steps) / 180) * Math.PI;
    return [x + radius * Math.sin(angle), y - radius * Math.cos(angle)] as const;
  });
  return polygon([[x, y], ...rim]);
}
