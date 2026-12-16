"""Create the published WebP images and their 720px variants.

Usage:  python scripts/optimize-images.py

Every .webp under public/images gets a "-720.webp" sibling that
src/lib/image-loader.ts serves to small screens. Certificate originals (.jpg)
stay in place because visitors can open them at full size. Re-run after adding
or replacing an image.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public" / "images"

for source in sorted([*ROOT.glob("certificates/*.jpg"), *ROOT.glob("certificates/*.jpeg")]):
    target = source.with_suffix(".webp")
    if not target.exists() or target.stat().st_mtime < source.stat().st_mtime:
        Image.open(source).convert("RGB").save(target, quality=80, method=6)

for source in sorted(ROOT.rglob("*.webp")):
    if source.stem.endswith("-720") or source.stem in {"omar-avatar", "omar-hero", "omar-profile"}:  # unused, kept for old external links
        continue
    target = source.with_name(f"{source.stem}-720.webp")
    if target.exists() and target.stat().st_mtime >= source.stat().st_mtime:
        continue
    image = Image.open(source).convert("RGB")
    if image.width > 720:
        image = image.resize((720, round(image.height * 720 / image.width)), Image.LANCZOS)
    image.save(target, quality=80, method=6)
    print(target.relative_to(ROOT), image.size, f"{target.stat().st_size // 1024} KB")
