/**
 * Where every effect sits. Frames are film frames (30 per second, 1,600 samples each) and mark the picture event
 * the sound belongs to; the mixer puts the recording's transient on that exact sample.
 */
import type { SoundName } from "./recordings.ts";

export interface Effect {
  readonly sound: SoundName;
  readonly frame: number;
  /** Peak level before mastering, in dBFS. */
  readonly level: number;
  readonly take?: number;
  /** Semitones, by varispeed. */
  readonly pitch?: number;
  /** Seconds to keep, when the recording's own length is too much. */
  readonly length?: number;
  /** -1 left to 1 right. */
  readonly pan?: number;
}

const hit = (sound: SoundName, frame: number, level: number, options: Partial<Effect> = {}): Effect => ({
  sound, frame, level, ...options,
});

interface Run {
  readonly level: number;
  /** Level of the last hit, when the run grows or fades. */
  readonly to?: number;
  /** Semitones of the first and last hit. */
  readonly pitch?: readonly [from: number, to: number];
  readonly pan?: readonly [from: number, to: number];
}

/** A run of the same material: a new take for every hit, so no two neighbours are the same recording. */
const run = (sound: SoundName, frames: readonly number[], { level, to = level, pitch = [0, 0], pan = [0, 0] }: Run): Effect[] =>
  frames.map((frame, i) => {
    const u = frames.length > 1 ? i / (frames.length - 1) : 0;
    const between = ([a, b]: readonly [number, number]) => a + (b - a) * u;
    return { sound, frame, take: i, level: between([level, to]), pitch: between(pitch), pan: between(pan) };
  });

const CANVAS: readonly Effect[] = [
  // The pointer takes the white corner, and the square opens over the screen.
  hit("button", 23, -7, { pitch: -4 }),
  hit("thud", 23, -15, { pitch: 3 }),
  hit("cloth", 37, -13, { pitch: -4 }),
  hit("thud", 40, -11),
  // The path is drawn, node by node.
  hit("tap", 58, -26, { pitch: 3 }),
  hit("paper", 69, -20, { pitch: 2 }),
  hit("tap", 80, -19, { pitch: -4 }),
  hit("domino", 104, -13, { take: 2, pitch: -5 }),
  hit("tap", 104, -11, { pitch: -6 }),
  hit("release", 107, -16),
  // The pointer becomes a text cursor and clicks.
  hit("button", 114, -8),
  hit("block", 114, -14, { pitch: -3 }),
  hit("thud", 113, -7, { pitch: 2 }),
  hit("mouse", 116, -8),
];

const TITLE: readonly Effect[] = [
  ...run("key", [124, 127, 131, 135, 137, 139, 144], { level: -10, to: -8, pitch: [-1, 1] }),
  ...run("laptop", [128, 132, 140, 146], { level: -16, to: -14 }),
  ...run("release", [129, 130, 142], { level: -19 }),
  hit("card", 151, -13, { take: 1, pitch: 3, length: 0.05 }),
  // The map is dragged onto the phone.
  hit("cork", 158, -9, { pitch: -5 }),
  hit("cork", 167, -9, { pitch: -5 }),
  hit("cloth", 203, -17, { pitch: -5 }),
  // The selection closes on the word's corner.
  hit("glass", 219, -12, { pitch: -0.2, length: 0.5 }),
];

const PROMPT: readonly Effect[] = [
  ...run("laptop", [244, 246, 250, 255, 259, 263, 266, 270, 274, 276, 278], { level: -14 }),
  ...run("release", [247, 251, 252, 261, 274], { level: -21 }),
  hit("key", 268, -11, { pitch: 2 }),
  hit("reversed", 296, -27, { pitch: -3 }),
  hit("card", 284, -13, { take: 1, pitch: 1, length: 0.05, pan: 0.2 }),
  hit("card", 291, -14, { take: 1, pitch: -2, length: 0.05, pan: -0.2 }),
];

