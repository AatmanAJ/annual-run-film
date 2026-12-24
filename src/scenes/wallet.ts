/** 0:17.2 - 0:25.0. A finance app scrolls in; a heart is generated into its tab bar, then two gradients behind its card. */
import { rect } from "../engine/shape.ts";
import { HEIGHT, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawApp } from "../parts/wallet-app.ts";
import { drawCard } from "../parts/wallet-card.ts";
import { cursorAt, drawCursor, type CursorPose, type Shadow } from "../parts/cursor.ts";
import { drawInspector, type InspectorView } from "../parts/inspector.ts";
import { drawFrame, drawTabs } from "../parts/wallet-tabs.ts";
import keys from "../tracks/wallet.json" with { type: "json" };

export const TRACK = new Tracks(keys);

const APP = { x: 124, scale: 1672 / 390 };
/** The app has left at the top and the inspector comes in from the right. */
const SECOND_HALF = 616.5;
const APP_GONE = 615.5;
/** The camera jumps a little when the card gets its first colour: the inspector then covers less of the card. */
const CUT = 675.5;
/** Where the inspector's left edge lies and its button with the mark, in its own pixels. */
const VIEW: Readonly<Record<"before" | "after", InspectorView>> = {
  before: { left: -2.87, ghost: { x: 192.52, y: 17.48, size: 13.15, line: 6.35 }, early: true },
  after: { left: 0.7, ghost: { x: 191.7, y: 18.6, size: 12.53, line: 7 }, early: false },
};
/** Thickness of the violet line between the card and the inspector, in the inspector's pixels. */
const EDGE = 1.15;
/** Points of the phone's screen per pixel of the inspector. */
const CARD_SCALE = 0.9827;
/** The arrow's shadow turns and grows with it: how far it lies and how soft it is, in hundredths of the arrow. */
const ARROW_SHADOW = { dx: 7, dy: 4.3, blur: 11, alpha: 0.36 };

/** The faster the picture moves, the more instants make up a frame. */
export const shutter = (frame: number): number =>
  frame < 563 ? 16 : frame < 599 ? 4 : frame < 609 ? 6 : frame < SECOND_HALF || frame > 743 ? 8 : 1;

/** This shot's shutter stays open twice as long as that of the rest of the film. */
const OPEN = 2;
const longer = (time: number): number => Math.round(time) + (time - Math.round(time)) * OPEN;

export function draw(stage: Stage, instant: number): void {
  const time = longer(instant);
  stage.background(C.white);
  if (time < APP_GONE) drawFinanceApp(stage, time);
  if (time > SECOND_HALF) drawEditor(stage, time);
}

function drawFinanceApp(stage: Stage, time: number): void {
  const top = TRACK.at("app.y", time);
  stage.layer({ alpha: TRACK.at("app.shown", time) }, () => stage.at(APP.x, top, APP.scale, () => {
    drawApp(stage);
    drawTabs(stage, TRACK, time);
    drawFrame(stage);
  }));
  if (time < 553) return;
  const hand = cursorAt(TRACK, "hand", time);
  drawCursor(stage, { ...hand, y: top + hand.y });
}

function drawEditor(stage: Stage, time: number): void {
  const at = (channel: string) => TRACK.at(channel, time);
  const { x, y, zoom } = TRACK.group("panel", ["x", "y", "zoom"], time);
  const view = time < CUT ? VIEW.before : VIEW.after;
  const edge = x + view.left * zoom;
  drawCard(stage, TRACK, time, { x: at("card.x"), y: at("card.y"), zoom: CARD_SCALE * zoom }, edge, time > CUT);
  stage.at(x, y, zoom, () => drawInspector(stage, TRACK, time, view));
  stage.fill(rect(edge - EDGE * zoom, 0, EDGE * zoom, HEIGHT), "#c062e8", at("edge.shown"));
  const arrow = cursorAt(TRACK, "arrow", time);
  drawCursor(stage, arrow, arrowShadow(arrow));
}

function arrowShadow({ size, angle }: CursorPose): Shadow {
  const unit = size / 100, turn = (angle / 180) * Math.PI;
  const { dx, dy, blur, alpha } = ARROW_SHADOW;
  return {
    dx: (dx * Math.cos(turn) - dy * Math.sin(turn)) * unit,
    dy: (dx * Math.sin(turn) + dy * Math.cos(turn)) * unit,
    blur: blur * unit, alpha,
  };
}
