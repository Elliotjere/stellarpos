"""Run with python3 scripts/test-export-images.py."""
import importlib.util
import io
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

from PIL import Image

spec = importlib.util.spec_from_file_location("image_export", Path(__file__).with_name("export-images.py"))
exporter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(exporter)


class ExportTests(unittest.TestCase):
    def test_real_files_and_local_pointers_preserve_transparency_and_resolution(self):
        source = io.BytesIO()
        Image.new("RGBA", (640, 480), (255, 0, 0, 100)).save(source, "PNG")
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "repo"
            pointer = root / "src/assets/hardware/device.png.asset.json"
            pointer.parent.mkdir(parents=True)
            pointer.write_text(json.dumps({"url": "/__l5e/assets-v1/id/device.png", "asset_id": "12345678-9012", "original_filename": "device.png"}))
            before = pointer.read_bytes()
            out = Path(tmp) / "export"
            with patch.object(exporter, "ROOT", root), patch.object(exporter.subprocess, "run", return_value=subprocess.CompletedProcess([], 0, stdout=source.getvalue())):
                row = exporter.export_one(pointer, out)
            self.assertEqual(pointer.read_bytes(), before)
            self.assertNotIn("/__l5e/", json.loads((out / row["pointer"]).read_text())["url"])
            self.assertTrue(row["url"].startswith("/hardware/"))
            self.assertLessEqual(row["exported_bytes"], row["original_bytes"])
            with Image.open(out / row["file"]) as image:
                self.assertEqual(image.size, (640, 480))
                self.assertIn("A", image.getbands())

    def test_download_failure_is_not_replaced_with_a_fake_image(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            pointer = root / "src/assets/logo.png.asset.json"
            pointer.parent.mkdir(parents=True)
            pointer.write_text(json.dumps({"url": "/missing", "asset_id": "12345678", "original_filename": "logo.png"}))
            with patch.object(exporter, "ROOT", root), patch.object(exporter.subprocess, "run", side_effect=subprocess.CalledProcessError(22, "curl")):
                with self.assertRaises(subprocess.CalledProcessError):
                    exporter.export_one(pointer, root / "out")

    def test_palette_transparency_survives_export(self):
        source = io.BytesIO()
        palette = Image.new("P", (600, 400), 0)
        palette.putpalette([255, 255, 255] + [0, 0, 0] * 255)
        palette.save(source, "PNG", transparency=0)
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "repo"
            pointer = root / "src/assets/logo.png.asset.json"
            pointer.parent.mkdir(parents=True)
            pointer.write_text(json.dumps({"url": "/logo.png", "asset_id": "12345678", "original_filename": "logo.png"}))
            out = Path(tmp) / "export"
            with patch.object(exporter, "ROOT", root), patch.object(exporter.subprocess, "run", return_value=subprocess.CompletedProcess([], 0, stdout=source.getvalue())):
                row = exporter.export_one(pointer, out)
            with Image.open(out / row["file"]) as image:
                self.assertEqual(image.convert("RGBA").getpixel((0, 0))[3], 0)


if __name__ == "__main__":
    unittest.main()