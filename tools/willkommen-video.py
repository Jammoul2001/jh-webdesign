"""Baut das Hintergrundvideo der Willkommens-Szene ("WELCOME TO J&H" im Nebel).

Quelle: Nebel-Clip von Pexels (siehe README, Bildquellen). Das Skript
1. faerbt den Clip dunkel nachtblau ein (Verlaufskarte auf die Helligkeit),
2. setzt den Schriftzug in DM Sans hinein, dichter Nebel verdeckt ihn dabei,
3. blendet das Ende in den Anfang (nahtlose Schleife),
4. schreibt WebM (VP9) und MP4 (H.264) fuer PC (16:9) und Handy (9:16) plus Standbilder.

Aufruf (aus dem Projektordner):
  python tools/willkommen-video.py <nebel-berg.mp4> assets/video            -> Videos
  python tools/willkommen-video.py <nebel-berg.mp4> <ordner> --vorschau    -> nur Probebilder

Braucht: numpy, Pillow, scipy, imageio-ffmpeg, playwright (Chromium) fuer die Schrift.
"""
import base64
import sys
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

src, out = sys.argv[1], Path(sys.argv[2])
VORSCHAU = "--vorschau" in sys.argv
ROOT = Path(__file__).resolve().parent.parent
FPS = 25
UEBERBLENDEN = 2.0          # Sekunden, Ende -> Anfang

TEXT = "WELCOME TO J&amp;H"
TEXT_FARBE = np.array([70, 74, 226], np.float32)   # Markenblau, etwas gedaempft

# Formate: Name, Ausgabegroesse, Ausschnitt aus der 1920x1080-Quelle, Schriftgroesse (px)
FORMATE = [
    ("welcome", (1600, 900), "scale=1600:900", 36),
    ("welcome-mobil", (720, 1280), "crop=608:1080:380:0,scale=720:1280", 44),
]

# Verlaufskarte: Quell-Helligkeit -> Nachtblau (Schatten fast schwarz, Nebel gedaempftes Blau)
STOPS = [0.00, 0.18, 0.34, 0.46, 0.58, 0.72, 0.88, 1.00]
FARBEN = np.array([[0, 0, 3], [3, 4, 12], [8, 9, 26], [14, 16, 42],
                   [22, 26, 64], [30, 35, 86], [40, 46, 108], [60, 66, 142]], np.float32)

# Nebel verdeckt die Schrift: ab dieser (weichgezeichneten) Quell-Helligkeit.
# Hinter der Schrift liegt die Quelle zwischen 0.45 und 0.60 -> dichte Schwaden decken ab.
NEBEL_AB, NEBEL_VOLL, NEBEL_STAERKE = 0.48, 0.63, 0.85


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def text_maske(w, h, px):
    """Schriftzug mit der echten Webfont im Browser rendern -> Deckkraft 0..1"""
    from playwright.sync_api import sync_playwright
    font = base64.b64encode((ROOT / "assets/fonts/dm-sans-latin-wght-normal.woff2").read_bytes()).decode()
    html = f"""<!doctype html><html><head><style>
      @font-face {{ font-family: D; src: url(data:font/woff2;base64,{font}) format('woff2'); font-weight: 100 1000; }}
      html, body {{ margin: 0; width: {w}px; height: {h}px; background: transparent; }}
      body {{ display: grid; place-items: center; }}
      p {{ margin: 0; font: 300 {px}px/1 D; letter-spacing: .06em; color: #fff; white-space: nowrap; }}
    </style></head><body><p>{TEXT}</p></body></html>"""
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.set_content(html)
        pg.evaluate("document.fonts.ready")
        png = pg.screenshot(omit_background=True)
        b.close()
    from io import BytesIO
    return np.asarray(Image.open(BytesIO(png)).convert("RGBA"), np.float32)[..., 3] / 255.0


def frames(vf, size):
    w, h = size
    gen = imageio_ffmpeg.read_frames(src, pix_fmt="rgb24", output_params=["-vf", vf])
    next(gen)  # Metadaten
    for raw in gen:
        yield np.frombuffer(raw, np.uint8).reshape(h, w, 3)


def bearbeiten(rgb, maske):
    f = rgb.astype(np.float32) / 255.0
    L = f[..., 0] * 0.2126 + f[..., 1] * 0.7152 + f[..., 2] * 0.0722
    bild = np.stack([np.interp(L, STOPS, FARBEN[:, c]) for c in range(3)], -1)
    # Nebeldichte: helle, weich gezeichnete Stellen der Quelle
    nebel = smoothstep(NEBEL_AB, NEBEL_VOLL, ndi.gaussian_filter(L, 6))
    a = (maske * (1 - NEBEL_STAERKE * nebel))[..., None]
    bild = bild * (1 - a) + TEXT_FARBE * a
    return np.clip(bild + 0.5, 0, 255).astype(np.uint8)


def schreiben(name, size, vf, px):
    w, h = size
    maske = text_maske(w, h, px)
    n_ueber = int(UEBERBLENDEN * FPS)

    if VORSCHAU:
        out.mkdir(parents=True, exist_ok=True)
        for i, rgb in enumerate(frames(vf, size)):
            if i % 100 == 0:
                Image.fromarray(bearbeiten(rgb, maske)).save(out / f"{name}-{i:03d}.jpg", quality=88)
        return

    # 1. Durchgang: Anzahl Bilder und das Ende fuers Ueberblenden merken
    ende = []
    n = 0
    for rgb in frames(vf, size):
        ende.append(rgb.copy())
        ende = ende[-n_ueber:]
        n += 1
    n_aus = n - n_ueber

    schreiber = [
        imageio_ffmpeg.write_frames(str(out / f"{name}.webm"), size, fps=FPS, codec="libvpx-vp9",
                                    macro_block_size=1, pix_fmt_out="yuv420p",
                                    output_params=["-crf", "30", "-b:v", "0", "-row-mt", "1",
                                                   "-deadline", "good", "-cpu-used", "2", "-an"]),
        imageio_ffmpeg.write_frames(str(out / f"{name}.mp4"), size, fps=FPS, codec="libx264",
                                    macro_block_size=1, pix_fmt_out="yuv420p",
                                    output_params=["-crf", "23", "-preset", "slow", "-profile:v", "high",
                                                   "-movflags", "+faststart", "-an"]),
    ]
    for s in schreiber:
        s.send(None)
    # 2. Durchgang: Anfang mit dem Ende ueberblenden, Ende weglassen
    for i, rgb in enumerate(frames(vf, size)):
        if i >= n_aus:
            break
        if i < n_ueber:
            t = smoothstep(0, 1, (i + 0.5) / n_ueber)
            rgb = (ende[i].astype(np.float32) * (1 - t) + rgb.astype(np.float32) * t).astype(np.uint8)
        bild = bearbeiten(rgb, maske)
        if i == 0:
            Image.fromarray(bild).save(out / f"{name}.jpg", quality=82, optimize=True, progressive=True)
        for s in schreiber:
            s.send(np.ascontiguousarray(bild))
    for s in schreiber:
        s.close()
    print(name, n_aus, "Bilder")


for name, size, vf, px in FORMATE:
    schreiben(name, size, vf, px)
print("fertig")
