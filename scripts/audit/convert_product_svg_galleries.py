#!/usr/bin/env python3
"""Convert the reviewed product-gallery SVG sources to sequential WebP assets."""
from __future__ import annotations

import hashlib
import io
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "assets/data/catalogue-sku-audit-overrides-2026-12-05.json"
IMAGE_ROOT = ROOT / "assets/images/products"
NUMBERED_WEBP = re.compile(r"^[1-4]\.webp$", re.IGNORECASE)


def svg_bytes(path: Path) -> bytes:
    raw = path.read_bytes()
    if len(raw) < 16:
        raise ValueError(f"SVG is empty: {path}")
    root = ET.fromstring(raw)
    if root.tag.rsplit("}", 1)[-1].casefold() != "svg":
        raise ValueError(f"Invalid SVG root: {path}")
    for element in root.iter():
        if element.tag.rsplit("}", 1)[-1].casefold() in {"script", "foreignobject"}:
            raise ValueError(f"Unsafe SVG element in {path}")
        for attribute, value in element.attrib.items():
            name = attribute.rsplit("}", 1)[-1].casefold()
            value = str(value or "").strip()
            if name in {"href", "src"} and value and not value.startswith("#"):
                raise ValueError(f"External SVG reference in {path}")
            if "javascript:" in value.casefold():
                raise ValueError(f"JavaScript URI in {path}")
            for match in re.findall(r"url\((.*?)\)", value, flags=re.IGNORECASE):
                target = match.strip().strip("\"'")
                if target and not target.startswith("#"):
                    raise ValueError(f"External SVG URL in {path}")
    return raw


def decode_source(source: Path):
    if not source.is_file():
        raise FileNotFoundError(f"Missing gallery source: {source.relative_to(ROOT)}")
    if source.suffix.casefold() == ".svg":
        import cairosvg
        payload = cairosvg.svg2png(bytestring=svg_bytes(source), unsafe=False)
    elif source.suffix.casefold() == ".webp":
        payload = source.read_bytes()
        if len(payload) < 12 or payload[:4] != b"RIFF" or payload[8:12] != b"WEBP":
            raise ValueError(f"Invalid WebP header: {source.relative_to(ROOT)}")
    else:
        raise ValueError(f"Unsupported gallery source: {source.relative_to(ROOT)}")
    with Image.open(io.BytesIO(payload)) as opened:
        opened.load()
        mode = "RGBA" if "A" in opened.getbands() or "transparency" in opened.info else "RGB"
        image = opened.convert(mode).copy()
    fingerprint = hashlib.sha256(
        f"{image.mode}:{image.width}x{image.height}:".encode("ascii") + image.tobytes()
    ).hexdigest()
    return image, fingerprint


def save_webp(image: Image.Image, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    image.save(target, "WEBP", lossless=True, method=6, exact=True)
    with Image.open(target) as check:
        check.load()
        if check.format != "WEBP" or check.size != image.size:
            raise RuntimeError(f"WebP verification failed: {target.relative_to(ROOT)}")


def convert_product(record: dict) -> tuple[int, int, int]:
    product_id = str(record.get("id") or "").strip()
    fields = record.get("fields")
    if not re.fullmatch(r"SVKS\d{6}", product_id) or not isinstance(fields, dict):
        raise ValueError(f"Invalid product record: {product_id}")
    folder = IMAGE_ROOT / product_id
    gallery = fields.get("gallery")
    if not isinstance(gallery, list) or not gallery:
        raise ValueError(f"{product_id}: gallery is missing")

    unique = []
    seen = set()
    svg_count = 0
    for value in gallery:
        filename = str(value or "").strip()
        if not filename or Path(filename).name != filename:
            raise ValueError(f"{product_id}: unsafe gallery filename {filename!r}")
        source = folder / filename
        if source.suffix.casefold() == ".svg":
            svg_count += 1
        image, fingerprint = decode_source(source)
        if fingerprint not in seen:
            seen.add(fingerprint)
            unique.append((source, image))

    if not unique or len(unique) > 4:
        raise ValueError(f"{product_id}: expected one to four unique images, found {len(unique)}")

    output_names = []
    for index, (source, image) in enumerate(unique, start=1):
        name = f"{index}.webp"
        target = folder / name
        if source.suffix.casefold() == ".webp" and source.name.casefold() == name.casefold():
            with Image.open(source) as existing:
                existing.verify()
        else:
            save_webp(image, target)
        with Image.open(target) as check:
            check.load()
            if check.format != "WEBP":
                raise ValueError(f"{product_id}/{name} is not WebP")
        output_names.append(name)

    for stale in folder.iterdir():
        if stale.is_file() and NUMBERED_WEBP.fullmatch(stale.name) and stale.name not in output_names:
            stale.unlink()

    fields["gallery"] = output_names
    fields["image"] = output_names[0]
    fields["primary_image"] = output_names[0]
    fields["image_url"] = f"/assets/images/products/{product_id}/{output_names[0]}"
    fields["gallery_dimensions"] = {
        name: [image.width, image.height] for name, (_, image) in zip(output_names, unique)
    }
    return svg_count, len(output_names), len(gallery) - len(output_names)


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if manifest.get("schema_version") != 1 or manifest.get("scope") != "SVKS000051-SVKS000250":
        raise SystemExit("Unsupported image manifest schema or scope")
    records = manifest.get("records")
    if not isinstance(records, list):
        raise SystemExit("Image manifest records must be a list")

    selected = []
    for record in records:
        product_id = str(record.get("id") or "").strip() if isinstance(record, dict) else ""
        folder = IMAGE_ROOT / product_id
        if product_id and folder.is_dir() and any(folder.glob("*.svg")):
            selected.append(record)
    if len(selected) != 72:
        raise SystemExit(f"Expected 72 reviewed SVG/mixed galleries; found {len(selected)}")

    svg_total = webp_total = duplicates_total = 0
    for record in selected:
        svg_count, webp_count, duplicates = convert_product(record)
        svg_total += svg_count
        webp_total += webp_count
        duplicates_total += duplicates

    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"Converted {svg_total} SVG gallery sources into {webp_total} sequential WebP views "
        f"across {len(selected)} product folders; removed {duplicates_total} pixel-identical duplicate views. "
        "Original SVG files are retained as source assets."
    )


if __name__ == "__main__":
    main()
