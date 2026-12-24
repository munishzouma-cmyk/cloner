#!/usr/bin/env python3
"""Heavy path with rounded chevron edges, in six colour treatments."""

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ROUND2 = ROOT.parent / "round2"

spec = importlib.util.spec_from_file_location("lockups", ROUND2 / "make_lockups.py")
lockups = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lockups)

# Chevron corners use a 16-unit radius. Bar ends stay capsules at radius 20.
CHEVRON = (
    "M120.94 58.92 A16 16 0 0 1 132.50 36.00 L153.93 36.00 "
    "A16 16 0 0 1 166.80 42.49 L222.97 118.49 A16 16 0 0 1 222.97 137.51 "
    "L166.80 213.51 A16 16 0 0 1 153.93 220.00 L132.50 220.00 "
    "A16 16 0 0 1 120.94 197.08 L164.97 137.51 A16 16 0 0 0 164.97 118.49 Z"
)
MARK = """  <path fill="{mark}" d=\"""" + CHEVRON + """\"/>
  <rect x="30" y="36" width="116" height="40" rx="20" fill="{mark}"/>
  <rect x="30" y="108" width="156" height="40" rx="20" fill="{mark}"/>
  <rect x="30" y="180" width="116" height="40" rx="20" fill="{mark}"/>"""

# Each treatment: tile fill, mark colour, lockup bar, word colour, and whether
# the lockup shows the full tile or the mark alone.
VARIANTS = [
    {
        "key": "ember",
        "title": "Ember",
        "kind": "gradient",
        "mark": "#FFFFFF",
        "bar": "#111111",
        "words": "#FFFFFF",
        "show_tile": True,
    },
    {
        "key": "signal",
        "title": "Signal",
        "kind": "solid",
        "tile": "#E23C14",
        "mark": "#FFFFFF",
        "bar": "#111111",
        "words": "#FFFFFF",
        "show_tile": True,
    },
    {
        "key": "crimson",
        "title": "Crimson",
        "kind": "solid",
        "tile": "#9E1218",
        "mark": "#FFFFFF",
        "bar": "#111111",
        "words": "#FFFFFF",
        "show_tile": True,
    },
    {
        "key": "gold",
        "title": "Gold",
        "kind": "solid",
        "tile": "#F6C445",
        "mark": "#111111",
        "bar": "#111111",
        "words": "#FFFFFF",
        "show_tile": True,
    },
    {
        "key": "ink",
        "title": "Ink",
        "kind": "solid",
        "tile": "#141414",
        "mark": "#FF6A1A",
        "bar": "#2C2C2C",
        "words": "#FFFFFF",
        "show_tile": True,
    },
    {
        "key": "paper",
        "title": "Paper",
        "kind": "solid",
        "tile": "#FFFFFF",
        "mark": "#E23C14",
        "bar": "#F4F1EC",
        "words": "#111111",
        "show_tile": True,
        "edge": "#E4DFD6",
    },
]

GRADIENT = """    <linearGradient id="tile" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#F01F25"/>
      <stop offset="0.45" stop-color="#EF7124"/>
      <stop offset="1" stop-color="#F19B22"/>
    </linearGradient>"""


def mark_paths(color: str) -> str:
    return MARK.format(mark=color)


def tile_svg(variant: dict) -> str:
    mark = mark_paths(variant["mark"])
    if variant["kind"] == "gradient":
        defs = f"  <defs>\n{GRADIENT}\n  </defs>\n"
        fill = 'fill="url(#tile)"'
    else:
        defs = ""
        fill = f'fill="{variant["tile"]}"'
        if variant.get("edge"):
            fill += f' stroke="{variant["edge"]}" stroke-width="8"'
    box = (
        'x="4" y="4" width="504" height="504" rx="92"'
        if variant.get("edge")
        else 'width="512" height="512" rx="96"'
    )
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-labelledby="title">
  <title id="title">EPOS VZN Heavy path — {variant["title"]}</title>
{defs}  <rect {box} {fill}/>
  <g transform="translate(88 88) scale(1.3125)">
{mark}
  </g>
</svg>
"""


def lockup_svg(variant: dict) -> str:
    left, left_end = lockups.wordmark("EPOS", 24, 88, 1.05, variant["words"])
    icon = 132
    icon_x = left_end + 20
    right, _right_end = lockups.wordmark("VZN", icon_x + icon + 20, 88, 1.05, variant["words"])
    width = int(icon_x + icon + 20 + (lockups.wordmark("VZN", 0, 0, 1.05, "#000")[1]) + 24)
    inner = tile_svg(variant).split(">", 1)[1].rsplit("</svg>", 1)[0]
    inner = inner.replace('id="tile"', f'id="tile-{variant["key"]}"').replace(
        "url(#tile)", f'url(#tile-{variant["key"]})'
    )
    icon_markup = f'<g transform="translate({icon_x:.2f} 62) scale({icon / 512:.6f})">\n{inner}\n  </g>'
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 256" width="{width}" height="256" role="img" aria-labelledby="title">
  <title id="title">EPOS VZN Heavy path {variant["title"]}, mark between the words</title>
  <rect width="{width}" height="256" fill="{variant["bar"]}"/>
  {left}
  {icon_markup}
  {right}
</svg>
"""


def main() -> None:
    for variant in VARIANTS:
        (ROOT / f'{variant["key"]}-tile.svg').write_text(tile_svg(variant), encoding="utf-8")
        (ROOT / f'{variant["key"]}-between.svg').write_text(lockup_svg(variant), encoding="utf-8")
        print(variant["key"])


if __name__ == "__main__":
    main()
