/**
 * The score, written out: 21 bars of 4/4 around F sharp at 120 BPM. The first downbeat falls at 0.0625 s and a beat is
 * 15 frames, so a bar is 60 frames and the film is 21 bars and a breath.
 *
 * A line is a row of sixteenths. For an instrument without pitch each character is a step, and spaces are only there
 * to read by:
 *
 *   X loud    x normal    o soft    . nothing
 *
 * For one with notes, and for the voice, the steps are separated by spaces:
 *
 *   gb1       a note                 .      nothing (a held note stops here)
 *   =         hold it on             e4+b4  a chord
 *   da        a syllable as sung     da/a4  the same syllable on another note
 *   (da)      a ghost: softer        (e5)   and so for notes
 */
import type { Turn } from "./dsp.ts";
import type { BusName, InstrumentName } from "./instruments.ts";

export const FIRST_DOWNBEAT = 0.0625;
export const BEAT = 0.5;
const BEATS_PER_BAR = 4;
export const STEPS_PER_BEAT = 4;

export interface Part {
  readonly instrument: InstrumentName;
  /** Beats from the first downbeat. */
  readonly beat: number;
  readonly line: string;
  readonly level: number;
  /** Semitones added to every note. */
  readonly shift: number;
}

type Options = Partial<Pick<Part, "level" | "shift">>;

const play = (instrument: InstrumentName, beat: number, line: string, { level = 0, shift = 0 }: Options = {}): Part =>
  ({ instrument, beat, line, level, shift });

/** The beat of a bar's first step; bars are counted from 1, like in a score. */
const bar = (number: number): number => (number - 1) * BEATS_PER_BAR;

/** The beat at which a picture frame falls, for notes that answer the picture instead of the groove. */
const onFrame = (frame: number): number => (frame / 30 - FIRST_DOWNBEAT) / BEAT;

/** The heavy kick is two recordings: the knock and the body. */
const HEAVY: readonly InstrumentName[] = ["kick", "boom"];

/** One bar of the rhythm section. Any line may be left out. */
interface Groove {
  readonly heavy?: string;
  readonly pickup?: string;
  readonly tom?: string;
  readonly bass?: string;
  readonly bowl?: string;
  readonly clap?: string;
  readonly shaker?: string;
}

const BOWL = "...X ..x. ..Xx X...";
const RUSH = "XxxX xxXx xXxx Xxxx";
/** The same run with its weight on the off-beats only. */
const HUSH = "o.xo oxo. xoo. xoxo";

/** The opening bar: almost nothing, then three knocks and the pickup. */
const OPENING: Groove = {
  pickup: ".... .... .... ..X.",
  bass: "gb1 = = = . . gb1 = . . gb1 = = . e1 =",
  bowl: ".... .... ..Xx X...",
  clap: ".... .... ..xx X.x.",
};
/** A heavy downbeat, a long gap, and the answer on four. */
const ANSWER: Groove = {
  heavy: "X... .... .... X...",
  bass: "gb1 = = = . . . . . . gb1 = = = = .",
  bowl: BOWL,
  clap: "X..X ..X. ..xx X...",
};
/** The bass rolls, and a pickup leads into the next bar. */
const ROLL: Groove = {
  heavy: "X... .... .... ....",
  pickup: ".... .... .... ..X.",
  bass: "gb1 = . gb1 = . gb1 = = = . . . . a1 =",
  bowl: BOWL,
  clap: "X..X ..X. ..xx X.x.",
};
/** The end of a phrase: the pickup comes early, and the claps run. */
const ENDING: Groove = {
  pickup: ".... .... .... X...",
  heavy: "X... .... .... ....",
  bass: "gb1 = . gb1 = . gb1 = = = . . . . e1 .",
  bowl: BOWL,
  clap: "X..X ..X. ..xx Xxxx",
};
/** What is left behind the filter: the kick has become a small, falling tom. */
const HOLLOW: Groove = { tom: "x... .... .... x...", bass: "gb1 = = = . . . . . . gb1 = = = . .", bowl: BOWL };

