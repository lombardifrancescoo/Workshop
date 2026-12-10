// Modulo AUDIO dell'installazione.
// - prende il conteggio persone dal tracker della grafica (public/js, un solo rilevamento MediaPipe)
// - debounce + ingresso cumulativo degli strumenti (Basso → Tastiera → Batteria → Chitarra → Synth)
// - fade in tempo reale sul GainNode di ogni strumento (un orbit di superdough per strumento)
// - misura il livello reale di ogni strumento e lo pubblica in app.audio per modulare la grafica
import { initStrudel, evaluate, samples, getAudioContext, getSuperdoughAudioController, initAudio } from '@strudel/web/web.mjs'; // sorgente non pre-impacchettato: condivide una sola istanza di core/superdough con soundfonts
import { registerSoundfonts } from '@strudel/soundfonts';
import song from './song.strudel.js?raw';

// La grafica (public/js/main.js) è caricata da index.html con un suo <script> e pubblica window.app:
// sta in public/ perché il worker classico e i modelli MediaPipe vanno serviti così come sono, senza bundling.

// ─────────────── Configurazione ───────────────
const ORDER = ['bass', 'keys', 'drums', 'guitar', 'synth']; // 1 persona → 1° strumento, ecc.
const MAX_PEOPLE = 5;
const UP_MS = 600;       // una persona in più deve restare visibile per 0.6 s prima di far entrare uno strumento
const DOWN_MS = 300;     // una persona in meno deve mancare per 0.3 s prima di spegnere (tollera micro-perdite di tracking)
const FADE_IN_MS = 1000; // fade-in di uno strumento che entra
const FADE_OUT_MS = 400; // fade-out di uno strumento che esce (parte subito, non aspetta la fine della nota)
const SEEN_S = 0.25;     // una sagoma conta per l'audio solo se il detector l'ha vista negli ultimi 0.25 s
const DS = 'https://raw.githubusercontent.com/felixroos/dough-samples/main';
const ORBIT = { bass: 1, keys: 2, drums: 3, guitar: 4, synth: 5 }; // stessi numeri di .orbit(n) in song.strudel.js
// inviluppo dei livelli per la grafica: attacco/rilascio (s); la batteria è più rapida per far "battere" la grana
const ENV = { bass: [0.05, 0.4], keys: [0.03, 0.35], drums: [0.01, 0.12], guitar: [0.02, 0.25], synth: [0.02, 0.25] };

// Stato condiviso con la grafica (window.app.audio)
const audio = {
  started: false,
  count: 0,                                            // persone dopo il debounce = strumenti attivi
  on: Object.fromEntries(ORDER.map(k => [k, false])),
  levels: Object.fromEntries(ORDER.map(k => [k, 0])), // 0..1, livello reale (dopo il fade) di ogni strumento
};

// ─────────────── Volumi in tempo reale (Web Audio) ───────────────
// Ogni strumento suona su un proprio orbit di superdough; qui ne rampiamo il GainNode di uscita.
// Il fade è a livello di segnale continuo: parte subito, anche in mezzo a una nota lunga del basso.
// Il tempo del brano non viene mai toccato: gli strumenti spenti girano a volume 0.
const orbitOut = k => getSuperdoughAudioController().getOrbit(ORBIT[k], [0, 1]).output;

function fadeTo(k, level) {
  const g = orbitOut(k).gain, now = getAudioContext().currentTime;
  const dur = (level > g.value ? FADE_IN_MS : FADE_OUT_MS) / 1000;
  g.cancelScheduledValues(now);
  g.setValueAtTime(g.value, now);
  g.setTargetAtTime(level, now, dur / 4);   // rampa esponenziale morbida: parte subito, nessun click, ~98% a fine durata
}

// Analizzatori dopo il gain di ogni orbit: misurano quello che si sente davvero (fade compreso)
const meters = {};
function prepareOrbits() {
  const ac = getAudioContext();
  for (const k of ORDER) {
    const out = orbitOut(k);
    out.gain.value = 0;                                // orbit creati già muti: nessun lampo a volume pieno
    const an = new AnalyserNode(ac, { fftSize: 1024 });
    out.connect(an);
    meters[k] = { an, buf: new Float32Array(an.fftSize), env: 0, peak: 0.02 };
  }
}

