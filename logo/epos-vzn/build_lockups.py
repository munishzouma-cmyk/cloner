#!/usr/bin/env python3
"""Build exploration lockups: symbol + constructed EPOS VZN wordmark."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent

# Geometric uppercase, cap height 80, stem 14. Local origin is top-left of each letter.
LETTERS = {
    "E": (
        58,
        "M0 0 H58 V14 H14 V33 H50 V47 H14 V66 H58 V80 H0 Z",
    ),
    "P": (
        56,
        "M0 0 H34 C48 0 56 10 56 24 C56 38 48 48 34 48 H14 V80 H0 Z "
        "M14 14 V34 H32 C38 34 42 30 42 24 C42 18 38 14 32 14 Z",
    ),
    "O": (
        72,
        "M36 0 C56 0 72 16 72 40 C72 64 56 80 36 80 C16 80 0 64 0 40 C0 16 16 0 36 0 Z "
        "M36 14 C26 14 16 24 16 40 C16 56 26 66 36 66 C46 66 56 56 56 40 C56 24 46 14 36 14 Z",
    ),
    "S": (
        58,
        "M50 16 C46 6 36 0 24 0 C10 0 0 8 0 20 C0 32 8 38 24 42 C36 45 42 48 42 56 "
        "C42 64 34 68 24 68 C14 68 8 62 6 54 L0 60 C4 74 14 80 26 80 C42 80 54 70 54 56 "
        "C54 42 44 36 28 32 C16 29 12 26 12 20 C12 12 18 10 26 10 C34 10 40 14 42 20 Z",
    ),
    "V": (
        92,
        "M0 0 H20 L46 62 L72 0 H92 L56 80 H36 Z",
    ),
    "Z": (
        58,
        "M0 0 H58 V14 H22 L58 66 V80 H0 V66 H36 L0 14 Z",
    ),
    "N": (
        68,
        "M0 0 H14 V52 L54 0 H68 V80 H54 V28 L14 80 H0 Z",
    ),
}


def wordmark_paths(text: str, x: float, y: float, scale: float, tracking: float) -> str:
    parts = []
    cursor = x
    for char in text:
        if char == " ":
            cursor += 22 * scale
            continue
        width, d = LETTERS[char]
        rule = ' fill-rule="evenodd"' if char in {"P", "O"} else ""
        parts.append(
            f'<path fill="#111111"{rule} transform="translate({cursor:.2f} {y:.2f}) scale({scale:.4f})" d="{d}"/>'
        )
        cursor += (width + tracking) * scale
    return "\n  ".join(parts), cursor


def lockup(symbol_svg: str, out_name: str) -> None:
    symbol = (ROOT / symbol_svg).read_text(encoding="utf-8")
    # Pull inner markup from the symbol file.
    inner = symbol.split(">", 1)[1].rsplit("</svg>", 1)[0]
    paths, end_x = wordmark_paths("EPOS VZN", 292, 88, 1.0, 8)
    width = int(end_x + 36)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 256" width="{width}" height="256" role="img" aria-labelledby="title">
  <title id="title">EPOS VZN lockup</title>
  <g transform="translate(8 0)">{inner}
  </g>
  {paths}
</svg>
'''
    (ROOT / out_name).write_text(svg, encoding="utf-8")
    print(f"wrote {out_name} ({width}x256)")


if __name__ == "__main__":
    lockup("concept-a-epic-e-v3.svg", "concept-a-lockup.svg")
    lockup("concept-b-ev-lock-v5.svg", "concept-b-lockup.svg")
    lockup("concept-c-ranked-v-v4.svg", "concept-c-lockup.svg")
