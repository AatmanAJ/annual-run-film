/** 0:04.9 - 0:06.5. The cursor drags a map icon into the phone's tab bar; the icon turns white exactly where it crosses the edge. */
import { Camera } from "../engine/camera.ts";
import type { Plane } from "../engine/geometry.ts";
import { rect, roundRect, type Shape } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { cursorAt, drawCursor } from "../parts/cursor.ts";
import { drawIcon } from "../parts/icons.ts";
import { drawHandles } from "../parts/selection.ts";
import { drawTabIcon } from "../parts/tab-icons.ts";
import keys from "../tracks/icon.json" with { type: "json" };

export const TRACK = new Tracks(keys);

/** One over the focal length in pixels: the tile swings in as if seen through a 50 mm lens. */
const LENS = 1 / 2667;
/** The tile's side, and the icon on it. All measures are in film pixels at zoom 1. */
const TILE = 629;
const ICON = { size: 277, width: 2.24 };
/** The selection's line runs just outside the tile while its handles sit on the corners. */
const LINE = { width: 11.6, outset: 5.8, handle: 90 };
/** The selection glows: a tight halo with a long, faint tail. */
const GLOW = [{ blur: 48, alpha: 0.42 }, { blur: 12, alpha: 0.22 }];
/** Over the dark screen the line itself lights up, to both sides. */
const LIT = { color: "#dc77ff", glow: [{ blur: 45, alpha: 0.6 }, { blur: 16, alpha: 0.5 }] };
const PHONE = { width: 4100, height: 3000, radius: 53 };
const BAR = { x: 1307.5, width: 1500, height: 53.5 };
const RUNNER = { size: 10.55, color: "#6b6b6e" };
const SHADOW = { dx: 3, dy: 5, blur: 7, alpha: 0.28 };

export const shutter = (): number => 16;

/** The tile's square, centred on its own origin. */
const tile = (margin = 0): Shape => rect(-TILE / 2 - margin, -TILE / 2 - margin, TILE + margin * 2, TILE + margin * 2);

function tilePlane(time: number): Plane {
  const at = (channel: string) => TRACK.at(`tile.${channel}`, time);
  const camera = new Camera({ yaw: 0, pitch: at("pitch"), roll: 0, x: at("x"), y: at("y"), zoom: TRACK.at("zoom", time), lens: LENS });
  return camera.plane([0, 0, 0], [1, 0, 0], [0, 1, 0]);
}

export function draw(stage: Stage, time: number): void {
  const at = (channel: string) => TRACK.at(channel, time);
  const plane = tilePlane(time);
  const zoom = at("zoom");
  const screen = roundRect(at("phone.x"), at("phone.y") - PHONE.height, PHONE.width * zoom, PHONE.height, PHONE.radius * zoom);

  stage.background(C.paper);
  stage.fill(screen, C.night);
  drawTabBar(stage, time);
  for (const { blur, alpha } of GLOW) {
    stage.layer({ blur, alpha: alpha * at("glow"), detail: 0.5 }, () => stage.within(plane, () => stage.fill(tile(LINE.outset), C.violet)));
  }
  stage.within(plane, () => drawTile(stage, C.mist, C.black, at("icon.y"), at("icon.ink")));
  drawFrame(stage, plane, C.violet);
  stage.clipped(screen, () => {
    stage.within(plane, () => drawTile(stage, C.black, C.white, at("icon.y"), 1));
    for (const { blur, alpha } of LIT.glow) {
      stage.layer({ blur, alpha: alpha * at("lit"), blend: "lighter" }, () => drawLine(stage, plane, C.violet));
    }
    drawFrame(stage, plane, at("lit") > 0.5 ? LIT.color : C.violet);
  });
  drawCursor(stage, cursorAt(TRACK, "cursor", time), SHADOW);
}

function drawTile(stage: Stage, ground: string, ink: string, y: number, alpha: number): void {
  stage.fill(tile(), ground);
  drawIcon(stage, "map", 0, y, ICON.size, ink, { width: ICON.width, alpha });
}

const drawLine = (stage: Stage, plane: Plane, color: string): void =>
  stage.within(plane, () => stage.stroke(tile(LINE.outset), LINE.width, color));

/** The line, then the four handles over it. */
function drawFrame(stage: Stage, plane: Plane, color: string): void {
  drawLine(stage, plane, color);
  stage.within(plane, () => drawHandles(stage, -TILE / 2, -TILE / 2, TILE, TILE, LINE.handle, LINE.width));
}

/** What the phone already holds: the bar at its foot, which brightens as it rises, and the next tab. */
function drawTabBar(stage: Stage, time: number): void {
  const at = (channel: string) => TRACK.at(channel, time);
  stage.at(at("phone.x"), at("phone.y"), at("zoom"), () => {
    stage.fill(roundRect(BAR.x, -at("bar.rise") - BAR.height / 2, BAR.width, BAR.height, BAR.height / 2), C.white, at("bar.light"));
    stage.at(at("runner.x"), -at("runner.rise"), RUNNER.size, () => drawTabIcon(stage, "runner", 0, 0, RUNNER.color));
  });
}
