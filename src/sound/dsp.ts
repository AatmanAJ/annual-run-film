/** The little signal processing a mix needs. Nothing here makes sound; it only shapes recordings. */
import { channels, decibels, RATE, silence, type Clip } from "./clip.ts";

type Coefficients = readonly [b0: number, b1: number, b2: number, a1: number, a2: number];

function biquad(clip: Clip, [b0, b1, b2, a1, a2]: Coefficients): void {
  for (const x of channels(clip)) {
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const input = x[i];
      const output = b0 * input + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = input;
      y2 = y1;
      y1 = output;
      x[i] = output;
    }
  }
}

/** Second-order Butterworth filters (Robert Bristow-Johnson's cookbook). */
export function highpass(clip: Clip, hz: number): void {
  const { cos, alpha } = pole(hz);
  biquad(clip, normalise((1 + cos) / 2, -(1 + cos), (1 + cos) / 2, 1 + alpha, -2 * cos, 1 - alpha));
}

export function lowpass(clip: Clip, hz: number): void {
  const { cos, alpha } = pole(hz);
  biquad(clip, normalise((1 - cos) / 2, 1 - cos, (1 - cos) / 2, 1 + alpha, -2 * cos, 1 - alpha));
}

const pole = (hz: number) => {
  const w = (2 * Math.PI * hz) / RATE;
  return { cos: Math.cos(w), alpha: Math.sin(w) / Math.SQRT2 };
};

const normalise = (b0: number, b1: number, b2: number, a0: number, a1: number, a2: number): Coefficients => [
  b0 / a0,
  b1 / a0,
  b2 / a0,
  a1 / a0,
  a2 / a0,
];

/** Lifts or cuts a band around `hz`, in dB. `q` 1 reaches about half an octave to each side. */
export function bell(clip: Clip, hz: number, db: number, q = 1): void {
  const { cos, alpha } = pole(hz);
  const width = (alpha * Math.SQRT1_2) / q;
  const lift = 10 ** (db / 40);
  biquad(clip, normalise(1 + width * lift, -2 * cos, 1 - width * lift, 1 + width / lift, -2 * cos, 1 - width / lift));
}

/** Varispeed, like tape: pitch and length change together. */
export function repitch(clip: Clip, semitones: number): Clip {
  if (semitones === 0) return clip;
  const speed = 2 ** (semitones / 12);
  const out = silence(Math.floor((clip.left.length - 1) / speed));
  for (const [c, x] of channels(clip).entries()) {
    const y = channels(out)[c];
    for (let i = 0; i < y.length; i++) {
      const at = i * speed;
      const k = Math.floor(at);
      y[i] = x[k] + (x[k + 1] - x[k]) * (at - k);
    }
  }
  return out;
}

/** Raised-cosine fades at both ends, in seconds. */
export function fade(clip: Clip, into: number, out: number): void {
  const head = Math.min(clip.left.length, Math.round(into * RATE));
  const tail = Math.min(clip.left.length, Math.round(out * RATE));
  for (const x of channels(clip)) {
    for (let i = 0; i < head; i++) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / head);
    for (let i = 0; i < tail; i++) x[x.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / tail);
  }
}

export const peak = (clip: Clip): number =>
  channels(clip).reduce((most, x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), most), 0);

export function scale(clip: Clip, gain: number): void {
  for (const x of channels(clip)) for (let i = 0; i < x.length; i++) x[i] *= gain;
}

/** Index of the transient: the first sample within 20 dB of the peak. This is what lands on the frame. */
export function attack(clip: Clip): number {
  const threshold = peak(clip) * decibels(-20);
  return clip.left.findIndex((v, i) => Math.abs(v) >= threshold || Math.abs(clip.right[i]) >= threshold);
}

/** Index of the loudest 10 ms: where a swish passes the listener. */
export function swell(clip: Clip): number {
  const window = 0.01 * RATE;
  let best = 0;
  let loudest = 0;
  let energy = 0;
  for (let i = 0; i < clip.left.length; i++) {
    energy += clip.left[i] ** 2 + clip.right[i] ** 2;
    if (i >= window) energy -= clip.left[i - window] ** 2 + clip.right[i - window] ** 2;
    if (energy > loudest) {
      loudest = energy;
      best = i - window / 2;
    }
  }
  return Math.max(0, best);
}

/** Adds `clip` into `bus`, starting at sample `at`. `pan` runs from -1 (left) to 1 (right). */
export function mix(bus: Clip, clip: Clip, at: number, gain = 1, pan = 0): void {
  const gains = [gain * Math.min(1, 1 - pan), gain * Math.min(1, 1 + pan)];
  for (const [c, x] of channels(clip).entries()) {
    const y = channels(bus)[c];
    const last = Math.min(x.length, y.length - at);
    for (let i = Math.max(0, -at); i < last; i++) y[at + i] += x[i] * gains[c];
  }
}

/** A knob turned over time: its position at some moments, in seconds. */
export type Turn = readonly (readonly [seconds: number, value: number])[];

