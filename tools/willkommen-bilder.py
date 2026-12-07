"""Erzeugt die dunklen Wolken fuer den Scroll-Uebergang der Willkommens-Szene.

Aus einem Foto mit Haufenwolken vor blauem Himmel werden drei Wolken ausgestanzt
(Himmel per Farbe weg) und nachtblau eingefaerbt, passend zum Nebel-Video.

Aufruf (aus dem Projektordner):
  python tools/willkommen-bilder.py <wolken-einzeln.jpg> assets/img/welcome

Das Originalfoto liegt nicht im Projekt, Quelle siehe README (Bildquellen).
Das Video selbst baut tools/willkommen-video.py.
"""
import sys

import numpy as np
from PIL import Image

src_einzeln, out = sys.argv[1:3]


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def gradient_map(L, stops, cols):
    cols = np.asarray(cols, dtype=np.float32)
    return np.stack([np.interp(L, stops, cols[:, c]) for c in range(3)], axis=-1)


def to_img(rgb, alpha):
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    a = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    return Image.fromarray(np.dstack([rgb, a]), "RGBA")


# Verlaufskarte: wie das Video, Schatten fast schwarz, Lichtkanten gedaempftes Blau
DUO_WOLKE = ([0.0, 0.45, 0.75, 1.0],
             [[2, 3, 10], [10, 12, 32], [22, 26, 64], [44, 50, 112]])

rgb = np.asarray(Image.open(src_einzeln).convert("RGB"), dtype=np.float32)
R, B = rgb[..., 0], rgb[..., 2]
key = (B - R) / (B + 1.0)                          # Himmel blau-tuerkis, Wolken neutral/warm
a_einz = 1.0 - smoothstep(0.02, 0.38, key)
Le = rgb.mean(axis=-1) / 255.0
rgb_einz = gradient_map(Le, *DUO_WOLKE)


def sprite(box, name, width):
    x0, y0, x1, y1 = box
    a = a_einz[y0:y1, x0:x1].copy()
    h, w = a.shape
    # an den Schnittkanten weich ausblenden
    fx = smoothstep(0, 0.12, np.linspace(0, 1, w)) * smoothstep(0, 0.12, np.linspace(1, 0, w))
    fy = smoothstep(0, 0.14, np.linspace(0, 1, h)) * smoothstep(0, 0.14, np.linspace(1, 0, h))
    a *= fy[:, None] * fx[None, :]
    im = to_img(rgb_einz[y0:y1, x0:x1], a)
    im = im.resize((width, int(width * h / w)), Image.LANCZOS)
    im.save(f"{out}/{name}", quality=78, alpha_quality=88, method=6)
    print(name, im.size)


sprite((940, 520, 2390, 1320), "wolke-1.webp", 1400)   # grosse Haufenwolke
sprite((0, 1020, 1260, 1560), "wolke-2.webp", 1100)    # lange flache Wolke unten links
sprite((0, 40, 1460, 780), "wolke-3.webp", 1100)       # Schaefchenwolken oben links

print("fertig")
