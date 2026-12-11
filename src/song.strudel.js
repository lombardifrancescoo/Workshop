// MATH HOUSE — 124 BPM, in La maggiore
// house in 4/4 sotto, poliritmi math rock sopra (7 contro 16, 5 contro 8)
//
// Versione per l'installazione: i 5 strumenti sono 5 pattern indipendenti,
// ognuno su un proprio orbit (1 basso, 2 tastiera, 3 batteria, 4 chitarra, 5 synth), così main.js
// può dissolvere il volume di ogni strumento in tempo reale a livello Web Audio.
// Il tempo NON si ferma mai: gli strumenti "spenti" girano a volume 0 e rientrano in sincrono.
// Fuori dall'installazione (es. strudel.cc) non c'è nessun controllo e suonano tutti.
setcpm(124/4)

// sus(base, max): parametro letto a ogni nota da globalThis.__fx.keysSustain (0..1, scritto da main.js); fuori dall'installazione vale base
const sus = (a, b) => signal(() => a + (b - a) * (globalThis.__fx?.keysSustain ?? 0))

const prog = "<A^9 E^7 F#m9 C#m7>"

// ── 1) BASSO ───────────────────────────────
// sub bass: tono costante e profondo (sinusoide), sempre sotto i ~110 Hz, nessuna pausa.
// Cambia solo l'altezza, lentamente: 2-3 note per battuta (@n = durata in sedicesimi).
// Ciclo di 8 battute: A-E-F#m-C#m con movimento minimo (1-4), poi un po' più mosso (5-8)
const basso = note(`<
  [a1@12 e2@4]
  [e1@12 b1@4]
  [f#1@12 c#2@4]
  [c#2@12 g#1@4]
  [a1@8 c#2@4 e2@4]
  [e1@8 g#1@4 b1@4]
  [f#1@8 a1@4 c#2@4]
  [c#2@8 e2@4 g#1@4]
>`)
  .s("sine")
  .fm(1.5).fmh(1)  // FM con rapporto intero: armoniche medio-basse (calde, non metalliche) udibili su speaker piccoli
  .shape(.15)      // un filo di saturazione in più
  .lpf(sine.range(500, 800).slow(8))  // lascia passare le armoniche FM, con una lenta apertura
  .attack(.02).decay(0).sustain(1).release(.08)
  .legato(1)       // ogni nota occupa tutta la sua durata: il suono è continuo
  .gain(.9)
  .orbit(1)

// ── 2) TASTIERA ────────────────────────────
// stab di Rhodes con ritmo 3+3+3+3+4
const tastiera = chord(prog)
  .struct("x ~ ~ x ~ ~ x ~ ~ x ~ ~ x ~ ~ ~")
  .anchor("c5").voicing()
  .s("gm_epiano1")
  .gain(.55)
  .room(.3)
  .legato(sus(1, 3)).release(sus(.1, 1.5))   // mano sinistra alzata: gli stab si allungano e si sovrappongono (sustain)
  .orbit(2)

// ── 3) BATTERIA ────────────────────────────
// un unico stack: kick, clap, open hat, hi-hat, rimshot
const batteria = stack(
  // kick dritto
  s("bd*4").bank("RolandTR909").gain(1.1),
  // clap sul 2 e sul 4
  s("~ cp ~ cp").bank("RolandTR909").gain(.8),
  // open hat in levare, il classico della house
  s("[~ oh]*4").bank("RolandTR909").gain(.5).cut(1),
  // hi-hat in sedicesimi con accenti
  s("hh*16").bank("RolandTR909").gain("[.25 .45]*8").cut(1),
  // rimshot in 7 su una griglia da 16: si sposta a ogni battuta
  s("{rim ~ rim ~ ~ rim ~}%16").bank("RolandTR909").gain(.5)
).orbit(3)

// ── 4) CHITARRA ────────────────────────────
// arpeggio in tapping: una cellula di 7 note sui sedicesimi (7 contro 16)
const chitarra = n("{0 4 2 6 3 7 5}%16")
  .chord(prog).anchor("e5").voicing()
  .s("gm_electric_guitar_clean")
  .gain(.7)
  .delay(.3).delaytime(.363).delayfeedback(.35)
  .room(.25)
  .orbit(4)

// ── 5) SYNTH ───────────────────────────────
// arpeggio di 5 note sugli ottavi (5 contro 8), filtro che si apre lentamente
const synth = n("{0 3 1 4 2}%8")
  .chord(prog).anchor("a5").voicing()
  .s("sawtooth")   // più armoniche del square: si stacca meglio da chitarra e tastiera
  .lpf(sine.range(1400, 4200).slow(16))
  .decay(.25).sustain(0).release(.05)
  .gain(1.3)
  .pan(sine.range(.3, .7).slow(4))
  .delay(.25).delaytime(.242)
  .orbit(5)

$: stack(basso, tastiera, batteria, chitarra, synth)
