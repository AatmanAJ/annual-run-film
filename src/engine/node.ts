/** Node-only plumbing: a Skia-backed canvas, fonts and pictures from disk. */
import { readFileSync } from "node:fs";
import { createCanvas, Image, type Canvas } from "@napi-rs/canvas";
import { registerPoster } from "../parts/poster.ts";
import { ART_FILES, registerArt, type ArtName } from "../parts/art.ts";
import { HEIGHT, Stage, WIDTH, type Picture } from "./stage.ts";
import { FONT_FILES, registerFont, type FontName } from "./type.ts";

const asset = (path: string): Buffer => readFileSync(new URL(`../../assets/${path}`, import.meta.url));

export async function loadAssets(): Promise<void> {
  registerPoster();
  for (const [name, file] of Object.entries(FONT_FILES)) {
    const bytes = asset(`fonts/${file}`);
    registerFont(name as FontName, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer);
  }
  for (const [name, file] of Object.entries(ART_FILES)) {
    const image = new Image();
    image.src = asset(`art/${file}`);
    await image.decode();
    registerArt(name as ArtName, image as unknown as Picture);
  }
}

const newCanvas = (width: number, height: number): Canvas => createCanvas(width, height);

/** A stage in film coordinates (1920x1080), rasterised at `scale`. */
export function openStage(scale = 1): { canvas: Canvas; stage: Stage } {
  const canvas = newCanvas(Math.round(WIDTH * scale), Math.round(HEIGHT * scale));
  const ctx = canvas.getContext("2d") as unknown as CanvasRenderingContext2D;
  return { canvas, stage: new Stage(ctx, scale, newCanvas as unknown as ConstructorParameters<typeof Stage>[2]) };
}
