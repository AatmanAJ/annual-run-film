/** 0:35.5 - 0:36.9. The brand gradient fills the screen and drifts to rest, and "It's time to wonder." rises into it word by word. */
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { drawLight, SCREEN_LIGHT } from "../parts/closing-light.ts";
import { drawTagline } from "../parts/tagline.ts";
import keys from "../tracks/tagline.json" with { type: "json" };

/** `light` counts through the gradients; `entry` is how far the first word has arrived, from 0 to 1. */
export const TRACK = new Tracks(keys);

/** Frames from one word to the next, and how far below its place each one starts. */
const WORD_DELAY = 5.36;
const RISE = 70.5;

export function draw(stage: Stage, time: number): void {
  drawLight(stage, SCREEN_LIGHT, TRACK.at("light", time), 0, 0, WIDTH, HEIGHT);
  drawTagline(stage, (word) => {
    const arrived = TRACK.at("entry", time - word * WORD_DELAY);
    return { dy: RISE * (1 - arrived), alpha: arrived };
  });
}
