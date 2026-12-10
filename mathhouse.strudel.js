// MATH HOUSE — 124 BPM, in La maggiore
// house in 4/4 sotto, poliritmi math rock sopra (7 contro 16, 5 contro 8)
setcpm(124/4)

const prog = "<A^9 E^7 F#m9 C#m7>"

// ── BATTERIA ───────────────────────────────
// kick dritto
$: s("bd*4").bank("RolandTR909").gain(1.1)
// clap sul 2 e sul 4
$: s("~ cp ~ cp").bank("RolandTR909").gain(.8)
// open hat in levare, il classico della house
$: s("[~ oh]*4").bank("RolandTR909").gain(.5).cut(1)
// hi-hat in sedicesimi con accenti
$: s("hh*16").bank("RolandTR909").gain("[.25 .45]*8").cut(1)
// rimshot in 7 su una griglia da 16: si sposta a ogni battuta
$: s("{rim ~ rim ~ ~ rim ~}%16").bank("RolandTR909").gain(.5)

// ── BASSO ──────────────────────────────────
// synth bass sincopato, salti di ottava e di quinta
$: note(`<
  [a1 ~ a1 a2 ~ a1 ~ e2 a1 ~ a1 a2 ~ e2 ~ g#2]
  [e1 ~ e1 e2 ~ e1 ~ b1 e1 ~ e1 e2 ~ b1 ~ d#2]
  [f#1 ~ f#1 f#2 ~ f#1 ~ c#2 f#1 ~ f#1 f#2 ~ c#2 ~ e2]
  [c#2 ~ c#2 c#3 ~ c#2 ~ g#2 c#2 ~ c#2 c#3 ~ b1 ~ g#1]
>`)
  .s("sawtooth")
  .lpf(sine.range(350, 1100).slow(8)).lpq(8)
  .decay(.18).sustain(0)
  .gain(.85)

// ── CHITARRA ───────────────────────────────
// arpeggio in tapping: una cellula di 7 note sui sedicesimi (7 contro 16)
$: n("{0 4 2 6 3 7 5}%16")
  .chord(prog).anchor("e5").voicing()
  .s("gm_electric_guitar_clean")
  .gain(.7)
  .delay(.3).delaytime(.363).delayfeedback(.35)
  .room(.25)

// ── TASTIERA ───────────────────────────────
// stab di Rhodes con ritmo 3+3+3+3+4
$: chord(prog)
  .struct("x ~ ~ x ~ ~ x ~ ~ x ~ ~ x ~ ~ ~")
  .anchor("c5").voicing()
  .s("gm_epiano1")
  .gain(.55)
  .room(.3)

// ── SYNTH ──────────────────────────────────
// arpeggio di 5 note sugli ottavi (5 contro 8), filtro che si apre lentamente
$: n("{0 3 1 4 2}%8")
  .chord(prog).anchor("a5").voicing()
  .s("square")
  .lpf(sine.range(800, 3500).slow(16))
  .decay(.12).sustain(0)
  .gain(.3)
  .pan(sine.slow(4))
  .delay(.25).delaytime(.242)
