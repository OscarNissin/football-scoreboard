#!/bin/bash
# Futistaulun läpiajo headless-Chromella: oma palvelin 127.0.0.1:llä (vapaa portti), tulos tests/run.html → POST /__result.
# Käyttö: tests/run.sh   (macOS: CHROME-muuttuja ohittaa oletuspolun)
set -u
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
trap 'kill $SRV $CHR 2>/dev/null; wait 2>/dev/null; rm -rf "$TMP"' EXIT
python3 - "$TMP" <<'PY' &
import http.server, socketserver, sys, os
tmp = sys.argv[1]
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        open(os.path.join(tmp, 'result.txt'), 'wb').write(self.rfile.read(n))
        self.send_response(204); self.end_headers()
    def log_message(self, *a): pass
with socketserver.TCPServer(('127.0.0.1', 0), H) as s:
    open(os.path.join(tmp, 'port'), 'w').write(str(s.server_address[1]))
    s.serve_forever()
PY
SRV=$!
for i in $(seq 50); do [ -s "$TMP/port" ] && break; sleep 0.1; done
PORT=$(cat "$TMP/port")
"$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$TMP/profile" --window-size=1000,900 --enable-logging=stderr --log-level=0 \
  "http://127.0.0.1:$PORT/tests/run.html" >"$TMP/chrome.log" 2>&1 &
CHR=$!
for i in $(seq 120); do [ -s "$TMP/result.txt" ] && break; sleep 0.5; done
if [ ! -s "$TMP/result.txt" ]; then echo "Aikakatkaisu: testit eivät valmistuneet"; exit 1; fi
cat "$TMP/result.txt"; echo
# Käsittelemättömät virheet myös ennen testien koukkuja (sivun latauksessa) Chromen lokista; console.error kerätään run.html:ssä
if grep "CONSOLE.*Uncaught" "$TMP/chrome.log"; then echo "FAIL konsolivirheitä Chromen lokissa"; exit 1; fi
! grep -q '^FAIL' "$TMP/result.txt"
