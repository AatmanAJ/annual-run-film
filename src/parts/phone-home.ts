/** The running app's first screen: a run across a night map, who is coming, when, and LET'S GO. In points of a screen 390 wide and 844 tall. */
import { lerp } from "../engine/ease.ts";
import type { Vec2 } from "../engine/geometry.ts";
import { ellipse, polyline, rect, roundRect } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { C } from "../palette.ts";
import { drawAvatarRow } from "./avatars.ts";
import { drawIcon } from "./icons.ts";
import { drawHomeBar, drawIconButton, drawTabs, drawWords, type Tab } from "./phone-kit.ts";
import { drawDusk, MAP, runMap } from "./run-map.ts";
import { settle, type Poses } from "./settle.ts";
import { drawStatusPieces, type StatusPiece } from "./status.ts";

export const HOME_SCREEN = { width: 390, height: 844, radius: 14 } as const;

export type HomePiece =
  | StatusPiece | "shell" | "title" | "add" | "card" | "avatars" | "annual" | "run" | "today" | "july" | "15th" | "2025" | "go"
  | Extract<Tab, "map" | "runner" | "profile"> | "homeBar";

export interface HomeState {
  pose: Poses<HomePiece>;
  /** The map with everything drawn on it: opacity, and softness in film pixels. */
  map: { alpha: number; blur: number };
  /** How much red the route holds between its two edges, and how opaque its second marker is. */
  route: { fill: number; marker: number };
  /** Width of the button: 0 is a circle, 1 the full button. */
  button: number;
  /** Pixels per point the map is painted at. */
  detail: number;
}

const NIGHT = "#04060a";
/** The status line and the tabs lie a trace off the places they have on the other phones. */
const STATUS = { x: 1.1, y: -1.1 };
/** The dark band between the black strips behind the status line and the tabs. */
const BAND = { top: 61.4, bottom: 752 };

export function drawHomeScreen(stage: Stage, state: HomeState): void {
  const { pose } = state;
  stage.clipped(roundRect(0, 0, HOME_SCREEN.width, HOME_SCREEN.height, HOME_SCREEN.radius), () => {
    stage.fill(rect(0, 0, HOME_SCREEN.width, HOME_SCREEN.height), C.black);
    stage.fill(rect(0, BAND.top, HOME_SCREEN.width, BAND.bottom - BAND.top), NIGHT);
    stage.at(STATUS.x, STATUS.y, 1, () => drawStatusPieces(stage, C.white, pose, pose("shell")));
    drawHeader(stage, pose);
    drawRun(stage, state);
    drawInvitation(stage, pose);
    drawGo(stage, pose, state.button);
    drawHomeTabs(stage, pose);
  });
}

const TITLE = { x: 16.8, baseline: 99.7, size: 15.95, tracking: 0.012 };
const CHEVRON = { x: 157.7, y: 94, size: 24, color: "#a8a8ac" };
const ADD = { x: 359.3, y: 93.7, radius: 17.6, size: 28 };

/** The line above the map: CURRENT RUNS with its chevron, and the button that adds a run. */
function drawHeader(stage: Stage, pose: Poses<"title" | "add">): void {
  settle(stage, pose("title"), () => {
    stage.text("CURRENT RUNS", TITLE.x, TITLE.baseline, { font: "interBold", size: TITLE.size, tracking: TITLE.tracking, color: C.white });
    drawIcon(stage, "chevronDown", CHEVRON.x, CHEVRON.y, CHEVRON.size, CHEVRON.color, { width: 2 });
  });
  settle(stage, pose("add"), () => drawIconButton(stage, "plus", ADD.x, ADD.y, ADD.radius, ADD.size));
}

/** The run's middle line, from the first marker to the ring at its end. */
const ROUTE: readonly Vec2[] = [
  [171.6, 218.9], [162.7, 226.7], [157.9, 236.1], [157.5, 247.9], [150.9, 259.7], [150.4, 271.5], [156.8, 280.9], [158, 294.6],
  [176.8, 305], [193.3, 310.4], [200.4, 317.5], [212.2, 324.5], [224.5, 336.3], [216.9, 372.4], [216.4, 393.6], [218.3, 429.4],
];
const BAND_WIDTH = { edge: 9, fill: 7.2 };
const RED = "#d02505";
const EDGE = "#c9443a";
const MARKER = { radius: 12.2, ring: 2 };
const MARKERS = { first: [171.6, 218.9], second: [224.5, 336.3], end: [219.2, 437.6] } as const;
const DISTANCE = { x: 157.7, y: 294.6, width: 51.6, height: 26 };

