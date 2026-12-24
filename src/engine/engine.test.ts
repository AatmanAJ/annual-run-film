import assert from "node:assert/strict";
import { test } from "node:test";
import { Camera } from "./camera.ts";
import { bezier } from "./ease.ts";
import { multiply, onPlane, SCREEN, toScreen } from "./geometry.ts";
import { blendMesh, mesh } from "./mesh.ts";
import { openStage } from "./node.ts";
import { seeded } from "./random.ts";
import { bounds, ellipse, placed, svg } from "./shape.ts";
import { exposed } from "./shutter.ts";
import { hold, sample } from "./track.ts";

test("tracks interpolate between keys and hold outside them", () => {
  const keys = [[10, 0], [20, 5], [21, 100]] as const;
  assert.equal(sample(keys, 0), 0);
  assert.equal(sample(keys, 15), 2.5);
  assert.equal(sample(keys, 99), 100);
  assert.equal(hold([[0, "red"], [12, "green"]], 11), "red");
  assert.equal(hold([[0, "red"], [12, "green"]], 12), "green");
});

test("a nested plane maps its own units", () => {
  const inner = multiply(SCREEN, [2, 0, 100, 0, 2, 50, 0, 0, 1]);
  assert.deepEqual(toScreen(inner, 10, 10), [120, 70]);
  assert.equal(onPlane(inner, 0, 0)[2], 1);
});

test("a camera puts the origin where the pose says, and a tilt brings the top edge nearer or further", () => {
  const camera = new Camera({ yaw: 0, pitch: 30, roll: 0, x: 700, y: 300, zoom: 2, lens: 1 / 2000 });
  const page = camera.plane([0, 0, 0], [1, 0, 0], [0, 1, 0]);
  const [x, y] = toScreen(page, 0, 0);
  assert.ok(Math.abs(x - 700) < 1e-9 && Math.abs(y - 300) < 1e-9);
  const width = (row: number) => toScreen(page, 100, row)[0] - toScreen(page, -100, row)[0];
  assert.notEqual(Math.sign(width(-100) - width(0)), Math.sign(width(100) - width(0)));
});

test("SVG paths read relative commands, mirrored handles and packed arc flags", () => {
  assert.deepEqual(svg("m10 10h5v5z"), [["M", 10, 10], ["L", 15, 10], ["L", 15, 15], ["Z"]]);
  assert.deepEqual(svg("M0 0C0 5 5 5 5 0s5-5 5 0").at(-1), ["C", 5, -5, 10, -5, 10, 0]);
  const [left, top, right, bottom] = bounds(svg("M0 5a5 5 0 1110 0"));
  assert.ok(left > -1 && top > -1 && right < 11 && bottom <= 5, "half a circle, bulging upwards");
});

test("shapes move and scale as wholes", () => {
  assert.deepEqual(bounds(placed(ellipse(0, 0, 10), 100, 50, 2, 1)), [80, 40, 120, 60]);
});

test("an ease starts at nought, ends at one and leans the way its handles do", () => {
  const ease = bezier(0.75, 0, 0.14, 1);
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
  assert.ok(ease(0.2) < 0.05);
  assert.ok(ease(0.6) > 0.8);
});

test("meshes blend point by point", () => {
  const halfway = blendMesh(mesh(["000000 ffffff", "000000 ffffff"]), mesh(["ff0000 ff0000", "ff0000 ff0000"]), 0.5);
  assert.deepEqual(halfway.values.slice(0, 6), [127.5, 0, 0, 255, 127.5, 127.5]);
});

test("an open shutter averages what passes in front of it", () => {
  const { canvas, stage } = openStage(0.01);
  let instant = 0;
  exposed(stage, 0, 4, () => stage.background(instant++ < 3 ? "#ffffff" : "#000000"));
  assert.deepEqual([...canvas.getContext("2d").getImageData(3, 3, 1, 1).data], [191, 191, 191, 255]);
});

test("seeded noise repeats", () => {
  const [a, b] = [seeded(7), seeded(7)];
  assert.deepEqual(Array.from({ length: 5 }, a), Array.from({ length: 5 }, b));
});
