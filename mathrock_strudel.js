// Math rock B, versione dritta e aggressiva (strudel.cc)
// Versione "installazione": 5 strumenti indipendenti, sempre attivi, autosufficienti anche da soli.
setcpm(32) // 128 BPM

const prog = "<0!4 -2!4>"      // La- per 4 battute, Fa per 4
const chords = "<Am!4 F!4>"
const tr = "RolandTR909"

// ── 1) BATTERIA ── (da sola regge il groove: cassa, backbeat, hat, crash e rullata)
const batteria = stack(
  // Cassa dritta con un po' di saturazione per dare pugno
  s("bd*4").bank(tr).shape(0.3).gain(1.2),
  // Cassa in sincope a battute alterne: varia il groove senza togliere il 4/4
  s("<~ [~ ~ ~ ~ ~ bd ~ ~]>").bank(tr).shape(0.3).gain(0.9),
  // Clap e rullante insieme sul 2 e sul 4
  s("~ [cp,sd] ~ [cp,sd]").bank(tr).gain(0.9),
  // Hi-hat a sedicesimi con accento in levare
  s("hh*16").bank(tr).gain("[0.25 0.4 0.6 0.4]*4"),
  // Open hat in levare: è quello che fa ballare
  s("[~ oh]*4").bank(tr).gain(0.55),
  // Crash ogni 4 battute
  s("<cr ~ ~ ~>").bank(tr).gain(0.6),
  // Rullata di rullante nell'ultima battuta di ogni giro di 4
  s("<~ ~ ~ [~ ~ sd*4 sd*8]>").bank(tr).gain(0.6)
)

// ── 2) BASSO ── (nessuna pausa sul tempo forte: da solo tiene il ritmo e la tonica)
const bassoRiff =n("[0 0 0 0] [0 0 7 0] [0 0 0 0] [0 7 0 5]")
  .add(prog).scale("A1:minor")
  .s("sawtooth,square")
  .lpf(sine.range(500, 2200).fast(2)).lpq(10)
  .shape(0.7)
  .decay(0.1).sustain(0.2).release(0.03)
  .gain("[0.55 0.35 0.4 0.35]*4")

// ── 3) CHITARRE ── (ottavi stoppati + power chord anche sul primo tempo)
const chitarre = stack(
  // Chitarra stoppata a ottavi, con salti d'ottava; la seconda battuta cambia il finale
  n("<[0 0 7 0 0 7 0 5] [0 0 7 0 0 7 5 3]>").add(prog).scale("A2:minor")
    .s("gm_electric_guitar_muted")
    .clip(0.5).gain(0.6).pan(0.3),
  // Power chord distorti: colpo pieno sul primo tempo, poi in levare
  n("[0,4,7] [~ [0,4,7]] [~ [0,4,7]] [~ [0,4,7]]").add(prog).scale("A2:minor")
    .s("gm_distortion_guitar")
    .clip(0.25).lpf(4000).gain(0.35).pan(0.7)
)

// ── 4) TASTIERE ── (tappeto continuo + arpeggio a ottavi, mai silenzio)
const tastiere = stack(
  // Pad più basso, fa solo da tappeto; legato per sovrapporre le battute
  chord(chords).voicing()
    .s("sawtooth").attack(0.5).release(1.5)
    .legato(1.15)
    .lpf(1500).lpq(2)
    .gain(0.12).room(0.7).size(0.8),
  // Arpeggio dritto a ottavi, ogni 2 battute il disegno sale (più movimento)
  n("<[0 2 4 7 4 2 4 7] [0 2 4 7 9 7 4 2]>").add(prog).scale("A4:minor")
    .s("triangle").lpf(3000).gain(0.13)
    .delay(0.4).delaytime(0.352).delayfeedback(0.4)
)

// ── 5) SYNTH ── (riff con note lunghe al posto delle pause; sempre sul tempo)
const synth = n("<[0@2 0 [~ 0] 7@2 6 4] [0@2 0 [~ 0] 7@2 9 6]>").add(prog).scale("A4:minor")
  .s("supersaw")
  .attack(0.005).decay(0.15).sustain(0.4).release(0.1)
  .lpf(sine.range(1500, 6000).slow(8)).lpq(6)
  .gain(0.25)
  .delay(0.25).delaytime(0.352).delayfeedback(0.3)
  .room(0.3)

stack(batteria, bassoRiff, chitarre, tastiere, synth)
