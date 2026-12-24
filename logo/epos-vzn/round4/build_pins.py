#!/usr/bin/env python3
"""Original pin-and-path marks. Cuts are holes, so the tile shows through."""

from __future__ import annotations

import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def pin_outline(cx: float, cy: float, r: float, tip_y: float) -> str:
    dist = tip_y - cy
    theta = math.acos(r / dist)
    left_a = math.pi / 2 + theta
    right_a = math.pi / 2 - theta
    lx = cx + r * math.cos(left_a)
    ly = cy + r * math.sin(left_a)
    rx = cx + r * math.cos(right_a)
    ry = cy + r * math.sin(right_a)
    return (
        f"M{cx:.2f} {tip_y:.2f} L{lx:.2f} {ly:.2f} "
        f"A{r:.2f} {r:.2f} 0 1 1 {rx:.2f} {ry:.2f} Z"
    )


def write(name: str, title: str, body: str) -> None:
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title">
  <title id="title">{title}</title>
{body}
</svg>
'''
    (ROOT / f"{name}.svg").write_text(svg, encoding="utf-8")


def main() -> None:
    pin = pin_outline(128, 98, 74, 228)

    write(
        "p1-v-pin",
        "EPOS VZN P1 — V pin",
        f'  <path fill="#111111" fill-rule="evenodd" d="{pin} M96 62 H120 L128 118 L136 62 H160 L142 148 H114 Z"/>',
    )
    write(
        "p2-bar-pin",
        "EPOS VZN P2 — Bar pin",
        f'''  <path fill="#111111" fill-rule="evenodd" d="{pin}
    M98 64 H158 A10 10 0 0 1 158 84 H98 A10 10 0 0 1 98 64 Z
    M88 94 H168 A10 10 0 0 1 168 114 H88 A10 10 0 0 1 88 94 Z
    M98 124 H158 A10 10 0 0 1 158 144 H98 A10 10 0 0 1 98 124 Z"/>''',
    )
    write(
        "p3-route-pin",
        "EPOS VZN P3 — Route pin",
        f'  <path fill="#111111" fill-rule="evenodd" d="{pin} M150 58 L176 74 L118 150 L92 134 Z"/>',
    )
    write(
        "p4-chevron-pin",
        "EPOS VZN P4 — Chevron pin",
        f'  <path fill="#111111" fill-rule="evenodd" d="{pin} M104 78 H128 L156 108 L128 138 H104 L132 108 Z"/>',
    )
    # Clip the 45-degree cut to the pin so the path opens the rim and nothing sticks out.
    (ROOT / "p5-open-path.svg").write_text(
        '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title">
  <title id="title">EPOS VZN P5 — Open path pin</title>
  <defs>
    <clipPath id="pin">
      <path d="M128 228 L67.16 140.12 A74 74 0 1 1 188.84 140.12 Z"/>
    </clipPath>
  </defs>
  <g clip-path="url(#pin)">
    <path fill="#111111" fill-rule="evenodd" d="M128 228 L67.16 140.12 A74 74 0 1 1 188.84 140.12 Z M89.3 16.7 L169.3 96.7 L146.7 119.3 L66.7 39.3 Z"/>
  </g>
</svg>
''',
        encoding="utf-8",
    )
    print(pin)


if __name__ == "__main__":
    main()
