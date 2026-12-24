/** The finance app close up: its sheet of transactions slides over a background that turns blue, then pink. In points of the phone's screen. */
import { progress } from "../engine/ease.ts";
import { drawMesh, mesh } from "../engine/mesh.ts";
import { ellipse, polyline, rect, roundRect } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Stage, type TextStyle } from "../engine/stage.ts";
import type { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawIcon } from "./icons.ts";
import { settling } from "./settling.ts";

/** Everything is placed from the middle of the sheet's top edge. */
const SHEET = { right: 175.26, radius: 25.57 };
const HANDLE = { y: 7.97, width: 46.98, height: 4.11 };
const DOTS = { x: -23.56, y: -23.42, step: 15.68, radius: 3.95, dim: 0.36 };
const RING = { x: -16.51, y: -243.66, inner: 142.12, outer: 160.72, line: 1.82, step: 2.42, first: -38, last: 9, start: 674.5, color: "#5aa3f1" };
const BUDGET = { right: 48.5, y: -190.5, size: 16.57, tracking: -0.013, color: "rgba(251,208,243,0.85)" };
/** Only the end of the first row's title is ever in the picture. */
const TITLE = { right: -30, y: 36.9, size: 15.5 };

const GREY = "#a0a0a0";
const ROW = { y: 40.95, step: 84.56, size: 16.52, chevron: 155.54, divider: 40.95, dividerRight: 162 };
/** The amounts sit a little lower and further right until the camera jumps. */
const AMOUNT = { early: { right: 138.85, y: 6.15 }, late: { right: 137.77, y: 5.64 } };
const AMOUNTS = ["-$20.00", "-$12.33"];
/** Frames when the last figure of the first amount appears, and between it and the one before. */
const FIGURES = { start: 631.5, per: 2.07, slide: -32 };
/** Frames in which the arrows and the lines between the rows fade in. */
const ARRIVAL = [631, 645] as const;
/** Meanwhile the rows sink into place: from how far above on that first frame, and the frames in which the rest shrinks to a third. */
const SINK = { from: 15, start: 632, ease: 5 };

/** The part of the screen that is ever seen above the sheet, and the two pictures the inspector fills it with. */
const GROUND = { x: -36, y: -224, width: 231.5, height: 389 };
const BLUE = { from: [-19.5, 0], to: [187, 0], stops: [[0, "#0081c6"], [1, "#005989"]] } as const;
/** Until the camera jumps the ring and the blue lie elsewhere: so much higher, and so much further right. */
const EARLY = { ring: -9, blue: 65 };
const MULTI = mesh([
  "d8a6e0 d99cda db96d3 e193ce e494c9 e798c8 e89fca e89ecf e89dd3",
  "d4a8de d79dd8 db96d1 e092c8 e694c4 e897c2 eb9dc1 ec9fc5 eaa0c8",
  "d2abdf d39ed8 d797cf e092c4 e593bd e89ab7 ec9cb7 eda0b8 eda1bc",
  "ccaddd d0a0d5 d798cb dc94bf e493b4 ea96af ed99aa ee9caa f09fab",
  "c5afdc cda3d5 d398ca dd93bb e492b0 e993a7 ec979f f09a9b f09c98",
  "c2b3df caa6d5 d19bc8 d994b8 e391ab e9929d ee9595 f1968d f29886",
  "bdb4dd c4a9d6 cf9ec7 d996b5 e193a6 e89198 ed938c f29482 f4947a",
  "bdb4dd c4a9d6 cf9ec7 d996b5 e193a6 e89198 ed938c f29482 f69371",
  "bdb4dd c4a9d6 cf9ec7 d996b5 e193a6 e89198 ed938c f29482 f7916b",
  "bdb4dd c4a9d6 cf9ec7 d996b5 e193a6 e89198 ed938c f29482 f7916a",
  "bdb4dd c4a9d6 cf9ec7 d996b5 e193a6 e89198 ed938c f29482 f7916a",
  "bdb4dd c4a9d6 cf9ec7 d996b5 e193a6 e89198 ed938c f29482 f7916a",
]);
/** Each new picture opens as a circle from beyond the screen's right edge, with a soft rim. */
const BURSTS = {
  blueEarly: { x: 264, y: -33, soft: 19.6 },
  blue: { x: 240, y: -41, soft: 23 },
  multi: { x: 240, y: -26, soft: 27 },
} as const;

export interface CardPose {
  /** The middle of the sheet's top edge on the film, and film pixels per point. */
  x: number;
  y: number;
  zoom: number;
}

