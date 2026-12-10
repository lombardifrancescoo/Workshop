// Ambient per strudel.cc
setcpm(15) // tempo molto lento: un ciclo dura 4 secondi

stack(
  // Pad: accordi morbidi con un filtro che si apre e si chiude lentamente
  chord("<Am9 Fmaj9 Cmaj9 Em9>")
    .voicing()
    .s("sawtooth")
    .attack(2).release(4)
    .lpf(sine.range(400, 1400).slow(16))
    .lpq(3)
    .gain(0.2)
    .room(0.9).size(0.95)
    .slow(2),

  // Basso profondo e caldo
  note("<a2 f2 c3 e2>")
    .s("sine")
    .attack(1).release(3)
    .gain(0.4)
    .slow(2),

  // Arpeggio delicato con eco, con alcune note saltate a caso
  n("0 2 4 6 7 6 4 2")
    .scale("A4:minor")
    .s("triangle")
    .degradeBy(0.45)
    .lpf(2500)
    .gain(0.15)
    .delay(0.6).delaytime(0.375).delayfeedback(0.6)
    .room(0.8),

  // Synth lead: melodia lenta e morbida con vibrato leggero
  n("<[0 ~ 2 ~] [4 ~ 3 ~] [2 ~ 4 ~] [7 ~ 6 ~]>")
    .scale("A4:minor")
    .s("supersaw")
    .detune(0.4)
    .attack(0.3).release(1.5)
    .lpf(sine.range(800, 3000).slow(12))
    .gain(0.12)
    .delay(0.4).delaytime(0.75).delayfeedback(0.5)
    .room(0.7),

  // Fruscio di fondo che si muove come il vento
  s("brown")
    .gain(sine.range(0.02, 0.06).slow(8))
    .lpf(700)
    .room(0.9)
)
