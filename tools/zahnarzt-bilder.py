"""Erzeugt die Bilder für den Regler in „So arbeiten wir“ aus tools/zahnarzt-website.html.
Aufruf im Projektordner: python tools/zahnarzt-bilder.py   (braucht Playwright, Pillow und FFmpeg)"""
import pathlib
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor

from PIL import Image
from playwright.sync_api import sync_playwright

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = HIER.parent / "assets" / "img" / "arbeitsweise"
ANSICHTEN = (("pc", 1440, 810, 2), ("tablet", 1024, 768, 2), ("handy", 390, 620, 3))


def speichern(png):
    webp, avif = (ZIEL / f"{png.stem}.{e}" for e in ("webp", "avif"))
    Image.open(png).convert("RGB").save(webp, quality=84, method=6)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(png), "-c:v", "libaom-av1", "-still-picture", "1", "-crf", "24", "-cpu-used", "5",
                    "-pix_fmt", "yuv444p10le", str(avif)], check=True)
    return f"{png.stem}: AVIF {avif.stat().st_size // 1024} KB, WebP {webp.stat().st_size // 1024} KB"


with tempfile.TemporaryDirectory() as tmp:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for art, w, h, dpr in ANSICHTEN:
            seite = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr).new_page()
            for sprache in ("de", "en"):
                seite.goto(f"{(HIER / 'zahnarzt-website.html').as_uri()}?lang={sprache}&art={art}", wait_until="networkidle")
                seite.screenshot(path=str(pathlib.Path(tmp) / f"zahnarzt-{art}-{sprache}.png"))
        browser.close()
    with ThreadPoolExecutor(3) as pool:
        print(*pool.map(speichern, sorted(pathlib.Path(tmp).glob("*.png"))), sep="\n")
