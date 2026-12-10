# Installazione interattiva – corridoio

Webcam → rilevamento multi-persona (MediaPipe ObjectDetector + ImageSegmenter, fino a 5 istanze) → sistema particellare/granuloso WebGL2.
Il video della webcam non viene mai mostrato.

## Avvio
```
./start.sh        # oppure: python3 -m http.server 8000  →  http://localhost:8000
```
Concedi l'accesso alla webcam, poi `F` (o doppio click) per il fullscreen. Tutto funziona offline (MediaPipe e modello sono in `vendor/`).

## Tasti
- `H` mostra/nasconde il pannello di calibrazione (formazione, grana, densità, velocità, scia, colori HEX)
- `F` / doppio click: fullscreen

Le impostazioni sono salvate in localStorage del browser.
