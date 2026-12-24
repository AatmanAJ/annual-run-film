/** The running app's third screen: a run on a map, and the next race already showing under it. In units of a screen 390 wide and 848 tall. */
import { rect, roundRect } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawAvatarRow } from "./avatars.ts";
import { drawCityMap } from "./city-map.ts";
import { drawButtonBody, drawCard, drawHomeBar, drawTabs, drawWords, frosted, lightUp, type Card, type Growth, type Tab } from "./phone-kit.ts";
import { drawRunningTrack } from "./running-track.ts";
import { drawSearchHeader, type HeaderPiece } from "./search-header.ts";
import { settle, type Poses } from "./settle.ts";

export type ListPiece = HeaderPiece | "outline" | "avatars" | "annual" | "run" | "tomorrow" | "homeBar" | Tab;

export interface ListState {
  pose: Poses<ListPiece>;
  /** How far the map and the picture below it have opened. */
  map: number;
  card: number;
  button: Growth;
  /** The picture's shade, from 0 to 1. */
  shade: number;
}

const MAP: Card = { x: 10.5, y: 163, width: 366.5, height: 355, radius: 44 };
/** The point of the city map that lies in the card's corner, and its scale. */
const CITY = { x: -114.5, y: 212, scale: 0.6 };
/** The map gets darker towards the foot, where the words are. */
const DUSK = { from: [0, 0], to: [0, MAP.height], stops: [[0, "#0f10171a"], [0.76, "#0f101766"], [1, "#0f101799"]] } as const;
const CARD: Card = { x: 10.75, y: 525, width: 366, height: 225, radius: 44 };
const SHADE = { from: [0, 0], to: [0, CARD.height], stops: [[0, "#07090a33"], [1, "#07090a52"]] } as const;
const OUTLINE = roundRect(11, 123, 366, 631, 45);

const AVATARS = { x: 156.8, y: 290.6, step: 24.1, radius: 14.8 };
const NAME: TextStyle = { font: "poster", size: 55.4, color: C.white };
const SMALL: TextStyle = { font: "interBold", size: 15.4, tracking: 0.02, color: C.white };
const JOIN: TextStyle = { ...SMALL, size: 16.9, color: "#dcdde2", align: "center" };
const BUTTON = { x: 197, y: 462.5, width: 298, height: 54.5 };
const TABS = { y: 792.5, homeBar: 836.4 };

export function drawListScreen(stage: Stage, state: ListState): void {
  const { pose } = state;
  stage.fill(rect(0, 0, 390, 848), C.black);
  drawSearchHeader(stage, -0.5, pose);
  settle(stage, pose("outline"), () => stage.stroke(OUTLINE, 1, C.white, { alpha: 0.07 }));
  drawRunCard(stage, state);
  drawCard(stage, CARD, state.card, "bottom", () => {
    drawRunningTrack(stage);
    if (state.shade > 0) stage.fill(rect(0, 0, CARD.width, CARD.height), SHADE, state.shade);
  });
  drawTabs(stage, ["map", "calendar", "runner", "chart", "profile"], TABS.y, pose);
  settle(stage, pose("homeBar"), () => drawHomeBar(stage, TABS.homeBar));
}

function paintMap(stage: Stage): void {
  stage.at(0, 0, CITY.scale, () => stage.at(-CITY.x, -CITY.y, 1, () => drawCityMap(stage)));
  stage.fill(rect(0, 0, MAP.width, MAP.height), DUSK);
}

const mapFrost = frosted(BUTTON, (stage) => stage.at(MAP.x, MAP.y, 1, () => paintMap(stage)));

function drawRunCard(stage: Stage, { pose, map, button }: ListState): void {
  drawCard(stage, MAP, map, "top", () => paintMap(stage));
  drawButtonBody(stage, BUTTON, button.body, { tint: "#2a2f3d33", edge: "#9aa1b81f", frost: mapFrost(stage) });
  settle(stage, pose("avatars"), () => drawAvatarRow(stage, AVATARS.x, AVATARS.y, AVATARS.step, AVATARS.radius));
  drawWords(stage, [["annual", "ANNUAL"], ["run", "RUN"]], 84.2, 372.5, NAME, pose);
  settle(stage, pose("tomorrow"), () => stage.text("TOMORROW", 195.5, 398.3, { ...SMALL, size: 14.1, color: "#8c1417", align: "center" }));
  lightUp(stage, button.word, 6.5 * (1 - button.word) ** 2, () => stage.text("JOIN", 193.3, 469.9, JOIN));
}
