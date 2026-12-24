/** Joins picture and sound: `npm run mux`. The picture is copied, only the audio is encoded. */
import { parseArgs } from "node:util";
import { FPS, FRAMES } from "../film.ts";
import { countFrames, ffmpeg } from "./ffmpeg.ts";

const { values } = parseArgs({
  options: {
    picture: { type: "string", default: "out/picture.mp4" },
    sound: { type: "string", default: "out/audio/soundtrack.wav" },
    out: { type: "string", default: "out/annual-run-film.mp4" },
  },
});

/**
 * ffmpeg's own AAC encoder turns dense, loud music into bursts of noise with its default settings (up to 6 dB over the
 * source). Its simple coder with every joint-stereo trick switched off stays within 1 dB.
 */
const AAC = ["-c:a", "aac", "-b:a", "320k", "-aac_coder", "fast", "-aac_ms", "0", "-aac_is", "0", "-aac_pns", "0"];

ffmpeg(
  "-i", values.picture, "-i", values.sound, "-map", "0:v:0", "-map", "1:a:0",
  "-c:v", "copy", ...AAC, "-ar", "48000", "-ac", "2",
  "-t", String(FRAMES / FPS), "-movflags", "+faststart", values.out,
);
const count = countFrames(values.out);
if (count !== FRAMES) throw new Error(`${values.out} holds ${count} frames, expected ${FRAMES}`);
console.log(`${values.out}: ${count} frames, ${(FRAMES / FPS).toFixed(2)} s`);
