"""Lokaler Vorschau-Server für die Website.

Start:  python serve.py
Dann:   http://127.0.0.1:5180/ im Browser öffnen

Anders als "python -m http.server" sagt dieser Server dem Browser,
dass er nichts zwischenspeichern soll. So sieht man nach jeder Änderung
sofort die aktuelle Version.
"""
import http.server
import os

PORT = 5180
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Expires", "0")
        super().end_headers()


if __name__ == "__main__":
    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), NoCacheHandler)
    print(f"Vorschau läuft auf http://127.0.0.1:{PORT}/  (Beenden mit Strg+C)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
