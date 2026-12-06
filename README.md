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
- `en/` – englische Fassung: `index.html`, `legal-notice.html`, `privacy.html` (Übersetzungen, die deutsche Fassung ist maßgeblich). Texte im Skript (Mini-Websites, Formular-Meldungen) stehen in `main.js` unter `T` und `SCENES_EN`.

## Platzhalter (alle gelb/lila markiert, Suche nach `[` oder `PLATZHALTER`)

- [x] Projekt Empire Jewelry mit Screenshot und Link (weitere Projekte folgen)
- [x] Team: kompakt im Über-uns-Bereich (Namen, B.Eng., Maschinenbau, Kenntnisse)
- [ ] optional: kleine runde Fotos statt der Initialen J und H
- [x] Kontakt-E-Mail: kontakt@jh-develop.de (Postfach bei IONOS, Mail Basic)
- [x] Telefonnummer
- [ ] Formspree-ID eintragen: in `index.html` und `en/index.html` `DEINE-FORM-ID` ersetzen (Senden, Meldungen und Spam-Schutz sind fertig)
- [x] Domain jh-develop.de gebucht (IONOS)
- [ ] Domain mit GitHub Pages verbinden (DNS bei IONOS, eigene Domain im Repo)
- [ ] Auftragsverarbeitungsvertrag (AVV) im IONOS-Kundenbereich abschließen
- [x] Impressum mit Namen und Kontakt, Datenschutzerklärung als Entwurf (vor Livegang prüfen lassen)
- [ ] Impressum/Datenschutz: Anschrift (Straße, Hausnummer, PLZ, Ort), Rechtsform, ggf. USt-IdNr.
- [ ] Datenschutz: E-Mail-Anbieter eintragen, sobald gebucht

## Vorschau auf GitHub Pages

Die Seite ist als Vorschau online: https://jh-develop.de/ (vorher https://jammoul2001.github.io/jh-webdesign/, leitet weiter)

Für die Vorschau gilt vorübergehend:
- `index.html` hat `noindex, nofollow`, damit Suchmaschinen die halbfertige Seite nicht aufnehmen.
- Die Datei `CNAME` enthält die eigene Domain jh-develop.de.

Beim echten Start mit eigener Domain: `noindex` entfernen, `og:`-Tags und `hreflang`-Links (DE und EN) auf jh-develop.de und die Pfade in `404.html` auf `/` zurückstellen.

Wichtig: Änderungen an Texten immer in beiden Sprachen machen (`index.html` und `en/index.html`, Impressum/Legal notice, Datenschutz/Privacy).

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

Hintergrund-Clips in `assets/video/` (auf 8 Sekunden gekürzt und komprimiert), alle von Pexels unter der [Pexels-Lizenz](https://www.pexels.com/de-de/lizenz/): kostenlos, auch geschäftlich, ohne Namensnennung.

- `code.mp4`: https://www.pexels.com/de-de/video/hande-laptop-tippen-bildschirm-13522169/
- `cafe.mp4`: https://www.pexels.com/de-de/video/frisch-gebruhter-kaffee-wird-in-eine-tasse-gegossen-36841916/
- `praxis.mp4`: https://www.pexels.com/de-de/video/frau-schreiben-arzt-gesundheit-4352136/
- `handwerk.mp4`: https://www.pexels.com/de-de/video/handwerker-bearbeitet-holz-in-der-werkstatt-35323777/
