/** The seven artboards of the design system: where they stand on the canvas, their dashed frames, names and drifting pastel fills. */
import { rect, roundRect } from "../engine/shape.ts";
import type { Paint, Stage } from "../engine/stage.ts";
import type { FontName } from "../engine/type.ts";

export type BoardName = "buttons" | "searchbar" | "wheel" | "colors" | "typography" | "icons";

export interface Board {
  label: string;
  /** Position on the canvas and size, in points of the phone. The origin of the canvas is the corner of "Colors". */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Where the label's baseline starts, from the corner of the board. */
  labelAt: readonly [x: number, y: number];
}

const LABEL_AT = [0.8, -16.3] as const;

export const BOARDS: Readonly<Record<BoardName, Board>> = {
  buttons: { label: "Buttons", x: -670.3, y: 1.1, width: 598.1, height: 355, labelAt: LABEL_AT },
  searchbar: { label: "Searchbar", x: -672.2, y: 434.9, width: 597.9, height: 208.4, labelAt: LABEL_AT },
  wheel: { label: "Wheel", x: -672.2, y: 717.5, width: 598.1, height: 420, labelAt: LABEL_AT },
  colors: { label: "Colors", x: 0, y: 0, width: 551.5, height: 356, labelAt: [20.8, -11.5] },
  typography: { label: "Typography", x: 0.8, y: 434.9, width: 549.9, height: 208.4, labelAt: LABEL_AT },
  icons: { label: "Icons", x: 0.8, y: 717.2, width: 549.9, height: 420, labelAt: LABEL_AT },
};
export const PHONE = { x: 625.4, y: 4 } as const;

const RADIUS = 11;
const FRAME = { line: 1.15, dash: [7.55, 6.42], offset: -1.2, color: "#c98cec" };
export const LABEL = { font: "interMedium" as FontName, size: 19.8, color: "#c25bed" };

/** The fill is one wide glow, cream in the middle, that travels along the foot of a board. Stops are in canvas units from its middle. */
const GLOW: ReadonlyArray<readonly [distance: number, color: string]> = [
  [0, "#f9f2f3"], [60, "#f9eff3"], [120, "#f9ecf3"], [180, "#f8eaf3"], [240, "#f8e8f3"], [300, "#f7e6f3"], [360, "#f2e7f2"],
  [420, "#efe8f3"], [480, "#ebe9f5"], [540, "#e7eaf5"], [600, "#e9ecf5"], [660, "#eaeef5"], [720, "#edeff5"], [860, "#f3f3f5"],
];
const REACH = GLOW[GLOW.length - 1][0];
/** It is taller than wide. */
const STRETCH = 1.363;
const glow: Paint = { centre: [0, 0], radius: REACH, stops: GLOW.map(([at, color]) => [at / REACH, color]) };

/** Draws a board with its corner at the origin. The glow's middle is given in canvas units from that corner. */
export function drawBoard(stage: Stage, { label, width, height, labelAt }: Board, glowX: number, glowY: number, content?: () => void): void {
  const shape = roundRect(0, 0, width, height, RADIUS);
  stage.clipped(shape, () => {
    stage.at(glowX, glowY, 1, () => stage.fill(rect(-3000, -3000, 6000, 6000), glow), 0, STRETCH);
    content?.();
  });
  stage.stroke(shape, FRAME.line, FRAME.color, { dash: FRAME.dash, offset: FRAME.offset });
  stage.text(label, labelAt[0], labelAt[1], LABEL);
}
