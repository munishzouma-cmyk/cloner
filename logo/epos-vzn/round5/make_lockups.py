#!/usr/bin/env python3
"""Place each palindrome tile between EPOS and VZN."""

from pathlib import Path
import importlib.util

ROOT = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("lockups", ROOT.parent / "round2" / "make_lockups.py")
lockups = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lockups)

KEYS = [
    "m1-point-bars",
    "m2-centre-v",
    "m3-twin-chevron",
    "m4-hex-path",
    "m5-centre-pin",
    "m6-rank-bars",
]


def tile_inner(path: Path, key: str) -> str:
    src = path.read_text(encoding="utf-8")
    inner = src.split(">", 1)[1].rsplit("</svg>", 1)[0]
    return inner.replace('id="tile"', f'id="tile-{key}"').replace("url(#tile)", f"url(#tile-{key})")


def main() -> None:
    for key in KEYS:
        inner = tile_inner(ROOT / f"{key}-tile.svg", key)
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
