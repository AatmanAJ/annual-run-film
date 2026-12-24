import { clamp } from "./ease.ts";
import { multiply, onPlane, SCREEN, toScreen, type Plane, type Vec2 } from "./geometry.ts";
import { bounds, type Command, type Shape } from "./shape.ts";
import { advances, glyph, type FontName } from "./type.ts";

export const WIDTH = 1920;
export const HEIGHT = 1080;

/** Points closer to the lens than this are pushed away from it. */
const NEAR = 0.02;

type Stops = ReadonlyArray<readonly [offset: number, color: string]>;
/** A flat colour, or a gradient in the coordinates of the shape it fills. */
export type Paint =
  | string
  | { readonly from: Vec2; readonly to: Vec2; readonly stops: Stops }
  | { readonly centre: Vec2; readonly radius: number; readonly stops: Stops };

export interface StrokeStyle {
  alpha?: number;
  dash?: readonly number[];
  /** How far into the dash pattern the line starts. */
  offset?: number;
  cap?: CanvasLineCap;
  join?: CanvasLineJoin;
}

/** How one letter differs from the resting line. Distances are in the line's units, blur in film pixels. */
export interface Letter {
  dx?: number;
  dy?: number;
  scale?: number;
  alpha?: number;
  blur?: number;
  color?: Paint;
}

export interface TextStyle {
  font?: FontName;
  size: number;
  color: Paint;
  /** Extra space between letters, in em. */
  tracking?: number;
  align?: "left" | "center" | "right";
  alpha?: number;
  letter?: (index: number, char: string) => Letter;
}

export interface LayerStyle {
  alpha?: number;
  /** Standard deviation of a Gaussian blur, in film pixels. */
  blur?: number;
  blend?: GlobalCompositeOperation;
  /** Paints at this fraction of the resolution: large blurs cost far less and look the same. */
  detail?: number;
}

/** What a stage needs from its host: a blank canvas, and nothing else. */
export type CanvasFactory = (width: number, height: number) => HTMLCanvasElement;
export type Picture = CanvasImageSource & { readonly width: number; readonly height: number };

/**
 * A thin layer over Canvas 2D. Everything is drawn in the coordinates of the current plane, which may be flat or in
 * perspective, and `layer` paints a group onto its own sheet so that it can be faded or blurred as one.
 */
export class Stage {
  readonly #newCanvas: CanvasFactory;
  readonly #sheets: HTMLCanvasElement[] = [];
  #ctx: CanvasRenderingContext2D;
  /** Canvas pixels per film pixel, and the canvas position of the film's top left corner. */
  #scale: number;
  #inset = 0;
  #plane: Plane = SCREEN;
  #depth = 0;

  constructor(ctx: CanvasRenderingContext2D, scale: number, newCanvas: CanvasFactory) {
    this.#ctx = ctx;
    this.#scale = scale;
    this.#newCanvas = newCanvas;
    ctx.imageSmoothingQuality = "high";
  }

  /** Empties the canvas for a new frame. */
  wipe(): void {
    // Sizing it, rather than painting it over, also lets go of the frame before: Skia would hold on to it.
    this.#ctx.canvas.width = this.#ctx.canvas.width;
    this.#ctx.imageSmoothingQuality = "high";
  }

  /** The plane everything is being drawn on. */
  get plane(): Plane {
    return this.#plane;
  }

  /** The canvas at the bottom of the stack, for whoever needs its pixels. */
  get canvas(): HTMLCanvasElement {
    return this.#ctx.canvas;
  }

  get ctx(): CanvasRenderingContext2D {
    return this.#ctx;
  }

