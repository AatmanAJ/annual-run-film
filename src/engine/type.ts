import opentype from "opentype.js";
import type { Shape } from "./shape.ts";

/**
 * `inter` is the interface, `display` its large optical size, `uncut` the brand, `grotesk` the finance app, `noto` one label.
 * `poster` is the condensed face of ANNUAL RUN, drawn for this film in `parts/poster.ts`; its size is the height of its capitals.
 */
export type FontName =
  | "interLight" | "inter" | "interMedium" | "interSemibold" | "interBold"
  | "display" | "displayMedium" | "displaySemibold"
  | "uncut" | "uncutMedium" | "uncutSemibold"
  | "grotesk"
  | "notoBold" | "serif" | "poster";

export const FONT_FILES: Partial<Record<FontName, string>> = {
  interLight: "Inter-Light.ttf",
  inter: "Inter-Regular.ttf",
  interMedium: "Inter-Medium.ttf",
  interSemibold: "Inter-SemiBold.ttf",
  interBold: "Inter-Bold.ttf",
  display: "InterDisplay-Regular.ttf",
  displayMedium: "InterDisplay-Medium.ttf",
  displaySemibold: "InterDisplay-SemiBold.ttf",
  uncut: "UncutSans-Regular.otf",
  uncutMedium: "UncutSans-Medium.otf",
  uncutSemibold: "UncutSans-Semibold.otf",
  grotesk: "OverusedGrotesk-Regular.ttf",
  notoBold: "NotoSans-Bold.ttf",
  serif: "STIXTwoText-Regular.ttf",
};

export interface Glyph {
  /** The outline in em units, y down, with the baseline at zero. */
  readonly shape: Shape;
  readonly advance: number;
}

const fonts = new Map<FontName, opentype.Font>();
const glyphs = new Map<string, Glyph>();
const kerns = new Map<string, number>();

export function registerFont(name: FontName, file: ArrayBuffer): void {
  fonts.set(name, opentype.parse(file));
}

/** Registers a face drawn in code. */
export function registerGlyphs(name: FontName, drawn: Readonly<Record<string, Glyph>>): void {
  for (const [char, made] of Object.entries(drawn)) glyphs.set(name + char, made);
}

const face = (font: FontName): opentype.Font => {
  const found = fonts.get(font);
  if (!found) throw new Error(`font "${font}" is not registered`);
  return found;
};

export function glyph(font: FontName, char: string): Glyph {
  const key = font + char;
  const cached = glyphs.get(key);
  if (cached) return cached;
  const source = face(font).charToGlyph(char);
  const shape = source.getPath(0, 0, 1).commands.map((c) => {
    switch (c.type) {
      case "M": case "L": return [c.type, c.x, c.y] as const;
      case "Q": return ["Q", c.x1, c.y1, c.x, c.y] as const;
      case "C": return ["C", c.x1, c.y1, c.x2, c.y2, c.x, c.y] as const;
      default: return ["Z"] as const;
    }
  });
  const made = { shape, advance: (source.advanceWidth ?? 0) / face(font).unitsPerEm };
  glyphs.set(key, made);
  return made;
}

/** Extra space between two neighbours, in em: the font's own kerning. */
export function kern(font: FontName, left: string, right: string): number {
  if (!fonts.has(font)) return 0;
  const key = font + left + right;
  let value = kerns.get(key);
  if (value === undefined) {
    const from = face(font);
    value = from.getKerningValue(from.charToGlyph(left), from.charToGlyph(right)) / from.unitsPerEm;
    kerns.set(key, value);
  }
  return value;
}

/** Where each letter's origin sits along the line, in em, and where the line ends. */
export function advances(font: FontName, text: string, tracking = 0): { starts: number[]; width: number } {
  const chars = [...text];
  const starts: number[] = [];
  let pen = 0;
  chars.forEach((char, i) => {
    if (i > 0) pen += kern(font, chars[i - 1], char) + tracking;
    starts.push(pen);
    pen += glyph(font, char).advance;
  });
  return { starts, width: pen };
}