const BARS: readonly Groove[] = [
  OPENING, ANSWER, ROLL, ENDING,
  ROLL, ANSWER, ROLL, ENDING,
  // 16 s: the shaker runs in, then everything ducks under water for two bars and a half.
  {
    heavy: "X... .... .... ....", tom: ".... .... .... ..x.", bass: "gb1 = = = . . gb1 = . . gb1 = = . e1 .", bowl: BOWL,
    clap: "X..X ..X. .... ....", shaker: "XxxX xxXx xX.. ....",
  },
  HOLLOW,
  { ...ROLL, heavy: undefined, shaker: ".... .xxX xXxx Xxxx" },
  { ...ENDING, shaker: RUSH },
  { ...ROLL, shaker: HUSH }, { ...ANSWER, shaker: HUSH }, { ...ROLL, shaker: HUSH }, { ...ENDING, shaker: RUSH },
  // 32 s: the opening again, now with the drums.
  { ...OPENING, heavy: "X... .... .... ....", bowl: BOWL, clap: "X..X ..X. ..xx X.x." },
  { ...HOLLOW, tom: undefined, heavy: "X... .... .... ....", clap: "X..X ..x. ..xx x..." },
  { ...HOLLOW, bass: undefined }, { ...HOLLOW, bass: undefined },
  { tom: "x... .... .... ....", pickup: ".... .... .... ..o.", bowl: "...x ..o. ..xx x...", clap: ".... ..o. ..oo o.o." },
];

const groove = ({ heavy, pickup, tom, bass, bowl, clap, shaker }: Groove, beat: number): Part[] => {
  const parts: Part[] = [];
  if (heavy) parts.push(...HEAVY.map((drum) => play(drum, beat, heavy)));
  if (pickup) parts.push(play("kick", beat, pickup));
  if (tom) parts.push(play("kick", beat, tom, { shift: 3, level: -12 }));
  if (bass) parts.push(play("bass", beat, bass));
  if (bowl) parts.push(play("bowl", beat, tuned(bowl)), play("rim", beat, tuned(bowl)), play("cup", beat, tuned(bowl)), play("bongo", beat, bowl));
  if (clap) parts.push(play("clap", beat, clap), play("whip", beat, clap));
  if (shaker) parts.push(play("shaker", beat, shaker), play("hat", beat, shaker));
  return parts;
};

/** The bowl's rhythm as notes: its first knock of a bar is a semitone under the rest, and only the loud ones are full notes. */
function tuned(rhythm: string): string {
  let first = true;
  return [...rhythm.replaceAll(" ", "")].map((mark) => {
    if (mark === ".") return ".";
    const note = first ? "eb5" : "e5";
    first = false;
    return mark === "X" ? note : `(${note})`;
  }).join(" ");
}

// One syllable carries the hook. The others answer it: up a step at the end of a bar, or down the stairs to D sharp.
const CALL = "da . . . (da) . . . (ke) . (da) . ta/ab4 . (le) .";
const REPLY = "da . . . (da) . . . (ki) . (ro) . la . (la/e4) .";
const LAST_REPLY = "da . . . (da) . . . (ki) . (ro) . la (la) la/gb4 .";
// The low voice says less, and leaves the gaps to the drums.
const LOW_CALL = "da . . . (da) . . . (ke) . (da) . ta . . .";
const LOW_REPLY = "da . . . (da) . . . ki . . . la . (la/e3) .";
const LOW_LAST_REPLY = "da . . . (da) . . . ki . (ro) . la (la) la/gb3 .";

/** Four bars of singing. */
const verse = (first: number): Part[] =>
  [CALL, REPLY, CALL, LAST_REPLY].map((line, i) => play("voice", bar(first + i), line));

const VOICE: readonly Part[] = [
  ...verse(1),
  ...verse(5),
  play("low", bar(9), "da . . . (da) . . ."),
  play("low", bar(11), ". . . . . . . . (ke) . (da) . ta . . ."),
  play("low", bar(12), LOW_LAST_REPLY),
  ...[LOW_CALL, LOW_REPLY, LOW_CALL, LOW_LAST_REPLY].map((line, i) => play("low", bar(13 + i), line)),
  ...verse(17),
];

