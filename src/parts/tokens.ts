/** What the agent puts on the boards Colors and Typography. Positions are from the corner of each board. */
import { rect, roundRect } from "../engine/shape.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import type { FontName } from "../engine/type.ts";
import { C } from "../palette.ts";
import { drawBrandGradient } from "./brand-gradient.ts";
import { appear, arrived, write, type Span } from "./generating.ts";

const NAME = "#404040";
const VALUE = "#a3a3a3";
const HAIRLINE = { width: 0.9, color: "#e2e2e4" };

/** A swatch over a white foot with the token's name and value. */
interface Swatch {
  x: number;
  y: number;
  width: number;
  /** Heights of the swatch and of the whole card. */
  height: number;
  card: number;
  color: string;
  /** The card fades in with this older name on it, which is gone by the time the new one is written. */
  draft: string;
  name: string;
  value: string;
  /** First frames of the card, the name and the value, and the frames between two letters of the last two. */
  from: readonly [card: number, name: number, value: number];
  per: readonly [name: number, value: number];
  /** White on white: a hairline with round corners goes round the card. */
  outlined?: boolean;
}

const BRAND = { x: 18.5, y: 30.5, width: 163.6, height: 248.3 } as const;
const TILE = { width: 160.4, height: 79.4, card: 150.7 };
const COLORS: readonly Swatch[] = [
  {
    ...TILE, x: 195.7, y: 199.4, color: "#ff5f00",
    draft: "brand-orange", name: "brand-orange", value: "#FE5E00", from: [980.7, 989.6, 1005.4], per: [1.42, 1.82],
  },
  {
    ...TILE, x: 371.6, y: 199.4, color: "#dc86f5",
    draft: "brand-pink", name: "brand-oink", value: "#DC86F5", from: [986.8, 999.6, 1014.9], per: [1.67, 1.91],
  },
  {
    ...TILE, x: 195.4, y: 33.5, color: "#333333",
    draft: "foreground", name: "foreground", value: "#333333", from: [994.9, 1010.6, 1025.7], per: [1.69, 1.97],
  },
  {
    ...TILE, x: 370.2, y: 33.5, color: "#ffffff",
    draft: "background", name: "background", value: "#FFF", from: [999.8, 1016.6, 1031.7], per: [1.75, 3.59],
    outlined: true,
  },
];
const CARD_RADIUS = 7;
const BRAND_TEXT = { name: { x: 16.8, from: 980.1, per: 1.21 }, value: { x: 17.6, from: 995.4, per: 2.5 } };
const BRAND_SPAN: Span = [974.5, 19.4];
const CARD_TAKE = 20;
/** From the foot of the swatch: baselines of the name and the value. */
const CAPTION = { x: 15.2, name: 28.9, value: 51.9 };
const NAME_STYLE: TextStyle = { font: "interMedium", size: 15.9, color: NAME };
const VALUE_STYLE: TextStyle = { font: "interMedium", size: 15.4, color: VALUE };

export function drawColors(stage: Stage, time: number): void {
  drawBrandCard(stage, time);
  for (const swatch of COLORS) drawSwatch(stage, time, swatch);
}

function drawBrandCard(stage: Stage, time: number): void {
  const { x, y, width, height } = BRAND;
  appear(stage, time, 0, 0, { span: BRAND_SPAN }, () => {
    stage.fill(roundRect(x, y + height, width, 73, [0, 0, CARD_RADIUS, CARD_RADIUS]), C.white);
    drawBrandGradient(stage, x, y, width, height);
  });
  const foot = y + height;
  const { name, value } = BRAND_TEXT;
  caption(stage, time, "brand-gradient", x + name.x, foot + CAPTION.name, name.from, name.per);
  caption(stage, time, "Radial", x + value.x, foot + CAPTION.value, value.from, value.per, VALUE_STYLE);
}

const caption = (stage: Stage, time: number, text: string, x: number, y: number, from: number, per: number, style = NAME_STYLE): void =>
  write(stage, time, { text, x, y, from, per, style });