  /** A picture painted once, for whoever keeps it: `draw` gets a stage of its own whose unit is one pixel. */
  picture(width: number, height: number, draw: (stage: Stage) => void): Picture {
    const canvas = this.#newCanvas(width, height);
    draw(new Stage(canvas.getContext("2d")!, 1, this.#newCanvas));
    return canvas;
  }

  background(color: Paint): void {
    this.#on(SCREEN, () => this.fill([["M", 0, 0], ["L", WIDTH, 0], ["L", WIDTH, HEIGHT], ["L", 0, HEIGHT], ["Z"]], color));
  }

  /** Runs `draw` with `plane` nested in the current one. */
  within(plane: Plane, draw: () => void): void {
    this.#on(multiply(this.#plane, plane), draw);
  }

  /** Runs `draw` with its origin at (x, y) and its unit `sx` by `sy` of the current one, turned by `angle` degrees. */
  at(x: number, y: number, sx: number, draw: () => void, angle = 0, sy = sx): void {
    const [c, s] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
    this.within([c * sx, -s * sy, x, s * sx, c * sy, y, 0, 0, 1], draw);
  }

  /** Runs `draw` in screen coordinates, whatever the current plane. */
  onScreen(draw: () => void): void {
    this.#on(SCREEN, draw);
  }

  /** Runs `draw` at a fraction of the current opacity. Shapes that overlap show through: use `layer` for those. */
  faded(alpha: number, draw: () => void): void {
    if (alpha <= 0) return;
    const before = this.#ctx.globalAlpha;
    this.#ctx.globalAlpha = before * clamp(alpha);
    draw();
    this.#ctx.globalAlpha = before;
  }

  /** Everything `draw` paints is cut to the shape. */
  clipped(shape: Shape, draw: () => void): void {
    const ctx = this.#ctx;
    ctx.save();
    this.#trace(shape);
    ctx.clip();
    draw();
    ctx.restore();
  }

  /** Paints a group on its own sheet, then lays the sheet down faded, blurred or blended as one. */
  layer({ alpha = 1, blur = 0, blend = "source-over", detail = 1 }: LayerStyle, draw: () => void): void {
    if (alpha <= 0) return;
    const [ctx, scale, inset] = [this.#ctx, this.#scale, this.#inset];
    const sheetScale = scale * detail;
    // A blurred group needs what lies just outside the frame.
    const margin = blur > 0 ? Math.ceil(blur * 3 * sheetScale) + 2 : 0;
    const sheet = this.#sheet(this.#depth, sheetScale, margin);
    this.#depth++;
    this.#ctx = sheet;
    this.#scale = sheetScale;
    this.#inset = margin;
    sheet.save();
    draw();
    sheet.restore();
    this.#ctx = ctx;
    this.#scale = scale;
    this.#inset = inset;

    let source = sheet.canvas;
    let filter = blur > 0 ? `blur(${blur * scale}px)` : "none";
    if (blur > 0 && detail < 1) {
      const soft = this.#sheet(this.#depth, sheetScale, margin);
      soft.setTransform(1, 0, 0, 1, 0, 0);
      soft.filter = `blur(${blur * sheetScale}px)`;
      soft.drawImage(sheet.canvas, 0, 0);
      soft.filter = "none";
      source = soft.canvas;
      filter = "none";
    }
    this.#depth--;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha *= clamp(alpha);
    ctx.globalCompositeOperation = blend;
    ctx.filter = filter;
    ctx.drawImage(source, inset - margin / detail, inset - margin / detail, source.width / detail, source.height / detail);
    ctx.restore();
  }

  fill(shape: Shape, paint: Paint, alpha = 1, rule: CanvasFillRule = "nonzero"): void {
    if (alpha <= 0) return;
    this.#trace(shape);
    this.#ctx.fillStyle = this.#style(paint);
    this.#dimmed(alpha, () => this.#ctx.fill(rule));
  }

  stroke(shape: Shape, width: number, paint: Paint, { alpha = 1, dash = [], offset = 0, cap = "butt", join = "miter" }: StrokeStyle = {}): void {
    if (alpha <= 0 || width <= 0) return;
    const ctx = this.#ctx;
    this.#trace(shape);
    // In perspective the path is already in pixels, so its measures are taken where the shape is.
    const unit = isFlat(this.#plane) ? 1 : this.#unitNear(shape);
    ctx.lineWidth = width * unit;
    ctx.lineCap = cap;
    ctx.lineJoin = join;
    ctx.setLineDash(dash.map((d) => d * unit));
    ctx.lineDashOffset = offset * unit;
    ctx.strokeStyle = this.#style(paint);
    this.#dimmed(alpha, () => ctx.stroke());
    ctx.setLineDash([]);
  }

  /** A picture laid flat on the current plane, which must not be in perspective. */
  image(picture: Picture, x: number, y: number, w: number, h: number, alpha = 1): void {
    if (alpha <= 0) return;
    this.#flat();
    this.#dimmed(alpha, () => this.#ctx.drawImage(picture, x, y, w, h));
  }

  /** The part of a picture that starts at (sx, sy) and is `sw` by `sh` of its pixels, laid flat on the current plane. */
  clippedImage(
    picture: Picture, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number, alpha = 1,
  ): void {
    if (alpha <= 0) return;
    this.#flat();
    this.#dimmed(alpha, () => this.#ctx.drawImage(picture, sx, sy, sw, sh, x, y, w, h));
  }

  /** Draws one line of text with its baseline at `y`; returns its width. */
  text(text: string, x: number, y: number, style: TextStyle): number {
    const { font = "inter", size, color, tracking = 0, align = "left", alpha = 1, letter } = style;
    const { starts, width } = advances(font, text, tracking);
    const left = align === "left" ? x : x - (width * size) / (align === "center" ? 2 : 1);
    [...text].forEach((char, i) => {
      const { shape } = glyph(font, char);
      if (!shape.length) return;
      const own = letter?.(i, char) ?? {};
      const opacity = alpha * (own.alpha ?? 1);
      if (opacity <= 0) return;
      const k = size * (own.scale ?? 1);
      const [ox, oy] = [left + starts[i] * size + (own.dx ?? 0), y + (own.dy ?? 0)];
      // Paint stays in the line's coordinates, so a gradient can run through the whole word.
      const outline = shape.map((c) => c.map((v, j) => (typeof v === "string" ? v : (j % 2 ? ox : oy) + v * k)) as unknown as Command);
      if (own.blur && own.blur > 0.15) {
        this.layer({ blur: own.blur, alpha: opacity }, () => this.fill(outline, own.color ?? color));
      } else {
        this.fill(outline, own.color ?? color, opacity);
      }
    });
    return width * size;
  }

  #on(plane: Plane, draw: () => void): void {
    const before = this.#plane;
    this.#plane = plane;
    draw();
    this.#plane = before;
  }

  #dimmed(alpha: number, draw: () => void): void {
    const before = this.#ctx.globalAlpha;
    this.#ctx.globalAlpha = before * clamp(alpha);
    draw();
    this.#ctx.globalAlpha = before;
  }

  /** An empty sheet of the film's size plus a margin. There is one for each depth, and the next group at that depth reuses it. */
  #sheet(depth: number, scale: number, margin: number): CanvasRenderingContext2D {
    const [w, h] = [Math.round(WIDTH * scale) + 2 * margin, Math.round(HEIGHT * scale) + 2 * margin];
    const canvas = this.#sheets[depth] ??= this.#newCanvas(w, h);
    // This empties it too; see wipe().
    canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    return ctx;
  }

  /** Sets the canvas transform so that a flat plane's own coordinates can be used directly. */
  #flat(): void {
    const [a, c, e, b, d, f, , , w] = this.#plane;
    const k = this.#scale / w;
    this.#ctx.setTransform(a * k, b * k, c * k, d * k, e * k + this.#inset, f * k + this.#inset);
  }

