# Working on this film

A 43-second film drawn by TypeScript on Canvas 2D: 1,281 frames, 1920x1080, 30 fps. `README.md` explains how it works.
This file is what you need to change it safely.

## Set up

```sh
gh repo fork AatmanAJ/annual-run-film --clone && cd annual-run-film
npm install          # Node 22.18+; ffmpeg with libx264 on PATH
npm run build        # out/annual-run-film.mp4
```

Node runs the TypeScript directly, so there is no compile step. Run everything from the repository root.

## Look at what you change

You cannot judge a frame from its code. Render it and open the image.

```sh
npm run still -- 120 640 1200                # out/stills/00120.png ...
npm run still -- 440:515:5 --scale 0.5       # every 5th frame from 440 up to 515
npm run render -- --from 749 --to 890        # out/picture.mp4 with only those frames
npm run build && npm run sheet               # the whole film, then one frame a second on out/contact-sheet.jpg
```

Check both sides of every cut: the last frame of one scene and the first of the next. In a fast passage check every
frame, because most of this film's moves are over in less than ten.

Sound is the same. `npm run sound -- --stems` writes the mix and each stem to `out/audio/` in seconds and prints their
loudness. Listen to them, or give them to a model that can hear; do not describe a sound you have not checked.

Before you call a change done: `npm run typecheck`, `npm test`, `npm run build`. CI runs the same three.

## The film, scene by scene

| Frames | Scene | What happens |
| --- | --- | --- |
| 0-39 | `square` | The pointer takes a corner of a dark artboard and drags it over the whole frame |
| 40-92 | `vector` | It draws the outline of a folded map, point by point |
| 93-147 | `type` | It becomes a text cursor and types ANNUAL RUN, taller than the frame |
| 148-196 | `icon` | The map icon is dragged into a phone's tab bar |
| 197-215 | `marquee` | A dashed selection grows over the finished screen |
| 216-237 | `corner` | The selection comes round the phone's lower right corner |
| 238-287 | `prompt` | "@Wonder Explore new screen" is typed, very close |
| 288-514 | `screens` | The camera falls back to a row of phones, and the agent fills them |
| 515-748 | `wallet` | A finance app: a heart goes into its tab bar, two gradients behind its card |
| 749-889 | `composer` | A prompt window tilts up out of the white |
| 890-1063 | `system` | The agent builds a design system on artboards, and the camera dives into a gradient |
| 1064-1105 | `tagline` | "It's time to wonder." rises into the gradient |
| 1106-1280 | `logo` | The gradient turns out to be the inside of the mark, and the name is spelled out |

## Where things are

| To change | Go to |
| --- | --- |
| Which scene owns which frames, the film's length | `src/film.ts` |
| Words, timing and layout of a shot | the scene in `src/scenes/` and the parts it imports, as data near the top of each file |
| A move or an animated size | `src/tracks/<scene>.json`: `[frame, value]` pairs per channel |
| The five phones | `src/parts/phone-row.ts` places them, `phone-*.ts` paint them, `screen-cues.ts` says what comes in when |
| The finance app | `src/parts/finance-home.ts`, `wallet-*.ts` |
| The street maps | `src/parts/city-*.ts`, `run-map.ts` |
| The condensed letters | `src/parts/poster.ts` |
| Portraits | `src/parts/art.ts` and `assets/art/` |
| Shared colours | `src/palette.ts` |
| Fonts | `src/engine/type.ts` and `assets/fonts/` |
| Logo and product marks | `src/parts/ghost.ts`, `app-logos.ts`, `merchants.ts` |
| How long the shutter is open | `src/engine/shutter.ts`; how many instants a frame averages: `shutter(frame)` in its scene |
| Sound effects | `src/sound/effects.ts` (cues, by frame) and `recordings.ts` (files and takes) |
| The music's notes, faders and filters | `src/sound/score.ts`: parts by film beat, lines in sixteenths; the notation is at the top |
| The band: levels, panning, samples | `src/sound/instruments.ts` and `audio/instruments/` |

## Rules the code depends on

- **A frame depends on its number only.** `draw` gets the absolute film time in frames. No clock, no `Math.random` (use
  `src/engine/random.ts` with a fixed seed), and nothing remembered from the last frame: workers paint out of order.
- **Time falls between frames.** While the shutter is open a scene is painted at times such as 120.03. Use the time as
  it comes for anything that moves, and round it only for things that change once a frame, such as typed letters.
- **Everything is absolute frames.** Moving a scene in `film.ts` does not move the numbers inside it, its track or its
  sound cues. Shift all of them together.
- **Sound cues are frames too**: 1 frame is 1,600 samples, and the mixer puts a recording's transient on the cue.
- **Music is beats**: beat `b` falls at `0.0625 + b / 2` seconds, which is frame `1.875 + 15 * b`. Move a scene and its
  music moves in `score.ts`, by hand.
- **Draw through `Stage`**, on its current plane. Coordinates are 1920x1080 pixels on the `SCREEN` plane whatever the
  scale.
- Scenes run in Node and in the browser: no Node imports outside `src/cli`, `src/sound` and `src/engine/node.ts`.
- `out/` is generated. Do not commit it.

## Make it your own film

1. Replace the brand first. "Wonder", its logo and the other products' names are not covered by the licence:
   `grep -rnE "Wonder|wonder" src/scenes src/parts` finds the words, `src/parts/ghost.ts` draws the
   mark.
2. Set your colours in `src/palette.ts` and in the parts you keep.
3. Keep, cut or reorder scenes in `src/film.ts`, then update `FRAMES`.
4. Put your own people in `assets/art/`: the three portraits belong to nobody, but they are not MIT either.
5. Rewrite the score in `src/sound/score.ts`, and sing your own syllables into `audio/instruments/voice/`.
6. Credit any recording you add in `audio/CREDITS.md`, with its licence. Do not add one you may not redistribute.
