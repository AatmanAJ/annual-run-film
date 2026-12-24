/** 0:25.0 - 0:29.7. A prompt window tilts up out of the white. */
import { withAlpha } from "../engine/color.ts";
import { Camera } from "../engine/camera.ts";
import { rect } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Paint, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { arriving } from "../parts/arrival.ts";
import { drawCard, drawChip, drawMentionButton, drawPlaceholder, drawRequest, drawSend, PANEL, type Part } from "../parts/composer-panel.ts";
import { drawComposerLabel } from "../parts/composer-label.ts";
import { drawHalo } from "../parts/halo.ts";
import keys from "../tracks/composer.json" with { type: "json" };

export const TRACK = new Tracks(keys);

const LENS = 3.6e-4;
const LABEL_FROM = 836;
/** A thin dark line runs round the very edge of the frame for a while. */
const HAIRLINE = { from: 795, to: 878, alpha: 0.18 } as const;

const braking = (t: number): number => 1 - (1 - t) ** 5;
/** The question in the empty field rises into place letter by letter, and later leaves the same way. */
const PLACEHOLDER = {
  in: (time: number) => arriving(time, { start: 769.6, per: 0.587, take: 25.5, drop: 89.4, blur: 8, ease: braking }),
  out: (time: number) => arriving(time, { start: 798, per: 0.433, take: 14.3, ease: (t) => t ** 3.94 }),
};
const REQUEST = (time: number) => arriving(time, { start: 812.2, per: 0.36, take: 23, drop: 80, blur: 10, ease: braking });

export function draw(stage: Stage, time: number): void {
  stage.background(C.paper);
  drawComposer(stage, time);
}

/** The whole shot on its own white ground, so that the next one can go on fading it. */
export function drawComposer(stage: Stage, time: number): void {
  const alpha = TRACK.at("scene.alpha", time);
  if (alpha >= 1) paint(stage, time);
  // Once it is faint, and out of focus as it is, a coarser picture does.
  else stage.layer({ alpha, detail: alpha < 0.5 ? 0.4 : 1 }, () => paint(stage, time));
}

function paint(stage: Stage, time: number): void {
  stage.background(C.white);
  const at = (channel: string) => TRACK.at(channel, time);
  const camera = new Camera({ yaw: 0, roll: 0, pitch: at("camera.pitch"), x: 960, y: at("camera.y"), zoom: at("camera.zoom"), lens: LENS });
  stage.within(camera.plane([0, 0, 0], [1, 0, 0], [0, 1, 0]), () => {
    drawHalo(stage, PANEL.width, PANEL.height, PANEL.radius, TRACK.group("halo", ["turn", "apart", "alpha"], time));
    stage.faded(at("paper.alpha"), () => drawPaper(stage, at("paper.y"), at("paper.zoom")));
    drawWindow(stage, time);
  });
  if (time > LABEL_FROM) drawComposerLabel(stage, time, at("label.x"), at("label.y"), at("label.size"), { alpha: at("mark.alpha"), blur: at("mark.blur") });
  if (time >= HAIRLINE.from && time < HAIRLINE.to) stage.stroke(rect(0.5, 0.5, WIDTH - 1, HEIGHT - 1), 1, C.black, { alpha: HAIRLINE.alpha });
}

/** The window goes out of focus as a whole at the end, and what is on it fades while the card stays white. */
function drawWindow(stage: Stage, time: number): void {
  const blur = TRACK.at("window.blur", time);
  const inFocus = (alpha: number, draw: () => void) => (blur < 0.15 && alpha >= 1 ? draw() : stage.layer({ blur, alpha }, draw));
  inFocus(1, () => drawCard(stage, TRACK.at("card.solid", time)));
  inFocus(TRACK.at("window.alpha", time), () => drawContents(stage, time));
}

function drawContents(stage: Stage, time: number): void {
  const part = (name: string): Part => TRACK.group(name, ["dy", "alpha", "blur", "scale"], time);
  drawMentionButton(stage, part("mention"));
  drawChip(stage, part("chip"));
  if (time < 825) drawPlaceholder(stage, (i) => {
    const come = PLACEHOLDER.in(time)(i);
    const left = PLACEHOLDER.out(time)(i).alpha ?? 0;
    return { alpha: (come.alpha ?? 1) * (1 - left), dy: (come.dy ?? 0) - 78 * left, blur: (come.blur ?? 0) + 12 * left };
  });
  if (time > 811) drawRequest(stage, REQUEST(time));
  drawSend(stage, part("arrow"), part("send"));
}

/** The faint squared paper behind the window. A tile holds five rows and is a little too short for them, so its last row comes early. */
const PAPER = { pitch: 268, tile: 4.315, line: 2, reach: 2600, columns: 7, tiles: [-1, 0, 1] } as const;
const PAPER_INK = "#000000";
/** Darkness of a line in the middle, and at the left and right edge of the frame. */
const PAPER_ALPHA = { middle: 0.072, edge: 0.028, at: 960 } as const;

function drawPaper(stage: Stage, y: number, zoom: number): void {
  const { pitch, tile, line, reach, columns, tiles } = PAPER;
  const { middle, edge, at } = PAPER_ALPHA;
  const ink = (alpha: number) => withAlpha(PAPER_INK, alpha);
  const across: Paint = { from: [-at, 0], to: [at, 0], stops: [[0, ink(edge)], [0.5, ink(middle)], [1, ink(edge)]] };
  stage.at(0, y, zoom, () => {
    for (let i = -columns; i <= columns; i++) {
      stage.fill(rect(i * pitch - line / 2, -reach, line, 2 * reach), PAPER_INK, Math.max(0, middle - (middle - edge) * Math.abs((i * pitch) / at)));
    }
    for (const t of tiles) {
      for (let row = 0; row < 5; row++) stage.fill(rect(-reach, (t * tile + row) * pitch - line / 2, 2 * reach, line), across);
    }
  });
}
