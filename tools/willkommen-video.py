"""Baut das Hintergrundvideo der Willkommens-Szene (Nebel am Berg, nachtblau).

Quelle: Nebel-Clip von Pexels (siehe README, Bildquellen). Das Skript
1. faerbt den Clip dunkel nachtblau ein (Verlaufskarte auf die Helligkeit),
2. blendet das Ende in den Anfang (nahtlose Schleife),
3. schreibt fuer PC (Full HD) und Handy (9:16) je zwei MP4 plus Standbild:
   *-av1.mp4  AV1 mit 10 Bit, fuer aktuelle Browser (sehr klein und ohne Kloetze)
   *.mp4      H.264, Ersatz fuer aeltere Geraete (u. a. viele iPhones)

Wichtig gegen "Verpixeln": gerechnet wird durchgehend in 16 Bit. Dunkle, weiche Verlaeufe
zerfallen bei 8 Bit und wenig Datenrate in Kloetze (so war es mit der alten VP9-Fassung).

Der Schriftzug "WELCOME TO J&H" steckt NICHT im Video: er ist echte Schrift auf der Seite
(scharf auf jedem Bildschirm). main.js liest die Helligkeit des Videos hinter der Schrift
und blendet sie dort aus, wo dichter Nebel ist. Die passenden Schwellen (NEBEL_JS) gibt
dieses Skript am Ende aus: bei geaenderten FARBEN in main.js (FOG_LO, FOG_HI) nachtragen.

Aufruf (aus dem Projektordner):
  python tools/willkommen-video.py <nebel-berg.mp4> assets/video            -> Videos
  python tools/willkommen-video.py <nebel-berg.mp4> <ordner> --vorschau    -> nur Probebilder

Braucht: numpy, Pillow und ffmpeg im Pfad (mit libsvtav1 und libx264, z. B. winget Gyan.FFmpeg).
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

src, out = sys.argv[1], Path(sys.argv[2])
VORSCHAU = "--vorschau" in sys.argv
FPS = 25
UEBERBLENDEN = 2.0          # Sekunden, Ende -> Anfang

# Formate: Name, Ausgabegroesse, Ausschnitt aus der 1920x1080-Quelle
# PC in voller Aufloesung; Handy-Ausschnitt ist in der Quelle nur 608 px breit, 720 reichen
# hqdn3d glaettet leicht die Kompressionsspuren, die schon in der Quelle stecken
GLATT = "format=yuv420p10le,hqdn3d=1:1:4:4,"
FORMATE = [
    ("welcome", (1920, 1080), GLATT + "scale=1920:1080:flags=lanczos"),
    ("welcome-mobil", (720, 1280), GLATT + "crop=608:1080:380:0,scale=720:1280:flags=lanczos"),
]

# Qualitaet: kleinere Zahl = besser und groesser
CRF_AV1, CRF_H264 = 24, 18
FARBRAUM = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]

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


def helligkeit(vf, size):
    """Liefert Bild fuer Bild die Helligkeit der Quelle (0..1)."""
    w, h = size
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", vf, "-f", "rawvideo",
                          "-pix_fmt", "rgb48le", "-"], stdout=subprocess.PIPE)
    while len(raw := p.stdout.read(w * h * 6)) == w * h * 6:
        f = np.frombuffer(raw, np.uint16).reshape(h, w, 3).astype(np.float32) / 65535
        yield f[..., 0] * 0.2126 + f[..., 1] * 0.7152 + f[..., 2] * 0.0722


def bearbeiten(L):
    bild = einfaerben(L)
    # leichtes Rauschen gegen Farbstufen in den dunklen Verlaeufen
    bild += RNG.normal(0, 0.6, bild.shape[:2])[..., None]
    return np.clip(bild, 0, 255)


def als_jpg(bild, pfad):
    # 4:4:4 (subsampling=0): das Blau steckt fast nur in den Farbkanaelen, sonst wird es fleckig
    Image.fromarray((bild + 0.5).astype(np.uint8)).save(pfad, quality=90, subsampling=0,
                                                        optimize=True, progressive=True)


def schreiben(name, size, vf):
    n_ueber = int(UEBERBLENDEN * FPS)
    w, h = size
    out.mkdir(parents=True, exist_ok=True)

    if VORSCHAU:
        for i, L in enumerate(helligkeit(vf, size)):
            if i % 100 == 0:
                als_jpg(bearbeiten(L), out / f"{name}-{i:03d}.jpg")
        return

    # 1. Durchgang: Anzahl Bilder und das Ende fuers Ueberblenden merken
    ende = []
    n = 0
    for L in helligkeit(vf, size):
        ende = (ende + [L])[-n_ueber:]
        n += 1
    n_aus = n - n_ueber

    wandeln = "scale=out_color_matrix=bt709:out_range=tv,format="
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb48le", "-s", f"{w}x{h}",
         "-r", str(FPS), "-i", "-",
         # film-grain: feines Korn, das erst beim Abspielen entsteht (kostet keine Dateigroesse)
         "-map", "0:v", "-vf", wandeln + "yuv420p10le", "-c:v", "libsvtav1", "-preset", "3",
         "-crf", str(CRF_AV1), "-svtav1-params",
         "tune=0:film-grain=6:film-grain-denoise=0:enable-variance-boost=1",
         *FARBRAUM, "-movflags", "+faststart", str(out / f"{name}-av1.mp4"),
         # aq-mode=3 gibt dunklen Flaechen mehr Daten
         "-map", "0:v", "-vf", wandeln + "yuv420p", "-c:v", "libx264", "-preset", "slower",
         "-crf", str(CRF_H264), "-profile:v", "high", "-level", "4.0", "-x264-params",
         "ref=4:aq-mode=3:aq-strength=1.0:deblock=1,1",
         *FARBRAUM, "-movflags", "+faststart", str(out / f"{name}.mp4")],
        stdin=subprocess.PIPE)
    # 2. Durchgang: Anfang mit dem Ende ueberblenden, Ende weglassen
    for i, L in enumerate(helligkeit(vf, size)):
        if i >= n_aus:
            continue  # nicht abbrechen, sonst meckert ffmpeg ueber die geschlossene Leitung
        if i < n_ueber:
            t = smoothstep(0, 1, (i + 0.5) / n_ueber)
            L = ende[i] * (1 - t) + L * t
        bild = bearbeiten(L)
        if i == 0:
            als_jpg(bild, out / f"{name}.jpg")
        enc.stdin.write((bild / 255 * 65535 + 0.5).astype(np.uint16).tobytes())
    enc.stdin.close()
    if enc.wait():
        sys.exit("ffmpeg ist fehlgeschlagen")
    print(name, n_aus, "Bilder")


for name, size, vf in FORMATE:
    schreiben(name, size, vf)

# Schwellen fuer main.js: Helligkeit (0..1) des eingefaerbten Videos bei NEBEL_AB / NEBEL_VOLL
luma = lambda c: float(c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722) / 255
print("NEBEL_JS FOG_LO = %.3f, FOG_HI = %.3f" % (luma(einfaerben(np.array(NEBEL_AB))),
                                                 luma(einfaerben(np.array(NEBEL_VOLL)))))
print("fertig")
