#!/bin/sh
# Avvia il server locale (serve localhost per l'accesso alla webcam) e apre il browser.
cd "$(dirname "$0")"
PORT=${1:-8000}
(sleep 1 && open "http://localhost:$PORT") 2>/dev/null &
python3 -m http.server "$PORT"
