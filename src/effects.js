// Effetti in tempo reale come nodi Web Audio, inseriti nella catena di ogni orbit di superdough:
//   orbit.summingNode → [effetto 1] → [effetto 2] → orbit.output (il fader del volume)
// Ogni effetto ha un solo controllo x (0 = trasparente, 1 = pieno, fino a ~1.5) e va a regime con una
// rampa esponenziale (setTargetAtTime): nessun click, nessun riavvio del pattern, il tempo non si tocca mai.
// A x = 0 il percorso "dry" passa invariato e quello "wet" è muto: l'effetto è inaudibile.

const gain = (ac, g = 1) => new GainNode(ac, { gain: g });
const to = (ac, param, v, tau) => param.setTargetAtTime(v, ac.currentTime, tau);
const clamp = (x, hi = 1.5) => Math.min(hi, Math.max(0, x));

// parte comune: input → dry → out e input → (wet path) → wetGain → out
function skeleton(ac) {
  const input = gain(ac), output = gain(ac), dry = gain(ac), wet = gain(ac, 0);
  input.connect(dry); dry.connect(output); wet.connect(output);
  return { input, output, dry, wet };
}

function impulse(ac, secs, decay) {      // riverbero sintetico: rumore stereo con decadimento esponenziale
  const n = Math.floor(ac.sampleRate * secs), buf = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay);
  }
  return buf;
}

const curve = (f, n = 2048) => Float32Array.from({ length: n }, (_, i) => f((i / (n - 1)) * 2 - 1));

// ── REVERB: riverbero ampio (batteria, tastiera) — wet fino a 0.85 ──
export function reverb(ac) {
  const s = skeleton(ac), conv = new ConvolverNode(ac, { buffer: impulse(ac, 2.4, 1.8) });
  s.input.connect(conv); conv.connect(s.wet);
  return { input: s.input, output: s.output, set(x, tau = 0.12) {
    x = clamp(x); to(ac, s.dry.gain, 1 - 0.1 * Math.min(1, x), tau); to(ac, s.wet.gain, 0.85 * x, tau);
  } };
}

// ── PHASER: 6 filtri passa-tutto con frequenza modulata da un LFO (batteria, synth) ──
export function phaser(ac, rate = 0.6) {
  const s = skeleton(ac), lfo = new OscillatorNode(ac, { frequency: rate }), depth = gain(ac, 500);
  lfo.connect(depth); lfo.start();
  let node = s.input;
  for (let i = 0; i < 6; i++) {
    const ap = new BiquadFilterNode(ac, { type: 'allpass', frequency: 750 + i * 300, Q: 0.8 });
    depth.connect(ap.frequency); node.connect(ap); node = ap;
  }
  node.connect(s.wet);
  return { input: s.input, output: s.output, set(x, tau = 0.12) { x = clamp(x); to(ac, s.wet.gain, 0.95 * x, tau); } };
}

// ── SATURAZIONE: tanh in parallelo al segnale pulito, così le basse restano (basso) ──
export function saturation(ac) {
  const s = skeleton(ac), pre = gain(ac, 3), sh = new WaveShaperNode(ac, { curve: curve(x => Math.tanh(3 * x)), oversample: '2x' });
  s.input.connect(pre); pre.connect(sh); sh.connect(s.wet);
  return { input: s.input, output: s.output, set(x, tau = 0.12) {
    x = clamp(x); to(ac, s.dry.gain, 1 - 0.5 * Math.min(1, x), tau); to(ac, s.wet.gain, 0.32 * x, tau);   // compensa: più armoniche, non più volume
  } };
}

// ── FLANGER: delay breve con feedback e LFO, solo sopra ~140 Hz per non svuotare il sub (basso) ──
export function flanger(ac) {
  const s = skeleton(ac), hp = new BiquadFilterNode(ac, { type: 'highpass', frequency: 140 });
  // 4.2 ms ± 1.3 ms: il delay sta nel loop di feedback, quindi non può scendere sotto un render quantum (~2.7 ms)
  const dl = new DelayNode(ac, { maxDelayTime: 0.02, delayTime: 0.0042 }), fb = gain(ac, 0.6);
  const lfo = new OscillatorNode(ac, { frequency: 0.22 }), depth = gain(ac, 0.0013);
  lfo.connect(depth); depth.connect(dl.delayTime); lfo.start();
  s.input.connect(hp); hp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(s.wet);
  return { input: s.input, output: s.output, set(x, tau = 0.12) { x = clamp(x); to(ac, s.wet.gain, 0.85 * x, tau); } };
}

// ── DELAY: eco extra (stesso tempo del delay base della chitarra, .363 s), feedback e wet crescenti ──
export function delay(ac) {
  const s = skeleton(ac), dl = new DelayNode(ac, { maxDelayTime: 1, delayTime: 0.363 }), fb = gain(ac, 0.25);
  const lp = new BiquadFilterNode(ac, { type: 'lowpass', frequency: 5200 });
  s.input.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(s.wet);
  return { input: s.input, output: s.output, set(x, tau = 0.12) {
    x = clamp(x); to(ac, fb.gain, Math.min(0.78, 0.25 + 0.4 * x), tau); to(ac, s.wet.gain, 0.6 * x, tau);
  } };
}

// ── TUBE: saturazione asimmetrica tipo valvolare (armoniche pari e dispari) con taglio sugli acuti (chitarra) ──
export function tube(ac) {
  const s = skeleton(ac), pre = gain(ac, 2.2), t0 = Math.tanh(0.3);
  const sh = new WaveShaperNode(ac, { curve: curve(x => Math.tanh(2.4 * x + 0.3) - t0), oversample: '2x' });
  const tone = new BiquadFilterNode(ac, { type: 'lowpass', frequency: 4800 });
  s.input.connect(pre); pre.connect(sh); sh.connect(tone); tone.connect(s.wet);
  return { input: s.input, output: s.output, set(x, tau = 0.12) {
    x = clamp(x); to(ac, s.dry.gain, 1 - 0.85 * Math.min(1, x), tau); to(ac, s.wet.gain, 0.5 * x, tau);
  } };
}

// ── VIBRATO: delay modulato da un LFO a ~5.6 Hz = oscillazione di intonazione di circa ±50 cent (synth) ──
export function vibrato(ac) {
  const s = skeleton(ac), dl = new DelayNode(ac, { maxDelayTime: 0.05, delayTime: 0.004 });
  const lfo = new OscillatorNode(ac, { frequency: 5.6 }), depth = gain(ac, 0);
  lfo.connect(depth); depth.connect(dl.delayTime); lfo.start();
  s.input.connect(dl); dl.connect(s.wet);
  return { input: s.input, output: s.output, set(x, tau = 0.12) {
    x = clamp(x); const w = Math.min(1, 4 * x);            // il segnale passa tutto dal percorso modulato
    to(ac, depth.gain, 0.0009 * x, tau); to(ac, s.dry.gain, 1 - w, tau); to(ac, s.wet.gain, w, tau);
  } };
}

// Strumento → [mano destra, mano sinistra]. La tastiera ha solo il riverbero a destra: il "sustain"
// a sinistra agisce sulle note (legato/release in song.strudel.js, via globalThis.__fx), non è un nodo.
export const FX_MAP = {
  drums: [reverb, phaser],
  bass: [saturation, flanger],
  guitar: [delay, tube],
  synth: [vibrato, phaser],
  keys: [reverb, null],
};
