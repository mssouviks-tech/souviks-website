#!/usr/bin/env python3
"""Apply the Souviks watermark to visually audited product-image exceptions.

The target list is intentionally explicit. Images already carrying a visible
Souviks watermark are not changed. A SHA-256 manifest makes the pass idempotent.
Pixel dimensions are preserved; images are never upscaled or resampled.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "docs/catalogue-audits/SVKS000001-50-watermark-manifest.json"


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def font(path: str, size: int):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def watermark(path: Path) -> None:
    source = Image.open(path)
    original_size = source.size
    canvas = source.convert("RGBA")
    width, height = canvas.size
    scale = max(0.7, min(width, height) / 400)
    main_font = font(
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        max(16, int(26 * scale)),
    )
    small_font = font(
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        max(9, int(13 * scale)),
    )

    tile = Image.new("RGBA", (max(360, int(520 * scale)), max(170, int(220 * scale))), (255, 255, 255, 0))
    draw = ImageDraw.Draw(tile)
    ink = (88, 96, 110, 48)
    draw.text((int(18 * scale), int(58 * scale)), "SOUVIKS", font=main_font, fill=ink)
    draw.text((int(22 * scale), int(94 * scale)), "souviks.co.in", font=small_font, fill=(88, 96, 110, 38))
    tile = tile.rotate(22, expand=True, resample=Image.Resampling.BICUBIC)

    overlay = Image.new("RGBA", canvas.size, (255, 255, 255, 0))
    for y in range(-tile.height, height + tile.height, tile.height):
        for x in range(-tile.width, width + tile.width, tile.width):
            overlay.alpha_composite(tile, (x, y))

    result = Image.alpha_composite(canvas, overlay).convert("RGB")
    if result.size != original_size:
        raise RuntimeError(f"Watermark pass changed dimensions for {path.relative_to(ROOT)}")
    temp = path.with_name(path.stem + ".watermark-tmp.webp")
    result.save(temp, "WEBP", quality=94, method=6)
    temp.replace(path)


def main() -> int:
    if not MANIFEST.is_file():
        raise SystemExit(f"Missing watermark manifest: {MANIFEST.relative_to(ROOT)}")
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if manifest.get("schema_version") != 1:
        raise SystemExit("Unsupported product image watermark manifest schema")
    targets = manifest.get("target_paths")
    if not isinstance(targets, list) or not targets:
        raise SystemExit("Watermark manifest must contain target_paths")
    applied = manifest.setdefault("applied_sha256", {})
    changed = 0
    skipped = 0
    for relative in targets:
        relative = str(relative).strip()
        path = ROOT / relative
        if not path.is_file():
            raise SystemExit(f"Missing audited product image: {relative}")
        current_hash = sha256(path)
        if applied.get(relative) == current_hash:
            skipped += 1
            continue
        watermark(path)
        applied[relative] = sha256(path)
        changed += 1
        print(f"Watermarked {relative} ({Image.open(path).size[0]}x{Image.open(path).size[1]})")
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\\n", encoding="utf-8")
    print(f"Product image watermark pass: {changed} updated, {skipped} already current, {len(targets)} audited targets.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
