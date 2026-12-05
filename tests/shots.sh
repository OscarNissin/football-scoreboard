#!/bin/bash
# Kuvakaappaukset puhelinleveydellä (390 px iframe, headless Chrome ei mene alle ~500 px). Käyttö: tests/shots.sh <kohdehakemisto>
set -u
cd "$(dirname "$0")/.."
OUT="${1:?kohdehakemisto}"; mkdir -p "$OUT"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
trap 'kill $SRV 2>/dev/null; wait 2>/dev/null; rm -rf "$TMP"' EXIT
python3 -c 'import http.server,socketserver,sys
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
with socketserver.TCPServer(("127.0.0.1",0),H) as s:
    open(sys.argv[1],"w").write(str(s.server_address[1])); s.serve_forever()' "$TMP/port" &
SRV=$!
for i in $(seq 50); do [ -s "$TMP/port" ] && break; sleep 0.1; done
PORT=$(cat "$TMP/port")
for s in "setup light fi" "live light fi" "live dark fi" "goal light fi" "card dark fi" "pk light fi" "pk dark fi" "summary light fi" "summary dark en" "summary light fi 1"; do
  set -- $s
  "$CHROME" --headless=new --disable-gpu --no-first-run --hide-scrollbars --user-data-dir="$TMP/p-$1-$2-$3${4:-}" --window-size=500,844 \
    --virtual-time-budget=8000 --screenshot="$OUT/$1-$2-$3${4:+-end}.png" "http://127.0.0.1:$PORT/tests/shots.html?scene=$1&theme=$2&lang=$3&scroll=${4:-}" >/dev/null 2>&1
  echo "$OUT/$1-$2-$3${4:+-end}.png"
done
