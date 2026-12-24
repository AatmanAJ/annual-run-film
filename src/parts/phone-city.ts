/** The running app's fifth screen: where to start, a pin over the city at night. In units of a screen 390 wide and 848 tall. */
import type { Stage, TextStyle } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawPin } from "./avatars.ts";
import { drawCityBlocks } from "./city-blocks.ts";
import { drawGoButton, drawHomeBar, drawStatusLine, drawTabs, drawWords, frosted, GO_BUTTON, type Growth, type Tab } from "./phone-kit.ts";
import { settle, type Poses } from "./settle.ts";
import type { StatusPiece } from "./status.ts";

export type CityPiece = StatusPiece | Tab | "san" | "francisco" | "homeBar";

export interface CityState {
  pose: Poses<CityPiece>;
  /** How far above its place the pin still is. */
  pin: number;
  button: Growth;
}

const NAME: TextStyle = { font: "poster", size: 42.2, color: C.white };
const PIN = { x: 192.9, y: 366.3, side: 71, radius: 17.5, edge: 5, point: 9.5 };
const TABS = { y: 793.8, homeBar: 835.6 };

const cityFrost = frosted(GO_BUTTON, drawCityBlocks);

/** Everything over the picture of the city. */
export function drawCityScreen(stage: Stage, { pose, pin, button }: CityState): void {
  drawStatusLine(stage, pose);
  stage.at(0, -pin, 1, () => drawPin(stage, "runner", PIN.x, PIN.y, PIN.side, PIN.radius, PIN.edge, PIN.point));
  drawWords(stage, [["san", "SAN"], ["francisco", "FRANCISCO"]], 89.8, 174.4, NAME, pose);
  drawGoButton(stage, "START", button, cityFrost(stage));
  drawTabs(stage, ["map", "calendar", "runner", "chart", "profile"], TABS.y, pose);
  settle(stage, pose("homeBar"), () => drawHomeBar(stage, TABS.homeBar));
}
