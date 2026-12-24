#!/usr/bin/env python3
"""Lockups: Pathseekers side-by-side, and the mark merged between EPOS and VZN."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent

LETTERS = {
    "E": (58, "M0 0 H58 V14 H14 V33 H50 V47 H14 V66 H58 V80 H0 Z", False),
    "P": (
        56,
        "M0 0 H34 C48 0 56 10 56 24 C56 38 48 48 34 48 H14 V80 H0 Z "
        "M14 14 V34 H32 C38 34 42 30 42 24 C42 18 38 14 32 14 Z",
        True,
    ),
    "O": (
        72,
        "M36 0 C56 0 72 16 72 40 C72 64 56 80 36 80 C16 80 0 64 0 40 C0 16 16 0 36 0 Z "
        "M36 14 C26 14 16 24 16 40 C16 56 26 66 36 66 C46 66 56 56 56 40 C56 24 46 14 36 14 Z",
        True,
    ),
    "S": (
        58,
        "M50 16 C46 6 36 0 24 0 C10 0 0 8 0 20 C0 32 8 38 24 42 C36 45 42 48 42 56 "
        "C42 64 34 68 24 68 C14 68 8 62 6 54 L0 60 C4 74 14 80 26 80 C42 80 54 70 54 56 "
        "C54 42 44 36 28 32 C16 29 12 26 12 20 C12 12 18 10 26 10 C34 10 40 14 42 20 Z",
        False,
    ),
    "V": (92, "M0 0 H20 L46 62 L72 0 H92 L56 80 H36 Z", False),
    "Z": (58, "M0 0 H58 V14 H22 L58 66 V80 H0 V66 H36 L0 14 Z", False),
    "N": (68, "M0 0 H14 V52 L54 0 H68 V80 H54 V28 L14 80 H0 Z", False),
}


def wordmark(text: str, x: float, y: float, scale: float, fill: str) -> tuple[str, float]:
    parts = []
    cursor = x
    for char in text:
        if char == " ":
            cursor += 22 * scale
            continue
        width, d, even = LETTERS[char]
        rule = ' fill-rule="evenodd"' if even else ""
        parts.append(
            f'<path fill="{fill}"{rule} transform="translate({cursor:.2f} {y:.2f}) scale({scale:.4f})" d="{d}"/>'
        )
        cursor += (width + 10) * scale
    return "\n  ".join(parts), cursor


def tile_inner(key: str) -> str:
    src = (ROOT / f"concept-{key}-tile.svg").read_text(encoding="utf-8")
    inner = src.split(">", 1)[1].rsplit("</svg>", 1)[0]
    return inner.replace('id="tile"', f'id="tile-{key}"').replace("url(#tile)", f"url(#tile-{key})")


def main() -> None:
    for key in "abc":
        inner = tile_inner(key)
        paths, end = wordmark("EPOS VZN", 292, 78, 1.2, "#FFFFFF")
        width = int(end + 36)
        side = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 256" width="{width}" height="256" role="img" aria-labelledby="title">
  <title id="title">EPOS VZN concept {key} lockup</title>
  <rect width="{width}" height="256" fill="#111111"/>
  <g transform="translate(20 20) scale(0.421875)">
    {inner}
  </g>
  {paths}
</svg>
"""
        (ROOT / f"concept-{key}-lockup.svg").write_text(side, encoding="utf-8")

        left, left_end = wordmark("EPOS", 24, 88, 1.05, "#FFFFFF")
        icon = 132
        icon_x = left_end + 20
        right, right_end = wordmark("VZN", icon_x + icon + 20, 88, 1.05, "#FFFFFF")
        width_b = int(right_end + 24)
        between = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width_b} 256" width="{width_b}" height="256" role="img" aria-labelledby="title">
  <title id="title">EPOS VZN concept {key}, mark between the words</title>
  <rect width="{width_b}" height="256" fill="#111111"/>
  {left}
  <g transform="translate({icon_x:.2f} 62) scale({icon / 512:.6f})">
    {inner}
  </g>
  {right}
</svg>
"""
        (ROOT / f"concept-{key}-between.svg").write_text(between, encoding="utf-8")
        print(key, "lockups", width, width_b)


if __name__ == "__main__":
    main()