function measure(dt) {
  if (!audio.started) return;
  for (const k of ORDER) {
    const m = meters[k];
    m.an.getFloatTimeDomainData(m.buf);
    let s = 0; for (let i = 0; i < m.buf.length; i++) s += m.buf[i] * m.buf[i];
    const rms = Math.sqrt(s / m.buf.length);
    // normalizzazione automatica: ogni strumento usa tutta la scala 0..1 a prescindere dal suo volume nel mix
    m.peak = Math.max(rms, 0.02, m.peak * Math.exp(-dt / 8));
    const x = Math.min(1, rms / m.peak), [att, rel] = ENV[k];
    m.env += (x - m.env) * (1 - Math.exp(-dt / (x > m.env ? att : rel)));
    audio.levels[k] = m.env;
  }
}

// ─────────────── HUD ───────────────
const chips = Object.fromEntries([...document.querySelectorAll('#hud .chip')].map(c => [c.dataset.k, c]));

function setActiveCount(n) {
  ORDER.forEach((k, i) => {
    const on = i < n;
    if (audio.started && audio.on[k] !== on) fadeTo(k, on ? 1 : 0);
    audio.on[k] = on;
    chips[k].classList.toggle('on', on);
  });
}

// ─────────────── Conteggio persone con debounce ───────────────
let pending = 0, pendingSince = performance.now();
let manual = null; // tasti 0-5 per testare senza webcam; Esc torna alla webcam

function updateCount(raw) {
  const now = performance.now();
  if (raw !== pending) { pending = raw; pendingSince = now; }
  const wait = pending > audio.count ? UP_MS : DOWN_MS;
  if (pending !== audio.count && now - pendingSince >= wait) {
    // in salita un gradino alla volta (ingressi scaglionati); in discesa tutto subito al nuovo conteggio
    audio.count = pending > audio.count ? audio.count + 1 : pending;
    pendingSince = now;
    setActiveCount(audio.count);
  }
}

// Persone per l'audio: sagome attive viste di recente, oppure "tenute" dal tracker perché nascoste da un'altra
// persona o perse dal detector in mezzo al frame (s.held: non possono essere uscite). Quelle in uscita (che la grafica accompagna
// fino al bordo) non contano più: lo strumento si spegne subito, la sagoma finisce la sua animazione.
// Il conteggio arriva dal bus condiviso (app.bus, scritto dal loop grafico): stessa sorgente della grafica.
// Il bus espone anche gli eventi (bus.entered / bus.exited) e l'intensita' del movimento (bus.motion, 0..1).
function rawCount(app) { return app.bus ? Math.min(app.bus.count, MAX_PEOPLE) : 0; }

addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;          // non interferire con il pannello colori (tasto H)
  if (e.key === 'Escape') manual = null;
  else if (/^[0-5]$/.test(e.key)) manual = Number(e.key);
  else if (e.key === 'i' || e.key === 'I') document.getElementById('hud').classList.toggle('hidden');
});

let last = performance.now();
function tick() {
  const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
  const app = window.app;
  if (app) {
    app.audio = audio;
    updateCount(manual ?? rawCount(app));
  }
  measure(dt);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ─────────────── Strudel ───────────────
async function startAudio() {
  // Contesto audio nuovo e passato esplicitamente: con superdough 1.4 il default viene chiuso da setAudioContext()
  await initStrudel({
    audioContext: new AudioContext(),
    prebake: async () => {
      await Promise.all([
        registerSoundfonts(),                       // gm_epiano1, gm_electric_guitar_clean
        samples(`${DS}/tidal-drum-machines.json`),  // RolandTR909
      ]);
    },
  });
  const ac = getAudioContext();
  if (ac.state === 'suspended') await ac.resume();
  await initAudio();      // carica gli AudioWorklet di superdough sul contesto appena creato
  prepareOrbits();
  await evaluate(song);   // parte subito con tutti gli strumenti a volume 0
  audio.started = true;
  for (const k of ORDER) audio.on[k] = false;
  setActiveCount(audio.count); // chi è già davanti alla camera fa entrare subito i suoi strumenti
}

const btn = document.getElementById('start');
btn.addEventListener('click', async () => {
  btn.disabled = true; btn.textContent = 'Carico i suoni…';
  try {
    await startAudio();
    btn.remove();
  } catch (e) {
    console.error(e);
    btn.disabled = false; btn.textContent = 'Errore audio: riprova';
  }
});