/** Glass, bowed metal and chimes answer the picture, so they are placed on its frames. */
const GLASS: readonly Part[] = [
  // The selection lands on the word's corner.
  play("chime", onFrame(219), "db5+db6 = = ="),
  // The first screens are born: a chord on F sharp, B and C sharp swells up under them and rings for two seconds.
  play("organ", onFrame(332), "b2+db3+gb3 = = = = = = = = = = = = =", { level: 11 }),
  play("vibes", onFrame(332), "gb3+b3+gb4 = = = = = = = = = = = = =", { level: 5 }),
  play("glass", onFrame(335), "gb5+b5+db6 = = = = = = = = = = = = =", { level: 3 }),
  play("chime", onFrame(341), "gb4+gb5 = = = = = = = = = = = = = =", { level: 1 }),
  play("chime", onFrame(341), "b4+db5 = = = = = = =", { level: -7 }),
  // Under water: high partials that open as the pointer nears the icon, and are still there when the drums return.
  play("glass", bar(10) + 0.5, "b5+e6 = = = = = = = = = = = = = = = = = = =", { level: 2 }),
  play("vibes", bar(10) + 2.5, "e5+b5 = = = = = = = = = = =", { level: 2 }),
  // The three wishes: a heart, a blue gradient, a warm one.
  play("chime", onFrame(580), "ab4+ab5 = = =", { level: 0 }),
  play("chime", onFrame(674), "ab4+db5 = = =", { level: -2 }),
  play("chime", onFrame(734), "b5+e6 = = = =", { level: 0 }),
  // The prompt is ready.
  play("chime", onFrame(835), "a5 = = =", { level: 1 }),
  // The components are born: E, G sharp and B, wider and slower.
  play("vibes", onFrame(861), "b4+e5 = = = = = = = = = = = = = = = = = = = = = ="),
  play("glass", onFrame(874), "e5+b5 = = = = = = = = = = = = = = = = = = = ="),
  play("organ", onFrame(874), "e3 = = = = = = = = = = = = = = = = = = = ="),
  play("vibes", onFrame(887), "e4+ab4 = = = = = = = = = = = = = = = = = = ="),
  play("chime", onFrame(902), "e4+e5+ab5 = = = = = = = = = = =", { level: -5 }),
  // The gradient becomes the logo.
  play("glass", onFrame(1084), "db6+gb5 = = = = = = = = = = = = = = = = =", { level: 3 }),
  play("vibes", onFrame(1100), "gb4+db5 = = = = = = = = =", { level: -4 }),
  play("chime", onFrame(1104), "db5+ab5 = =", { level: -6 }),
];

export const SCORE: readonly Part[] = [...BARS.flatMap((it, i) => groove(it, bar(i + 1))), ...VOICE, ...GLASS];

/** The low-pass on each bus, in Hz. It shuts in the middle of the film, and never opens again after the tagline. */
export const FILTER: Partial<Readonly<Record<BusName, Turn>>> = {
  drums: [[16.75, 18000], [17.2, 750], [20.55, 1000], [20.75, 18000], [34.3, 18000], [35.6, 1400], [40.7, 1100], [40.8, 16000]],
  kick: [[16.75, 18000], [17.2, 700], [21.7, 700], [21.8, 18000], [34.6, 18000], [35.4, 700], [41.6, 700], [41.7, 16000]],
  bass: [[16.75, 18000], [17.2, 200], [21.9, 260], [22.05, 18000], [34.6, 18000], [35.4, 120]],
};

/** Fader moves on each bus, in dB. The first eight seconds are the loudest of the film. */
export const FADER: Partial<Readonly<Record<BusName, Turn>>> = {
  drums: [
    [7.8, 2], [8, 0], [16.75, 0], [17.2, 5], [20.55, 5], [20.75, 0], [26.4, 0], [27, 1.5], [31.7, 1.5], [31.9, 0],
    [35.3, 0], [37.5, 1.5], [40.7, 1.5], [40.8, -11], [42, -12], [42.55, -40],
  ],
  kick: [[16.75, 0], [17.2, -4], [21.7, -4], [21.8, 0], [35.3, 0], [36, -6], [38.5, -10], [41.6, -10], [41.7, -14]],
  bass: [[0.9, -3], [1.4, 0], [16.75, 0], [17.2, -2], [21.9, -2], [22.05, 0], [34.6, 0], [35.8, -28]],
  voice: [[7.8, 1.5], [8, 0], [21.8, 0], [22, 1.5], [31.8, 1.5], [32, 0], [35.3, 0], [38, -6], [39.5, -8]],
  glass: [[28.9, 0], [29.4, 4], [31.6, 11.5], [31.75, -8], [32.6, 0]],
};

/**
 * The fader of the whole mix, in dB. The film breathes: it starts a step back, sinks when the music goes under water and
 * again after the tagline, and stands up for the return of the drums and for the last note.
 */
export const MASTER: Turn = [
  [1.1, -2], [1.78, 0],
  [17.12, 0], [17.32, -3.2], [21.45, -3.2], [21.78, 0],
  [35.28, 0], [35.63, -3.2], [38.3, -3.2], [38.65, -2], [40, -2], [40.2, -3.6], [41.74, -3.6], [41.98, 0],
];

/**
 * How much of each bus goes into the hall, in dB. The door opens when the music goes under water, stands ajar for the
 * low voice, and opens again at the end of the film, where the high voice walks away into it.
 */
export const HALL: Partial<Readonly<Record<BusName, Turn>>> = {
  drums: [[16.6, -60], [17.2, -13], [20.5, -13], [20.75, -60], [35, -60], [37, -14], [40.6, -14], [40.8, -9]],
  glass: [[19, -60], [19.3, -6], [20.6, -6], [20.8, -60]],
  voice: [[16, -60], [16.3, -8], [16.9, -8], [17.2, -60], [21.5, -60], [21.8, -9], [31.6, -9], [31.9, -60], [35, -60], [35.8, -5], [40, 0]],
};
