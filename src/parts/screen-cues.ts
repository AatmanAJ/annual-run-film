/**
 * When every piece of the six screens comes in, by film frame. Each line reads: first frame, frames until it is opaque, frames until it
 * rests, how far below its place it starts (above it if negative), and how soft it is at first.
 */
import type { HomePiece } from "./phone-home.ts";
import type { CityPiece } from "./phone-city.ts";
import type { ListPiece } from "./phone-list.ts";
import type { PacePiece } from "./phone-pace.ts";
import type { RacePiece } from "./phone-race.ts";
import type { StoryPiece } from "./phone-story.ts";
import type { Entrances } from "./settle.ts";

export const HOME_CUES: Entrances<HomePiece> = {
  battery: [343, 73, 75, 16.3, 0.7], wifi: [383, 80, 86, 18.1, 0.8], signal: [389, 82, 78, 17.6, 1], time: [393, 100, 96, 18.1, 1.2],
  shell: [384, 90, 88, 15.5, 0],
  title: [326, 10, 10, 0, 0], add: [318, 50, 1, 0, 0], card: [326, 10, 10, 0, 0], avatars: [346, 6, 6, 0, 0],
  annual: [353.7, 24.2, 28.9, 16.6, 2.6], run: [373.4, 22.5, 23, 23, 3],
  today: [361.8, 22.5, 29.5, 35.6, 6.9], july: [371.4, 23.5, 28, 34, 7], "15th": [380.6, 24, 24, 31.5, 8.8], "2025": [389.7, 25.8, 29.4, 31, 7.3],
  go: [365, 64, 55, 9.1, 1.6], map: [331, 99, 89, 27.4, 0], runner: [338, 85, 86, 24.7, 0], profile: [339, 100, 80, 31.3, 0], homeBar: [350, 8, 8, 0, 0],
};

export const RACE_CUES: Entrances<RacePiece> = {
  battery: [399, 19, 20, 16.6, 1.3], wifi: [403.8, 16, 16, 17.7, 0], signal: [409, 16, 20, 18.4, 0.6], time: [403, 19, 20, 16.7, 0.9],
  field: [399.3, 43, 53, -15.7, 3], filter: [408.9, 31.6, 28.3, -22.3, 1.2], plus: [409.2, 34.5, 30.5, -18.8, 1.5],
  current: [417.1, 8, 10, 8.2, 0.2], runs: [421, 11, 11, 18.9, 1],
  "15": [432, 10, 9.5, -10, 5], km: [437, 8, 10, -6.8, 4], run: [441.6, 8, 10, -6.1, 1.8],
  september: [432.5, 25, 21, 24.5, 8], "15th": [446.5, 18, 24, 31, 9], avatars: [440, 37, 40, 8, 4],
};

export const LIST_CUES: Entrances<ListPiece> = {
  battery: [388, 73, 80, 16.7, 0.9], wifi: [386.5, 99, 70, 29.7, 0.3], signal: [405.5, 47, 63, 14.2, 0.6], time: [407, 57, 71, 15.2, 0.8],
  field: [404.5, 37, 42, -17.1, 1.4], filter: [411.3, 38.7, 39.6, -19, 0.6], plus: [411.2, 40.7, 38, -20.2, 1.2],
  current: [421.1, 6, 10, 7, 1.8], runs: [425.7, 9.5, 10, 13, 2], outline: [418, 10, 1, 0, 0],
  avatars: [438, 34, 48, -90, 1.2], annual: [452.7, 25, 32, -10.5, 3.4], run: [471.9, 25, 29, -11.9, 2.4],
  tomorrow: [468, 50, 40, 20, 9],
  map: [466, 50, 50, -20.9, 1], calendar: [466, 52, 51, -20.6, 1], runner: [464, 64, 43, -31.6, 1], chart: [467, 48, 45, -21.9, 1],
  profile: [467, 50, 57, -16.8, 1], homeBar: [455, 6, 1, 0, 0],
};

export const PACE_CUES: Entrances<PacePiece> = {
  battery: [414.5, 58, 58, 17.9, 0.3], wifi: [425, 43, 44, 16.4, 0.6], signal: [427, 42, 61, 13.1, 1.7], time: [432, 49, 55, 16.3, 1.4],
  figures: [437, 42, 50, -29.2, 1], labels: [433, 46, 49, -47.4, 1.2], outline: [452, 16, 1, 0, 0],
  "2.95": [439.3, 26, 26, -26.6, 3.1], mi: [458.1, 26, 26, -28.3, 2.8], route: [444, 17, 1, 0, 0], runners: [440, 52, 1, 0, 0],
  map: [482, 53, 44, 21.4, 0.3], calendar: [478.6, 30, 32, 17.6, 0.7], runner: [483.5, 36, 49, 19.6, 1], chart: [478.3, 30, 30, 19.9, 0.9],
  profile: [482.3, 30, 45, 16, 0.6], homeBar: [454.5, 17, 1, 0, 0],
};

export const CITY_CUES: Entrances<CityPiece> = {
  battery: [435.5, 29, 23, 24.5, 0.9], wifi: [432, 64, 28, 65, 1.2], signal: [445, 21, 22, 24.1, 1.8], time: [453, 20, 18, 31.2, 1.9],
  san: [444.8, 20, 25, -15.4, 3.8], francisco: [454, 28, 28, -19, 2.6],
  map: [470.1, 53, 46, 22.4, 1], calendar: [462, 55, 29, 48.1, 1.9], runner: [473.7, 43, 48, 16.4, 1.6], chart: [457.5, 77, 98, 17.1, 2],
  profile: [471, 42, 38, 16, 2], homeBar: [472, 7, 1, 0, 0],
};

export const STORY_CUES: Entrances<StoryPiece> = {
  battery: [456, 82, 58, 26.1, 1], wifi: [464, 70, 54, 21.4, 1], signal: [473, 62, 49, 17.5, 1], time: [476, 75, 54, 18, 1.5],
  bars: [457.5, 1, 33, -330.3, 0],
  based: [482.9, 16, 14, -7.8, 2], in: [489.2, 16, 16, -6.9, 3.1], san: [497, 14.5, 16.7, -3.4, 1.4], francisco: [503.4, 15, 14, -6, 1.6],
  homeBar: [504.3, 9, 1, 0, 0],
};

/** When the cards open: first frame, and how many frames it takes. */
export const OPENINGS = { race: [412.5, 45], listMap: [419.7, 43], listPicture: [436.3, 43] } as const;

/** When the buttons grow and the words on them light up: first frame, and how many frames it takes. */
export const BUTTONS = {
  home: [366.4, 49.8], race: [445.6, 36.3], story: [484.2, 29],
  list: { body: [461, 51], word: [471.5, 58] },
  pace: { body: [468.9, 41.7], word: [477.5, 53], arrow: [483, 20] },
  city: { body: [452.6, 46.4], word: [462, 56], arrow: [469.5, 37] },
} as const;

/** The pins of the last two phones drop in from far above: when, and from how high. */
export const PINS = { city: { span: [433.3, 44.4], height: 636 }, story: { span: [448.5, 40.6], height: 690 } } as const;
