/** The running order. A film frame is a pure function of its number: scene lookup, then paint. */
import { exposed } from "./engine/shutter.ts";
import type { Stage } from "./engine/stage.ts";

export const FPS = 30;
export const FRAMES = 1281;

export interface SceneModule {
  /** Paints one moment. `time` is in film frames and the only input; it falls between frames while the shutter is open. */
  readonly draw: (stage: Stage, time: number) => void;
  /** How many instants to average for the motion blur of a frame. One, for a still or slow scene, if left out. */
  readonly shutter?: (frame: number) => number;
}

export interface Scene {
  readonly name: string;
  /** First frame, and the frame after the last. */
  readonly from: number;
  readonly to: number;
  readonly load: () => Promise<SceneModule>;
}

export const SCENES: readonly Scene[] = [
  { name: "square", from: 0, to: 40, load: () => import("./scenes/square.ts") },
  { name: "vector", from: 40, to: 93, load: () => import("./scenes/vector.ts") },
  { name: "type", from: 93, to: 148, load: () => import("./scenes/type.ts") },
  { name: "icon", from: 148, to: 197, load: () => import("./scenes/icon.ts") },
  { name: "marquee", from: 197, to: 216, load: () => import("./scenes/marquee.ts") },
  { name: "corner", from: 216, to: 238, load: () => import("./scenes/corner.ts") },
  { name: "prompt", from: 238, to: 288, load: () => import("./scenes/prompt.ts") },
  { name: "screens", from: 288, to: 515, load: () => import("./scenes/screens.ts") },
  { name: "wallet", from: 515, to: 749, load: () => import("./scenes/wallet.ts") },
  { name: "composer", from: 749, to: 890, load: () => import("./scenes/composer.ts") },
  { name: "system", from: 890, to: 1064, load: () => import("./scenes/system.ts") },
  { name: "tagline", from: 1064, to: 1106, load: () => import("./scenes/tagline.ts") },
  { name: "logo", from: 1106, to: 1281, load: () => import("./scenes/logo.ts") },
];

export const sceneAt = (frame: number): Scene => {
  const scene = SCENES.find((s) => frame >= s.from && frame < s.to);
  if (!scene) throw new RangeError(`frame ${frame} is outside the film (0-${FRAMES - 1})`);
  return scene;
};

/** Paints one frame. Without `blur` a frame is a single instant, which is many times faster. */
export type Painter = (stage: Stage, frame: number, options?: { readonly blur?: boolean }) => void;

/** Loads the scenes that hold `frames` (all of them by default) and returns the frame painter. */
export async function openFilm(frames?: readonly number[]): Promise<Painter> {
  const wanted = frames ? new Set(frames.map(sceneAt)) : new Set(SCENES);
  const loaded = new Map(await Promise.all([...wanted].map(async (s) => [s, await s.load()] as const)));
  return (stage, frame, { blur = true } = {}) => {
    const scene = loaded.get(sceneAt(frame));
    if (!scene) throw new Error(`the scene for frame ${frame} was not loaded`);
    exposed(stage, frame, (blur && scene.shutter?.(frame)) || 1, (time) => scene.draw(stage, time));
  };
}
