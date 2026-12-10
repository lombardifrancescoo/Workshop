# Math House – installazione interattiva

Webcam → rilevamento multi-persona (MediaPipe ObjectDetector + ImageSegmenter, fino a 5 persone) →
sistema particellare WebGL2 **e** brano Strudel a 5 strumenti. Il video della webcam non viene mai mostrato.

## Avvio
```
npm install      # solo la prima volta (serve Node.js)
npm run dev      # → http://localhost:5173
```
Concedi la webcam, premi **Avvia Installazione** (sblocca l'audio), poi `F` o doppio click per il fullscreen.
MediaPipe e i modelli sono in `public/vendor/` (offline); i suoni di Strudel (soundfont e campioni TR909)
si scaricano al primo avvio e poi restano nella cache del browser.

## Come funziona
- **Persone → strumenti** (`src/main.js`): 1 Basso, 2 + Tastiera, 3 + Batteria, 4 + Chitarra, 5 + Synth.
  Ingresso dopo 0,6 s e con fade-in di 1 s; uscita dopo 0,3 s con fade-out di 0,4 s, sul volume reale di ogni strumento.
  Il tempo del brano non si ferma mai.
- **Persone → colore** (`public/js`): la palette segue gli strumenti attivi (viola 0–1, blu 2, verde 3, giallo 4, rosso 5).
- **Musica → grafica**: il livello reale di ogni strumento modula un parametro visivo
  (basso → nebbia delle sagome, tastiera → densità dello sfondo, batteria → grana che pulsa,
  chitarra → scie, synth → luce). Intensità regolabile nel pannello (`H`, "Reattività alla musica").

## File
- `src/song.strudel.js` – il brano (ogni strumento su un proprio `orbit`)
- `src/main.js` – audio: conteggio con debounce, fade, livelli per la grafica
- `public/js/` – grafica: rilevamento (worker), tracker delle sagome, particelle, rendering
- `con_subbass.js` – versione del brano da incollare su strudel.cc

## Tasti
- `H` pannello di calibrazione (grafica + reattività alla musica) · `F` / doppio click fullscreen
- `I` mostra/nasconde gli strumenti attivi in basso
- `1`–`5` accendono/spengono singolarmente Basso, Tastiera, Batteria, Chitarra, Synth (controllo manuale, volume pieno); `0` spegne tutto; `Esc` torna al controllo da webcam; `M` apre il mixer: slider di distanza simulata (volume ed effetti) per ogni strumento

Le impostazioni della grafica sono salvate nel localStorage del browser.
