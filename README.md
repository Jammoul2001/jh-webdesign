# JH Develop – Website

Statische Seite (HTML, CSS, JS). Alle Schriften und Bibliotheken liegen lokal in `assets/`, es werden keine Google Fonts und keine CDNs geladen.

## Lokal ansehen

```
python serve.py
```
Dann http://127.0.0.1:5180/ öffnen. `serve.py` verbietet dem Browser das Zwischenspeichern, so sieht man nach jeder Änderung sofort die aktuelle Version.

## Aufbau

- `index.html` – Startseite. Ganz oben die Willkommens-Szene: ein nachtblaues Nebel-Video, darüber klein „WELCOME TO J&H“ als echte Schrift. `main.js` (`createFogTitle`) blendet die Schrift dort aus, wo im Video gerade dichter Nebel ist. Beim Runterscrollen steigen dunkle Wolken auf, darunter kommt der Hero mit dem Kaffee-Clip. Der Hero startet seine Animation erst, wenn man zu ihm scrollt.
- `assets/video/welcome*` – das Willkommens-Video ohne Schrift (PC 1920 × 1080, Handy 720 × 1280, je `*-av1.mp4` in AV1 mit 10 Bit für aktuelle Browser, `*.mp4` in H.264 als Ersatz für ältere Geräte, dazu ein Standbild), erzeugt mit `tools/willkommen-video.py`. Nicht als 8-Bit-WebM mit wenig Datenrate speichern, sonst zerfällt der dunkle Nebel in Klötze. Farben ändern: dort oben `FARBEN`, neu rechnen und die ausgegebenen Nebel-Schwellen in `main.js` (`FOG_LO`, `FOG_HI`) eintragen. Text, Größe und Farbe der Schrift stehen in `index.html` / `en/index.html` und in `style.css` (`.welcome__title`).
- `assets/img/welcome/` – dunkle Wolken für den Scroll-Übergang, erzeugt mit `tools/willkommen-bilder.py`
- Logo oben links: `createLogoScene` in `main.js`. Das H rennt auf den Betrachter zu, das & holt es mit einem Seil zurück (rund 3 Sekunden). Läuft einmal beim Laden, danach beim Überfahren mit der Maus, am Handy beim Antippen. Bei „Bewegung reduzieren“ bleibt das Logo still. Die Maße des H kommen aus DM Sans Bold; bei einem Schriftwechsel dort anpassen.
- `assets/img/arbeitsweise/` – Bilder für den Regler in „So arbeiten wir“: `zahnarzt-*` ist ein ausgedachtes Beispiel (Website einer Zahnarztpraxis mit Online-Buchung, kein echter Kunde), je für PC, Tablet und Handy, Deutsch und Englisch, als AVIF und WebP. Texte und Zeiten ändern: `tools/zahnarzt-website.html`, danach `python tools/zahnarzt-bilder.py`. Der Chat links ist Text in `index.html` / `en/index.html`. In `main.js`: `createTyping` tippt die letzte Nachricht, `fitBubbles` macht die Sprechblasen passend breit, `createCompare` ist der Regler.
- `impressum.html`, `datenschutz.html`, `404.html`
- `assets/css/style.css` – Farben und Schriften oben unter `:root`
- `assets/js/main.js` – Animationen (GSAP, ScrollTrigger, Lenis), Menü, Akkordeon, Formular
- `assets/img/` – Favicon, Vorschaubild für geteilte Links (`og-image.png`), das `&` als SVG
- `en/` – englische Fassung: `index.html`, `legal-notice.html`, `privacy.html` (Übersetzungen, die deutsche Fassung ist maßgeblich). Texte im Skript (Mini-Websites, Formular-Meldungen) stehen in `main.js` unter `T` und `SCENES_EN`.

## Platzhalter (alle gelb/lila markiert, Suche nach `[` oder `PLATZHALTER`)

