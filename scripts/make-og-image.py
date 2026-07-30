#!/usr/bin/env python3
"""Compose public/og-image.jpg from public/logo.jpg.

Social crawlers want a 1200x630 (1.91:1) image for large link cards. The source
logo is 826x426, which is under that, and letting each platform letterbox it
gives inconsistent results. This centres the logo on a white canvas at the exact
size the crawlers ask for.

Run after replacing the logo:  python3 scripts/make-og-image.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "logo.jpg"
OUT = ROOT / "public" / "og-image.jpg"

CANVAS = (1200, 630)
# Fraction of canvas width the logo should occupy — leaves even breathing room
# once platforms apply their own rounded-corner crops.
LOGO_WIDTH_RATIO = 0.70
BACKGROUND = (255, 255, 255)


def main() -> None:
    logo = Image.open(SRC).convert("RGB")

    target_w = int(CANVAS[0] * LOGO_WIDTH_RATIO)
    target_h = round(logo.height * (target_w / logo.width))
    if target_h > CANVAS[1] * 0.8:
        target_h = int(CANVAS[1] * 0.8)
        target_w = round(logo.width * (target_h / logo.height))

    logo = logo.resize((target_w, target_h), Image.LANCZOS)

    canvas = Image.new("RGB", CANVAS, BACKGROUND)
    canvas.paste(logo, ((CANVAS[0] - target_w) // 2, (CANVAS[1] - target_h) // 2))
    canvas.save(OUT, "JPEG", quality=92, optimize=True, progressive=True)

    print(f"wrote {OUT.relative_to(ROOT)} ({CANVAS[0]}x{CANVAS[1]}, {OUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
