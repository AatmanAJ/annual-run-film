/** The pastel light that lies over the canvas in the first seconds of the row of phones, and thins out as the camera falls back. */
import { progress } from "../engine/ease.ts";
import { blendMesh, drawMesh, mesh, type Mesh } from "../engine/mesh.ts";
import { WIDTH, type Stage } from "../engine/stage.ts";

const HEIGHT = 800;
/** Its colours at three film frames. */
const STAGES: ReadonlyArray<readonly [frame: number, colors: Mesh]> = [
  [296, mesh([
    "f1e2f1 edddef e7dcec e3ddec e1deeb e5e0ec ede2ee f4e5f0 f4eaf3",
    "f3e7f2 eee3f2 e7e1f0 e8e2ef e7e4f0 ebe5ef efe8f0 f4eaf3 f7edf4",
    "f5ebf4 efe8f2 eae4f1 ece9f2 edeaf4 eeebf3 f1edf3 f5eef4 f6f1f6",
    "f6eff5 f4ecf5 f2edf5 f1eef5 f0eff4 f3f0f5 f6f1f6 f7f2f5 f8f3f7",
    "f7f2f8 f6f1f6 f5f1f6 f5f2f8 f3f2f8 f5f2f8 f6f4f7 f7f5f8 f7f5f8",
    "f9f1fa f7f2fa f7f2fa f6f0f9 f6f0f9 f7f1f9 f7f2fa f8f3f9 faf4fa",
    "f7f0f9 f6f1f9 f6f1f8 f5f0f8 f5f0f8 f6f1f8 f6f2f9 f7f2f8 f8f3f9",
    "f9f6f9 f9f6f9 f8f6f9 f8f5f9 f8f5f9 f8f6f9 f8f6f9 f9f6f9 f9f7fa",
    "fafafa fafafa fafafa fafafa fafafa fafafa fafafa fafafa fafafa",
  ])],
  [318, mesh([
    "f5e4f1 f0dcef ebd9ed e6dbed e5dcee eadded efdfee f3e4f0 f7edf4",
    "f5e9f3 f3e2f1 eedff0 e9deef eae1f1 ede2f0 f1e4f0 f5e9f3 f6eff5",
    "f7edf4 f4e8f4 f0e3f3 ece4f3 ede5f2 f0e6f1 f1e7f0 f6edf4 f7f2f5",
    "f9f1f8 f5ebf5 f1e5f3 eee4f2 eee5f2 f0e6f1 f2e9f2 f6eff5 f9f4f8",
    "f9f4f8 f7f0f7 f3eaf4 f0e6f3 f0e6f2 f1e8f2 f4ebf4 f8f3f7 faf7fa",
    "faf7fa f9f4f8 f5edf6 f2e9f4 f1e8f3 f2eaf3 f5eef5 f8f4f8 f9f6f9",
    "faf7fa f9f5f9 f6f0f7 f4ebf5 f3eaf4 f3ebf4 f5eef5 f7f2f7 f8f5f8",
    "faf9fa faf8fa f9f6f9 f8f4f8 f7f3f8 f7f4f8 f8f5f8 f9f7f9 faf8fa",
    "fafafa fafafa fafafa fafafa fafafa fafafa fafafa fafafa fafafa",
  ])],
  [334, mesh([
    "f5e6f2 f1dbed ecd7ec e6d9ec e3daea e6dbeb eddeec f1e2ef f6ecf3",
    "f8eaf4 f3e2f1 eedfef e9deee e7dfec ebe1ef f0e3ef f4e8f2 f6eff5",
    "f7edf4 f4e8f4 f2e5f1 ece4ef ede2ee f1e4ef f1e7f0 f6edf4 f7f2f5",
    "f9f1f8 f7edf4 f3e8f2 efe5f0 efe4f0 f2e8f1 f6ecf3 f7f1f6 f9f4f8",
    "f7f2f6 f7f2f7 f5eef5 f2e9f2 f2e8f2 f5ecf4 f8f0f6 f9f4f8 faf7fa",
    "f8f5f8 f7f5f8 f7f2f7 f4edf4 f3ebf3 f5edf4 f7eff6 f8f2f7 f8f4f8",
    "f9f7f9 faf7fa f8f4f8 f5eff5 f4ecf4 f5ecf4 f6eef5 f6eff6 f7f2f7",
    "faf9fa faf9fa f9f7f9 f8f5f8 f7f3f7 f7f4f7 f8f5f8 f9f6f9 f9f7f9",
    "fafafa fafafa fafafa fafafa fafafa fafafa fafafa fafafa fafafa",
  ])],
];

export function drawHaze(stage: Stage, time: number, alpha: number): void {
  if (alpha <= 0) return;
  const [[a, first], [b, second], [c, third]] = STAGES;
  const colors = blendMesh(blendMesh(first, second, progress(time, a, b)), third, progress(time, b, c));
  drawMesh(stage, colors, 0, 0, WIDTH, HEIGHT, alpha);
}
