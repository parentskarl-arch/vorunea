"""Render Vorunea PWA icons from the brand emblem using deterministic supersampled geometry."""

from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "brand"

GOLD = (233, 196, 106)
INK = (11, 15, 30)
DEEP = (7, 10, 24)
CORE = (21, 28, 56)
SCALE = 4


def render(size: int, maskable: bool = False) -> Image.Image:
    px = size * SCALE
    img = Image.new("RGBA", (px, px), DEEP + (255,))
    draw = ImageDraw.Draw(img)

    # Subtle deep-space center glow, flat layered rings (no gradients to keep icons crisp).
    draw.ellipse((px * 0.08, px * 0.08, px * 0.92, px * 0.92), fill=CORE + (255,))

    # Maskable icons must keep the emblem inside the central 60% safe zone.
    factor = 0.62 if maskable else 1.0
    c = px / 2
    outer_r = px * 0.468 * factor
    inner_r = px * 0.343 * factor
    star_r = px * 0.375 * factor
    waist = px * 0.050 * factor

    draw.ellipse((c - outer_r, c - outer_r, c + outer_r, c + outer_r),
                 outline=GOLD + (170,), width=max(1, round(px * 0.006 * factor)))
    draw.ellipse((c - inner_r, c - inner_r, c + inner_r, c + inner_r),
                 outline=GOLD + (95,), width=max(1, round(px * 0.003 * factor)))

    star = [
        (c, c - star_r),
        (c + waist, c - waist),
        (c + star_r, c),
        (c + waist, c + waist),
        (c, c + star_r),
        (c - waist, c + waist),
        (c - star_r, c),
        (c - waist, c - waist),
    ]
    draw.polygon(star, fill=GOLD + (255,))

    dot_r = px * 0.046 * factor
    draw.ellipse((c - dot_r, c - dot_r, c + dot_r, c + dot_r), fill=INK + (255,))

    return img.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    targets = [
        ("icon-192.png", 192, False),
        ("icon-512.png", 512, False),
        ("icon-maskable-192.png", 192, True),
        ("icon-maskable-512.png", 512, True),
        ("apple-touch-icon.png", 180, False),
    ]
    for name, size, maskable in targets:
        path = OUT / name
        render(size, maskable).save(path, format="PNG", optimize=True)
        print(f"{path.relative_to(ROOT)} {size}x{size} {'maskable' if maskable else 'any'}")


if __name__ == "__main__":
    main()
