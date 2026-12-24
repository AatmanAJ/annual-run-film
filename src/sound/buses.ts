/** The stems: the band, one bus at a time, and the effects, each rendered onto its own film-length clip. */
import {
  attack, bell, brighten, duck, echo, fade, highpass, lowpass, mix, peak, repitch, reverberate, ride, saturate, scale, swell, sweep, widen,
  type Duck, type Room, type Turn,
} from "./dsp.ts";
import { decibels, decode, FILM_SAMPLES, SAMPLES_PER_FRAME, silence, type Clip } from "./clip.ts";
import { EFFECTS, type Effect } from "./effects.ts";
import type { BusName } from "./instruments.ts";
import { RECORDINGS, type Recording } from "./recordings.ts";
import { perform } from "./sampler.ts";
import { FADER, FILTER, HALL } from "./score.ts";

/** Kept before a take so its attack is never clipped. */
const PRE_ROLL = 0.004;

function take({ sound, take: index = 0, length }: Effect): Clip {
  const recording: Recording = RECORDINGS[sound];
  const seconds = length ?? recording.length;
  const from = Math.max(0, recording.takes[index % recording.takes.length] - PRE_ROLL);
  const clip = decode(`audio/effects/${recording.file}`, { from, to: from + seconds + PRE_ROLL });
  if (recording.highpass) highpass(clip, recording.highpass);
  if (recording.lowpass) lowpass(clip, recording.lowpass);
  fade(clip, recording.fadeIn ?? 0.002, recording.fadeOut ?? seconds / 3);
  return clip;
}

export function effectsBus(): Clip {
  const bus = silence(FILM_SAMPLES);
  for (const effect of EFFECTS) {
    const { align }: Recording = RECORDINGS[effect.sound];
    const clip = repitch(take(effect), effect.pitch ?? 0);
    const lead = align === "swell" ? swell(clip) : attack(clip);
    mix(bus, clip, effect.frame * SAMPLES_PER_FRAME - lead, decibels(effect.level) / peak(clip), effect.pan);
  }
  reverberate(bus, { decay: 0.35, tone: 6000 }, -17);
  return bus;
}

/** What each bus goes through before it meets the others. */
const TREATMENT: Readonly<Record<BusName, (bus: Clip, band: Readonly<Record<BusName, Clip>>) => void>> = {
  kick: (bus) => {
    saturate(bus, 2.6);
    // The chest of the drum, above the bass.
    bell(bus, 160, 5);
  },
  bass: (bus, { kick }) => {
    saturate(bus, 1.8);
    lowpass(bus, 62);
    bell(bus, 90, 1);
    duck(bus, kick, { depth: 7, threshold: decibels(-22), attack: 0.004, release: 0.09 });
  },
  drums: (bus) => {
    brighten(bus, 1100, 6);
    bell(bus, 3050, -3, 1.6);
    bell(bus, 280, 2);
    saturate(bus, 1.5);
    widen(bus, 0.7);
    reverberate(bus, { decay: 0.9, tone: 5000 }, -7.5);
  },
  voice: (bus) => {
    brighten(bus, 1800, 6);
    saturate(bus, 1.4);
    reverberate(bus, { decay: 1.1, tone: 6000 }, -8);
  },
  glass: (bus) => reverberate(bus, { decay: 1.1, tone: 6000 }, -8),
};

/** A long, dark room for the moments when the music leaves the dance floor. */
const DARK_HALL: Room = { decay: 2.4, tone: 1800 };

/** The band steps back for a moment when something on screen is touched. */
const MAKE_ROOM: Duck = { depth: 3, threshold: decibels(-24), attack: 0.004, release: 0.12 };

/** The band with every bus treated, filtered and at its level, and out of the way of `effects`. */
export function bandBuses(effects: Clip): Record<BusName, Clip> {
  const band = perform();
  // The kick comes first: the bass listens to it.
  for (const name of Object.keys(TREATMENT) as BusName[]) {
    TREATMENT[name](band[name], band);
    const filter = FILTER[name];
    if (filter) sweep(band[name], filter);
    const hall = HALL[name];
    if (hall) mix(band[name], openTo(DARK_HALL, band[name], hall), 0);
    const fader = FADER[name];
    if (fader) ride(band[name], fader);
    scale(band[name], decibels(LEVEL[name]));
  }
  duck(band.voice, effects, MAKE_ROOM);
  duck(band.drums, effects, MAKE_ROOM);
  return band;
}

/** What comes back from a room while its door moves. */
function openTo(room: Room, clip: Clip, door: Turn): Clip {
  const sent: Clip = { left: clip.left.slice(), right: clip.right.slice() };
  ride(sent, door);
  return echo(sent, room);
}

/** Faders of the final mix, in dB. */
const LEVEL: Readonly<Record<BusName, number>> = { kick: -4, bass: 2.5, drums: -5, voice: 0.5, glass: -6 };
