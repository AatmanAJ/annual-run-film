/**
 * 0:36.9 - 0:42.7. The camera pulls back from the gradient, and it turns out to be the inside of the mark. The mark shrinks to
 * the middle of the screen, darkens, slides aside and blinks twice while "Wonder" is spelled out beside it.
 */
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawLight, MARK_LIGHT, SCREEN_LIGHT } from "../parts/closing-light.ts";
import { drawGhost } from "../parts/ghost.ts";
import { drawTagline } from "../parts/tagline.ts";
import keys from "../tracks/logo.json" with { type: "json" };

/** `light.screen` and `light.mark` count through the gradients; `plum` is how dark the mark is; `entry` brings in the first letter. */
export const TRACK = new Tracks(keys);

/** The light belongs to the screen until here, and to the mark from here on. */
const LIGHT_LEAVES_SCREEN = 1123.5;
const MARK_Y = 539.9;

const WORDMARK = { x: 806.1, baseline: 590.2, size: 144.2, tracking: -0.026 };
/** Each letter follows the one before it by `delay` frames, from `rise` pixels below and `blur` pixels out of focus. */
const LETTERS = { from: 1227, delay: 2.9, rise: 68.5, blur: 26.6 };

/** The two fast moves: the pull back and the slide to the left. */
export const shutter = (frame: number): number => (frame < 1131 || (frame > 1204 && frame < 1232) ? 16 : 1);

export function draw(stage: Stage, time: number): void {
  const plum = TRACK.at("plum", time);
  stage.background(C.paper);
  if (plum < 1) stage.layer({}, () => drawLitMark(stage, time));
  stage.faded(plum, () => drawGhost(stage, TRACK.at("mark.x", time), MARK_Y, TRACK.at("mark.size", time), C.plum, TRACK.at("eyes", time)));
  if (time > LETTERS.from) drawWordmark(stage, time);
}

/** The gradient with the last of the tagline on it, cut to the mark. */
function drawLitMark(stage: Stage, time: number): void {
  const [x, size] = [TRACK.at("mark.x", time), TRACK.at("mark.size", time)];
  if (time < LIGHT_LEAVES_SCREEN) drawLight(stage, SCREEN_LIGHT, TRACK.at("light.screen", time), 0, 0, WIDTH, HEIGHT);
  else drawLight(stage, MARK_LIGHT, TRACK.at("light.mark", time), x - size / 2, MARK_Y - size / 2, size, size);
  drawTagline(stage, () => ({ alpha: TRACK.at("tagline", time) }));
  stage.layer({ blend: "destination-in" }, () => drawGhost(stage, x, MARK_Y, size, C.black));
}

function drawWordmark(stage: Stage, time: number): void {
  const { x, baseline, size, tracking } = WORDMARK;
  stage.text("Wonder", x, baseline, {
    font: "uncutSemibold", size, tracking, color: C.plum,
    letter: (index) => {
      const arrived = TRACK.at("entry", time - index * LETTERS.delay);
      return { dy: LETTERS.rise * (1 - arrived), blur: LETTERS.blur * (1 - arrived), alpha: arrived };
    },
  });
}
