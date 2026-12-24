# annual-run-film

![Nine frames from the film](docs/preview.png)

A 43-second product film rendered entirely from TypeScript: 1,281 frames at 1920x1080 and 30 fps, plus its soundtrack,
from one command. No video footage, screen recordings or After Effects project went into it. Every frame is a pure
function of its number.

https://github.com/user-attachments/assets/33edd202-d95f-4881-8386-cfc5b57fd497

Fork it and make it yours. If you are a coding agent, start with [AGENTS.md](AGENTS.md).

It is a study: a shot-for-shot recreation in code of the launch film for the design tool Wonder, made to learn how that
film moves. It is unofficial, and not affiliated with or endorsed by Wonder. The names, logos and design that appear in
it belong to their owners. If you build on it, swap in your own brand (see [Licences](#licences)).

## Build it

You need Node 22.18 or newer and `ffmpeg` with libx264 on your `PATH`.

```sh
npm install
npm run build        # picture + sound -> out/annual-run-film.mp4
```

Rendering uses every core but one and no GPU. On 16 vCPUs the picture takes about 70 seconds, most of it motion blur.

| Command | What it does |
| --- | --- |
| `npm run dev` | Plays the film live in the browser, with a scrubber. Space plays, the arrow keys step a frame. Run `npm run sound` first to hear it. |
| `npm run still -- 120 640 1200` | Renders single frames to PNG. |
| `npm run render -- --from 288 --to 515` | Renders a range. |
| `npm run sound -- --stems` | Mixes the soundtrack, and writes kick, bass, drums, voice, glass and effects separately. |
| `npm run mux` | Joins the picture and the soundtrack again, without rendering. |
| `npm run sheet` | Makes a timecoded contact sheet from the finished MP4. |
| `npm test` and `npm run typecheck` | The checks. |

## How it works

```
src/film.ts        the running order: which scene owns which frames
src/scenes/        one module per scene, each exporting draw(stage, time)
src/parts/         what the scenes are made of: phones, maps, panels, the poster type, the pointer
src/tracks/        keyframes as JSON: positions, sizes, camera moves
src/engine/        the renderer: stage, camera, shutter, shapes, type, colour meshes, tracks
src/sound/         the soundtrack as data, and the mixer that plays it
src/cli/           render, sound, mux, still, sheet, compare
web/               the browser player
```

**Picture.** `Stage` is a thin layer over Canvas 2D that draws outlines, glyphs, gradients and blurred light on
projective planes. A plane is a 3x3 homography, so a tilted wall of text is drawn as real vector outlines, never as a
stretched bitmap. The same code paints to Skia in Node and to a `<canvas>` in the browser.

**Everything on screen is drawn.** The app screens are real layouts in real type. The street maps, the skyline and the
running track are painted from tables of points, set by hand after what the original shows; no map data is in here. The
condensed face of ANNUAL RUN is fifteen letters written as paths in [`src/parts/poster.ts`](src/parts/poster.ts), so it
can be stretched taller than the frame. The only pictures in the repository are three small portraits of people who do
not exist.

**Time.** A scene gets the time in film frames and nothing else. There is no clock, no state carried between frames, and
every random choice comes from a fixed seed. Workers can therefore paint frames in any order, and a frame rendered alone
is identical to the same frame in the full film. `npm test` checks that.

**Motion blur.** This film is all speed, and its blur is a camera's: the shutter stays open for an eighth of a frame.
A fast scene says how many instants to average ([`src/engine/shutter.ts`](src/engine/shutter.ts)), and is painted that
many times at times between two frames.

**Sound.** The soundtrack is two tables:

- [`src/sound/score.ts`](src/sound/score.ts): the music, written as rows of sixteenths and placed by beat. It runs at
  120 BPM, so a beat is 15 frames. A small sampler plays it on the instruments in
  [`src/sound/instruments.ts`](src/sound/instruments.ts): a drum machine, a synthesiser bass, cowbells, wine glasses, hand
  chimes, and two voices singing seven syllables each.
- [`src/sound/effects.ts`](src/sound/effects.ts): every effect, by frame. The mixer finds the transient in the
  recording and puts that sample on `frame * 1600`, not the start of the file.

[`src/sound/buses.ts`](src/sound/buses.ts) mixes them and moves the faders, and `npm run sound` masters the result to
-10 LUFS, as loud as a club record, with 2 dB of headroom for AAC. No sound is synthesised by the code: a button is a
button, wood is wood, and the kick is a recorded drum machine.

**Encoding.** RGB is converted to limited-range BT.709 and tagged as such, and a failed or short encode stops the build.

## Change it

- **Words and timing** live in the scene modules and in the parts they draw, as plain data near the top of each file.
- **Colours** that several scenes share are in [`src/palette.ts`](src/palette.ts).
- **Music** is in [`src/sound/score.ts`](src/sound/score.ts), in a notation explained at the top of the file.
- **Moves** are in `src/tracks/*.json`, as `[frame, value]` pairs per channel.
- **A new scene** is a module with `draw(stage, time)` and one line in [`src/film.ts`](src/film.ts).

`src/cli/compare.ts` puts any frame next to a reference frame with an amplified difference and a mean error, which is
how the layouts and moves here were checked. It needs a folder of reference frames that you supply; none are included.

## Licences

| What | Licence |
| --- | --- |
| Code, with the ANNUAL RUN letters | [MIT](LICENSE) |
| The score in `src/sound/score.ts` | [MIT](LICENSE), like the code |
| Fonts in `assets/fonts` | SIL Open Font License 1.1, texts alongside, cut down by [`tools/build_fonts.py`](tools/build_fonts.py) |
| Icons in `src/parts/icons.ts` | ISC and MIT, from Lucide and Feather; see [`assets/CREDITS.md`](assets/CREDITS.md) |
| Portraits in `assets/art` | Generated with Higgsfield, not MIT; see [`assets/CREDITS.md`](assets/CREDITS.md) |
| Sound effects in `audio/effects` | CC0 1.0, credited one by one in [`audio/CREDITS.md`](audio/CREDITS.md) |
| Instruments in `audio/instruments` | CC0 1.0, credited in [`audio/CREDITS.md`](audio/CREDITS.md) |
| Voices in `audio/instruments/voice` and `low` | Generated with Higgsfield, not MIT; see [`audio/CREDITS.md`](audio/CREDITS.md) |
| `docs/preview.png` and the video | Here to show the film, not MIT: they carry the names and design described below |

The MIT licence covers the code. It does not cover the Wonder name and logo, the other product and company names and
logos on screen, or the design of the original film, whose layout, timing and colours were measured from it.
