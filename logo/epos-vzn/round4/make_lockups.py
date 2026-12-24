#!/usr/bin/env python3
"""Place each tile between EPOS and VZN, the lockup the brief asked for."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent
ROUND2 = ROOT.parent / "round2"

import importlib.util

spec = importlib.util.spec_from_file_location("lockups", ROUND2 / "make_lockups.py")
lockups = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lockups)

TILES = [
    ("a2", ROOT.parent / "round3" / "a2-soft-tip-tile.svg"),
    ("a5", ROOT.parent / "round3" / "a5-heavy-tile.svg"),
    ("a6", ROOT.parent / "round3" / "a6-filled-head-tile.svg"),
    ("p2", ROOT / "p2-bar-pin-tile.svg"),
    ("p5", ROOT / "p5-open-path-tile.svg"),
    ("p4", ROOT / "p4-chevron-pin-tile.svg"),
]


def tile_inner(path: Path, key: str) -> str:
    src = path.read_text(encoding="utf-8")
    inner = src.split(">", 1)[1].rsplit("</svg>", 1)[0]
    return inner.replace('id="tile"', f'id="tile-{key}"').replace("url(#tile)", f"url(#tile-{key})")


def main() -> None:
    for key, tile in TILES:
        inner = tile_inner(tile, key)
        left, left_end = lockups.wordmark("EPOS", 24, 88, 1.05, "#FFFFFF")
        icon = 132
        icon_x = left_end + 20
        right, right_end = lockups.wordmark("VZN", icon_x + icon + 20, 88, 1.05, "#FFFFFF")
        width = int(right_end + 24)
        svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 256" width="{width}" height="256" role="img" aria-labelledby="title">
  <title id="title">EPOS VZN {key}, mark between the words</title>
  <rect width="{width}" height="256" fill="#111111"/>
  {left}
  <g transform="translate({icon_x:.2f} 62) scale({icon / 512:.6f})">
    {inner}
  </g>
  {right}
</svg>
"""
        (ROOT / f"{key}-between.svg").write_text(svg, encoding="utf-8")
        print(key, width)


if __name__ == "__main__":
    main()
