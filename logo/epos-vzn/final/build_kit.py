#!/usr/bin/env python3
"""Final EPOS VZN kit: Ember tile, rounder inner notch, lockups."""

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ROUND2 = ROOT.parent / "round2"

spec = importlib.util.spec_from_file_location("lockups", ROUND2 / "make_lockups.py")
lockups = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lockups)

CHEVRON = (
    "M121.00 59.00 A16 16 0 0 1 132.60 36.00 L153.93 36.00 "
    "A16 16 0 0 1 166.80 42.49 L222.97 118.49 A16 16 0 0 1 222.97 137.51 "
    "L166.80 213.51 A16 16 0 0 1 153.93 220.00 L132.60 220.00 "
    "A16 16 0 0 1 121.00 197.00 L160.58 143.45 A26 26 0 0 0 160.58 112.55 Z"
)

GRADIENT = """    <linearGradient id="ember" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#F01F25"/>
      <stop offset="0.45" stop-color="#EF7124"/>
      <stop offset="1" stop-color="#F19B22"/>
    </linearGradient>"""


def bar(x: float, y: float, width: float, height: float, radius: float) -> str:
    """Capsule on the left, square on the right so it can merge into the chevron."""
    right = x + width
    bottom = y + height
    cy = y + radius
    return (
        f"M{x + radius:.2f} {y:.2f} H{right:.2f} V{bottom:.2f} H{x + radius:.2f} "
        f"A{radius:.2f} {radius:.2f} 0 0 1 {x:.2f} {cy:.2f} "
        f"A{radius:.2f} {radius:.2f} 0 0 1 {x + radius:.2f} {y:.2f} Z"
    )


# Inner channel corners, radius 11, so each gap ends in a curve.
INNER_FILLETS = (
    "M128.10 76.00 L133.65 76.00 L136.95 80.46 A11 11 0 0 1 128.10 76.00 Z",
    "M135.49 108.00 L157.30 108.00 L144.34 90.46 A11 11 0 0 0 135.49 108.00 Z",
    "M135.31 148.00 L157.12 148.00 L144.16 165.54 A11 11 0 0 1 135.31 148.00 Z",
    "M127.93 180.00 L133.48 180.00 L136.77 175.54 A11 11 0 0 0 127.93 180.00 Z",
)


def mark(color: str) -> str:
    fillets = "\n".join(f'  <path fill="{color}" d="{d}"/>' for d in INNER_FILLETS)
    return f"""  <path fill="{color}" d="{CHEVRON}"/>
  <path fill="{color}" d="{bar(30, 36, 116, 40, 20)}"/>
  <path fill="{color}" d="{bar(30, 108, 156, 40, 20)}"/>
  <path fill="{color}" d="{bar(30, 180, 116, 40, 20)}"/>
{fillets}"""


