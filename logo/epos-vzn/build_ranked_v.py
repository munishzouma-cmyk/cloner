#!/usr/bin/env python3
"""Construct Ranked V on exact 60° strokes."""

from math import sqrt
from pathlib import Path

# 60° from horizontal: dx/dy = 1/sqrt(3)
SLOPE = 1 / sqrt(3)  # x change per y
TOP = 36.0
BOT = 220.0
VERTEX_Y = 188.0
CX = 128.0
HALF = (BOT - TOP) * SLOPE  # outer half-width at the baseline relative to vertex x
STROKE = 36.0


def left_outer(y):
    # At TOP, outer left; at BOT, near centre-left of the foot.
    t = (y - TOP) / (BOT - TOP)
    x_top = CX - HALF
    x_bot = CX - STROKE / 2
    return x_top + (x_bot - x_top) * t


def left_inner(y):
    t = (y - TOP) / (VERTEX_Y - TOP)
    x_top = CX - HALF + STROKE
    x_bot = CX
    return x_top + (x_bot - x_top) * t


def band(y0, y1):
    pts = [
        (left_outer(y0), y0),
        (left_inner(y0), y0),
        (left_inner(y1), y1),
        (left_outer(y1), y1),
    ]
    return "M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in pts) + " Z"


def main():
    # Horizontal cuts keep the rank reading; gaps stay open at 16 px.
    bands = [band(36, 78), band(96, 138), band(156, 220)]
    right = (
        f"M{CX:.2f} {VERTEX_Y:.2f} "
        f"L{CX + HALF - STROKE:.2f} {TOP:.2f} "
        f"L{CX + HALF:.2f} {TOP:.2f} "
        f"L{CX + STROKE / 2:.2f} {BOT:.2f} "
        f"L{CX - STROKE / 2:.2f} {BOT:.2f} Z"
    )
    paths = "\n  ".join(f'<path fill="#111111" d="{d}"/>' for d in bands + [right])
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title">
  <title id="title">EPOS VZN concept C — Ranked V</title>
  <!-- Left stroke of a 60° V is three ranking bands; right stroke stays solid. -->
  {paths}
</svg>
'''
    out = Path(__file__).resolve().parent / "concept-c-ranked-v-v4.svg"
    out.write_text(svg, encoding="utf-8")
    print(out)
    print(svg)


if __name__ == "__main__":
    main()
