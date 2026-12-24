/** 0:06.6 - 0:07.2. A dashed marquee grows over the corner of the finished screen while its first line falls into place. */
import { polyline, rect } from "../engine/shape.ts";
import type { Letter, Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { cursorAt, drawCursor } from "../parts/cursor.ts";
import { drawMarquee, drawPhoneFrame } from "../parts/marquee.ts";
import { HOME_SCREEN } from "../parts/phone-home.ts";
import { drawRunMapTop } from "../parts/run-map-top.ts";
import keys from "../tracks/marquee.json" with { type: "json" };

export const TRACK = new Tracks(keys);

/** Everything on the phone is in points of its screen. */
const LABEL = { x: 0.66, baseline: -10.1, size: 9.21, tracking: -0.039, color: "#9ca3af" };
const CLOCK = { x: 64.2, baseline: 37.82, size: 16.09, tracking: -0.024 };
/** Between two digits the colon sits higher than between letters, and the 4 comes close to it. */
const DIGITS: Record<string, Letter> = { ":": { dx: -0.3, dy: -1.74 }, 4: { dx: -0.59 }, 1: { dx: 0.19 } };
const TITLE = { baseline: 93.4, size: 14.87, tracking: -0.025, current: 16.15, runs: 86.95 };
const CHEVRON = { x: 141.7, y: 85.5, reach: 5.7, depth: 8.2, width: 1.82, color: "#8f8f94" };
/** Width of the frame round the selected phone, in film pixels. */
const FRAME = 5.6;

export const shutter = (): number => 16;

export function draw(stage: Stage, time: number): void {
  const at = (channel: string) => TRACK.at(channel, time);
  const [x, y, zoom] = [at("phone.x"), at("phone.y"), at("zoom")];
  const [width, height] = [HOME_SCREEN.width * zoom, HOME_SCREEN.height * zoom];

  stage.background(C.white);
  stage.fill(rect(x, y, width, height), C.night);
  stage.at(x, y, zoom, () => {
    stage.text("Home Screen", LABEL.x, LABEL.baseline, LABEL);
    drawClock(stage);
    drawTitle(stage, time);
    drawRunMapTop(stage);
  });
  drawPhoneFrame(stage, x, y, width, height, FRAME);
  drawMarquee(stage, TRACK.group("marquee", ["left", "top", "right", "bottom", "period", "line"], time), time);
  drawCursor(stage, cursorAt(TRACK, "cursor", time));
}

function drawClock(stage: Stage): void {
  const { x, baseline, size, tracking } = CLOCK;
  const letter = (_: number, char: string) => DIGITS[char] ?? {};
  stage.text("9:41", x, baseline, { font: "interSemibold", size, tracking, color: C.white, align: "center", letter });
}

/** CURRENT and RUNS rise into the line one after the other; the chevron after them unfolds from a flat stroke. */
function drawTitle(stage: Stage, time: number): void {
  const at = (channel: string) => TRACK.at(channel, time);
  const word = (text: string, left: number, name: string) => stage.text(text, left, TITLE.baseline + at(`${name}.drop`), {
    font: "notoBold", size: TITLE.size, tracking: TITLE.tracking, color: C.white, alpha: at(`${name}.alpha`),
  });
  word("CURRENT", TITLE.current, "current");
  word("RUNS", TITLE.runs, "runs");
  const { x, y, reach, depth, width, color } = CHEVRON;
  const [middle, top, foot] = [x, y + at("chevron.drop"), depth * at("chevron.open")];
  const arrow = polyline([[middle - reach, top], [middle, top + foot], [middle + reach, top]]);
  stage.stroke(arrow, width, color, { alpha: at("chevron.alpha"), cap: "round", join: "round" });
}
