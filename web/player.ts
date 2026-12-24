/**
 * The film in a browser, painted live by the same code that renders the MP4. The soundtrack is the clock when it has
 * been built (`npm run sound`); without it the film plays silently. Motion blur averages many paintings of a frame,
 * which is too much to do live, so it shows when the film is paused.
 */
import { Stage } from "../src/engine/stage.ts";
import { FONT_FILES, registerFont, type FontName } from "../src/engine/type.ts";
import { FPS, FRAMES, openFilm, sceneAt } from "../src/film.ts";
import { ART_FILES, registerArt, type ArtName } from "../src/parts/art.ts";
import { registerPoster } from "../src/parts/poster.ts";

const find = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const canvas = find<HTMLCanvasElement>("screen");
const button = find<HTMLButtonElement>("play");
const scrub = find<HTMLInputElement>("scrub");
const readout = find<HTMLOutputElement>("readout");
scrub.max = String(FRAMES - 1);

await loadAssets();
const paint = await openFilm();
const stage = new Stage(canvas.getContext("2d", { willReadFrequently: true })!, 1, newCanvas);
const soundtrack = await loadSoundtrack();

let frame = Number(new URLSearchParams(location.search).get("frame") ?? 0);
/** When playing: the frame and the clock reading at which playback began. */
let playing: { frame: number; since: number } | undefined;

const clock = (): number => soundtrack?.currentTime ?? performance.now() / 1000;

function show(next: number): void {
  frame = Math.min(FRAMES - 1, Math.max(0, next));
  paint(stage, frame, { blur: !playing });
  scrub.value = String(frame);
  readout.value = `${(frame / FPS).toFixed(2)} s  f${frame}  ${sceneAt(frame).name}`;
}

async function play(): Promise<void> {
  if (frame === FRAMES - 1) show(0);
  if (soundtrack) {
    soundtrack.currentTime = frame / FPS;
    await soundtrack.play();
  }
  playing = { frame, since: clock() };
  button.textContent = "Pause";
  requestAnimationFrame(tick);
}

/** Stops at a frame, and shows it with its motion blur. */
function stop(at = frame): void {
  playing = undefined;
  soundtrack?.pause();
  button.textContent = "Play";
  show(at);
}

function tick(): void {
  if (!playing) return;
  const now = playing.frame + Math.floor((clock() - playing.since) * FPS + 1e-6);
  if (now !== frame) show(now);
  if (now >= FRAMES - 1) stop();
  else requestAnimationFrame(tick);
}

const toggle = (): void => void (playing ? stop() : play());

button.addEventListener("click", toggle);
scrub.addEventListener("input", () => stop(scrub.valueAsNumber));
addEventListener("keydown", (event) => {
  const actions: Record<string, () => void> = {
    " ": toggle,
    ArrowLeft: () => stop(frame - (event.shiftKey ? FPS : 1)),
    ArrowRight: () => stop(frame + (event.shiftKey ? FPS : 1)),
  };
  const action = actions[event.key];
  if (!action) return;
  event.preventDefault();
  action();
});
show(frame);

function newCanvas(width: number, height: number): HTMLCanvasElement {
  return Object.assign(document.createElement("canvas"), { width, height });
}

async function loadAssets(): Promise<void> {
  registerPoster();
  await Promise.all([
    ...Object.entries(FONT_FILES).map(async ([name, file]) => {
      registerFont(name as FontName, await (await fetch(`/assets/fonts/${file}`)).arrayBuffer());
    }),
    ...Object.entries(ART_FILES).map(async ([name, file]) => {
      const picture = new Image();
      picture.src = `/assets/art/${file}`;
      await picture.decode();
      registerArt(name as ArtName, picture);
    }),
  ]);
}

function loadSoundtrack(): Promise<HTMLAudioElement | undefined> {
  return new Promise((resolve) => {
    const audio = new Audio("/out/audio/soundtrack.wav");
    audio.addEventListener("canplaythrough", () => resolve(audio), { once: true });
    audio.addEventListener("error", () => resolve(undefined), { once: true });
  });
}
