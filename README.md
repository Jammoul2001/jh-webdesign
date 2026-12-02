# Jammoul & Hosek – Website

Statische Seite (HTML, CSS, JS). Alle Schriften und Bibliotheken liegen lokal in `assets/`, es werden keine Google Fonts und keine CDNs geladen.

## Lokal ansehen

```
python serve.py
```
Dann http://127.0.0.1:5180/ öffnen. `serve.py` verbietet dem Browser das Zwischenspeichern, so sieht man nach jeder Änderung sofort die aktuelle Version.

## Aufbau

- `index.html` – Startseite
- `impressum.html`, `datenschutz.html`, `404.html`
- `assets/css/style.css` – Farben und Schriften oben unter `:root`
- `assets/js/main.js` – Animationen (GSAP, ScrollTrigger, Lenis), Menü, Akkordeon, Formular
- `assets/img/` – Favicon, Vorschaubild für geteilte Links (`og-image.png`), das `&` als SVG

## Platzhalter (alle gelb/lila markiert, Suche nach `[` oder `PLATZHALTER`)

- [x] Projekt Empire Jewelry mit Screenshot und Link (weitere Projekte folgen)
- [x] Team: Namen, Berufe, Kenntnisse
- [ ] Team-Fotos
- [x] Kontakt-E-Mail: kontakt@jh-webdesign.de (funktioniert erst, wenn Domain und Postfach gebucht sind)
- [x] Telefonnummer
- [ ] Formular an einen Dienst anbinden (z. B. Formspree), dann `data-demo` entfernen
- [ ] Domain jh-webdesign.de buchen (steht schon in den `og:`-Tags)
- [x] Impressum mit Namen und Kontakt, Datenschutzerklärung als Entwurf (vor Livegang prüfen lassen)
- [ ] Impressum/Datenschutz: Anschrift (Straße, Hausnummer, PLZ, Ort), Rechtsform, ggf. USt-IdNr.
- [ ] Datenschutz: E-Mail-Anbieter eintragen, sobald gebucht

## Vorschau auf GitHub Pages

Die Seite ist als Vorschau online: https://jammoul2001.github.io/jh-webdesign/

Für die Vorschau gilt vorübergehend:
- `index.html` hat `noindex, nofollow`, damit Suchmaschinen die halbfertige Seite nicht aufnehmen.
- `og:url` und `og:image` zeigen auf die GitHub-Adresse.
- `404.html` nutzt Pfade mit `/jh-webdesign/`.

Beim echten Start mit eigener Domain: `noindex` entfernen, `og:`-Tags auf jh-webdesign.de und die Pfade in `404.html` auf `/` zurückstellen.

## Vor dem Livegang

- [ ] Alle Platzhalter ersetzt
- [ ] Test bei 390 px und auf einem echten Handy
- [ ] 404-Seite beim Hoster einstellen
- [ ] `node_modules/` nicht mit hochladen (nur zum Kopieren der Bibliotheken gebraucht)

## Bildquellen

Fotos in `assets/img/hero/` (Mini-Websites im Hero), alle von Unsplash unter der [Unsplash-Lizenz](https://unsplash.com/de/lizenz): kostenlos, auch geschäftlich, ohne Namensnennung.

- `cafe.jpg`: https://unsplash.com/de/fotos/mann-der-kaffee-macht-QfTpbOey94s
- `praxis.jpg`: https://unsplash.com/de/fotos/arztberatung-die-einen-patienten-in-einer-praxis-konsultiert-MJmsLpeHPfg
- `handwerk.jpg`: https://unsplash.com/de/fotos/person-markiert-holztafel-mit-bleistift-GfYA6q5ESLI
