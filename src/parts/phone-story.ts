/** The running app's sixth screen: a story that asks where its runner is from. In units of a screen 390 wide and 848 tall. */
import { rect } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawPin } from "./avatars.ts";
import { drawButtonBody, drawHomeBar, drawStatusLine, drawWords } from "./phone-kit.ts";
import { settle, type Poses } from "./settle.ts";
import type { StatusPiece } from "./status.ts";

export type StoryPiece = StatusPiece | "bars" | "based" | "in" | "san" | "francisco" | "homeBar";

export interface StoryState {
  pose: Poses<StoryPiece>;
  /** How far above its place the pin still is. */
  pin: number;
  /** How far the two buttons have opened, and the words on them. */
  buttons: number;
  answers: number;
}

/** The story's parts: the ones already seen are red. */
const BARS = { y: 59.4, height: 4.2, seen: ["#b22c1b", [[2, 68.5], [73.5, 148.5], [154.5, 231.5], [236, 312.5]]], next: [317, 390] } as const;
const PIN = { x: 193, y: 319, side: 140.8, radius: 37, edge: 4.1, point: 16.6 };
const QUESTION: TextStyle = { font: "poster", size: 57.1, color: C.white };
const ANSWERS = [["YES", { x: 105.3, y: 760.5, width: 160, height: 39.5 }], ["NO", { x: 282, y: 760.5, width: 160, height: 39.5 }]] as const;

/** Everything over the picture of the boulevard. */
export function drawStoryScreen(stage: Stage, { pose, pin, buttons, answers }: StoryState): void {
  settle(stage, pose("bars"), () => {
    const [red, seen] = BARS.seen;
    for (const [left, right] of seen) stage.fill(rect(left, BARS.y, right - left, BARS.height), red);
    stage.fill(rect(BARS.next[0], BARS.y, BARS.next[1] - BARS.next[0], BARS.height), "#646a73");
  });
  drawStatusLine(stage, pose);
  stage.at(0, -pin, 1, () => drawPin(stage, "runner", PIN.x, PIN.y, PIN.side, PIN.radius, PIN.edge, PIN.point));
  drawWords(stage, [["based", "BASED"], ["in", "IN"]], 114.4, 635.4, QUESTION, pose);
  drawWords(stage, [["san", "SAN"], ["francisco", "FRANCISCO?"]], 42.8, 700.6, QUESTION, pose);
  for (const [answer, button] of ANSWERS) {
    drawButtonBody(stage, button, buttons, { tint: "#0c0e1459", edge: "#ffffff1f" });
    if (answers > 0) stage.at(button.x + 0.5, button.y + 2.6, answers, () =>
      stage.text(answer, 0, 5, { font: "interBold", size: 15, color: C.white, align: "center" }));
  }
  settle(stage, pose("homeBar"), () => drawHomeBar(stage, 836));
}