def svg(title: str, view: str, body: str) -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" role="img" aria-labelledby="title">
  <title id="title">{title}</title>
{body}
</svg>
"""


def tile_body(grad_id: str = "ember") -> str:
    defs = GRADIENT.replace('id="ember"', f'id="{grad_id}"')
    return f"""  <defs>
{defs}
  </defs>
  <rect width="512" height="512" rx="96" fill="url(#{grad_id})"/>
  <g transform="translate(88 88) scale(1.3125)">
{mark("#FFFFFF")}
  </g>"""


def write(name: str, content: str) -> None:
    (ROOT / name).write_text(content, encoding="utf-8")
    print(name)


def main() -> None:
    write(
        "epos-vzn-symbol.svg",
        svg("EPOS VZN symbol", "0 0 256 256", mark("#111111")),
    )
    write(
        "epos-vzn-symbol-white.svg",
        svg("EPOS VZN symbol, white", "0 0 256 256", mark("#FFFFFF")),
    )
    write(
        "epos-vzn-tile.svg",
        svg("EPOS VZN Ember tile", "0 0 512 512", tile_body()),
    )

    # Horizontal: tile, then the wordmark.
    words, end = lockups.wordmark("EPOS VZN", 244, 78, 1.15, "#111111")
    width = int(end + 28)
    write(
        "epos-vzn-horizontal-light.svg",
        svg(
            "EPOS VZN horizontal",
            f"0 0 {width} 256",
            f"""  <rect width="{width}" height="256" fill="#FFFFFF"/>
  <g transform="translate(20 28) scale(0.390625)">
{tile_body("ember-h-light")}
  </g>
  {words}""",
        ),
    )
    words_w, end_w = lockups.wordmark("EPOS VZN", 244, 78, 1.15, "#FFFFFF")
    write(
        "epos-vzn-horizontal-dark.svg",
        svg(
            "EPOS VZN horizontal, reversed",
            f"0 0 {width} 256",
            f"""  <rect width="{width}" height="256" fill="#111111"/>
  <g transform="translate(20 28) scale(0.390625)">
{tile_body("ember-h-dark")}
  </g>
  {words_w}""",
        ),
    )

    # Between the words, the lockup chosen for this brand.
    left, left_end = lockups.wordmark("EPOS", 24, 88, 1.05, "#111111")
    icon = 132
    icon_x = left_end + 20
    right, right_end = lockups.wordmark("VZN", icon_x + icon + 20, 88, 1.05, "#111111")
    between_w = int(right_end + 24)
    write(
        "epos-vzn-between-light.svg",
        svg(
            "EPOS VZN, mark between the words",
            f"0 0 {between_w} 256",
            f"""  <rect width="{between_w}" height="256" fill="#FFFFFF"/>
  {left}
  <g transform="translate({icon_x:.2f} 62) scale({icon / 512:.6f})">
{tile_body("ember-b-light")}
  </g>
  {right}""",
        ),
    )
    left_d, _ = lockups.wordmark("EPOS", 24, 88, 1.05, "#FFFFFF")
    right_d, _ = lockups.wordmark("VZN", icon_x + icon + 20, 88, 1.05, "#FFFFFF")
    write(
        "epos-vzn-between-dark.svg",
        svg(
            "EPOS VZN, mark between the words, reversed",
            f"0 0 {between_w} 256",
            f"""  <rect width="{between_w}" height="256" fill="#111111"/>
  {left_d}
  <g transform="translate({icon_x:.2f} 62) scale({icon / 512:.6f})">
{tile_body("ember-b-dark")}
  </g>
  {right_d}""",
        ),
    )

    # Stacked.
    stacked_words, stacked_end = lockups.wordmark("EPOS VZN", 0, 0, 1.05, "#111111")
    stacked_w = 680
    word_x = (stacked_w - stacked_end) / 2
    stacked_words, _ = lockups.wordmark("EPOS VZN", word_x, 300, 1.05, "#111111")
    write(
        "epos-vzn-stacked-light.svg",
        svg(
            "EPOS VZN stacked",
            f"0 0 {stacked_w} 420",
            f"""  <rect width="{stacked_w}" height="420" fill="#FFFFFF"/>
  <g transform="translate({(stacked_w - 200) / 2:.2f} 28) scale(0.390625)">
{tile_body("ember-s-light")}
  </g>
  {stacked_words}""",
        ),
    )
    stacked_words_d, _ = lockups.wordmark("EPOS VZN", word_x, 300, 1.05, "#FFFFFF")
    write(
        "epos-vzn-stacked-dark.svg",
        svg(
            "EPOS VZN stacked, reversed",
            f"0 0 {stacked_w} 420",
            f"""  <rect width="{stacked_w}" height="420" fill="#111111"/>
  <g transform="translate({(stacked_w - 200) / 2:.2f} 28) scale(0.390625)">
{tile_body("ember-s-dark")}
  </g>
  {stacked_words_d}""",
        ),
    )

    wm, wm_end = lockups.wordmark("EPOS VZN", 16, 28, 1.2, "#111111")
    wm_w = int(wm_end + 16)
    write(
        "epos-vzn-wordmark.svg",
        svg(
            "EPOS VZN wordmark",
            f"0 0 {wm_w} 136",
            f"""  <rect width="{wm_w}" height="136" fill="#FFFFFF"/>
  {wm}""",
        ),
    )
    wm_white, _ = lockups.wordmark("EPOS VZN", 16, 28, 1.2, "#FFFFFF")
    write(
        "epos-vzn-wordmark-white.svg",
        svg(
            "EPOS VZN wordmark, white",
            f"0 0 {wm_w} 136",
            f"""  <rect width="{wm_w}" height="136" fill="#111111"/>
  {wm_white}""",
        ),
    )


if __name__ == "__main__":
    main()
