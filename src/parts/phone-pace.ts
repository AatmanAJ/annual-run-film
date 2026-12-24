/** The running app's fourth screen: a run under way, over a map of the city. In units of a screen 390 wide and 848 tall. */
import { polyline, rect, roundRect } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawSquareAvatar } from "./avatars.ts";
import { drawCityMap } from "./city-map.ts";
import { drawGoButton, drawHomeBar, drawStatusLine, drawTabs, drawWords, frosted, GO_BUTTON, type Growth, type Tab } from "./phone-kit.ts";
import { settle, type Poses } from "./settle.ts";
import type { StatusPiece } from "./status.ts";

export type PacePiece = StatusPiece | Tab | "figures" | "labels" | "outline" | "2.95" | "mi" | "route" | "runners" | "homeBar";

export interface PaceState {
  pose: Poses<PacePiece>;
  button: Growth;
}

/** The map sinks into the dark behind the figures and behind the tabs. */
const DUSK = {
  from: [0, 0], to: [0, 848],
  stops: [
    [0, "#0e1017f7"], [0.118, "#0e1017f7"], [0.147, "#0f1017f0"], [0.195, "#0f1017dc"], [0.242, "#0f1017bd"], [0.289, "#0f101799"],
    [0.336, "#0f10178c"], [0.383, "#0f101766"], [0.43, "#0f101745"], [0.478, "#0f10170d"], [0.525, "#ff9a6a0a"], [0.708, "#ff9a6a0a"],
    [0.761, "#0f101712"], [0.808, "#0f101733"], [0.855, "#0f101759"], [0.902, "#0f10177f"], [0.95, "#0f10179e"], [1, "#0f1017ad"],
  ],
} as const;
const OUTLINE = roundRect(11, 123, 366, 627, 45);

/** The run's three figures, by the middle of each. */
const FIGURES = [["5’23’’", "PACE", 96.8], ["132", "BPM", 193], ["20:23", "TIME", 289.4]] as const;
const FIGURE: TextStyle = { font: "interMedium", size: 20, tracking: 0.02, color: "#9c9ca4", align: "center" };
const LABEL: TextStyle = { font: "inter", size: 14, tracking: 0.01, color: "#55565d", align: "center" };
const DISTANCE: TextStyle = { font: "poster", size: 88, tracking: -0.005, color: C.white };

const ROUTE = { line: polyline([[162, 455.2], [230.8, 455.2], [201.4, 522.6], [178, 571.6], [243, 589.4]]), width: 6, color: "#cb290d" };
const FACES = { y: 456.4, side: 24.6, radius: 5.2, edge: 1.9 };
const FLAG = { x: 243.2, y: 590.2, side: 24.4, radius: 4.6, edge: 1.7 };
const TABS = { y: 793.1, homeBar: 836 };

function drawNightMap(stage: Stage): void {
  drawCityMap(stage);
  stage.fill(rect(0, 0, 390, 848), DUSK);
}

const mapFrost = frosted(GO_BUTTON, drawNightMap);

export function drawPaceScreen(stage: Stage, { pose, button }: PaceState): void {
  drawNightMap(stage);
  settle(stage, pose("outline"), () => stage.stroke(OUTLINE, 0.9, C.white, { alpha: 0.05 }));
  drawStatusLine(stage, pose);
  settle(stage, pose("figures"), () => FIGURES.forEach(([figure, , x]) => stage.text(figure, x, 125.3, FIGURE)));
  settle(stage, pose("labels"), () => FIGURES.forEach(([, label, x]) => stage.text(label, x, 145.8, LABEL)));
  drawWords(stage, [["2.95", "2.95"], ["mi", "MI"]], 93.6, 274.9, DISTANCE, pose);
  settle(stage, pose("route"), () => drawRoute(stage));
  settle(stage, pose("runners"), () => drawRunners(stage));
  drawGoButton(stage, "PAUSE", button, mapFrost(stage));
  drawTabs(stage, ["map", "calendar", "runner", "chart", "profile"], TABS.y, pose);
  settle(stage, pose("homeBar"), () => drawHomeBar(stage, TABS.homeBar));
}

/** The way they have run, and its first marker. */
function drawRoute(stage: Stage): void {
  stage.stroke(ROUTE.line, ROUTE.width, ROUTE.color);
  const { x, y, side, radius, edge } = FLAG;
  stage.fill(roundRect(x - side / 2, y - side / 2, side, side, radius), "#e8351a");
  stage.fill(roundRect(x - side / 2 + edge, y - side / 2 + edge, side - 2 * edge, side - 2 * edge, radius - edge), "#101013");
  stage.text("1", x, y + 4.7, { font: "interBold", size: 13, color: C.white, align: "center" });
}

function drawRunners(stage: Stage): void {
  drawSquareAvatar(stage, "runner", 140, FACES.y, FACES.side, FACES.radius, FACES.edge);
  drawSquareAvatar(stage, "friendA", 158.7, FACES.y, FACES.side, FACES.radius, FACES.edge);
}
