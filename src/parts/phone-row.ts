/** The five frames that the agent fills, side by side on the canvas, each from top to bottom. */
import { progress } from "../engine/ease.ts";
import { rect, roundRect, type Shape } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import type { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawBoulevard } from "./boulevard.ts";
import { drawCityBlocks } from "./city-blocks.ts";
import { drawBorder, drawDraft, drawEdgeGlow, FRAME } from "./draft-frame.ts";
import { drawFrameLabel, LABELS, type Label } from "./frame-label.ts";
import type { Lens } from "./lens.ts";
import { drawCityScreen } from "./phone-city.ts";
import { growing } from "./phone-kit.ts";
import { drawListScreen } from "./phone-list.ts";
import { drawPaceScreen } from "./phone-pace.ts";
import { drawRaceScreen } from "./phone-race.ts";
import { drawStoryScreen } from "./phone-story.ts";
import { BUTTONS, CITY_CUES, LIST_CUES, OPENINGS, PACE_CUES, PINS, RACE_CUES, STORY_CUES } from "./screen-cues.ts";
import { falling, grown, opening, poses } from "./settle.ts";

interface Slot {
  /** Its channels in the track. */
  name: string;
  x: number;
  /** How many film frames its light and its grey blocks are behind those of the first one. */
  delay: number;
  /** First and last film frame of the change from a dashed border to a continuous line. */
  solid: readonly [number, number];
  /** One of them never had dashes. */
  undashed?: boolean;
  /** The last two borders are paler than the others. */
  pale?: boolean;
  /** When that line gets bolder, and how strong it is then. */
  bold: readonly [from: number, to: number, most: number];
  /** First and last film frame of the dark line that runs once round the frame and makes a phone of it. */
  cased?: readonly [number, number];
  label: Label;
  /** A picture that fills the frame comes down with a straight lower edge, a screen of the app with round corners. */
  square?: boolean;
  /** Paints the screen; `slide` is how far above its place the picture behind it still is. */
  paint: (stage: Stage, time: number, slide: number) => void;
}

const SLOTS: readonly Slot[] = [
  {
    name: "frame2", x: 0, delay: 0, solid: [367, 383], bold: [398, 411, 1], cased: [419, 450.5], label: LABELS.first,
    paint: (stage, time) => drawRaceScreen(stage, {
      pose: poses(time, RACE_CUES), card: opening(time, OPENINGS.race, true), button: grown(time, BUTTONS.race),
    }),
  },
  {
    name: "frame3", x: 434.9, delay: 4.9, solid: [364, 392], undashed: true, bold: [404, 415, 1], cased: [415, 463], label: LABELS.second,
    paint: (stage, time) => drawListScreen(stage, {
      pose: poses(time, LIST_CUES), map: opening(time, OPENINGS.listMap), card: opening(time, OPENINGS.listPicture),
      button: growing(time, BUTTONS.list), shade: progress(time, 470, 492),
    }),
  },
  {
    name: "frame4", x: 876.1, delay: 17, solid: [384, 406], bold: [411, 445, 1], cased: [436.5, 483.6], label: LABELS.third,
    paint: (stage, time) => drawPaceScreen(stage, { pose: poses(time, PACE_CUES), button: growing(time, BUTTONS.pace) }),
  },
  {
    name: "frame5", x: 1320.5, delay: 36, solid: [450, 459], pale: true, bold: [474, 486, 0.15], label: LABELS.fourth, square: true,
    paint: (stage, time, slide) => {
      drawBackdrop(stage, slide, drawCityBlocks);
      drawCityScreen(stage, {
        pose: poses(time, CITY_CUES), pin: falling(time, PINS.city.span, PINS.city.height), button: growing(time, BUTTONS.city),
      });
    },
  },
  {
    name: "frame6", x: 1761.7, delay: 60, solid: [463, 468.5], pale: true, bold: [484, 494, 0.15], label: LABELS.fifth, square: true,
    paint: (stage, time, slide) => {
      drawBackdrop(stage, slide, drawBoulevard);
      drawStoryScreen(stage, {
        pose: poses(time, STORY_CUES), pin: falling(time, PINS.story.span, PINS.story.height),
        buttons: grown(time, BUTTONS.story), answers: progress(time, 499, 509),
      });
    },
  },
];

/** A picture that fills the frame comes down from above, over the dark it ends in. */
function drawBackdrop(stage: Stage, slide: number, draw: (stage: Stage) => void): void {
  stage.fill(rect(0, 0, FRAME.width, FRAME.height), "#14161d");
  stage.at(0, slide, 1, () => draw(stage));
}

/** The frame that the shot opens on. */
const FIRST_DRAFT = "frame2";
/** The light from the edges of the others when they turn up, and when it is gone. */
const NEW = { reach: 7, alpha: 0.4, gone: [345, 353] } as const;

/** The five frames. Those that the camera does not see are left out. */
export function drawFrames(stage: Stage, lens: Lens, tracks: Tracks, time: number): void {
  for (const slot of SLOTS) {
    const [left] = lens.point(slot.x, 0);
    const [right] = lens.point(slot.x + FRAME.width, 0);
    if (right > -20 && left < 1940) drawSlot(stage, lens, slot, tracks, time);
  }
}

/** The upper part of a frame, down to where its finished screen has come. */
function wiped(shown: number, square = false): Shape {
  const { width, height, radius } = FRAME;
  const foot = Math.min(radius, square ? Math.max(0, radius - height + shown) : shown / 2);
  return roundRect(0, 0, width, shown, [radius, radius, foot, foot]);
}

function drawSlot(stage: Stage, lens: Lens, slot: Slot, tracks: Tracks, time: number): void {
  const { name, x: left, delay, solid, undashed, pale, bold, cased, label, square, paint } = slot;
  const at = (channel: string, fallback: number) => (tracks.has(`${name}.${channel}`) ? tracks.at(`${name}.${channel}`, time) : fallback);
  const alpha = at("alpha", 1);
  if (alpha <= 0) return;
  const [x, y] = [left + at("x", 0), at("y", 0)];
  const shown = at("wipe", 0);
  const first = name === FIRST_DRAFT;
  const clock = time - delay;
  const { width, height, radius } = FRAME;
  const inside = () => {
    stage.fill(lens.bent(roundRect(x, y, width, height, radius)), C.white);
    stage.within(lens.near(x, y), () => stage.at(x, y, 1, () => {
      if (shown < height) stage.faded(first ? progress(time, 345, 350) : 1, () => drawDraft(stage, { clock, block: at("block", height) }));
      if (shown > 1) stage.clipped(wiped(shown, square), () => paint(stage, time, at("slide", 0)));
    }));
  };
  if (alpha < 1) stage.layer({ alpha }, inside);
  else inside();
  const glow = first ? tracks.group("glow", ["reach", "alpha"], time) : { reach: NEW.reach, alpha: NEW.alpha * alpha * (1 - progress(clock, ...NEW.gone)) };
  drawEdgeGlow(stage, lens, x, y, glow);
  const line = progress(time, ...solid);
  drawBorder(stage, lens, {
    x, y, alpha, line, pale,
    dashes: undashed ? 0 : 1 - line,
    fresh: 1 - progress(time, 288, 324),
    bold: bold[2] * progress(time, bold[0], bold[1]),
    cased: cased ? progress(time, ...cased) : 0,
  });
  drawFrameLabel(stage, lens, label, x, y, alpha, time);
}
