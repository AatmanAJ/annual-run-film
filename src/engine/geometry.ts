/**
 * Projective geometry for flat graphics.
 *
 * Every surface in the film (the page, a tilted panel, a turned pointer) is a plane with its
 * own (x, y) coordinates. A `Plane` is the 3x3 homography that takes those coordinates to
 * homogeneous screen coordinates, so the same drawing code works flat or in perspective.
 */
export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];
/** Row-major 3x3. */
export type Plane = readonly [number, number, number, number, number, number, number, number, number];

export const SCREEN: Plane = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/** Homogeneous screen position (X, Y, W) of a point on a plane. */
export const onPlane = (m: Plane, x: number, y: number): Vec3 => [
  m[0] * x + m[1] * y + m[2],
  m[3] * x + m[4] * y + m[5],
  m[6] * x + m[7] * y + m[8],
];

export const toScreen = (m: Plane, x: number, y: number): Vec2 => {
  const [X, Y, W] = onPlane(m, x, y);
  return [X / W, Y / W];
};

export function multiply(a: Plane, b: Plane): Plane {
  const out = new Array<number>(9);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      out[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6];
  return out as unknown as Plane;
}