const SCREENS: readonly Effect[] = [
  // The camera falls back and the first screens are born.
  hit("gust", 341, -18, { pitch: -5, length: 1.1 }),
  hit("glass", 350, -22, { take: 2, pitch: -3, pan: 0.4 }),
  hit("domino", 369, -12, { pitch: -3, pan: -0.2 }),
  hit("block", 371, -14, { take: 2, pitch: -1, pan: 0.2 }),
  hit("glass", 374, -21, { take: 1, pan: 0.2, length: 0.5 }),
  // Pictures drop into the empty frames.
  hit("card", 409, -12, { pitch: -4 }),
  hit("block", 413, -15, { take: 1, pitch: -2, pan: -0.3 }),
  hit("block", 418, -13, { take: 3, pitch: -4, pan: -0.1 }),
  hit("domino", 422, -16, { take: 1, pitch: -1, pan: 0.1 }),
  hit("tap", 426, -14, { pitch: -3, pan: 0.3 }),
  // The camera swings along the row.
  hit("latch", 432, -11, { pitch: -3 }),
  hit("cloth", 435, -12, { pitch: -6, take: 1 }),
  hit("gust", 436, -17, { pitch: 2, length: 0.7 }),
  hit("thud", 439, -15, { pitch: -4 }),
  // All of it tumbles away upwards: a blow, and what it shakes loose.
  hit("thud", 504, -6, { pitch: -7 }),
  hit("tumble", 505, -6, { pitch: -5 }),
  hit("clatter", 510, -14, { pitch: -7, pan: 0.2 }),
  hit("cloth", 508, -13, { pitch: 2 }),
  ...run("domino", [506, 509, 511, 514, 516, 518], { level: -16, to: -19, pitch: [2, -5], pan: [0.3, -0.2] }),
];

const WALLET: readonly Effect[] = [
  hit("rub", 566, -22, { pitch: 5 }),
  hit("bowed", 549, -30, { pitch: 1 }),
  // The heart is asked for, and drawn.
  hit("mouse", 574, -10),
  hit("plunk", 580, -15, { pitch: -4 }),
  hit("latch", 580, -14, { pitch: -4, pan: 0.2 }),
  hit("cork", 638, -22, { pitch: -9 }),
  // The drums are let back in.
  hit("latch", 622, -8, { pitch: 2 }),
  // One gradient, then another. Each is a thing picked up, turned and put down.
  hit("mouse", 669, -4),
  hit("glass", 672, -12, { length: 0.45, pan: 0.15 }),
  hit("latch", 677, -6, { pitch: 1, pan: 0.2 }),
  hit("card", 684, -12, { take: 1, pitch: 2, length: 0.06, pan: 0.1 }),
  hit("mouse", 728, -4),
  hit("block", 730, -6, { take: 2, pitch: 2 }),
  hit("glass", 734, -19, { take: 1, length: 0.45, pan: -0.15 }),
  hit("clatter", 738, -9, { pitch: 2, pan: 0.2 }),
];

const COMPOSER: readonly Effect[] = [
  // The prompt card swings up into the picture.
  hit("cloth", 760, -16, { pitch: 4 }),
  hit("card", 762, -5, { pitch: -4 }),
  hit("button", 767, -5, { pitch: -3 }),
  // It is ready.
  hit("block", 835, -6, { take: 3, pitch: 1 }),
  hit("clatter", 840, -8, { pitch: -3 }),
];

const SYSTEM: readonly Effect[] = [
  hit("latch", 947, -8, { pitch: 1 }),
  hit("drop", 951, -11, { take: 1, pan: 0.2 }),
  hit("cloth", 961, -15, { pitch: 3 }),
  // Components pop up all over the board.
  hit("domino", 967, -15, { pitch: -4, pan: -0.4 }),
  hit("tap", 976, -14, { pan: -0.2 }),
  hit("glass", 981, -16, { take: 1, pan: 0.3, length: 0.5 }),
  hit("domino", 991, -14, { take: 1, pitch: -2, pan: 0.4 }),
  hit("block", 996, -17, { take: 2, pitch: 1, pan: -0.4 }),
  hit("bubble", 1002, -15, { take: 2, pitch: -3, pan: 0.1 }),
  hit("card", 1007, -15, { take: 1, pitch: 1, length: 0.06, pan: 0.4 }),
  // The camera falls into the gradient.
  hit("rumble", 1056, -17, { pitch: -4 }),
  hit("gust", 1056, -24),
  hit("cloth", 1056, -10, { pitch: -5 }),
  hit("boom", 1058, -13),
];

const ENDING: readonly Effect[] = [
  // "It's time to wonder."
  ...run("laptop", [1070, 1076, 1082, 1089], { level: -12 }),
  // Petals close over the colours until the logo is left.
  hit("bowed", 1090, -15, { pitch: 8 }),
  hit("rub", 1112, -16, { pitch: -5 }),
  hit("fall", 1119, -17, { pitch: -5 }),
  hit("cymbal", 1128, -18, { pitch: 2 }),
  hit("thud", 1130, -11),
  hit("gust", 1131, -21, { length: 0.9 }),
  // The word, letter by letter.
  ...run("laptop", [1232, 1234, 1238, 1243], { level: -17, pitch: [2, 0] }),
];

export const EFFECTS: readonly Effect[] = [
  ...CANVAS, ...TITLE, ...PROMPT, ...SCREENS, ...WALLET, ...COMPOSER, ...SYSTEM, ...ENDING,
];
