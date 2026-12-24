/** The brand gradient of the design system: a colour token on its board, until the camera dives into it and it fills the screen. */
import { drawMesh, mesh } from "../engine/mesh.ts";
import type { Stage } from "../engine/stage.ts";

/** As it stands in the token's swatch. */
const BRAND_SWATCH = mesh([
  "fef6fd fffcfd fefeff fffdfe fdf7f6 fff0ef fce9e8",
  "fdf6fa fffcfd fffefe fffcfd fff6f6 ffefee ffe9e7",
  "fdf2f7 fff7f9 fffafb fffbf9 fff8f5 fef1ed fde8e4",
  "fcecf1 fff1f5 fff7f7 fefdfd fffbfb fff3ef fbe5e2",
  "fbe5eb fcebef fff5f3 fffcfd fffcfb ffede8 feded4",
  "f8dae6 fce1e8 feecee fef2f2 fff1ee ffdfd6 fdcabb",
  "f7c9e1 f9d1e0 fcdce0 fddcdd fdd7ce fec1aa fdaa86",
  "f1b7dd f4bfd9 f9c4d2 f9c5c4 fdb7a5 fda078 fd894f",
  "e9a4e1 eeaad7 f3b1c8 f6b0b0 faa28b fd8955 ff712b",
  "e394ea e99cdb eea1c7 f4a1a5 f99478 fd7f46 fe6b1c",
  "e18deb e194e1 ea9ac5 f19aa6 f78e73 fa7d45 fb6f28",
]);

export const drawBrandGradient = (stage: Stage, x: number, y: number, width: number, height: number): void =>
  drawMesh(stage, BRAND_SWATCH, x, y, width, height);
