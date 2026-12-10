// Math rock B, versione dritta e aggressiva (strudel.cc)
setcpm(32) // 128 BPM

const prog = "<0!4 -2!4>"      // La- per 4 battute, Fa per 4
const chords = "<Am!4 F!4>"
const tr = "RolandTR909"

stack(
  // ── BATTERIA ──
  // Cassa dritta con un po' di saturazione per dare pugno
  s("bd*4").bank(tr).shape(0.3).gain(1.2),
  // Clap e rullante insieme sul 2 e sul 4
  s("~ [cp,sd] ~ [cp,sd]").bank(tr).gain(0.9),
  // Hi-hat a sedicesimi con accento in levare
  s("hh*16").bank(tr).gain("[0.25 0.4 0.6 0.4]*4"),
  // Open hat in levare: è quello che fa ballare
  s("[~ oh]*4").bank(tr).gain(0.55),
  // Crash ogni 4 battute
  s("<cr ~ ~ ~>").bank(tr).gain(0.6),
  // Rullata di rullante nell'ultima battuta del giro
  s("<~ ~ ~ ~ ~ ~ ~ [~ ~ sd*4 sd*8]>").bank(tr).gain(0.6),

  // ── BASSO ──
  // Basso che rotola tra un colpo di cassa e l'altro
  n("[~ 0 0 0]*4").add(prog).scale("A1:minor")
    .s("sawtooth,square")
    .lpf(sine.range(500, 2200).fast(2)).lpq(10)
    .shape(0.7)
    .decay(0.1).sustain(0.2).release(0.03)
    .gain(0.45),

  // ── CHITARRE ──
  // Chitarra stoppata a ottavi, con salti d'ottava
  n("0 0 7 0 0 7 0 5").add(prog).scale("A2:minor")
    .s("gm_electric_guitar_muted")
    .clip(0.5).gain(0.6).pan(0.3),
  // Power chord distorti in levare
  n("[~ [0,4,7]]*4").add(prog).scale("A2:minor")
    .s("gm_distortion_guitar")
    .clip(0.25).lpf(4000).gain(0.35).pan(0.7),

  // ── TASTIERE ──
  // Pad più basso, fa solo da tappeto
  chord(chords).voicing()
    .s("sawtooth").attack(0.5).release(1.5)
    .lpf(1500).lpq(2)
    .gain(0.12).room(0.7).size(0.8),
  // Arpeggio dritto a ottavi
  n("0 2 4 7 4 2 4 7").add(prog).scale("A4:minor")
    .s("triangle").lpf(3000).gain(0.13)
    .delay(0.4).delaytime(0.352).delayfeedback(0.4),

  // ── SYNTH ──
  // Lead ripetitivo, a riff, sempre sul tempo
  n("0 ~ 0 [~ 0] 7 ~ 6 4").add(prog).scale("A4:minor")
    .s("supersaw")
    .attack(0.005).decay(0.15).sustain(0.4).release(0.1)
    .lpf(sine.range(1500, 6000).slow(8)).lpq(6)
    .gain(0.25)
    .delay(0.25).delaytime(0.352).delayfeedback(0.3)
    .room(0.3)
)
