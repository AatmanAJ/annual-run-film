/** Line icons as SVG paths on a 24-unit grid, most of them from Lucide (ISC licence, see `assets/CREDITS.md`). */
import { svg, type Shape } from "../engine/shape.ts";
import type { Paint, Stage } from "../engine/stage.ts";

const PATHS = {
  // Drawn for this film: flatter than Lucide's, with sharp valleys.
  map: `M3 7A1 1 0 0 1 3.52 6.13L8.51 3.4A0.6 0.6 0 0 1 9.09 3.4L14.95 6.7L20.29 3.78A0.55 0.55 0 0 1 21.1 4.27V16.79A1 1 0 0 1 20.57 17.67
    L15.49 20.4A0.6 0.6 0 0 1 14.91 20.4L9.1 17.1L3.82 20.01A0.55 0.55 0 0 1 3 19.53ZM9 4V17M15.1 7V20`,
  house: `M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8
    M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z`,
  globe: "M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0ZM12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20",
  heart: `M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15
    c-1.5-1.5-3-3.2-3-5.5Z`,
  chartPie: `M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z
    M21.21 15.89A10 10 0 1 1 8 2.83`,
  mic: "M12 19v3M19 10v2a7 7 0 0 1-14 0v-2M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z",
  search: "M21 21l-4.34-4.34M3 11a8 8 0 1 0 16 0a8 8 0 1 0-16 0Z",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  filter: "M1 6h22M4 12h16M6 18h12",
  card: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM2 10h20",
  repeat: "M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3",
  calendar: `M8 2v4M16 2v4M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 10h18
    M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01`,
  chevronDown: "M6 9l6 6 6-6",
  chevronRight: "M9 18l6-6-6-6",
  chevronLeft: "M15 18l-6-6 6-6",
  reply: "M15 10l5 5-5 5M4 4v7a4 4 0 0 0 4 4h12",
  eye: `M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0
    M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0Z`,
  // The finance app's tab bar uses the older, sharper drawings these came from (Feather, MIT licence); its heart is drawn for this film.
  homeSharp: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10",
  // The same house in two parts, for where its door comes later.
  wallsSharp: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  doorSharp: "M9 22V12h6v10",
  globeSharp: `M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0ZM2 12h20
    M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z`,
  heartSharp: `M12 4.7C10.6 2.7 8.7 1.6 6.9 1.6C3.4 1.6 1.1 4.3 1.1 8C1.1 13.7 6.5 18.3 12 21.9
    C17.5 18.3 22.9 13.7 22.9 8C22.9 4.3 20.6 1.6 17.1 1.6C15.3 1.6 13.4 2.7 12 4.7Z`,
  chartPieSharp: "M21.21 15.89A10 10 0 1 1 8 2.83M22 12A10 10 0 0 0 12 2v10z",
} as const;

export type IconName = keyof typeof PATHS;

const GRID = 24;
const shapes = new Map<IconName, Shape>();

const icon = (name: IconName): Shape => {
  let shape = shapes.get(name);
  if (!shape) shapes.set(name, (shape = svg(PATHS[name])));
  return shape;
};

export interface IconStyle {
  /** Line width on the 24-unit grid. */
  width?: number;
  alpha?: number;
}

/** Draws an icon centred on (x, y); `size` is the side of its 24-unit grid. */
export function drawIcon(stage: Stage, name: IconName, x: number, y: number, size: number, paint: Paint, { width = 2, alpha = 1 }: IconStyle = {}): void {
  stage.at(x, y, size / GRID, () => stage.at(-GRID / 2, -GRID / 2, 1, () =>
    stage.stroke(icon(name), width, paint, { alpha, cap: "round", join: "round" })));
}
