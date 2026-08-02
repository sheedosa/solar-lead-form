#!/usr/bin/env python3
"""Generate public/og-image.jpg and public/favicon.png.

Both are text/shape only. No third-party utility mark may appear in either — see
COMPLIANCE.md. This script previously composed the CenterPoint logo onto a canvas;
that is exactly what is now prohibited, so it draws its own artwork instead.

Run:  python3 scripts/make-og-image.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OG_OUT = ROOT / "public" / "og-image.jpg"
ICON_OUT = ROOT / "public" / "favicon.png"

# 1200x630 is the 1.91:1 large-card size Facebook, LinkedIn and X ask for.
CANVAS = (1200, 630)
BACKGROUND = (255, 255, 255)
INK = (26, 26, 26)
BODY = (75, 85, 99)
ACCENT = (0, 160, 223)

HEADLINE = "FREE SOLAR QUOTE"
SUBHEAD = "Texas homeowners — see what solar costs on your roof"

# Bold first, regular second. Anything missing falls back to PIL's bitmap font so
# this still runs on a machine without these fonts.
BOLD_CANDIDATES = [
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
REGULAR_CANDIDATES = [
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]


def load_font(candidates, size):
    for path in candidates:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                continue
    return ImageFont.load_default()


def centred(draw, text, font, y, fill, width):
    left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
    draw.text(((width - (right - left)) / 2 - left, y - top), text, font=font, fill=fill)
    return bottom - top


def sun(draw, cx, cy, r, colour):
    """Simple sun mark — our own artwork, echoing the in-app badge icon."""
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=colour)
    ray_len, ray_w, gap = r * 0.85, max(2, int(r * 0.22)), r * 0.55
    for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
        x0, y0 = cx + dx * (r + gap), cy + dy * (r + gap)
        x1, y1 = cx + dx * (r + gap + ray_len), cy + dy * (r + gap + ray_len)
        draw.line((x0, y0, x1, y1), fill=colour, width=ray_w)


def build_og():
    canvas = Image.new("RGB", CANVAS, BACKGROUND)
    draw = ImageDraw.Draw(canvas)

    sun(draw, CANVAS[0] // 2, 168, 44, ACCENT)
    centred(draw, HEADLINE, load_font(BOLD_CANDIDATES, 92), 312, INK, CANVAS[0])
    centred(draw, SUBHEAD, load_font(REGULAR_CANDIDATES, 38), 437, BODY, CANVAS[0])

    canvas.save(OG_OUT, "JPEG", quality=92, optimize=True, progressive=True)
    print(f"wrote {OG_OUT.relative_to(ROOT)} ({CANVAS[0]}x{CANVAS[1]}, {OG_OUT.stat().st_size:,} bytes)")


def build_icon():
    # Drawn at 4x and downsampled — cheap antialiasing for the rays.
    scale, size = 4, 64
    img = Image.new("RGBA", (size * scale, size * scale), (0, 0, 0, 0))
    sun(ImageDraw.Draw(img), size * scale // 2, size * scale // 2, 11 * scale, ACCENT)
    img.resize((size, size), Image.LANCZOS).save(ICON_OUT, "PNG", optimize=True)
    print(f"wrote {ICON_OUT.relative_to(ROOT)} ({size}x{size}, {ICON_OUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build_og()
    build_icon()
