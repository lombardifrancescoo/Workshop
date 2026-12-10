// MATH ROCK — 7/8, croma a 320 (≈160 BPM), in Mi maggiore
// 1 ciclo = 1 battuta da 7 crome (14 sedicesimi), accenti 2+2+3
setcpm(320/7)

const prog = "<E^9 C#m9 A^7#11 B7sus>"

// ── BATTERIA ───────────────────────────────
// kick spezzato; nella 4ª battuta cambia per spingere verso il giro successivo
$: s(`<
  [bd ~ ~ ~ ~ ~ bd ~ bd ~ ~ ~ ~ ~]
  [bd ~ ~ ~ ~ ~ bd ~ bd ~ ~ ~ bd ~]
  [bd ~ ~ ~ ~ ~ bd ~ bd ~ ~ ~ ~ ~]
  [bd ~ bd ~ ~ ~ bd ~ ~ ~ ~ ~ ~ ~]
>`).bank("RolandTR909").gain(1)
// rullante sulle teste dei gruppi, fill di tom a fine giro
$: s(`<
  [~ ~ ~ ~ sd ~ ~ ~ ~ ~ sd ~ ~ ~]!3
  [~ ~ ~ ~ sd ~ ~ ~ ~ ~ ht ht mt lt]
>`).bank("RolandTR909").gain(.85)
// ghost notes di rullante
$: s("sd(3,14,1)").bank("RolandTR909").gain(.18)
// ride in crome, accenti 2+2+3
$: s("rd*7").bank("RolandTR909").gain("[.55 .25 .5 .25 .55 .25 .3]")
// crash a inizio giro
$: s("<cr ~ ~ ~>").bank("RolandTR909").gain(.5)

// ── BASSO ──────────────────────────────────
// segue la cassa e risponde alla chitarra
$: note(`<
  [e1 e1 ~ b1 e2 ~ d#2]
  [c#2 c#2 ~ g#1 c#3 ~ b1]
  [a1 a1 ~ e2 a2 ~ g#1]
  [b1 b1 ~ f#2 [b2 a2] f#2 d#2]
>`)
  .s("sawtooth")
  .lpf(sine.range(400, 1200).slow(8)).lpq(6)
  .decay(.22).sustain(0)
  .gain(.85)

// ── CHITARRA ───────────────────────────────
// tapping in sedicesimi: 14 note per battuta su accordi aperti
$: n("[0 3 6 3 1 4 7 4 2 5 8 5 9 6]")
  .chord(prog).anchor("e5").voicing()
  .s("gm_electric_guitar_clean")
  .gain(.7)
  .delay(.25).delaytime(.281).delayfeedback(.3)
  .room(.25)

// ── TASTIERA ───────────────────────────────
// stab di Rhodes in 3+2+2, contro il 2+2+3 della batteria
$: chord(prog)
  .struct("x ~ ~ x ~ x ~")
  .anchor("b4").voicing()
  .s("gm_epiano1")
  .gain(.5)
  .room(.3)

// ── SYNTH ──────────────────────────────────
// cellula di 5 note su griglia da 14: si sposta a ogni battuta
$: n("{0 2 4 1 3}%14")
  .chord(prog).anchor("b5").voicing()
  .s("square")
  .lpf(sine.range(900, 3200).slow(16))
  .decay(.1).sustain(0)
  .gain(.28)
  .pan(sine.slow(3))
  .delay(.2).delaytime(.1875)
