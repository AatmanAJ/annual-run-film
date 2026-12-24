/** 0:29.7 - 0:35.5. Artboards glide in, the agent builds the design system on them, and the camera dives into the brand's gradient. */
import { rect } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawAgent } from "../parts/agent.ts";
import { BOARDS, drawBoard, LABEL, PHONE, type BoardName } from "../parts/artboards.ts";
import { drawButtons, drawIcons, drawSearchbar, drawWheel } from "../parts/components.ts";
import { cursorAt, type CursorPose } from "../parts/cursor.ts";
import { drawFinanceHome, FINANCE } from "../parts/finance-home.ts";
import { drawSelection } from "../parts/selection.ts";
import { drawColors, drawTypography } from "../parts/tokens.ts";
import { drawComposer } from "./composer.ts";
import keys from "../tracks/system.json" with { type: "json" };

export const TRACK = new Tracks(keys);

/** The boards fly in at first, over the last of the prompt window, and the dive at the end is faster still. */
export const shutter = (frame: number): number => (frame < 900 ? 4 : frame < 915 ? 6 : frame > 1040 ? 10 : 1);

export function draw(stage: Stage, time: number): void {
  stage.background(C.paper);
  const at = (channel: string) => TRACK.at(channel, time);
  if (time < 900) drawComposer(stage, time);
  const camera = TRACK.group("camera", ["x", "y", "zoom"], time);
  stage.at(camera.x, camera.y, camera.zoom, () => {
    for (const [name, content] of BUILT) {
      const board = BOARDS[name];
      const y = board.y + at(`${name}.dy`);
      const lift = name === "colors" ? COLORS_GLOW : 0;
      if (inView(camera, { ...board, y })) {
        stage.at(board.x, y, 1, () => drawBoard(stage, board, at("glow.x"), at("glow.y") + lift, () => content(stage, time)));
      }
    }
    if (time < RELEASED || inView(camera, BOARDS.buttons)) drawDraggedBoard(stage, time);
    const phone = { ...PHONE, ...FINANCE, y: PHONE.y + at("phone.dy") };
    if (inView(camera, phone)) stage.at(phone.x, phone.y, 1, () => drawPhone(stage, time, at("phone.fill")));
    if (time >= AGENT.from && time < AGENT.to) drawAgent(stage, time, agentAt(time), at("capsule.open"));
  });
}

/** Room for the name above a board. */
const HEADROOM = 40;

/** Whether any of a box on the canvas, or its name, is in the picture. */
function inView(camera: { x: number; y: number; zoom: number }, box: { x: number; y: number; width: number; height: number }): boolean {
  const left = camera.x + box.x * camera.zoom;
  const top = camera.y + (box.y - HEADROOM) * camera.zoom;
  return left < WIDTH && top < HEIGHT && left + box.width * camera.zoom > 0 && top + (box.height + HEADROOM) * camera.zoom > 0;
}

/** The frames in which the cursor is on screen. */
const AGENT = { from: 901, to: 994 };

/** The boards that come in from below, each after the one before, and what is built on them. */
const BUILT: ReadonlyArray<readonly [name: BoardName, content: (stage: Stage, time: number) => void]> = [
  ["searchbar", drawSearchbar], ["wheel", drawWheel], ["typography", drawTypography], ["icons", drawIcons], ["colors", drawColors],
];
/** How much lower the glow of the board Colors sits than that of the others. */
const COLORS_GLOW = 75;

/** The agent holds the board Buttons by this point, measured from the board's corner, until it lets go. */
const GRIP = { x: 423.7, y: 324.8 };
/** While it does, the cursor points up to the left and moves along a level line. */
const HOLDING = { y: 326.9, size: 46, angle: -38.1, stretch: 1, lean: 0 };
const RELEASED = 966;

/** The board Buttons hangs from the agent's cursor and swings until it is level. */
function drawDraggedBoard(stage: Stage, time: number): void {
  const board = BOARDS.buttons;
  const glow = TRACK.group("buttons.glow", ["x", "y"], time);
  const draw = () => drawBoard(stage, board, glow.x, glow.y, () => drawButtons(stage, time));
  if (time >= RELEASED) return stage.at(board.x, board.y, 1, draw);
  const { x, angle } = TRACK.group("hold", ["x", "angle"], time);
  stage.at(x, HOLDING.y, 1, () => stage.at(-GRIP.x, -GRIP.y, 1, draw), angle);
}

function agentAt(time: number): CursorPose {
  if (time >= RELEASED) return cursorAt(TRACK, "hand", time);
  return { ...HOLDING, x: TRACK.at("hold.x", time) };
}

const SELECTION = { line: 1.25, handle: 9, label: { text: "Home Screen v4", x: 1, y: -16, color: "#9b9ba1" } };

/** The phone arrives as an empty grey screen, and its colours come up out of that. */
const BLANK_SCREEN = "#f3f2ef";

function drawPhone(stage: Stage, time: number, fill: number): void {
  const { width, height } = FINANCE;
  stage.fill(rect(0, 0, width, height), BLANK_SCREEN);
  stage.layer({ alpha: fill }, () => drawFinanceHome(stage, time));
  drawSelection(stage, 0, 0, width, height, { line: SELECTION.line, handle: SELECTION.handle, color: "#c884f0" });
  const { text, x, y, color } = SELECTION.label;
  stage.text(text, x, y, { size: LABEL.size, color });
}