function drawSwatch(stage: Stage, time: number, { x, y, width, height, card, color, draft, name, value, from, per, outlined }: Swatch): void {
  const span: Span = [from[0], CARD_TAKE];
  appear(stage, time, 0, 0, { span }, () => {
    stage.fill(roundRect(x, y, width, card, [0, 0, CARD_RADIUS, CARD_RADIUS]), C.white);
    stage.fill(rect(x, y, width, height), color);
    if (outlined) stage.stroke(roundRect(x, y, width, card, CARD_RADIUS), HAIRLINE.width, HAIRLINE.color);
  });
  const foot = y + height;
  const p = arrived(time, span);
  // The draft fades in and is painted over at the same pace.
  stage.faded(p * (1 - p), () => {
    stage.text(draft, x + CAPTION.x, foot + CAPTION.name, NAME_STYLE);
    stage.text(value, x + CAPTION.x, foot + CAPTION.value, { ...VALUE_STYLE, color: NAME });
  });
  caption(stage, time, name, x + CAPTION.x, foot + CAPTION.name, from[1], per[0]);
  caption(stage, time, value, x + CAPTION.x, foot + CAPTION.value, from[2], per[1], VALUE_STYLE);
}

/** A white head with the style's name, face and size over a grey foot with a sample. */
interface TypeCard {
  x: number;
  width: number;
  /** Outlined, with four round corners; otherwise only the head is round. */
  outlined: boolean;
  from: number;
  texts: ReadonlyArray<readonly [text: string, x: number, y: number, size: number, from: number, per: number]>;
  sample: { font: FontName; x: number; y: number; size: number; from: number };
}

const HEAD = { y: 20.7, height: 69.9, card: 168.3, radius: 10.5, drop: 17 };
const TYPE_CARDS: readonly TypeCard[] = [
  {
    x: 20.3, width: 247.2, outlined: false, from: 973.8,
    texts: [["H1", 33.9, 48.6, 16.7, 984.7, 4.3], ["Uncut Sans", 33.6, 72.6, 16, 990, 1.2], ["34PX", 209.5, 72.6, 16.7, 1006.1, 3.25]],
    sample: { font: "serif", x: 110.9, y: 156.9, size: 45.9, from: 1021.9 },
  },
  {
    x: 283.9, width: 246, outlined: true, from: 986.3,
    texts: [["Body", 296.7, 48.6, 16.7, 1001.2, 3.3], ["Inter", 296.4, 72.5, 16.1, 1006.9, 2.64], ["16PX", 476.6, 72.2, 16.5, 1024, 3.5]],
    sample: { font: "interMedium", x: 376.6, y: 155.3, size: 41, from: 1038.9 },
  },
];

const SAMPLE = { per: 5.75, take: 10, color: "#333333" };

export function drawTypography(stage: Stage, time: number): void {
  for (const { x, width, outlined, from, texts, sample } of TYPE_CARDS) {
    const { y, height, card, radius } = HEAD;
    const foot = outlined ? radius : 0;
    const shape = roundRect(x, y, width, card, [radius, radius, foot, foot]);
    appear(stage, time, 0, 0, { span: [from, CARD_TAKE], way: [0, HEAD.drop] }, () => {
      stage.fill(shape, C.white);
      stage.fill(roundRect(x, y + height, width, card - height, [0, 0, foot, foot]), "#f4f4f4");
      if (outlined) stage.stroke(shape, HAIRLINE.width, HAIRLINE.color);
    });
    for (const [text, left, baseline, size, start, per] of texts) {
      write(stage, time, { text, x: left, y: baseline, from: start, per, style: { ...NAME_STYLE, size, tracking: 0.01 } });
    }
    const { font, size } = sample;
    const { per, take, color } = SAMPLE;
    write(stage, time, { text: "AG", x: sample.x, y: sample.y, from: sample.from, per, take, style: { font, size, color } });
  }
}
