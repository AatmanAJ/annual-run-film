/** Plays the score: finds the recording for each note, tunes it, shapes it and lays it on the grid. */
import { decibels, decode, excerpt, FILM_SAMPLES, RATE, silence, type Clip } from "./clip.ts";
import { attack, fade, mix, repitch, ride } from "./dsp.ts";
import { INSTRUMENTS, type BusName, type InstrumentName } from "./instruments.ts";
import { BEAT, FIRST_DOWNBEAT, SCORE, STEPS_PER_BEAT, type Part } from "./score.ts";

/** One note, syllable or stroke of a line, before it is given a sound. */
export interface Event {
  /** Steps from the start of the line, and how many it lasts. */
  readonly step: number;
  readonly steps: number;
  /** MIDI number; strokes have none. */
  readonly pitch?: number;
  readonly word?: string;
  /** dB against the rest of the line. */
  readonly accent: number;
}

const ACCENTS: Readonly<Record<string, number>> = { X: 3, x: 0, o: -6 };
/** dB of a ghost note, one written in brackets. */
const GHOST = -3;
/** No hand strikes twice alike: dB taken off one stroke after another on the drums. */
const HAND = [0, -1, -0.4, -0.7];
const SEMITONES: Readonly<Record<string, number>> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const NOTE = /^([a-g])(b?)(\d)$/;

/** "bb1" is 34, "a4" is 69. */
export function midi(note: string): number {
  const [, letter, flat, octave] = NOTE.exec(note) ?? [];
  if (!letter) throw new Error(`"${note}" is not a note`);
  return 12 * (Number(octave) + 1) + SEMITONES[letter] - flat.length;
}

/** Reads a line in the notation of score.ts. */
export function read({ instrument, line }: Pick<Part, "instrument" | "line">): Event[] {
  const { strokes, words } = INSTRUMENTS[instrument];
  if (strokes) {
    return [...line.replaceAll(" ", "")].flatMap((mark, step) =>
      mark in ACCENTS ? [{ step, steps: 1, accent: ACCENTS[mark] }] : []);
  }
  const cells = line.trim().split(/\s+/);
  return cells.flatMap((cell, step) => {
    if (cell === "." || cell === "=") return [];
    let steps = 1;
    while (cells[step + steps] === "=") steps++;
    const accent = cell.startsWith("(") ? GHOST : 0;
    const sung = cell.replace(/[()]/g, "");
    if (!words) return sung.split("+").map((note) => ({ step, steps, pitch: midi(note), accent }));
    const [word, note = words[word]] = sung.split("/");
    if (!(word in words)) throw new Error(`the ${instrument} has no "${word}"`);
    return [{ step, steps, word, pitch: midi(note), accent }];
  });
}

const recordings = new Map<string, Clip>();

function recording(name: InstrumentName, file: string): Clip {
  const path = `audio/instruments/${name}/${file}.ogg`;
  const clip = recordings.get(path) ?? decode(path);
  recordings.set(path, clip);
  return clip;
}

const nearest = (notes: readonly string[], pitch: number): string =>
  notes.reduce((best, note) => (Math.abs(midi(note) - pitch) < Math.abs(midi(best) - pitch) ? note : best));

/** The sound of one event, written as `seconds` long. A stroke rings as long as it likes. */
function sound(name: InstrumentName, { pitch, word }: Event, shift: number, seconds: number, turn: number): Clip {
  const { notes, words, strokes = 1, attack: swell = 0, release = 0.05, gate = 1, decay } = INSTRUMENTS[name];
  if (pitch === undefined) return repitch(recording(name, String(1 + (turn % strokes))), shift);
  const root = word ? words?.[word] : nearest(notes ?? [], pitch);
  if (!root) throw new Error(`the ${name} cannot play this`);
  const clip = repitch(recording(name, word ? `${word}-${root}` : root), pitch + shift - midi(root));
  const note = excerpt(clip, 0, Math.min(clip.left.length, Math.round((seconds * gate + release) * RATE)));
  if (decay) ride(note, [[0, 0], [decay, -60]]);
  fade(note, swell, release);
  return note;
}

/** Everything the band plays, one film-length clip for each bus. */
export function perform(score: readonly Part[] = SCORE): Record<BusName, Clip> {
  const buses: Record<BusName, Clip> = {
    kick: silence(FILM_SAMPLES),
    bass: silence(FILM_SAMPLES),
    drums: silence(FILM_SAMPLES),
    voice: silence(FILM_SAMPLES),
    glass: silence(FILM_SAMPLES),
  };
  const turns = new Map<InstrumentName, number>();
  for (const part of score) {
    const { bus, level, pan, attack: swell } = INSTRUMENTS[part.instrument];
    const step = BEAT / STEPS_PER_BEAT;
    for (const event of read(part)) {
      const turn = turns.get(part.instrument) ?? 0;
      turns.set(part.instrument, turn + 1);
      const clip = sound(part.instrument, event, part.shift, event.steps * step, turn);
      const at = FIRST_DOWNBEAT + part.beat * BEAT + event.step * step;
      const start = Math.round(at * RATE) - (swell ? 0 : attack(clip));
      const hand = bus === "drums" ? HAND[turn % HAND.length] : 0;
      mix(buses[bus], clip, start, decibels(part.level + level + event.accent + hand), pan);
    }
  }
  return buses;
}
