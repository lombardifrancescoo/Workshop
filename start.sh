#!/bin/sh
# Avvia il server di sviluppo (localhost serve per la webcam) e apre il browser.
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
npm run dev -- --open
