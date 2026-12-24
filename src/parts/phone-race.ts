/** The running app's second screen: one race fills it with a picture of a running track. In units of a screen 390 wide and 848 tall. */
import { rect } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawAvatarRow } from "./avatars.ts";
import { drawButtonBody, drawCard, drawWords, type Card } from "./phone-kit.ts";
import { drawRunningTrack } from "./running-track.ts";
import { drawSearchHeader, type HeaderPiece } from "./search-header.ts";
import { settle, type Poses } from "./settle.ts";

export type RacePiece = HeaderPiece | "avatars" | "15" | "km" | "run" | "september" | "15th";

export interface RaceState {
  pose: Poses<RacePiece>;
  /** How far the picture and the button have opened. */
  card: number;
  button: number;
}

const CARD: Card = { x: 11.9, y: 169.4, width: 364.4, height: 578, radius: 45 };
const AVATARS = { x: 158.4, y: 536, step: 24, radius: 14.6 };
const NAME: TextStyle = { font: "poster", size: 56.2, tracking: -0.008, color: C.white };
const DATE: TextStyle = { font: "interMedium", size: 14.2, tracking: 0.015, color: "#dfe4e0" };
const BUTTON = { x: 195, y: 700, width: 258, height: 46 };

export function drawRaceScreen(stage: Stage, { pose, card, button }: RaceState): void {
  stage.fill(rect(0, 0, 390, 848), C.black);
  drawSearchHeader(stage, 2, pose);
  drawCard(stage, CARD, card, "top", () => drawRunningTrack(stage));
  settle(stage, pose("avatars"), () => drawAvatarRow(stage, AVATARS.x, AVATARS.y, AVATARS.step, AVATARS.radius));
  drawWords(stage, [["15", "15"], ["km", "KM"], ["run", "RUN"]], 104.9, 612.6, NAME, pose);
  drawWords(stage, [["september", "SEPTEMBER"], ["15th", "15TH,"]], 132, 637.5, DATE, pose);
  drawButtonBody(stage, BUTTON, button, { tint: "#b4c8be14", edge: "#27302c" });
}
