#!/usr/bin/env python3
"""Raster web icons from the Ember tile."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "renders" / "epos-vzn-tile.png"
OUT = ROOT / "exports" / "web"
OUT.mkdir(parents=True, exist_ok=True)

tile = Image.open(SRC).convert("RGBA")


def save(name: str, size: int) -> Image.Image:
    image = tile.resize((size, size), Image.Resampling.LANCZOS)
    image.save(OUT / name)
    return image


save("favicon-16.png", 16)
save("favicon-32.png", 32)
save("favicon-48.png", 48)
save("apple-touch-icon.png", 180)
save("icon-192.png", 192)
save("icon-512.png", 512)
save("maskable-512.png", 512)
tile.resize((1024, 1024), Image.Resampling.LANCZOS).save(ROOT / "exports" / "epos-vzn-tile-1024.png")
tile.resize((512, 512), Image.Resampling.LANCZOS).save(ROOT / "exports" / "epos-vzn-tile-512.png")

ico_sizes = [16, 32, 48]
icons = [tile.resize((size, size), Image.Resampling.LANCZOS) for size in ico_sizes]
icons[0].save(OUT / "favicon.ico", format="ICO", sizes=[(size, size) for size in ico_sizes])

(OUT / "site.webmanifest").write_text(
    """{
  "name": "EPOS VZN",
  "short_name": "EPOS VZN",
  "icons": [
    { "src": "icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "theme_color": "#EF7124",
  "background_color": "#111111",
  "display": "standalone"
}
""",
    encoding="utf-8",
)
(OUT / "head-snippet.html").write_text(
    """<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#EF7124">
""",
    encoding="utf-8",
)
print(OUT)
