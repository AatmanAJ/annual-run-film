"""Builds the film's fonts: static, Latin-only subsets of open-licensed families, with their kerning.

    uv run --with fonttools tools/build_fonts.py

Sources are downloaded from the projects that publish them. The condensed face of ANNUAL RUN is not a font file: it is
drawn in `src/parts/poster.ts`.
"""
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = Path(__file__).resolve().parent.parent / "assets/fonts"
LATIN = "".join(map(chr, range(0x20, 0x7F))) + "×–—’−…€′″ßö"

INTER = "https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip"
UNCUT = "https://raw.githubusercontent.com/kaspernordkvist/uncut_sans/main/"
OVERUSED = "https://raw.githubusercontent.com/RandomMaerks/Overused-Grotesk/main/"
GOOGLE = "https://raw.githubusercontent.com/google/fonts/main/"

# Inter's text cut (optical size 14) and display cut (32): file name, optical size, weight.
INTER_CUTS = [
    ("Inter-Light", 14, 300), ("Inter-Regular", 14, 400), ("Inter-Medium", 14, 500), ("Inter-SemiBold", 14, 600),
    ("Inter-Bold", 14, 700),
    ("InterDisplay-Regular", 32, 400), ("InterDisplay-Medium", 32, 500), ("InterDisplay-SemiBold", 32, 600),
]


def fetch(url: str) -> bytes:
    with urlopen(url) as response:
        return response.read()


def save(font: TTFont, name: str, text: str = LATIN) -> None:
    subsetter = Subsetter(Options(layout_features=["kern"], notdef_outline=True, hinting=False))
    subsetter.populate(text=text)
    subsetter.subset(font)
    unwrap_kerning(font)
    font.save(OUT / name)


def unwrap_kerning(font: TTFont) -> None:
    """opentype.js reads pair adjustments, but not when they are wrapped in extension lookups."""
    for lookup in font["GPOS"].table.LookupList.Lookup:
        if lookup.LookupType == 9:
            lookup.LookupType = lookup.SubTable[0].ExtensionLookupType
            lookup.SubTable = [wrapped.ExtSubTable for wrapped in lookup.SubTable]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    with ZipFile(BytesIO(fetch(INTER))) as archive:
        variable = archive.read("InterVariable.ttf")
        (OUT / "OFL-Inter.txt").write_bytes(archive.read("LICENSE.txt"))
    for name, size, weight in INTER_CUTS:
        font = TTFont(BytesIO(variable), recalcTimestamp=False)
        save(instancer.instantiateVariableFont(font, {"opsz": size, "wght": weight}), f"{name}.ttf")

    (OUT / "OFL-UncutSans.txt").write_bytes(fetch(UNCUT + "LICENSE.txt"))
    for weight in ("Regular", "Medium", "Semibold"):
        save(TTFont(BytesIO(fetch(f"{UNCUT}Static/UncutSans-{weight}.otf")), recalcTimestamp=False), f"UncutSans-{weight}.otf")

    (OUT / "OFL-OverusedGrotesk.txt").write_bytes(fetch(OVERUSED + "LICENSE.txt"))
    save(TTFont(BytesIO(fetch(OVERUSED + "fonts/ttf/OverusedGrotesk-Regular.ttf")), recalcTimestamp=False), "OverusedGrotesk-Regular.ttf")

    (OUT / "OFL-NotoSans.txt").write_bytes(fetch(GOOGLE + "ofl/notosans/OFL.txt"))
    noto = TTFont(BytesIO(fetch(GOOGLE + "ofl/notosans/NotoSans%5Bwdth,wght%5D.ttf")), recalcTimestamp=False)
    save(instancer.instantiateVariableFont(noto, {"wght": 700, "wdth": 100}), "NotoSans-Bold.ttf", "CURENTS ")

    (OUT / "OFL-STIXTwoText.txt").write_bytes(fetch(GOOGLE + "ofl/stixtwotext/OFL.txt"))
    stix = TTFont(BytesIO(fetch(GOOGLE + "ofl/stixtwotext/STIXTwoText%5Bwght%5D.ttf")), recalcTimestamp=False)
    save(instancer.instantiateVariableFont(stix, {"wght": 400}), "STIXTwoText-Regular.ttf", "AG")


if __name__ == "__main__":
    main()
