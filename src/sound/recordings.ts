/**
 * The recordings behind every effect. All of them are real and all are CC0 (see audio/CREDITS.md). `takes` are the
 * source seconds of clean single hits; an effect picks one of them.
 */
export interface Recording {
  readonly file: string;
  readonly takes: readonly number[];
  /** Seconds kept after the start of a take. */
  readonly length: number;
  readonly fadeIn?: number;
  readonly fadeOut?: number;
  /** What lands on the frame: the first transient (default) or the loudest moment, for anything that swells. */
  readonly align?: "attack" | "swell";
  readonly highpass?: number;
  readonly lowpass?: number;
}

export const RECORDINGS = {
  /** One mouse button, down and up again 100 ms later: three frames, as in the picture. */
  mouse: { file: "mouse-click.ogg", takes: [0.62], length: 0.125 },
  /** A cork: the film's round plastic "pock" when the pointer takes hold of something. */
  cork: { file: "cork-pop.ogg", takes: [0], length: 0.1 },
  /** A rubber button on a machine: weight under a small click. */
  button: { file: "rubber-button.ogg", takes: [0.162, 0.376], length: 0.12 },
  /** A plastic catch slides and lets go. */
  latch: { file: "latch.ogg", takes: [0.4], length: 0.22, highpass: 120, align: "swell" },
  /** The title is typed on a mechanical keyboard, the prompt on a laptop. */
  key: { file: "mechanical-keys.ogg", takes: [2.968, 4.048, 1.83, 1.464, 0.31], length: 0.06, highpass: 200 },
  release: { file: "mechanical-keys.ogg", takes: [1.968, 1.58, 3.102, 4.172], length: 0.05, highpass: 200 },
  laptop: { file: "laptop-keys.ogg", takes: [0.826, 1.902, 1.368, 0.284, 3.486, 2.418, 1.47, 1.638], length: 0.075, highpass: 90 },
  tap: { file: "card-tap.ogg", takes: [0.148], length: 0.05 },
  block: { file: "wood-hitting-blocks.ogg", takes: [28.398, 26.76, 27.422, 24.536], length: 0.12, highpass: 80 },
  domino: { file: "dominoes.ogg", takes: [0.226, 0.332, 0.402, 1.892], length: 0.06, highpass: 250 },
  /** The same tiles pushed over: a short clatter. */
  clatter: { file: "dominoes.ogg", takes: [1.892], length: 0.24, fadeOut: 0.1, highpass: 300 },
  cloth: { file: "shirt-whoosh.ogg", takes: [6.6, 9.55, 0.45], length: 0.62, fadeIn: 0.12, fadeOut: 0.25, align: "swell" },
  rumble: { file: "wind-gust.ogg", takes: [0.45], length: 1.55, fadeIn: 0.4, fadeOut: 0.6, align: "swell", lowpass: 260 },
  gust: { file: "wind-gust.ogg", takes: [0.45], length: 1.55, fadeIn: 0.25, fadeOut: 0.5, align: "swell" },
  paper: { file: "paper-wave.ogg", takes: [1.49, 1.66], length: 0.17, fadeOut: 0.06, align: "swell" },
  card: { file: "cards.ogg", takes: [0.722, 15.386], length: 0.18, fadeOut: 0.08 },
  tumble: { file: "rock-tumble.ogg", takes: [0.072], length: 0.75, fadeOut: 0.3 },
  bubble: { file: "bubbles-popping.ogg", takes: [4.114, 7.27, 9.592, 2.538, 5.53, 0.26], length: 0.09, highpass: 150 },
  drop: { file: "water-drops.ogg", takes: [2.04, 3.126, 0.158, 4.108], length: 0.14, highpass: 100 },
  plunk: { file: "water-drop.ogg", takes: [0.092], length: 0.3 },
  /** Wine glasses, each struck once: C sharp 5, G sharp 5 and B 6. */
  glass: { file: "wine-glasses.ogg", takes: [7.31, 35.872, 42.896], length: 1.1, fadeOut: 0.6, highpass: 300 },
  /** A wet finger on the rim of a wine glass, near F sharp 5. */
  rub: { file: "wine-glass-rub.ogg", takes: [0.2], length: 1.3, fadeIn: 0.5, fadeOut: 0.5, align: "swell" },
  bowed: { file: "bowed-cymbal.ogg", takes: [0], length: 2.4, fadeIn: 0.5, fadeOut: 0.9, highpass: 1200, lowpass: 4500 },
  cymbal: { file: "cymbal-swell.ogg", takes: [0], length: 2.2, fadeIn: 0.1, fadeOut: 0.9, align: "swell", highpass: 3000 },
  reversed: { file: "reversed-cymbal.ogg", takes: [1.7], length: 0.6, fadeIn: 0.35, fadeOut: 0.12, align: "swell", highpass: 200 },
  thud: { file: "soft-hit.ogg", takes: [0.004], length: 0.24, fadeOut: 0.08 },
  boom: { file: "bass-drop.ogg", takes: [0.05], length: 0.8, fadeIn: 0.01, fadeOut: 0.4, align: "swell" },
  /** A bass note that falls out of hearing over two seconds. */
  fall: { file: "sub-drop.ogg", takes: [0.02], length: 1.9, fadeIn: 0.05, fadeOut: 1.3, highpass: 36 },
} as const satisfies Record<string, Recording>;

export type SoundName = keyof typeof RECORDINGS;
