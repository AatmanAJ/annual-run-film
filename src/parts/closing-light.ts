/**
 * The light of the closing shots. The brand gradient fills the screen and drifts to rest behind the tagline;
 * then the mark is cut out of it, and the light inside the mark turns from pink and white to four clear colours.
 */
import { drawMesh, mesh, type Mesh } from "../engine/mesh.ts";
import type { Stage } from "../engine/stage.ts";

/** Over the whole screen, one after the other: from the swatch that has just been flown into to rest, and then two on the way into the mark. */
export const SCREEN_LIGHT: readonly Mesh[] = [
  mesh([
    "fae2eb fce6eb fceaef fceeef fdf3f3 fef8f6 fffbfa fffdff fffbfa fff7f5 feefea fee6de fddcd0",
    "f9dde7 fbe2ea fce6eb fdebee fdeeef fef4f5 fff8f7 fff9f8 fff7f5 fef1ee fee9e3 fdded4 fed4c4",
    "f9d8e5 fadce6 fbe1e8 fce6ea fdebed fdeeee fef1f0 fef1f0 feefec fee9e4 fde0d6 fed5c6 fecab6",
    "f6d1e2 f8d6e3 f9dae4 fbdee5 fce3e6 fee7e7 fee9e7 fee9e5 fee5df fdded5 fed5c6 fec9b5 fdbda2",
    "f5cae0 f6cee0 f7d3e0 f9d7e0 fadade fbddde fcdfdd fddcd7 fcd9d0 fdd2c4 fdc7b4 fdba9e feae8a",
    "f3c2de f4c6dd f6cadc f7ceda f9d1d8 fad3d5 fbd3d1 fbd1ca fcccc0 fcc4b1 fdb89d fdab86 fd9e71",
    "f1badd f2bddc f4c2d9 f5c5d6 f7c8d2 f8c9cd f9c8c6 fbc6bd fbbfaf fbb69e fca987 fd9b6f fd8f57",
    "edb1dd f0b5db f2b9d7 f3bcd3 f5bfcd f7bfc5 f8bebc f9bbb0 fab3a0 fba98c fc9c74 fd8e59 fd8141",
    "ebaade edacdb efb1d7 f1b4d0 f4b7c9 f5b7c0 f7b6b4 f8b1a6 faaa94 fb9f7e fc9264 fd8449 fd7730",
  ]), mesh([
    "fae2ec fbe6ec fceaef fdeff2 fef4f5 fef9f8 fffcfe fffeff fefdfe fff9f8 fef2ef feeae4 fee1d8",
    "f9dee9 fae2eb fbe7ec fdecf0 fdf1f2 fef6f6 fffaf9 fffcfc fffafa fff5f4 feeeea fee5dd fedbcf",
    "f8d8e7 f9dde8 fbe2ea fce7ec fdecef fef1f2 fef5f5 fff6f5 fff5f3 feefec fee8e1 feddd2 fed3c3",
    "f6d2e5 f8d6e5 fadce7 fbe1e8 fce6ea fdebed fdeded feefed feece9 fee7e1 feded4 fed3c4 fec8b3",
    "f5cbe3 f6cfe2 f8d5e3 f9dae3 fadee4 fce2e4 fde5e3 fde4e1 fde2dc fddbd2 fdd2c4 fdc6b1 fdbb9f",
    "f3c3e1 f4c7e0 f6ccdf f8d1df f9d5de fad9dc fbdad9 fcd9d5 fcd5cc fccec1 fdc4b1 fdb89b fcac88",
    "f0bae0 f2bfdf f4c3dd f6c8da f8ccd8 f9ced5 facfd0 fbcdc8 fbc8bd fcc1ae fcb69c fca985 fd9d6f",
    "edb1e0 efb5dd f1badb f3bed7 f6c2d3 f7c4cd f9c4c5 fac2bb fbbcad fbb39c fca887 fd9a6e fd8e58",
    "eba9e1 edadde eeb1da f1b6d5 f3b9ce f6bbc7 f7bbbd f9b8b1 fab1a0 fba88d fc9c75 fc8e5a fd8243",
  ]), mesh([
    "f9dfed fae5ee fbeaf1 fceff4 fdf4f6 fef8f9 fefbfc fffdfe fffcfd fef8f7 fef2f1 feece9 fde5df",
    "f8dbeb f9e1ed fbe7f0 fcedf3 fdf3f6 fef8f9 fefcfd fefefe fffdfe fef8f7 fef1ef fdeae5 fde2db",
    "f6d6ea f8dcec f9e2ee fbe9f1 fcf0f4 fef6f8 fefbfc fffdfe fffcfc fef7f5 feefec fde6e0 fdddd3",
    "f5cfe9 f6d5ea f8dcec fae4ee fcecf1 fdf2f5 fef7f9 fef9fa fef8f7 fef2f0 fee9e5 fddfd7 fdd5c9",
    "f2c7e7 f4cde8 f6d5e9 f8ddeb fae4ed fcebef fdf1f4 fdf3f1 fef0ef fdeae7 fde1da fdd6cb fccbba",
    "f0bde6 f2c4e7 f4cbe7 f6d3e7 f9dbe8 fae1e9 fbe6ea fce7e8 fce5e3 fcdfd9 fcd5cb fccab9 fcbfa7",
    "edb3e6 eeb9e6 f1c0e5 f3c8e4 f6cfe3 f8d6e2 f9dae0 fbdbdc fbd8d4 fbd1c8 fcc7b7 fcbba3 fcb090",
    "e9a9e7 ebade6 edb4e4 f0bce1 f3c4de f6cadb f8cdd6 f9cecf facac5 fac2b5 fbb8a1 fbab8b fca076",
    "e69fe9 e7a3e7 eaa9e4 edb1e0 f0b8db f3bed5 f6c2cd f8c1c3 f9bdb5 fab5a3 faa98c fb9c73 fc905d",
  ]), mesh([
    "f8deed f9e3ee fbe9f2 fceff4 fdf3f7 fff8f9 fffafc fefcfd fffafb fef8f7 fef2f2 fdecea fde7e4",
    "f7daeb f9dfee fae6f0 fcedf3 fdf2f6 fef8f9 fefcfd fffefe fffcfe fef8f8 fef2f0 fdebe8 fde4de",
    "f6d4ea f8daec f9e2ef fbe9f2 fcf0f5 fef6f8 fefbfc fefefe fefcfd fef7f6 fdf0ee fde8e3 fde0d8",
    "f4cde9 f6d4ea f8dbed fae4ef fcecf2 fdf3f6 fef9fa fefbfd fefafa fef4f3 fdece9 fde3dd fddad0",
    "f2c5e9 f3cbe9 f6d3eb f8dced fae5ef fdeef4 fdf3f6 fef5f5 fef4f4 feeeed fde5e0 fddbd3 fcd1c4",
    "efbbe8 f1c2e8 f3cae9 f6d3e9 f8dceb fae4ed fceaef fcedef fdebea fde5e2 fcdcd5 fcd1c4 fcc6b5",
    "ecb1e8 edb6e7 f0bee7 f3c7e7 f5d1e6 f8d9e7 fadfe6 fbe1e4 fcdfde fcd8d3 fccfc4 fcc4b2 fcb9a0",
    "e8a6ea eaaae8 ecb1e7 efbbe5 f2c4e2 f5cce0 f8d1dd f9d3d8 fad1cf fbcac1 fbc0af fbb59b fca987",
    "e59ceb e69fea e8a6e7 ecaee3 efb8e0 f3c0db f5c5d4 f7c6cc f9c3c0 fabcaf fbb29a fba583 fc9a6e",
  ]), mesh([
    "f6d3e7 f8daea f9e0ec fbe8ef fceef3 fdf5f7 fef8f9 fffbfd fff9fb fff7f6 fef1f1 fdebe9 fde6e2",
    "f5d0e7 f7d7e9 f9deec fae6f0 fceef4 fef6f8 fffbfd fffefe fffcfe fef8f8 fef2f1 fdeae7 fde4df",
    "f4cbe6 f6d3e9 f8dbec fae5ef fceef4 fef6f8 fefbfc fefefe fefcfd fef7f7 fef0ef fde8e4 fde0d9",
    "f2c5e6 f4cde8 f6d6ea f9e0ee fbeaf2 fdf3f7 fef9fa fefbfd fefafb fef5f4 fdedea fde3de fddad1",
    "f0bee6 f2c5e7 f5cee9 f7d9eb fae4ef fceef3 fdf4f6 fef6f7 fef4f5 fdefee fde6e2 fddcd4 fcd2c6",
    "eeb6e7 efbce7 f2c5e7 f5cfe9 f8daeb fae4ed fceaef fcedef fdebeb fde6e3 fcddd6 fcd2c6 fcc7b6",
    "eaace7 ecb2e7 efbae6 f2c4e6 f5cee6 f8d8e7 fadee7 fbe1e5 fcdfdf fcd9d5 fcd0c6 fcc5b4 fcbaa2",
    "e7a3e9 e8a7e8 ebaee6 eeb7e4 f2c1e2 f5cae0 f7d0dd f9d2d8 fad1d0 fbcbc3 fbc1b2 fbb69e fbab8b",
    "e49aeb e69dea e7a3e7 ebace4 efb6e0 f2beda f5c3d4 f7c5cd f9c3c1 fabcb1 fab39d fba787 fc9c72",
  ]), mesh([
    "f6d2e8 f7d7e8 f9ddec fae5ef fcecf3 fdf2f7 fdf6fa fdf8fa fcf6f9 fcf3f5 fcedef fce8e8 fde3e1",
    "f7d0e8 f7d3e8 f8dbeb fae4ef fcecf4 fdf3f7 fcf8fb fbfafc fcf8fb fcf4f6 fcedef fce6e6 fbe1de",
    "f9d5eb f5d0e8 f8d8eb fbe1ef fbeaf3 fdf3f8 fbf8fb fafcfe faf9fb fcf4f6 fceced fce4e2 fadfdc",
    "f9d7ee f5cde9 f7d2ea fadced fbe8f2 fff3f7 faf8fb f7fbfc faf7f9 fcf1f3 fce8e8 fce0dd f9dcd8",
    "f5caeb f3c4e8 f5cbe8 f8d5eb fae1ef fdebf6 fdeff2 faf2f2 fcf0f1 fcebeb fce2e0 fbd9d3 f9d5d1",
    "f0bee8 f0bbe6 f3c1e7 f6cce9 f9d7eb fadff0 fce4ea fde7e7 fde6e5 fde1e0 fcd8d4 fbcfc6 f8cec6",
    "ebb6e7 edb1e6 f0b7e6 f3c0e6 f6cbe6 f9d3e6 fad9e3 fbdbdf fcdada fcd4d1 fcccc4 fac3b4 f7c5b8",
    "e8ade7 eaa6e7 ecace6 efb4e3 f3bee2 f6c6df f8ccda faced5 fbcccc fbc6c1 fbbeb1 fbb4a0 f7b79f",
    "eaa5eb e69ce8 e9a1e6 eca9e3 f0b2df f3bbd9 f6c0d3 f8c2ca f9bfbf fab9b0 fbb09e fba588 f8a280",
  ]), mesh([
    "f2d1df f6d8e7 f9dceb fbe3ef fbeaf3 fbf0f6 fbf3f9 faf6f9 fbf4f8 fbf0f4 fcecee fce5e6 fbe0de",
    "f3ccdf f6d3e6 f9daeb fbe1ef fceaf3 fcf1f8 faf6fb f9f7fc faf6fa fbf1f5 fbecee fbe5e5 fadfdc",
    "f4c8e0 f8d1e5 f8d6ea fadfee fce9f3 fcf2f8 f9f7fb f6fafd f8f6fb fbf1f5 fbeaeb fae4e3 f9ddd9",
    "f4c4e2 f5cbe6 f7d2ea fadaed fce5f2 fff2f5 f7f7fc f1fafd f8f5f8 fbeff1 fae6e7 f9e0dd f7d8d3",
    "f5c2e6 f4c5e6 f5cbe8 f8d4eb fbdeef fde9f8 fdecef f8efec fbeeef fce8e9 fbe0de f7d9d4 f4d3ca",
    "f6c3eb f4c1e8 f2c1e6 f6cae9 f9d4ea f9dcf1 fde0e6 fde5e2 fde3e2 fcdedd fbd6d3 f6d2ca f1cfc1",
    "f9c8f3 f5bfec efb7e5 f4bfe5 f6c8e6 f9d0e7 fad6e1 fbd8db fcd6d7 fcd1cf facac3 f4cbbd eeccb7",
    "fbcdfb f5bff1 edade6 f0b3e3 f4bce1 f6c4de f8c9d8 facbd2 fbc9ca fbc4bf fabdb1 f3c4b1 ecc9ae",
    "fdcfff f3b9f4 eaa5e6 eca8e1 f0b1de f3b8d8 f5bed1 f8bfc9 f9bdbe fab7af f8b1a0 f2bba2 eac7a4",
  ]),
];