export function drawCard(stage: Stage, tracks: Tracks, time: number, { x, y, zoom }: CardPose, edge: number, filled: boolean): void {
  const at = (channel: string) => tracks.at(channel, time);
  stage.clipped(rect(0, 0, edge, HEIGHT), () => {
    if (filled) stage.fill(rect(0, 0, WIDTH, HEIGHT), "#ebebeb");
    else stage.layer({ blur: 66, alpha: 0.18 * at("card.shadow"), detail: 0.125 }, () => stage.at(x, y, zoom, () => drawSheet(stage, C.black)));
    stage.at(x, y, zoom, () => {
      const { x: left, y: top, width, height } = GROUND, shift = filled ? 0 : EARLY.blue;
      drawBurst(stage, filled ? BURSTS.blue : BURSTS.blueEarly, at("blue.radius"), () =>
        stage.at(shift, 0, 1, () => stage.fill(rect(left - shift, top, width, height), BLUE)));
      drawBurst(stage, BURSTS.multi, at("multi.radius"), () => drawMesh(stage, MULTI, left, top, width, height));
      if (time > RING.start) stage.at(0, filled ? 0 : EARLY.ring, 1, () => drawRing(stage, filled ? C.white : RING.color));
      drawSheet(stage, C.white);
      if (filled) stage.fill(roundRect(-HANDLE.width / 2, HANDLE.y - HANDLE.height / 2, HANDLE.width, HANDLE.height, HANDLE.height / 2), "#bfbfbf");
      drawRows(stage, time, filled ? AMOUNT.late : AMOUNT.early);
    });
  });
}

/** Paints a picture through a soft-edged circle. */
function drawBurst(stage: Stage, { x, y, soft }: (typeof BURSTS)[keyof typeof BURSTS], radius: number, paint: () => void): void {
  if (radius <= 0) return;
  const reach = radius + 2.2 * soft;
  if (radius - 2.2 * soft > Math.hypot(GROUND.x - x, GROUND.y - y)) return paint();
  const stops = SOFT_EDGE.map(([sigma, alpha]) => [Math.max(0, radius + sigma * soft) / reach, `rgba(0,0,0,${alpha})`] as const);
  stage.layer({}, () => {
    paint();
    stage.layer({ blend: "destination-in" }, () => stage.fill(rect(GROUND.x, GROUND.y, GROUND.width, GROUND.height), { centre: [x, y], radius: reach, stops }));
  });
}
/** The fall of a Gaussian edge: standard deviations from the edge, and what is left there. */
const SOFT_EDGE = [[-2.2, 1], [-1.5, 0.93], [-1, 0.84], [-0.5, 0.69], [0, 0.5], [0.5, 0.31], [1, 0.16], [1.5, 0.07], [2.2, 0]] as const;

function drawRing(stage: Stage, color: string): void {
  for (let i = RING.first; i <= RING.last; i++) {
    stage.at(RING.x, RING.y, 1, () => stage.stroke(polyline([[0, RING.inner], [0, RING.outer]]), RING.line, color), i * RING.step);
  }
  const { right, y, ...style } = BUDGET;
  stage.text("within your budget", right, y, { ...style, font: "grotesk", align: "right" });
  for (let i = 0; i < 4; i++) stage.fill(ellipse(DOTS.x + i * DOTS.step, DOTS.y, DOTS.radius), C.black, i ? DOTS.dim : 1);
}

function drawSheet(stage: Stage, color: string): void {
  stage.fill(roundRect(-SHEET.right, 0, 2 * SHEET.right, HEIGHT, SHEET.radius), color);
}

function drawRows(stage: Stage, time: number, place: { right: number; y: number }): void {
  const shown = progress(time, ...ARRIVAL);
  stage.text("T", TITLE.right, TITLE.y, { font: "interMedium", size: TITLE.size, color: C.black, align: "right" });
  const above = SINK.from * Math.exp((SINK.start - time) / SINK.ease);
  AMOUNTS.forEach((amount, i) => {
    const y = ROW.y - above + i * ROW.step;
    const letter = i ? undefined : settling(time, { ...FIGURES, count: amount.length, from: "right" });
    const style: TextStyle = { size: ROW.size, color: GREY, align: "right", alpha: i ? shown : 1, letter };
    stage.text(amount, place.right, y + place.y, style);
    drawIcon(stage, "chevronRight", ROW.chevron, y, 21, "#bdbdbd", { width: 2.05, alpha: shown });
    stage.fill(rect(-ROW.dividerRight, y + ROW.divider, 2 * ROW.dividerRight, 0.9), "#e5e5e5", shown);
  });
}