  #trace(shape: Shape): void {
    const ctx = this.#ctx;
    if (isFlat(this.#plane)) {
      this.#flat();
      ctx.beginPath();
      for (const c of shape) follow(ctx, c);
      return;
    }
    ctx.setTransform(this.#scale, 0, 0, this.#scale, this.#inset, this.#inset);
    ctx.beginPath();
    for (const c of shape) follow(ctx, project(this.#plane, c));
  }

  #unitNear(shape: Shape): number {
    const [x0, y0, x1, y1] = bounds(shape);
    const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2];
    const [o, u, v] = [toScreen(this.#plane, x, y), toScreen(this.#plane, x + 1, y), toScreen(this.#plane, x, y + 1)];
    return Math.sqrt(Math.abs((u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0])));
  }

  #style(paint: Paint): string | CanvasGradient {
    if (typeof paint === "string") return paint;
    const place = (p: Vec2): Vec2 => (isFlat(this.#plane) ? p : toScreen(this.#plane, p[0], p[1]));
    let made: CanvasGradient;
    if ("from" in paint) made = this.#ctx.createLinearGradient(...place(paint.from), ...place(paint.to));
    else {
      const [x, y] = place(paint.centre);
      const edge = place([paint.centre[0] + paint.radius, paint.centre[1]]);
      made = this.#ctx.createRadialGradient(x, y, 0, x, y, Math.hypot(edge[0] - x, edge[1] - y));
    }
    for (const [offset, color] of paint.stops) made.addColorStop(offset, color);
    return made;
  }
}

const isFlat = (plane: Plane): boolean => plane[6] === 0 && plane[7] === 0;

function project(plane: Plane, command: Command): Command {
  const out: Array<string | number> = [command[0]];
  for (let i = 1; i < command.length; i += 2) {
    const [X, Y, W] = onPlane(plane, command[i] as number, command[i + 1] as number);
    const w = Math.max(W, NEAR);
    out.push(X / w, Y / w);
  }
  return out as unknown as Command;
}

function follow(ctx: CanvasRenderingContext2D, c: Command): void {
  switch (c[0]) {
    case "M": ctx.moveTo(c[1], c[2]); break;
    case "L": ctx.lineTo(c[1], c[2]); break;
    case "Q": ctx.quadraticCurveTo(c[1], c[2], c[3], c[4]); break;
    case "C": ctx.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]); break;
    case "Z": ctx.closePath(); break;
  }
}
