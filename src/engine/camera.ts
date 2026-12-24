import type { Plane, Vec3 } from "./geometry.ts";

/** Rows of a 3x3 rotation matrix. */
type Rotation = readonly [Vec3, Vec3, Vec3];

const DEG = Math.PI / 180;
/** Where the lens points: the middle of the frame. */
const CENTRE_X = 960;
const CENTRE_Y = 540;

/** Intrinsic yaw (about y), pitch (about x), then roll (about z), in degrees. */
function euler(yaw: number, pitch: number, roll: number): Rotation {
  const [cy, sy] = [Math.cos(yaw * DEG), Math.sin(yaw * DEG)];
  const [cp, sp] = [Math.cos(pitch * DEG), Math.sin(pitch * DEG)];
  const [cr, sr] = [Math.cos(roll * DEG), Math.sin(roll * DEG)];
  return [
    [cr * cy + sr * sp * sy, -sr * cp, sr * sp * cy - cr * sy],
    [sr * cy - cr * sp * sy, cr * cp, -cr * sp * cy - sr * sy],
    [cp * sy, sp, cp * cy],
  ];
}

export interface Pose {
  yaw: number;
  pitch: number;
  roll: number;
  /** Where the world origin lands on screen, in pixels. */
  x: number;
  y: number;
  /** Pixels per world unit at the world origin. */
  zoom: number;
  /** One over the focal length in pixels, so zero is a view without perspective. */
  lens: number;
}

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * A pinhole camera parameterised by what is visible on screen rather than by where the lens
 * floats in space. That keeps poses easy to read, easy to interpolate, and well conditioned
 * when they are solved from footage.
 */
export class Camera {
  readonly #pose: Pose;
  readonly #rotation: Rotation;

  constructor(pose: Pose) {
    this.#pose = pose;
    this.#rotation = euler(pose.yaw, pose.pitch, pose.roll);
  }

  /** Homogeneous screen position; `point` is x right, y down, z away from the viewer. */
  #project(point: Vec3): Vec3 {
    const [r0, r1, r2] = this.#rotation;
    const { zoom, lens, x, y } = this.#pose;
    const w = 1 + zoom * lens * dot(r2, point);
    return [
      zoom * dot(r0, point) + (x - CENTRE_X) + CENTRE_X * w,
      zoom * dot(r1, point) + (y - CENTRE_Y) + CENTRE_Y * w,
      w,
    ];
  }

  /** The plane through `origin` spanned by `u` (its x axis) and `v` (its y axis). */
  plane(origin: Vec3, u: Vec3, v: Vec3): Plane {
    const o = this.#project(origin);
    const pu = this.#project([origin[0] + u[0], origin[1] + u[1], origin[2] + u[2]]);
    const pv = this.#project([origin[0] + v[0], origin[1] + v[1], origin[2] + v[2]]);
    return [
      pu[0] - o[0], pv[0] - o[0], o[0],
      pu[1] - o[1], pv[1] - o[1], o[1],
      pu[2] - o[2], pv[2] - o[2], o[2],
    ];
  }
}
