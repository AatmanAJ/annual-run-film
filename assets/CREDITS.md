# Picture credits

Almost everything on screen is drawn by the code. This is what is not, or what the code drew from.

## Portraits

| File | On screen as |
| --- | --- |
| `art/runner.png` | the runner on the app's home screen, its icon and the pointer's avatar |
| `art/friend-a.png`, `art/friend-b.png` | two friends in the finance app |

These people do not exist. The portraits were generated for this film with Higgsfield Soul 2.0 on 2026-12-24, from prompts
that ask for "a fictional" person and name nobody, then cropped and graded. They stand in for photographs in the original
film, which are not here. The MIT licence does not cover them; the
[Higgsfield terms](https://higgsfield.ai/terms-of-use-agreement) apply.

## Icons

The line icons in `src/parts/icons.ts` are paths from [Lucide](https://lucide.dev) (ISC) and
[Feather](https://feathericons.com) (MIT). Both notices are in [`icons/LICENSE-Lucide.txt`](icons/LICENSE-Lucide.txt).

## Fonts

All under the SIL Open Font License 1.1, whose texts are next to the files. [`tools/build_fonts.py`](../tools/build_fonts.py)
downloads each family from its project and cuts it down to the letters a film needs.

| Files | Family |
| --- | --- |
| `fonts/Inter-*.ttf`, `InterDisplay-*.ttf` | [Inter](https://github.com/rsms/inter) |
| `fonts/UncutSans-*.otf` | [Uncut Sans](https://github.com/kaspernordkvist/uncut_sans) |
| `fonts/OverusedGrotesk-Regular.ttf` | [Overused Grotesk](https://github.com/RandomMaerks/Overused-Grotesk) |
| `fonts/NotoSans-Bold.ttf` | [Noto Sans](https://github.com/notofonts/latin-greek-cyrillic) |
| `fonts/STIXTwoText-Regular.ttf` | [STIX Two Text](https://github.com/stipub/stixfonts) |

The condensed face of ANNUAL RUN is not a font. It is drawn in `src/parts/poster.ts`, for this film, under the MIT licence.

## Maps

The two street maps and the two views of a city from the air are drawn by the code in `src/parts/`, from tables of points.
Those points were set by hand after what the original film shows, so the main streets lie where its streets lie, and the
map behind the first run is a rough Berlin with the real names of places. No map data, map tiles or aerial photographs
were used. The maps are pictures: do not find your way by them.
