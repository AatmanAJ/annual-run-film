/** Mixes the soundtrack from the recordings in `audio/`: `npm run sound [-- --stems --out out/audio]` */
import { mkdirSync } from "node:fs";
import { parseArgs } from "node:util";
import { decibels, FILM_SAMPLES, silence, writeWav, type Clip } from "../sound/clip.ts";
import { bandBuses, effectsBus } from "../sound/buses.ts";
import { compress, limit, lowpass, loudness, mix, peak, ride, saturate, scale } from "../sound/dsp.ts";
import { MASTER } from "../sound/score.ts";

/** A club record under a launch film: loud on purpose. The ceiling leaves headroom for what AAC adds between samples. */
const TARGET_LUFS = -10;
const CEILING_DB = -2.2;
/** Nobody hears much up here, but the encoder trips over it and overshoots. */
const TOP_HZ = 16_500;

const { values } = parseArgs({
  options: { out: { type: "string", default: "out/audio" }, stems: { type: "boolean", default: false } },
});
mkdirSync(values.out, { recursive: true });

const effects = effectsBus();
const stems = { ...bandBuses(effects), effects };
const master = silence(FILM_SAMPLES);
for (const stem of Object.values(stems)) mix(master, stem, 0);

lowpass(master, TOP_HZ);
lowpass(master, TOP_HZ);
compress(master, { threshold: -14, ratio: 1.8, attack: 0.02, release: 0.16 });
ride(master, MASTER);
// Bending and limiting both take loudness away, so aim more than once.
for (let pass = 0; pass < 6; pass++) {
  level(master, TARGET_LUFS);
  if (pass === 0) saturate(master, 0.9);
  limit(master, decibels(CEILING_DB));
}

writeWav(`${values.out}/soundtrack.wav`, master);
if (values.stems) for (const [name, stem] of Object.entries(stems)) writeWav(`${values.out}/${name}.wav`, stem);
for (const [name, clip] of Object.entries({ ...stems, master })) report(name, clip);

function level(clip: Clip, lufs: number): void {
  scale(clip, decibels(lufs - loudness(clip)));
}

function report(name: string, clip: Clip): void {
  console.log(`${name.padEnd(10)} ${loudness(clip).toFixed(1)} LUFS, peak ${(20 * Math.log10(peak(clip))).toFixed(1)} dBFS`);
}
