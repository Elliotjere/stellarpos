#!/usr/bin/env python3
"""Export a portable image overlay; never change the Lovable working tree."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import io
import json
from pathlib import Path
import subprocess

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = "https://stellarpos.lovable.app"


def export_one(pointer, output):
    asset = json.loads(pointer.read_text())
    relative = pointer.relative_to(ROOT)
    group = "hardware" if "hardware" in relative.parts else "site-assets"
    # Include the ID so filenames and long-lived caches cannot collide.
    stem = pointer.name.removesuffix(".asset.json")
    stem = Path(stem).stem if Path(stem).suffix else stem
    data = subprocess.run(
        ["curl", "--fail", "--silent", "--show-error", "--location",
         "--retry", "2", "--max-time", "60", SOURCE + asset["url"]],
        check=True, capture_output=True,
    ).stdout
    with Image.open(io.BytesIO(data)) as original:
        original.load()
        image = ImageOps.exif_transpose(original)
        # Keep source resolution for legible specification sheets. No upscaling.
        has_alpha = "A" in image.getbands() or "transparency" in image.info
        image = image.convert("RGBA" if has_alpha else "RGB")
        webp = io.BytesIO()
        image.save(webp, "WEBP", quality=85, method=6)
        optimized = webp.getvalue()
        width, height = image.size
    # Avoid making already-small original images larger.
    if len(optimized) < len(data):
        content, extension = optimized, ".webp"
    else:
        content = data
        extension = Path(asset["original_filename"]).suffix.lower()
    filename = f"{stem}-{asset['asset_id'][:8]}{extension}"
    public_path = Path("public") / group / filename
    target = output / public_path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(content)
    url = f"/{group}/{filename}"
    # Keep existing imports and .url usage intact, but remove the CDN dependency.
    local_pointer = output / relative
    local_pointer.parent.mkdir(parents=True, exist_ok=True)
    local_pointer.write_text(json.dumps({"url": url}, indent=2) + "\n")
    return {
        "pointer": str(relative), "file": str(public_path), "url": url,
        "source_url": SOURCE + asset["url"], "original_bytes": len(data),
        "exported_bytes": len(content), "width": width, "height": height,
        "sha256": hashlib.sha256(content).hexdigest(),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path,
                        help="New directory outside this repository")
    args = parser.parse_args()
    output = args.output.resolve()
    if output == ROOT or ROOT in output.parents or output in ROOT.parents:
        parser.error("Output must be outside this repository and its parents")
    if output.exists():
        parser.error("Output directory already exists; choose a new directory")
    pointers = sorted((ROOT / "src/assets").rglob("*.asset.json"))
    if not pointers:
        parser.error("No image pointers found")
    output.mkdir(parents=True)
    # Any failure stops the export. Do not use a partially exported directory.
    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = list(pool.map(lambda p: export_one(p, output), pointers))
    manifest = {
        "image_count": len(rows),
        "original_bytes": sum(r["original_bytes"] for r in rows),
        "exported_bytes": sum(r["exported_bytes"] for r in rows),
        "images": rows,
    }
    (output / "image-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    (output / "README-IMAGES.md").write_text(
        "# StellarPOS portable images\n\n"
        "This is an overlay, not the complete website.\n\n"
        "1. Use a separate checkout of the website for independent hosting.\n"
        "2. Copy BOTH public/ and src/ from this package into that checkout, "
        "merging directories and replacing matching image pointer files.\n"
        "3. Keep the existing imports: the JSON files now contain local image URLs. "
        "The actual JPG/PNG/WebP files are included under public/.\n"
        "4. Build using the website's existing deployment setup. Deploy the "
        "public images alongside it; an HTML-only copy is not sufficient for "
        "this server-rendered application.\n"
        "5. Check the home page, product catalog, product galleries and industry "
        "pages. All image URLs should be /hardware/ or /site-assets/, not /__l5e/.\n\n"
        "Use a long cache lifetime for these ID-versioned image filenames and "
        "preserve the site's existing lazy loading. Do not apply long caching "
        "to HTML. WebP quality is 85 where smaller than the original; source "
        "resolution and transparency are preserved. No product photos were generated.\n\n"
        "Commit these image files in your independent hosting repository if desired. "
        "Keep the Lovable-connected checkout unchanged: its images use Lovable CDN. "
        "This package needs no connection to that CDN once installed.\n\n"
        "image-manifest.json lists every file, dimensions and SHA-256 checksum. "
        "Do not use an export without this manifest: it may be incomplete.\n"
    )
    print(json.dumps({k: v for k, v in manifest.items() if k != "images"}, indent=2))


if __name__ == "__main__":
    main()