/** Where the knob stands at `t`, moving in a straight line between the moments. */
function turned(knob: Turn, t: number): number {
  const next = knob.findIndex(([at]) => at > t);
  if (next === 0) return knob[0][1];
  if (next < 0) return knob[knob.length - 1][1];
  const [t0, v0] = knob[next - 1];
  const [t1, v1] = knob[next];
  return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
}

/** Knobs are read this often, in samples. Nobody can turn one faster. */
const KNOB_STEP = 32;

/** A fader move, in decibels. */
export function ride(clip: Clip, fader: Turn): void {
  for (let start = 0; start < clip.left.length; start += KNOB_STEP) {
    const gain = decibels(turned(fader, start / RATE));
    for (const x of channels(clip)) for (let i = start; i < Math.min(start + KNOB_STEP, x.length); i++) x[i] *= gain;
  }
}

/** A low-pass whose cutoff moves, in Hz: two poles twice, the slope of a synthesiser's filter. */
export function sweep(clip: Clip, cutoff: Turn): void {
  const octaves = cutoff.map(([t, hz]) => [t, Math.log2(hz)] as const);
  for (const x of channels(clip)) {
    const stages = [{ low: 0, band: 0 }, { low: 0, band: 0 }];
    let g = 0;
    for (let i = 0; i < x.length; i++) {
      if (i % KNOB_STEP === 0) g = Math.tan((Math.PI * 2 ** turned(octaves, i / RATE)) / RATE);
      // A state-variable filter stays calm while its cutoff moves; a biquad would click.
      let v = x[i];
      for (const stage of stages) {
        const band = (stage.band + g * (v - stage.low)) / (1 + g * (g + Math.SQRT2));
        const low = stage.low + g * band;
        stage.band = 2 * band - stage.band;
        stage.low = 2 * low - stage.low;
        v = low;
      }
      x[i] = v;
    }
  }
}

/** Lifts everything above `hz` by adding a copy of it. */
export function brighten(clip: Clip, hz: number, db: number): void {
  const high: Clip = { left: clip.left.slice(), right: clip.right.slice() };
  highpass(high, hz);
  mix(clip, high, 0, decibels(db) - 1);
}

/** Tape-like warmth: loud peaks bend instead of growing, and add harmonics. 1 is gentle, 4 is torn. */
export function saturate(clip: Clip, drive: number): void {
  const level = 1 / Math.tanh(drive);
  for (const x of channels(clip)) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(drive * x[i]) * level;
}

/** Turns the difference between the ears up or down: 0 is mono, 1 leaves it alone. */
export function widen(clip: Clip, width: number): void {
  for (let i = 0; i < clip.left.length; i++) {
    const middle = (clip.left[i] + clip.right[i]) / 2;
    const side = ((clip.left[i] - clip.right[i]) / 2) * width;
    clip.left[i] = middle + side;
    clip.right[i] = middle - side;
  }
}

/** Eight walls at different distances, in samples; no two share a factor, so the echoes never line up. */
const WALLS = [1117, 1361, 1613, 1867, 2131, 2399, 2687, 2953];

export interface Room {
  /** Seconds until a sound has faded by 60 dB. */
  readonly decay: number;
  /** Hz above which the walls swallow it. */
  readonly tone: number;
}

/** What a room answers to a clip, without the clip: eight delays that feed each other, and a different half of them for each ear. */
export function echo(clip: Clip, { decay, tone }: Room): Clip {
  const lines = WALLS.map((length) => new Float32Array(length));
  const feedback = WALLS.map((length) => 10 ** ((-3 * length) / (decay * RATE)));
  const damping = 1 - Math.exp((-2 * Math.PI * tone) / RATE);
  const dull = new Float32Array(WALLS.length);
  const answer = silence(clip.left.length);
  for (let i = 0; i < clip.left.length; i++) {
    let sum = 0;
    for (let k = 0; k < lines.length; k++) {
      dull[k] += (lines[k][i % WALLS[k]] * feedback[k] - dull[k]) * damping;
      sum += dull[k];
    }
    const share = sum / 4;
    for (let k = 0; k < lines.length; k++) {
      lines[k][i % WALLS[k]] = (k % 2 ? clip.right[i] : clip.left[i]) + dull[k] - share;
    }
    answer.left[i] = (dull[0] - dull[2] + dull[4] - dull[6]) / 2;
    answer.right[i] = (dull[1] - dull[3] + dull[5] - dull[7]) / 2;
  }
  return answer;
}

/** Puts a clip in a room, `level` dB of room against the clip itself. */
export function reverberate(clip: Clip, room: Room, level: number): void {
  mix(clip, echo(clip, room), 0, decibels(level));
}

export interface Duck {
  /** Reduction in dB while the key is present, and the key level (linear) that counts as present. */
  readonly depth: number;
  readonly threshold: number;
  readonly attack: number;
  readonly release: number;
}

