/** The night map of the city's middle as a picture, painted once. Two screens show it, at two sizes. */
import { polygon, polyline, rect, softened } from "../engine/shape.ts";
import type { Picture, Stage } from "../engine/stage.ts";
import { AVENUES, BOULEVARDS, CANALS, FIELDS, GREENWAY, LANES, PARKS, SHOPS, STREETS, WATER } from "./city-map-lines.ts";
import { pointsOf } from "./curve.ts";

/** The part of the plane the picture covers. */
const EXTENT = { x: -116, y: 0, width: 624, height: 848 } as const;
const DETAIL = 2;

const LAND = "#1e283b";
/** Areas from the bottom up, with how much their corners are rounded. */
const AREAS = [
  [SHOPS, "#29283c", 6], [FIELDS, "#263036", 4], [PARKS, "#2d393f", 3], [WATER, "#0c152c", 3],
] as const;
/** Lines from the bottom up: width and colour. */
const LINES = [
  [CANALS, 4.4, "#0c152c"], [GREENWAY, 6.5, "#333c4e"], [LANES, 1.25, "#3d475a"], [STREETS, 2.3, "#4b5569"], [AVENUES, 3.5, "#566074"],
  [BOULEVARDS, 5.4, "#5b657a"],
] as const;

function paint(stage: Stage): void {
  stage.fill(rect(EXTENT.x, EXTENT.y, EXTENT.width, EXTENT.height), LAND);
  for (const [areas, color, corner] of AREAS) for (const area of areas) stage.fill(softened(polygon(pointsOf(area)), corner), color);
  for (const [lines, width, color] of LINES) {
    for (const line of lines) stage.stroke(polyline(pointsOf(line)), width, color, { cap: "round", join: "round" });
  }
}

let picture: Picture | undefined;

/** Lays the map down in its own units; whoever calls it clips it. */
export function drawCityMap(stage: Stage): void {
  const { x, y, width, height } = EXTENT;
  picture ??= stage.picture(width * DETAIL, height * DETAIL, (sheet) => sheet.at(-x * DETAIL, -y * DETAIL, DETAIL, () => paint(sheet)));
  stage.image(picture, x, y, width, height);
}