- [x] Projekt Empire Jewelry mit Screenshot und Link (weitere Projekte folgen)
- [x] Projekt 8 Miles Barbershop mit Screenshot (`assets/img/8-miles-barbershop.jpg`) und Link zur Testversion
- [ ] 8 Miles Barbershop: nach dem Livegang Link, Screenshot und Text („Vorschau“) in DE und EN anpassen
- [x] Team: kompakt im Über-uns-Bereich (Namen, B.Eng., Maschinenbau, Kenntnisse)
- [ ] optional: kleine runde Fotos statt der Initialen J und H
- [x] Kontakt-E-Mail: kontakt@jh-develop.de (Postfach bei IONOS, Mail Basic)
- [x] Telefonnummer
- [x] Kontaktformular über Formspree angebunden (Formular „J&H Website“, ID xljnezdw, Anfragen an kontakt@jh-develop.de)
- [x] Domain jh-develop.de gebucht (IONOS)
- [x] Domain mit GitHub Pages verbunden (DNS bei IONOS, eigene Domain im Repo)
- [ ] Auftragsverarbeitungsvertrag (AVV) im IONOS-Kundenbereich abschließen
- [x] Impressum mit Namen und Kontakt, Datenschutzerklärung als Entwurf (vor Livegang prüfen lassen)
- [x] Impressum/Datenschutz: JH Develop GbR, Goerdelerweg 58, 73732 Esslingen am Neckar
- [ ] Gewerbe anmelden, danach ggf. USt-IdNr./Wirtschafts-ID im Impressum ergänzen
- [x] Datenschutz: E-Mail-Anbieter eingetragen (IONOS)

## Online

Die Seite läuft auf https://jh-develop.de/ (GitHub Pages, eigene Domain über die Datei `CNAME`, DNS bei IONOS).
Der alte Link https://jammoul2001.github.io/jh-webdesign/ leitet weiter.

- Startseiten (DE und EN) dürfen von Suchmaschinen aufgenommen werden; `robots.txt` und `sitemap.xml` liegen im Hauptordner.
- Impressum, Datenschutz und 404 haben bewusst `noindex`.
- Bei neuen Seiten: in `sitemap.xml` eintragen und `lastmod` aktualisieren.

Wichtig: Änderungen an Texten immer in beiden Sprachen machen (`index.html` und `en/index.html`, Impressum/Legal notice, Datenschutz/Privacy).

## Vor dem Livegang

- [x] Alle Platzhalter ersetzt
- [ ] Test bei 390 px und auf einem echten Handy
- [x] 404-Seite beim Hoster eingestellt
- [x] `node_modules/` nicht mit hochgeladen (nur zum Kopieren der Bibliotheken gebraucht)

## Bildquellen

Fotos in `assets/img/hero/` (Mini-Websites im Hero), alle von Unsplash unter der [Unsplash-Lizenz](https://unsplash.com/de/lizenz): kostenlos, auch geschäftlich, ohne Namensnennung.

- `cafe.jpg`: https://unsplash.com/de/fotos/mann-der-kaffee-macht-QfTpbOey94s
- `praxis.jpg`: https://unsplash.com/de/fotos/arztberatung-die-einen-patienten-in-einer-praxis-konsultiert-MJmsLpeHPfg
- `handwerk.jpg`: https://unsplash.com/de/fotos/person-markiert-holztafel-mit-bleistift-GfYA6q5ESLI
- `tools/zahnarzt-foto.jpg` (steckt in den Bildern `assets/img/arbeitsweise/zahnarzt-*`): Foto von Kari Bjorn Photography, https://unsplash.com/de/fotos/ein-zahnarztzimmer-mit-schreibtisch-und-stuhlen-Fdku_oMrDvk

Willkommens-Szene:

- `assets/video/welcome.*`, `assets/video/welcome-mobil.*` (Video und Standbild, nachtblau eingefärbt, Ende in den Anfang überblendet, mit `tools/willkommen-video.py`): Clip „A Drone Footage of a Foggy Mountain“ von Adrien JACTA, https://www.pexels.com/de-de/video/a-drone-footage-of-a-foggy-mountain-6630030/ (Pexels-Lizenz)
- `assets/img/welcome/wolke-1.webp`, `wolke-2.webp`, `wolke-3.webp` (einzelne Wolken, Himmel ausgestanzt, nachtblau eingefärbt, mit `tools/willkommen-bilder.py`): Foto von @thesollers, https://unsplash.com/de/fotos/cumuluswolken-unter-blauem-himmel-15AMBS1gM2E (Unsplash-Lizenz)

Hintergrund-Clips in `assets/video/` (auf 8 Sekunden gekürzt und komprimiert), alle von Pexels unter der [Pexels-Lizenz](https://www.pexels.com/de-de/lizenz/): kostenlos, auch geschäftlich, ohne Namensnennung.

- `code.mp4`: https://www.pexels.com/de-de/video/hande-laptop-tippen-bildschirm-13522169/
- `cafe.mp4`: https://www.pexels.com/de-de/video/frisch-gebruhter-kaffee-wird-in-eine-tasse-gegossen-36841916/
- `praxis.mp4`: https://www.pexels.com/de-de/video/frau-schreiben-arzt-gesundheit-4352136/
- `handwerk.mp4`: https://www.pexels.com/de-de/video/handwerker-bearbeitet-holz-in-der-werkstatt-35323777/
