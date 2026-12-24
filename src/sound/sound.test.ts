import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { FPS, FRAMES } from "../film.ts";
import { decibels, decode, FILM_SAMPLES, RATE, SAMPLES_PER_FRAME, silence, writeWav, type Clip } from "./clip.ts";
import { attack, limit, loudness, peak, repitch, ride, swell } from "./dsp.ts";
import { EFFECTS } from "./effects.ts";
import { INSTRUMENTS } from "./instruments.ts";
import { RECORDINGS } from "./recordings.ts";
import { midi, read } from "./sampler.ts";
import { BEAT, FIRST_DOWNBEAT, SCORE, STEPS_PER_BEAT } from "./score.ts";

/** Semitones a recording may be moved before it stops sounding like itself. The bass is a synthesiser and forgives more. */
const FARTHEST = 5;
const FARTHEST_BASS = 8;

const tone = (hz: number, amplitude: number, seconds: number): Clip => {
  const clip = silence(seconds * RATE);
  for (let i = 0; i < clip.left.length; i++) {
    clip.left[i] = clip.right[i] = amplitude * Math.sin((2 * Math.PI * hz * i) / RATE);
  }
  return clip;
};

test("a picture frame is a whole number of samples", () => {
  assert.equal(SAMPLES_PER_FRAME, 1600);
  assert.equal(FILM_SAMPLES, 2_049_600);
});

test("a clip survives being written and read back", () => {
  const folder = mkdtempSync(join(tmpdir(), "annual-run-film-"));
  try {
    const clip = tone(440, 0.5, 0.1);
    clip.right.fill(-1);
    writeWav(join(folder, "tone.wav"), clip);
    const back = decode(join(folder, "tone.wav"));
    assert.equal(back.left.length, clip.left.length);
    for (let i = 0; i < clip.left.length; i++) {
      assert.ok(Math.abs(back.left[i] - clip.left[i]) < 1e-6 && Math.abs(back.right[i] - clip.right[i]) < 1e-6, `sample ${i}`);
    }
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test("the loudness meter reads the BS.1770 reference tone", () => {
  assert.ok(Math.abs(loudness(tone(997, decibels(-20), 3)) - -20) < 0.1);
});

test("the limiter holds its ceiling", () => {
  const clip = tone(220, 1.6, 1);
  limit(clip, decibels(-2));
  assert.ok(peak(clip) <= decibels(-2) * 1.0001);
});

test("repitching up an octave halves the length", () => {
  assert.ok(Math.abs(repitch(tone(440, 0.5, 1), 12).left.length - RATE / 2) <= 1);
});

test("a cue lands on the transient, or on the loudest moment of a sound that swells", () => {
  const click = silence(RATE);
  click.right[1200] = 0.5;
  assert.equal(attack(click), 1200);
  const whoosh = tone(440, 1, 1);
  ride(whoosh, [[0, -60], [0.6, 0], [1, -60]]);
  assert.ok(Math.abs(swell(whoosh) / RATE - 0.6) < 0.02);
});

test("every cue is inside the film and points at a file in the repository", () => {
  for (const { sound, frame } of EFFECTS) assert.ok(frame >= 0 && frame < FRAMES, `${sound} at ${frame}`);
  for (const { file } of Object.values(RECORDINGS)) assert.ok(existsSync(`audio/effects/${file}`), file);
});

test("every recording is used", () => {
  const used = new Set(EFFECTS.map(({ sound }) => sound as string));
  for (const name of Object.keys(RECORDINGS)) assert.ok(used.has(name), name);
});

test("the notation reads the way score.ts describes it", () => {
  assert.equal(midi("gb1"), 30);
  assert.equal(midi("a4"), 69);
  assert.throws(() => midi("h2"));
  assert.deepEqual(read({ instrument: "chime", line: "e4 = . gb4+b4" }), [
    { step: 0, steps: 2, pitch: 64, accent: 0 },
    { step: 3, steps: 1, pitch: 66, accent: 0 },
    { step: 3, steps: 1, pitch: 71, accent: 0 },
  ]);
  assert.deepEqual(read({ instrument: "voice", line: "da . da/a4 = (ke)" }), [
    { step: 0, steps: 1, word: "da", pitch: 66, accent: 0 },
    { step: 2, steps: 2, word: "da", pitch: 69, accent: 0 },
    { step: 4, steps: 1, word: "ke", pitch: 66, accent: -3 },
  ]);
  assert.throws(() => read({ instrument: "voice", line: "hey" }));
  assert.deepEqual(read({ instrument: "kick", line: "X..x o" }).map(({ step, accent }) => [step, accent]), [[0, 3], [3, 0], [4, -6]]);
});

test("every instrument's recordings are in the repository", () => {
  for (const [name, { notes, strokes = 0, words }] of Object.entries(INSTRUMENTS)) {
    const sung = words && Object.entries(words).map(([word, note]) => `${word}-${note}`);
    const files = notes ?? sung ?? Array.from({ length: strokes }, (_, i) => String(i + 1));
    assert.ok(files.length > 0, name);
    for (const file of files) assert.ok(existsSync(`audio/instruments/${name}/${file}.ogg`), `${name}/${file}`);
  }
});

test("the score stays inside the film, and close to a recorded note", () => {
  for (const { instrument, beat, line } of SCORE) {
    const { notes, words } = INSTRUMENTS[instrument];
    const events = read({ instrument, line });
    assert.ok(events.length > 0, `${instrument} at beat ${beat} plays nothing`);
    for (const { step, pitch, word } of events) {
      const at = beat + step / STEPS_PER_BEAT;
      assert.ok(beat >= 0 && FIRST_DOWNBEAT + at * BEAT < FRAMES / FPS, `${instrument} at beat ${at}`);
      if (pitch === undefined) continue;
      const roots = word ? [words![word]] : notes!;
      const moved = Math.min(...roots.map((root) => Math.abs(midi(root) - pitch)));
      assert.ok(moved <= (instrument === "bass" ? FARTHEST_BASS : FARTHEST), `${instrument} at beat ${at} is moved ${moved} semitones`);
    }
  }
});
