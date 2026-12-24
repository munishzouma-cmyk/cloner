#!/usr/bin/env python3
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STOPS = """      <stop offset="0" stop-color="#F01F25"/>
      <stop offset="0.45" stop-color="#EF7124"/>
      <stop offset="1" stop-color="#F19B22"/>"""


def inner_of(path: Path) -> str:
    src = path.read_text(encoding="utf-8")
    return src.split(">", 1)[1].rsplit("</svg>", 1)[0]


def main() -> None:
    for path in sorted(ROOT.glob("p*.svg")):
        if path.name.endswith("-tile.svg") or path.name.endswith("-preview.svg"):
            continue
        inner = inner_of(path).replace("#111111", "#FFFFFF")
        tile = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-labelledby="title">
  <title id="title">{path.stem} tile</title>
  <defs>
    <linearGradient id="tile" x1="0" y1="1" x2="1" y2="0">
{STOPS}
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#tile)"/>
  <g transform="translate(88 88) scale(1.3125)">
{inner}
  </g>
</svg>
"""
        (ROOT / f"{path.stem}-tile.svg").write_text(tile, encoding="utf-8")
        preview = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <rect width="256" height="256" fill="#ffffff"/>
{inner.replace("#FFFFFF", "#111111")}
</svg>
"""
        (ROOT / f"{path.stem}-preview.svg").write_text(preview, encoding="utf-8")
    print("tiles written")


if __name__ == "__main__":
    main()
