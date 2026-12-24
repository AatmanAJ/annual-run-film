/**
 * Motion blur the way a camera makes it: the shutter stays open for a moment around the frame, and what is
 * painted at several instants in that time is averaged.
 */
import type { Stage } from "./stage.ts";

/** How long the shutter stays open, in frames: a 45-degree shutter. */
const OPEN = 0.125;

export function exposed(stage: Stage, frame: number, samples: number, paint: (time: number) => void): void {
  if (samples <= 1) {
    stage.wipe();
    paint(frame);
    return;
  }
  const { ctx } = stage;
  const { width, height } = ctx.canvas;
  const light = new Uint32Array(width * height * 4);
  for (let i = 0; i < samples; i++) {
    stage.wipe();
    paint(frame + ((i + 0.5) / samples - 0.5) * OPEN);
    const { data } = ctx.getImageData(0, 0, width, height);
    for (let p = 0; p < light.length; p++) light[p] += data[p];
  }
  stage.wipe();
  const result = ctx.createImageData(width, height);
  for (let p = 0; p < light.length; p++) result.data[p] = Math.round(light[p] / samples);
  ctx.putImageData(result, 0, 0);
}
