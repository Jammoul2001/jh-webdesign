"""Baut das Hintergrundvideo der Willkommens-Szene (Nebel am Berg, nachtblau).

Quelle: Nebel-Clip von Pexels (siehe README, Bildquellen). Das Skript
1. faerbt den Clip dunkel nachtblau ein (Verlaufskarte auf die Helligkeit),
2. blendet das Ende in den Anfang (nahtlose Schleife),
3. schreibt WebM (VP9) und MP4 (H.264) fuer PC (Full HD) und Handy (9:16) plus Standbilder.

Der Schriftzug "WELCOME TO J&H" steckt NICHT im Video: er ist echte Schrift auf der Seite
(scharf auf jedem Bildschirm). main.js liest die Helligkeit des Videos hinter der Schrift
und blendet sie dort aus, wo dichter Nebel ist. Die passenden Schwellen (NEBEL_JS) gibt
dieses Skript am Ende aus: bei geaenderten FARBEN in main.js (FOG_LO, FOG_HI) nachtragen.

Aufruf (aus dem Projektordner):
  python tools/willkommen-video.py <nebel-berg.mp4> assets/video            -> Videos
  python tools/willkommen-video.py <nebel-berg.mp4> <ordner> --vorschau    -> nur Probebilder

Braucht: numpy, Pillow, imageio-ffmpeg.
"""
import sys
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image

src, out = sys.argv[1], Path(sys.argv[2])
VORSCHAU = "--vorschau" in sys.argv
FPS = 25
UEBERBLENDEN = 2.0          # Sekunden, Ende -> Anfang

# Formate: Name, Ausgabegroesse, Ausschnitt aus der 1920x1080-Quelle
# PC in voller Aufloesung; Handy-Ausschnitt ist in der Quelle nur 608 px breit, 720 reichen
FORMATE = [
    ("welcome", (1920, 1080), "scale=1920:1080:flags=lanczos"),
    ("welcome-mobil", (720, 1280), "crop=608:1080:380:0,scale=720:1280:flags=lanczos"),
]

# Verlaufskarte: Quell-Helligkeit -> Nachtblau (Schatten fast schwarz, Nebel gedaempftes Blau)
STOPS = [0.00, 0.18, 0.34, 0.46, 0.58, 0.72, 0.88, 1.00]
FARBEN = np.array([[0, 0, 3], [3, 4, 12], [8, 9, 26], [14, 16, 42],
                   [22, 26, 64], [30, 35, 86], [40, 46, 108], [60, 66, 142]], np.float32)

# Ab dieser Quell-Helligkeit verdeckt Nebel die Schrift (hinter der Schrift: 0.45 bis 0.60)
NEBEL_AB, NEBEL_VOLL = 0.48, 0.63

RNG = np.random.default_rng(1)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def einfaerben(L):
    return np.stack([np.interp(L, STOPS, FARBEN[:, c]) for c in range(3)], -1)


def frames(vf, size):
    w, h = size
    gen = imageio_ffmpeg.read_frames(src, pix_fmt="rgb24", output_params=["-vf", vf])
    next(gen)  # Metadaten
    for raw in gen:
        yield np.frombuffer(raw, np.uint8).reshape(h, w, 3)


def bearbeiten(rgb):
    f = rgb.astype(np.float32) / 255.0
    L = f[..., 0] * 0.2126 + f[..., 1] * 0.7152 + f[..., 2] * 0.0722
    bild = einfaerben(L)
    # leichtes Rauschen gegen Farbstufen in den dunklen Verlaeufen
    bild += RNG.normal(0, 0.6, bild.shape[:2])[..., None]
    return np.clip(bild + 0.5, 0, 255).astype(np.uint8)


def schreiben(name, size, vf):
    n_ueber = int(UEBERBLENDEN * FPS)

    if VORSCHAU:
        out.mkdir(parents=True, exist_ok=True)
        for i, rgb in enumerate(frames(vf, size)):
            if i % 100 == 0:
                Image.fromarray(bearbeiten(rgb)).save(out / f"{name}-{i:03d}.jpg", quality=88)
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
                                    output_params=["-crf", "22", "-b:v", "0", "-row-mt", "1",
                                                   "-deadline", "good", "-cpu-used", "2", "-an"]),
        imageio_ffmpeg.write_frames(str(out / f"{name}.mp4"), size, fps=FPS, codec="libx264",
                                    macro_block_size=1, pix_fmt_out="yuv420p",
                                    output_params=["-crf", "21", "-preset", "slow", "-profile:v", "high",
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
        bild = bearbeiten(rgb)
        if i == 0:
            Image.fromarray(bild).save(out / f"{name}.jpg", quality=86, optimize=True, progressive=True)
        for s in schreiber:
            s.send(np.ascontiguousarray(bild))
    for s in schreiber:
        s.close()
    print(name, n_aus, "Bilder")


for name, size, vf in FORMATE:
    schreiben(name, size, vf)

# Schwellen fuer main.js: Helligkeit (0..1) des eingefaerbten Videos bei NEBEL_AB / NEBEL_VOLL
luma = lambda c: float(c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722) / 255
print("NEBEL_JS FOG_LO = %.3f, FOG_HI = %.3f" % (luma(einfaerben(np.array(NEBEL_AB))),
                                                 luma(einfaerben(np.array(NEBEL_VOLL)))))
print("fertig")