/** Inside the mark, on the square around it, one after the other. */
export const MARK_LIGHT: readonly Mesh[] = [
  mesh([
    "fce0ee fbe5f0 fbeaf5 fbeff9 fbf2f8 faf3f9 f9f3fa f9eff6 faeeed",
    "f9deed fbe4f1 fbebf5 fbf0f7 f8f4fa f7f5fc f7f4fa f9f1f7 f9edf1",
    "f9dbec fbe2f0 fcebf5 fbf1f8 f7f5fb f3f7fe f5f5fc f8f1f7 f9edf0",
    "f7d6eb fadeef fce8f3 fff1f6 f4f5fc eff7fc f3f4fa f8eff3 f9eaef",
    "f4cfe5 f9d7ec fbe0f1 fee6f8 fce9eb faeadf f9eced fbe9eb fae4e9",
    "f4c6e2 f7cdea fad3ec fadaf2 fddde2 fde1dc fee0df fddddd fbdbdb",
    "f2bbe2 f5c2e5 f7c8e6 facfe6 fad2df fbd5d8 fcd4d5 fcd1d1 fbcfcb",
    "eeafe3 f1b6e1 f5bde0 f7c3dc f8c7d6 fac8d1 fac7ca fac5c3 fbc1b8",
    "e9a4e2 ecacde f0b2db f1b8d6 f3bccf f6bec9 f8bdc0 f9bab5 fbb6a8",
  ]), mesh([
    "fbe7f3 fbebf6 f8edf7 f5f0f9 f2f3fd ecf3fe e9f1fd edf1fc eff1f8",
    "fbe7f3 fbecf6 fbf0f8 f8f1f9 f0f2fc eaf4fd eaf5fe eaf4ff eff1fb",
    "fce4f2 fdecf6 fdf2f8 fbf3f9 f0f2fc e8f4fd e8f4fc e8f3fd ecf0fc",
    "f9e1f0 fde9f4 fdf3f7 fff0f6 f1eef9 e7f1f9 e5f3fd e8f0fb ecebf4",
    "f8ddef fce1f2 fde5f4 fde3f0 fee2e3 fae5de f4e8e9 f4e7e9 f0e7e7",
    "f9d5ee fad6f1 f9d8f3 fcdaf1 fddbd8 fddace ffddd4 fddfd8 f7e0dc",
    "f9ceee f9d0ef f7d4ef fbd4f0 fdd6d9 fdd8d1 fdd9d3 fddad5 fcdad4",
    "f8c7ea f9caeb faccec fbcee7 fad1da fcd3d4 fdd4d2 fcd4d2 fdd5d2",
    "f6c0e2 f5c5e0 f7c9e2 f9ccdb f9ccd5 f8cccf faced0 f9cfcf fbd0cf",
  ]), mesh([
    "fff5f7 fdf2f9 f7f3fa f2effa e9effc e2eff9 e1f0fb dff1fc e3f5fc",
    "fdf2f8 fdf4f9 fcf3f9 f4eff8 e8eefc e4f0fb dff0fd def0fc e0f1fc",
    "fcf2f9 fef5f8 fcf3f8 f9edf6 e9eaf7 e0eefb e0effa e0effb def0fd",
    "fcedf5 fdf0f6 fdecf5 fbe7f1 f5e4ed e6e8f2 dcedfa dbeefb e6ecf3",
    "fbe4f1 fde3f4 fde1f0 fbdde5 fddad9 fbddd7 f9ded7 f3e1e0 e9e6eb",
    "f9dbf1 fcd7f5 fed8f0 fdd7e0 fed7d3 fed6c9 fed6c7 fed8c9 f4dfd8",
    "f9d3f4 f8d3f4 fcd2f3 fdd3e0 fdd4cd fed2c3 fdd2c0 fcd4c5 fbd8c8",
    "f9cdf9 f5d2f2 facff4 fdcfe4 fcd1cf fdd0c4 fdd0c1 ffd2c4 fbd4c8",
    "f7cafb f9cdf4 fbcdf1 fdcce9 f9ced5 f9cfc9 fdd1c6 fed2cc fdd2cc",
  ]), mesh([
    "faf8f9 fdf3f9 f5eef8 eaebf7 e0ebff d6eeff d1efff d2ecfd cbeafa",
    "fef6fa fef4f9 faeef8 f0e7f4 e0e6f8 d6ebfc d4ebfc d2ecfd d2ecfb",
    "fef4f8 fef0f7 fbeaf4 f6e5f1 e9e2f1 d8e6f9 d1eafc d1ebfc d2ebfc",
    "fce9f1 fee7f3 fee0ee f9dbe8 f5dae0 e9dde5 dde2ef d2e6f8 d4e5f1",
    "fcdbef fddcef fed8e9 fed2db fed0cc fbd4cb fed2c5 f7d4ca e2d9dc",
    "fbcff1 fdd1ef fed0e4 fdcdd3 fdcfc7 fecdbd fdccb9 fdccb8 f1ccc1",
    "fdc9f7 fccaf1 fccbe4 fdcad0 fecbc0 fec9b6 fdc7ae fec8b0 f6c9af",
    "fac7ff fcc5f6 fdc7e8 fec7d0 fdc8be fec6b0 fec5ab fdc4aa f6c7a5",
    "fac2ff ffc2ff fec5ea fbc5d1 fdc4bc fec5b1 ffc5af fec4ab f9c3a1",
  ]), mesh([
    "faf4f9 faeaf7 eee3f9 daddf7 ccdefc c1e3fe b9e3fd b1e4ff b1e4ff",
    "ffeef9 fae6f5 f3dff1 e8daef d4d5ee bfdbfb b4e1ff b4e2fd b1e4ff",
    "fbe5f2 fcddef f6d6e8 f1d2e3 e4d1e1 d1d1e6 bbd9f5 afe0ff b3e0fb",
    "fad9ef fed0e7 fdc8dd f8c5cf f3c1c7 efc8c8 e1c8cc cdcfdc b7d5eb",
    "fecded fec5e1 febfd2 fdb9bf ffb6b2 fdbaa9 feb8a1 fbb9a0 dfc1b4",
    "ffbfec fdbadc feb7cb feb3b6 feb5a8 ffb49c fdb393 feb28f f9b38b",
    "fdb1ef fdb1dc fdb0c6 feaeaf feb09f fdae90 ffab84 feaa80 ffab79",
    "fba8f1 fda9e0 fcaac7 fdaaab fdab99 fda887 fea57c fea375 ffa472",
    "fca0fa fda3e4 fca5ca fea6aa fea594 ffa581 ffa276 ff9f70 ff9b6a",
  ]),
];

/** Fills a rectangle with one light of a series; 1.25 is a quarter of the way from the second to the third. */
export function drawLight(stage: Stage, series: readonly Mesh[], at: number, x: number, y: number, w: number, h: number): void {
  const first = Math.min(Math.floor(at), series.length - 1);
  drawMesh(stage, series[first], x, y, w, h);
  if (at > first) drawMesh(stage, series[first + 1], x, y, w, h, at - first);
}