/** Makes room for `key` by easing `clip` down while it sounds. */
export function duck(clip: Clip, key: Clip, { depth, threshold, attack, release }: Duck): void {
  const step = (seconds: number) => 1 - Math.exp(-1 / (seconds * RATE));
  const down = step(attack);
  const up = step(release);
  let level = 0;
  let amount = 0;
  const follow = step(0.005);
  for (let i = 0; i < clip.left.length; i++) {
    const v = key.left[i] + key.right[i];
    level += ((v * v) / 4 - level) * follow;
    const target = Math.sqrt(level) > threshold ? 1 : 0;
    amount += (target - amount) * (target > amount ? down : up);
    const gain = decibels(-depth * amount);
    clip.left[i] *= gain;
    clip.right[i] *= gain;
  }
}

export interface Compressor {
  /** dBFS above which the level is reduced by `ratio`. */
  readonly threshold: number;
  readonly ratio: number;
  readonly attack: number;
  readonly release: number;
}

/** Evens out a performance: peaks above the threshold come down, quiet words keep their level. */
export function compress(clip: Clip, { threshold, ratio, attack, release }: Compressor): void {
  const down = 1 - Math.exp(-1 / (attack * RATE));
  const up = 1 - Math.exp(-1 / (release * RATE));
  let reduction = 0;
  for (let i = 0; i < clip.left.length; i++) {
    const level = 20 * Math.log10(Math.max(Math.abs(clip.left[i]), Math.abs(clip.right[i]), 1e-6));
    const target = Math.max(0, level - threshold) * (1 - 1 / ratio);
    reduction += (target - reduction) * (target > reduction ? down : up);
    const gain = decibels(-reduction);
    clip.left[i] *= gain;
    clip.right[i] *= gain;
  }
}

/** Integrated loudness in LUFS (ITU-R BS.1770-4: K-weighting, 400 ms blocks, two gates). */
export function loudness(clip: Clip): number {
  const weighted: Clip = { left: clip.left.slice(), right: clip.right.slice() };
  biquad(weighted, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]);
  biquad(weighted, [1, -2, 1, -1.99004745483398, 0.99007225036621]);
  const block = 0.4 * RATE;
  const hop = block / 4;
  const powers: number[] = [];
  for (let start = 0; start + block <= clip.left.length; start += hop) {
    let sum = 0;
    for (const x of channels(weighted)) for (let i = start; i < start + block; i++) sum += x[i] * x[i];
    powers.push(sum / block);
  }
  const lufs = (power: number) => -0.691 + 10 * Math.log10(power);
  const mean = (values: readonly number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const audible = powers.filter((p) => lufs(p) > -70);
  const gate = lufs(mean(audible)) - 10;
  return lufs(mean(audible.filter((p) => lufs(p) > gate)));
}

/** The three points between two samples where a converter's curve can rise above both: twelve taps of a windowed sinc. */
const BETWEEN = [0.25, 0.5, 0.75].map((offset) =>
  Array.from({ length: 12 }, (_, k) => {
    const x = Math.PI * (k - 5 - offset);
    return (Math.sin(x) / x) * Math.cos(x / 13) ** 2;
  }));

/** How high the curve through the samples reaches just after each one, whichever ear is louder. */
function crest(clip: Clip): Float32Array {
  const highest = new Float32Array(clip.left.length);
  for (const x of channels(clip)) {
    for (let i = 0; i < x.length; i++) {
      let most = Math.abs(x[i]);
      if (i >= 5 && i < x.length - 6) {
        for (const taps of BETWEEN) {
          let sum = 0;
          for (let k = 0; k < taps.length; k++) sum += x[i - 5 + k] * taps[k];
          most = Math.max(most, Math.abs(sum));
        }
      }
      highest[i] = Math.max(highest[i], most);
    }
  }
  return highest;
}

/** A look-ahead limiter for true peaks: the gain is already down when the peak arrives, then recovers over `release`. */
export function limit(clip: Clip, ceiling: number, lookahead = 0.004, release = 0.09): void {
  const ahead = Math.round(lookahead * RATE);
  const n = clip.left.length;
  const needed = new Float32Array(n + ahead).fill(1);
  for (const [i, height] of crest(clip).entries()) if (height > ceiling) needed[i] = ceiling / height;
  // The lowest gain needed within the look-ahead window, then a moving average of the same length to round the corners.
  const window: number[] = [];
  const held = new Float32Array(n + ahead);
  const recover = Math.exp(-1 / (release * RATE));
  let gain = 1;
  for (let i = n + ahead - 1; i >= 0; i--) {
    while (window.length > 0 && needed[window[window.length - 1]] >= needed[i]) window.pop();
    window.push(i);
    if (window[0] >= i + ahead) window.shift();
    held[i] = needed[window[0]];
  }
  for (let i = 0; i < held.length; i++) {
    gain = Math.min(held[i], 1 - (1 - gain) * recover);
    held[i] = gain;
  }
  let sum = ahead * held[0];
  const history = new Float32Array(ahead).fill(held[0]);
  for (let i = 0; i < n; i++) {
    sum += held[i] - history[i % ahead];
    history[i % ahead] = held[i];
    clip.left[i] *= sum / ahead;
    clip.right[i] *= sum / ahead;
  }
}