/** The card with the map and the route on it. */
function drawRun(stage: Stage, { pose, map, route, detail }: HomeState): void {
  settle(stage, pose("card"), () => stage.stroke(roundRect(MAP.x, 121.3, MAP.width, MAP.y + MAP.height - 121.3, 44), 1, C.white, { alpha: 0.075 }));
  const paint = () => {
    stage.image(runMap(stage, detail), MAP.x, MAP.y, MAP.width, MAP.height);
    drawRoute(stage, route.fill);
    drawMarker(stage, MARKERS.first, "1");
    stage.faded(route.marker, () => drawMarker(stage, MARKERS.second, "2"));
    stage.stroke(ellipse(...MARKERS.end, 11.2), 1.4, "#c23024");
    drawDistance(stage);
    drawDusk(stage);
  };
  if (map.alpha >= 1 && map.blur < 0.15) paint();
  else stage.layer({ alpha: map.alpha, blur: map.blur }, paint);
}

/** Two thin edges with the red between them. */
function drawRoute(stage: Stage, fill: number): void {
  const line = polyline(ROUTE);
  const round = { join: "round" } as const;
  if (fill < 1) {
    stage.layer({}, () => {
      stage.stroke(line, BAND_WIDTH.edge, EDGE, { ...round, alpha: lerp(0.6, 1, fill) });
      stage.layer({ blend: "destination-out" }, () => stage.stroke(line, BAND_WIDTH.fill, C.black, round));
    });
  }
  stage.stroke(line, fill < 1 ? BAND_WIDTH.fill : BAND_WIDTH.edge, RED, { ...round, alpha: fill });
}

function drawMarker(stage: Stage, [x, y]: Vec2, number: string): void {
  stage.fill(ellipse(x, y, MARKER.radius), RED);
  stage.fill(ellipse(x, y, MARKER.radius - MARKER.ring), "#050505");
  stage.text(number, x, y + 4.6, { font: "interBold", size: 12.8, color: C.white, align: "center" });
}

function drawDistance(stage: Stage): void {
  const { x, y, width, height } = DISTANCE;
  stage.fill(roundRect(x - width / 2, y - height / 2, width, height, height / 2), RED);
  stage.text("25km", x, y + 4.2, { font: "interBold", size: 11.6, color: C.white, align: "center" });
}

const AVATARS = { x: 158.4, y: 529.5, step: 24, radius: 14.8 };
const NAME: TextStyle = { font: "poster", size: 55.1, color: C.white };
/** The date, word by word: where each one starts and how far apart its letters stand. */
const DATE = [["today", "TODAY,", 106.1, -0.021], ["july", "JULY", 163.2, -0.032], ["15th", "15TH,", 203.8, 0.026], ["2025", "2025", 249.6, 0.02]] as const;
const DATE_TYPE = { font: "interMedium", size: 14.6, color: "#cfd0d4" } as const;

/** Who is running, what, and when. */
function drawInvitation(stage: Stage, pose: Poses<HomePiece>): void {
  settle(stage, pose("avatars"), () => drawAvatarRow(stage, AVATARS.x, AVATARS.y, AVATARS.step, AVATARS.radius));
  drawWords(stage, [["annual", "ANNUAL"], ["run", "RUN"]], 86.2, 610, NAME, pose);
  for (const [name, word, x, tracking] of DATE) {
    settle(stage, pose(name), () => stage.text(word, x, 635.1, { ...DATE_TYPE, tracking }));
  }
}

const BUTTON = { x: 194, y: 698.1, width: 320.6, height: 58 };
const GO: TextStyle = { font: "interBold", size: 15.7, tracking: 0.005, color: C.white, align: "center" };

/** The button's outline grows sideways from a circle; its words come in place. */
function drawGo(stage: Stage, pose: Poses<"go">, open: number): void {
  const { x, y, width, height } = BUTTON;
  if (open >= 0) {
    const w = height + (width - height) * open;
    stage.stroke(roundRect(x - w / 2, y - height / 2, w, height, height / 2), 1, "#393a3f");
  }
  settle(stage, pose("go"), () => stage.text("LET’S GO", x + 0.6, 704.1, GO));
}

const TABS = { x: 1.5, y: 788.3, homeBar: 833.6 };

function drawHomeTabs(stage: Stage, pose: Poses<"map" | "runner" | "profile" | "homeBar">): void {
  stage.at(TABS.x, 0, 1, () => drawTabs(stage, ["map", "runner", "profile"], TABS.y, pose as Poses<Tab>));
  settle(stage, pose("homeBar"), () => drawHomeBar(stage, TABS.homeBar));
}
