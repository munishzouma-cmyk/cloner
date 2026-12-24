#!/usr/bin/env python3
"""Palindrome marks: each one reads the same when flipped left-to-right."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent


def write(name: str, title: str, body: str) -> None:
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title">
  <title id="title">{title}</title>
{body}
</svg>
'''
    (ROOT / f"{name}.svg").write_text(svg, encoding="utf-8")


def main() -> None:
    write(
        "m1-point-bars",
        "EPOS VZN M1 — Point bars",
        """  <!-- Three bars, pointed at both ends. The middle bar reaches farther, and both sides match. -->
  <path fill="#111111" d="M56 40 H200 L224 58 L200 76 H56 L32 58 Z"/>
  <path fill="#111111" d="M48 110 H208 L236 128 L208 146 H48 L20 128 Z"/>
  <path fill="#111111" d="M56 180 H200 L224 198 L200 216 H56 L32 198 Z"/>""",
    )
    write(
        "m2-centre-v",
        "EPOS VZN M2 — Centre V",
        """  <!-- A bold V is a left-right palindrome and sits evenly between the two words. -->
  <path fill="#111111" d="M32 36 H82 L128 148 L174 36 H224 L156 220 H100 Z"/>""",
    )
    write(
        "m3-twin-chevron",
        "EPOS VZN M3 — Twin chevron",
        """  <!-- Two facing chevrons. The mark reads the same from either side. -->
  <path fill="#111111" d="M24 44 H70 L118 128 L70 212 H24 L72 128 Z"/>
  <path fill="#111111" d="M232 44 H186 L138 128 L186 212 H232 L184 128 Z"/>""",
    )
    write(
        "m4-hex-path",
        "EPOS VZN M4 — Hex path",
        """  <!-- A hex frame with one centred bar. Flip it and the mark stays the same. -->
  <path fill="#111111" fill-rule="evenodd" d="M128 28 L220 84 V172 L128 228 L36 172 V84 Z M128 68 L184 100 V156 L128 188 L72 156 V100 Z"/>
  <rect x="72" y="110" width="112" height="36" rx="18" fill="#111111"/>""",
    )
    write(
        "m5-centre-pin",
        "EPOS VZN M5 — Centre pin",
        """  <!-- Symmetric pin with a centred V cut. -->
  <path fill="#111111" fill-rule="evenodd" d="M128 228 L67.16 140.12 A74 74 0 1 1 188.84 140.12 Z M96 62 H120 L128 118 L136 62 H160 L142 148 H114 Z"/>""",
    )
    write(
        "m6-rank-bars",
        "EPOS VZN M6 — Rank bars",
        """  <!-- Three centred bars with matching rounded ends. -->
  <rect x="56" y="44" width="144" height="36" rx="18" fill="#111111"/>
  <rect x="28" y="110" width="200" height="36" rx="18" fill="#111111"/>
  <rect x="56" y="176" width="144" height="36" rx="18" fill="#111111"/>""",
    )
    print("wrote palindrome marks")


if __name__ == "__main__":
    main()
