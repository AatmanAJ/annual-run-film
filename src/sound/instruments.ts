/**
 * The band. Every instrument is a handful of short recordings in `audio/instruments/<name>/` (see audio/CREDITS.md).
 * They are trimmed to the attack, tuned and matched in level, so a file is its note.
 */

/** What the mix treats as one: each bus has its own filter, space and level (see buses.ts). */
export type BusName = "kick" | "bass" | "drums" | "voice" | "glass";

export interface Instrument {
  readonly bus: BusName;
  /** The recorded notes, one file each. A note in between is played from the nearest one. */
  readonly notes?: readonly string[];
  /** Or, for an instrument without pitch, how many recorded strokes there are. They are used in turn. */
  readonly strokes?: number;
  /** Or, for the voice, its syllables and the note each one was sung on. */
  readonly words?: Readonly<Record<string, string>>;
  /** dB. With these, a part at level 0 sits where it should in the band. */
  readonly level: number;
  readonly pan?: number;
  /** Seconds a note takes to arrive, for sounds that swell instead of strike. */
  readonly attack?: number;
  /** Seconds a note takes to fade once its written length is over. */
  readonly release?: number;
  /** The share of its written length a note is held for. Less than 1 leaves air between notes. */
  readonly gate?: number;
  /** Seconds in which a note dies away by 60 dB, when the recording itself rings for longer than it should. */
  readonly decay?: number;
}

export type InstrumentName =
  | "kick" | "boom" | "bass" | "clap" | "whip" | "bongo" | "bowl" | "rim" | "cup" | "hat" | "shaker" | "voice" | "low"
  | "chime" | "glass" | "vibes" | "organ";

/** Two singers of invented syllables: a bright one in the light half of the film, a bass-baritone an octave under in the dark one. */
const HIGH = { da: "gb4", ke: "gb4", ta: "gb4", ki: "gb4", le: "e4", ro: "e4", la: "eb4" };
const LOW = { da: "gb3", ke: "gb3", ta: "gb3", ki: "gb3", le: "e3", ro: "e3", la: "eb3" };

export const INSTRUMENTS: Readonly<Record<InstrumentName, Instrument>> = {
  /** A short drum that falls from 67 to 50 Hz: the pickup, and the knock at the front of the heavy kick. */
  kick: { bus: "kick", strokes: 1, level: -3 },
  /** The long body under the heavy kick, settling near 38 Hz, below the bass. */
  boom: { bus: "kick", strokes: 1, level: -4 },
  bass: { bus: "bass", notes: ["c2"], level: -5, release: 0.22, decay: 1.4 },
  clap: { bus: "drums", strokes: 4, level: -6 },
  whip: { bus: "drums", strokes: 3, level: -9 },
  bongo: { bus: "drums", strokes: 2, level: -11, pan: -0.12 },
  /** The "konk, ka, ka-ka-ka" of the film: a cowbell and a brake drum, with a hand chime ringing inside them near E. */
  bowl: { bus: "drums", notes: ["e5"], level: -11, pan: 0.22, release: 0.3 },
  rim: { bus: "drums", notes: ["e5"], level: -12, pan: -0.3, release: 0.35 },
  cup: { bus: "drums", notes: ["e5"], level: -7, release: 0.4, decay: 0.42 },
  hat: { bus: "drums", strokes: 4, level: -18, pan: -0.2 },
  shaker: { bus: "drums", strokes: 4, level: -13, pan: 0.3 },
  voice: { bus: "voice", words: HIGH, level: -6, release: 0.03, gate: 0.8 },
  low: { bus: "voice", words: LOW, level: -7, release: 0.03, gate: 0.7 },
  /** Struck: hand chimes. */
  chime: { bus: "glass", notes: ["e4", "ab4", "c5", "e5", "gb5", "ab5", "c6", "e6"], level: -12, release: 0.5 },
  /** Rubbed, bowed or blown: wine glasses, a vibraphone under a bow, a quiet pipe organ. */
  glass: { bus: "glass", notes: ["eb5", "gb5", "b5", "d6"], level: -14, pan: 0.25, attack: 0.25, release: 0.8 },
  vibes: { bus: "glass", notes: ["a3", "e4", "g4", "d5", "e5", "a5"], level: -12, pan: -0.25, attack: 0.18, release: 0.8 },
  organ: { bus: "glass", notes: ["a2", "eb3", "gb3"], level: -12, attack: 0.2, release: 0.7 },
};
