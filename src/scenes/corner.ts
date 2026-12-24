/** 0:07.2 - 0:07.9. The marquee has come round the lower right corner of the finished screen. */
import { polyline, rect, roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawAvatar } from "../parts/avatars.ts";
import { cursorAt, drawCursor, type Shadow } from "../parts/cursor.ts";
import { drawMarquee, drawPhoneFrame } from "../parts/marquee.ts";
import { HOME_SCREEN } from "../parts/phone-home.ts";
import { drawHomeBar } from "../parts/phone-kit.ts";
import { drawTabIcon } from "../parts/tab-icons.ts";
import keys from "../tracks/corner.json" with { type: "json" };

export const TRACK = new Tracks(keys);

/** The marquee's left side lies outside the picture. */
const LEFT = -60;
/** Width of the frame round the selected phone, in film pixels. */
const FRAME = 6.3;
/** What the phone shows here is in points of its screen, like its badge. */
const CARD = { x: 11.4, y: 600, width: 365.7, height: 145.8, radius: 42, color: "#080b0f", alpha: 0.085 };
/** Two streets that still show. */
const LANES = [[[100, 725], [100, 741], [98, 745]], [[238, 720], [239, 734], [243, 745]]] as const;
const RUNNER = { x: 193.75, y: 787.6, color: "#7d7d82" };
const AVATAR = { x: 337.15, y: 787.6, radius: 15.6, ring: { width: 1.45, color: "#6c6f71" } };
const HOME_BAR = 833.5;
/** The badge with the phone's measures. */
const BADGE = { x: 194.3, top: 847.95, width: 42, height: 14, radius: 2.9, baseline: 857.75, size: 7.85, tracking: -0.022 };
const SHADOW: Shadow = { dx: 26, dy: -10, blur: 35, alpha: 0.335 };

export const shutter = (): number => 16;

/** The last frame stays for one more. */
const LAST = 236;

export function draw(stage: Stage, now: number): void {
  const time = Math.min(now, LAST);
  const at = (channel: string) => TRACK.at(channel, time);
  const zoom = at("zoom");
  const [width, height] = [HOME_SCREEN.width * zoom, HOME_SCREEN.height * zoom];
  const [x, y] = [at("phone.x") - width, at("phone.y") - height];

  stage.background(C.white);
  stage.fill(rect(x, y, width, height), C.night);
  stage.at(x, y, zoom, () => drawFoot(stage));
  drawPhoneFrame(stage, x, y, width, height, FRAME);
  stage.at(x, y, zoom, () => drawBadge(stage));
  // The marquee smears sideways while the shutter is open, more than its own path explains.
  stage.at(at("marquee.drift") * (time - Math.round(time)), 0, 1, () =>
    drawMarquee(stage, { left: LEFT, ...TRACK.group("marquee", ["top", "right", "bottom", "period", "line"], time) }, time));
  drawCursor(stage, cursorAt(TRACK, "cursor", time), SHADOW);
}

/** The foot of the card with the map, all but sunk into the dark, two tabs and the bar. */
function drawFoot(stage: Stage): void {
  const { x, y, width, height, radius, color, alpha } = CARD;
  const card = roundRect(x, y, width, height, radius);
  stage.fill(card, color);
  for (const lane of LANES) stage.stroke(polyline(lane), 1, C.white, { alpha: 0.035 });
  stage.stroke(card, 1, C.white, { alpha });
  drawTabIcon(stage, "runner", RUNNER.x, RUNNER.y, RUNNER.color);
  drawAvatar(stage, "runner", AVATAR.x, AVATAR.y, AVATAR.radius, AVATAR.ring);
  drawHomeBar(stage, HOME_BAR);
}

function drawBadge(stage: Stage): void {
  const { x, top, width, height, radius, baseline, size, tracking } = BADGE;
  stage.fill(roundRect(x - width / 2, top, width, height, radius), C.violet);
  stage.text(`${HOME_SCREEN.width} × ${HOME_SCREEN.height}`, x, baseline, { size, tracking, color: C.white, align: "center" });
}
