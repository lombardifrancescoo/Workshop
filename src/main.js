// Modulo AUDIO dell'installazione.
// - prende le persone dal tracker della grafica (public/js, un solo rilevamento MediaPipe)
// - ogni persona controlla il proprio strumento (Basso → Tastiera → Batteria → Chitarra → Synth, primo libero):
//   volume per prossimità alla webcam, hold se coperta da un'altra persona, debounce UP_MS/DOWN_MS
// - fade in tempo reale sul GainNode di ogni strumento (un orbit di superdough per strumento)
// - misura il livello reale di ogni strumento e lo pubblica in app.audio per modulare la grafica
import { initStrudel, evaluate, samples, getAudioContext, getSuperdoughAudioController, initAudio } from '@strudel/web/web.mjs'; // sorgente non pre-impacchettato: condivide una sola istanza di core/superdough con soundfonts
import { registerSoundfonts } from '@strudel/soundfonts';
import song from './song.strudel.js?raw';
import { FX_MAP } from './effects.js';

// La grafica (public/js/main.js) è caricata da index.html con un suo <script> e pubblica window.app:
// sta in public/ perché il worker classico e i modelli MediaPipe vanno serviti così come sono, senza bundling.

// ─────────────── Configurazione ───────────────
const ORDER = ['bass', 'keys', 'drums', 'guitar', 'synth']; // 1 persona → 1° strumento, ecc.
const MAX_PEOPLE = ORDER.length; // al massimo 5 persone/strumenti (come MAXP del tracker)
const UP_MS = 600;       // una persona in più deve restare visibile per 0.6 s prima di far entrare uno strumento
const DOWN_MS = 300;     // una persona in meno deve mancare per 0.3 s prima di spegnere (tollera micro-perdite di tracking)
const FADE_IN_MS = 1000; // fade-in di uno strumento che entra
const FADE_OUT_MS = 400; // fade-out di uno strumento che esce (parte subito, non aspetta la fine della nota)
const FUSED_W = 0.3;     // larghezza minima (frazione del frame) di una sagoma per contare come persone fuse (teste in piu')
const SEEN_S = 0.25;     // una sagoma conta per l'audio solo se il detector l'ha vista negli ultimi 0.25 s
const DS = 'https://raw.githubusercontent.com/felixroos/dough-samples/main';
const ORBIT = { bass: 1, keys: 2, drums: 3, guitar: 4, synth: 5 }; // stessi numeri di .orbit(n) in song.strudel.js
// inviluppo dei livelli per la grafica: attacco/rilascio (s); la batteria è più rapida per far "battere" la grana
const ENV = { bass: [0.05, 0.4], keys: [0.03, 0.35], drums: [0.01, 0.12], guitar: [0.02, 0.25], synth: [0.02, 0.25] };

// Stato condiviso con la grafica (window.app.audio)
const audio = {
  started: false,
  count: 0,                                            // strumenti assegnati (= persone con uno strumento, hold compreso)
  on: Object.fromEntries(ORDER.map(k => [k, false])),
  held: Object.fromEntries(ORDER.map(k => [k, false])), // strumento congelato perché la sua persona è coperta da un'altra
  levels: Object.fromEntries(ORDER.map(k => [k, 0])), // 0..1, livello reale (dopo il fade) di ogni strumento
};

// ─────────────── Volumi in tempo reale (Web Audio) ───────────────
// Ogni strumento suona su un proprio orbit di superdough; qui ne rampiamo il GainNode di uscita.
// Il fade è a livello di segnale continuo: parte subito, anche in mezzo a una nota lunga del basso.
// Il tempo del brano non viene mai toccato: gli strumenti spenti girano a volume 0.
const orbitOut = k => getSuperdoughAudioController().getOrbit(ORBIT[k], [0, 1]).output;

function fadeTo(k, level, ms) {
  const g = orbitOut(k).gain, now = getAudioContext().currentTime;
  const dur = (ms ?? (level > g.value ? FADE_IN_MS : FADE_OUT_MS)) / 1000;
  g.cancelScheduledValues(now);
  g.setValueAtTime(g.value, now);
  g.setTargetAtTime(level, now, dur / 4);   // rampa esponenziale morbida: parte subito, nessun click, ~98% a fine durata
  if (level === 0) g.setValueAtTime(0, now + dur * 1.5);   // silenzio vero a fine fade (la rampa esponenziale da sola non arriva mai a 0)
}

// Analizzatori dopo il gain di ogni orbit: misurano quello che si sente davvero (fade compreso)
const meters = {};
const fx = {};   // per strumento: [effetto mano destra, effetto mano sinistra] (nodi di src/effects.js, o null)
function prepareOrbits() {
  const ac = getAudioContext(), ctl = getSuperdoughAudioController();
  for (const k of ORDER) {
    const orbit = ctl.getOrbit(ORBIT[k], [0, 1]), out = orbit.output;
    out.gain.value = 0;                                // orbit creati già muti: nessun lampo a volume pieno
    // catena effetti tra il bus dell'orbit (che riceve anche delay e riverbero di Strudel) e il fader del volume
    fx[k] = FX_MAP[k].map(make => make && make(ac));
    let prev = orbit.summingNode; prev.disconnect();
    for (const e of fx[k]) if (e) { prev.connect(e.input); prev = e.output; }
    prev.connect(out);
    const an = new AnalyserNode(ac, { fftSize: 1024 });
    out.connect(an);
    meters[k] = { an, buf: new Float32Array(an.fftSize), env: 0, peak: 0.02 };
  }
  // limiter sul master: i volumi per prossimità vanno oltre 1 e gli effetti (distorsioni, riverbero) alzano il livello
  const o = ctl.output, lim = new DynamicsCompressorNode(ac, { threshold: -3, knee: 3, ratio: 14, attack: 0.003, release: 0.15 });
  o.channelMerger.disconnect(); o.channelMerger.connect(lim); lim.connect(o.destinationGain);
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
function paintChip(k, on, held) { chips[k].classList.toggle('on', on); chips[k].classList.toggle('held', held); }

// ─────────────── Persone → strumenti (uno per persona) ───────────────
// Ogni persona (slot del tracker) riceve il primo strumento libero in ORDER e lo controlla da sola:
//   - volume = prossimità alla webcam (altezza della bbox), tra VOLUME_MIN e VOLUME_MAX;
//   - se scompare: DOWN_MS di tolleranza, poi fade-out, salvo che sia coperta da una persona più vicina
//     (occlusione) → hold: lo strumento resta fermo all'ultimo volume per HOLD_MS, in attesa che riappaia.
// Il brano non si ferma mai: uno strumento libero è semplicemente a volume 0.
const PROX_FADE_MS = 250; // rampa dei cambi di volume dovuti alla prossimità (più rapida del fade d'ingresso)
const PROX_STEP = 0.01;   // il gain si ri-programma solo se il target cambia di più di così
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / ((b - a) || 1e-6))); return t * t * (3 - 2 * t); };
const cfgv = () => window.app?.cfg ?? {};
const num = (v, d) => (typeof v === 'number' ? v : d);

const assignments = [];     // { k, id, box, hits, level, enteredAt, missingSince, hold }
const presentSince = new Map(); // id → quando è stata vista per la prima volta (persone non ancora assegnate)

// prossimità → volume: smoothstep tra PROX_MIN_H e PROX_MAX_H, resa più ripida da VOLUME_CURVE (>1),
// su un'escursione ampia (di default da 0.18 a 1.18: ~16 dB tra lontano e vicino)
function proxOf(h) { const c = cfgv(); return smoothstep(num(c.PROX_MIN_H, 0.3), num(c.PROX_MAX_H, 0.7), h); }   // 0 = lontano, 1 = vicino
function levelFor(h) {
  const c = cfgv(), lo = num(c.VOLUME_MIN, 0.18), hi = num(c.VOLUME_MAX, 1.18);
  const t = Math.pow(smoothstep(num(c.PROX_MIN_H, 0.3), num(c.PROX_MAX_H, 0.7), h), num(c.VOLUME_CURVE, 1.4));
  return lo + (hi - lo) * t;
}

const area = b => b.w * b.h;
function overlapOver(a, b) {          // area dell'intersezione / area di a
  const w = Math.min(a.cx + a.w / 2, b.cx + b.w / 2) - Math.max(a.cx - a.w / 2, b.cx - b.w / 2);
  const h = Math.min(a.cy + a.h / 2, b.cy + b.h / 2) - Math.max(a.cy - a.h / 2, b.cy - b.h / 2);
  return w > 0 && h > 0 ? (w * h) / (area(a) || 1e-6) : 0;
}
// la persona `a` (persa) è nascosta da una persona presente, più vicina alla webcam e che la copre?
function occludedBy(a, sources) {
  const min = num(cfgv().OCCLUSION_OVERLAP_MIN, 0.3);
  return sources.some(s => s.present && s.id !== a.id && s.box.h > a.box.h && overlapOver(a.box, s.box) >= min);
}

// sorgenti = persone viste in questo istante. Reali: slot del tracker attivi e visti da poco
// (quelli "in uscita" non contano: la grafica li accompagna fuori, l'audio li gestisce con la logica sotto).
function realSources(app, t) {
  const out = app.tracker.slots.map((s, i) => ({
    id: i, hits: s.hits, gone: s.state === 'exiting' || s.state === 'free', box: { cx: s.cx, cy: s.cy, w: s.w, h: s.h },
    // per l'audio una persona c'e' solo se MediaPipe l'ha vista da poco, oppure e' nascosta da un'altra figura (covered):
    // una persona persa in mezzo all'inquadratura (held dalla grafica per qualche secondo) NON tiene lo strumento acceso
    // + deve stare davvero dentro l'inquadratura: centro nella fascia 7%..93% e larghezza minima. Una persona che esce di lato
    // lascia un frammento sul bordo che il rilevatore puo' continuare a vedere: per l'audio e' gia' uscita.
    present: s.state === 'active' && (t - s.lastSeen <= SEEN_S || s.covered) && s.cx > 0.07 && s.cx < 0.93 && s.w > 0.05,
  }));
  // persone nascoste dentro una sagoma fusa: il tracker ne vede una sola, ma le teste (tracker.crowd) sono di più.
  // Le persone in più diventano sorgenti "virtuali" (stessa posizione della sagoma più larga): prendono uno strumento
  // come tutte le altre e, se la sagoma si divide o sparisce, passano per l'hold/il rilascio normali.
  let n = 0, wide = null; for (const o of out) if (o.present) { n++; if (!wide || o.box.w > wide.box.w) wide = o; }
  // solo se la sagoma e' davvero larga (due persone fuse): un frammento sul bordo o un conteggio teste in ritardo non crea persone fantasma
  if (wide && wide.box.w < FUSED_W) wide = null;
  for (let i = 0; wide && n + i < Math.min(app.tracker.crowd, MAX_PEOPLE); i++) {
    out.push({ id: 'c' + i, virt: true, hits: 1e9, present: true, box: { ...wide.box, h: wide.box.h * 0.9 } });
  }
  return out;
}

// ─────────────── Mani → effetti ───────────────
// Vicinanza = intensita' (0..1): effetto 1 = primo di FX_MAP, effetto 2 = secondo (vedi FX_MAP). Il valore va ai nodi con una rampa morbida.
// Il "sustain" della tastiera (sinistra) passa invece da globalThis.__fx, letto dal pattern a ogni nota.
const fxKeys = { target: 0, cur: 0 };
globalThis.__fx = { keysSustain: 0 };
function setFx(a, r, l) {
  const I = num(cfgv().FX_INTENSITY, 1), [er, el] = fx[a.k];
  if (a.fr !== r) { a.fr = r; er?.set(r * I); }
  if (a.fl !== l) { a.fl = l; if (el) el.set(l * I); else if (a.k === 'keys') fxKeys.target = l * Math.min(1, I); }
  chips[a.k].dataset.r = r > 0.05 ? '1' : '0'; chips[a.k].dataset.l = l > 0.05 ? '1' : '0';
}

// Gli effetti seguono la vicinanza alla webcam ma partono tardi: restano a zero finché la figura non è già vicina
// (proxOf < FX_START), poi crescono fino al massimo. L'effetto 2 parte un po' dopo il primo (FX_START + 0.15).
function fxFromProximity(a) {
  const t = proxOf(a.box.h), s = Math.min(0.85, num(cfgv().FX_START, 0.65));
  setFx(a, Math.round(smoothstep(s, 1, t) * 20) / 20, Math.round(smoothstep(s + 0.12, 1, t) * 20) / 20);
}

function releaseAssignment(a) {
  fadeTo(a.k, 0);
  a.fr = a.fl = undefined; setFx(a, 0, 0);
  assignments.splice(assignments.indexOf(a), 1);
  audio.on[a.k] = false; audio.held[a.k] = false; paintChip(a.k, false, false);
}

function updatePeople(sources, now) {
  const byId = new Map(sources.map(s => [s.id, s]));
  const owned = new Set();

  for (const a of [...assignments]) {
    let src = a.id != null ? byId.get(a.id) : null;
    if (src && src.hits < a.hits) { a.id = null; src = null; }   // lo slot è stato riusato da un'altra persona
    if (src && src.present) {
      owned.add(a.id);
      a.missingSince = null; a.hits = src.hits; a.box = src.box;
      if (a.hold) { a.hold = false; audio.held[a.k] = false; paintChip(a.k, true, false); }   // riagganciata: riprende il volume dinamico
      continue;
    }
    // persona non visibile in questo istante
    if (a.missingSince == null) a.missingSince = now;
    const gone = now - a.missingSince;
    if (src && src.gone) { releaseAssignment(a); continue; }               // la persona sta uscendo / non c'e' piu': lo strumento scompare subito, niente hold
    if (a.hold) {
      if (gone >= num(cfgv().HOLD_MS, 4000)) releaseAssignment(a);          // hold scaduto: fade-out normale
    } else if (gone >= DOWN_MS) {
      if (occludedBy(a, sources)) {                                         // coperta da una persona più vicina
        a.hold = true; audio.held[a.k] = true; paintChip(a.k, true, true);   // → volume congelato, niente fade-out
      } else releaseAssignment(a);
    }
  }

  // persone presenti senza strumento: riagganciano uno strumento in attesa oppure ne ricevono uno nuovo
  for (const s of sources) {
    if (!s.present || owned.has(s.id)) { if (!s.present) presentSince.delete(s.id); continue; }
    if (!presentSince.has(s.id)) presentSince.set(s.id, now);
    // 1) riaggancio: compare vicino alla posizione di uno strumento rimasto senza proprietario
    // le sorgenti virtuali (teste in piu' in una sagoma fusa) non riagganciano strumenti rimasti orfani: chi e' uscito non resuscita
    const orphans = s.virt ? [] : assignments.filter(a => a.missingSince != null && !owned.has(a.id));
    let best = null, bd = Infinity;
    for (const a of orphans) {
      const d = Math.hypot(s.box.cx - a.box.cx, s.box.cy - a.box.cy);
      if (d < 0.18 + 0.35 * Math.max(s.box.h, a.box.h) && d < bd) { best = a; bd = d; }
    }
    if (best) {
      best.id = s.id; best.hits = s.hits; best.box = s.box; best.missingSince = null; owned.add(s.id); presentSince.delete(s.id);
      if (best.hold) { best.hold = false; audio.held[best.k] = false; paintChip(best.k, true, false); }
      continue;
    }
    // 2) nuova persona: dopo UP_MS prende il primo strumento libero
    if (now - presentSince.get(s.id) < UP_MS) continue;
    const k = ORDER.find(k => !assignments.some(a => a.k === k));
    if (!k) continue;                                                        // sesta persona e oltre: nessuno strumento
    const level = levelFor(s.box.h);
    assignments.push({ k, id: s.id, box: s.box, hits: s.hits, level, enteredAt: now, missingSince: null, hold: false });
    owned.add(s.id); presentSince.delete(s.id);
    fadeTo(k, level, FADE_IN_MS);
    audio.on[k] = true; paintChip(k, true, false);
  }
  for (const id of [...presentSince.keys()]) if (!byId.get(id)?.present) presentSince.delete(id);

  // volume dinamico: segue la prossimità di chi è visibile (non durante il fade d'ingresso, non in hold)
  for (const a of assignments) {
    if (a.hold || a.missingSince != null || now - a.enteredAt < FADE_IN_MS) continue;
    const tgt = levelFor(a.box.h);
    if (Math.abs(tgt - a.level) > PROX_STEP) { a.level = tgt; fadeTo(a.k, tgt, PROX_FADE_MS); }
  }
  // effetti: seguono le mani della persona solo se è visibile; in hold (coperta) restano congelati
  for (const a of assignments) {
    if (a.hold) continue;
    const src = a.id != null ? byId.get(a.id) : null;
    if (!src || !src.present) continue;
    fxFromProximity(a);
  }
  audio.count = assignments.length;
}

// ─────────────── Controllo manuale da tastiera ───────────────
// Tasti 1-5 = accendono/spengono singolarmente Basso, Tastiera, Batteria, Chitarra, Synth (stessi fade del controllo
// da webcam, stesso tempo del brano); 0 = spegne tutto; Esc = torna al controllo da webcam.
// In modalità manuale la webcam non decide più gli strumenti. Il pannello mixer (tasto M) simula la distanza di ogni
// persona: volume ed effetti seguono la stessa curva di prossimità usata con la webcam.
let manual = false;
const dist = Object.fromEntries(ORDER.map(k => [k, 1]));   // distanza simulata 0 = lontano … 1 = vicino (default: volume massimo)
const hOf = d => { const c = cfgv(), lo = num(c.PROX_MIN_H, 0.3), hi = num(c.PROX_MAX_H, 0.7); return lo + d * (hi - lo); };
const mixUI = {};   // k → { row, range, out } (costruito sotto)
function setManual(on) {
  if (manual === on) return;
  manual = on;
  if (on) for (const a of [...assignments]) releaseAssignment(a);          // si parte da silenzio: ogni tasto aggiunge uno strumento
  else { for (const a of [...assignments]) releaseAssignment(a); presentSince.clear(); }   // torna alla webcam: riparte da zero
  audio.count = assignments.length;
}
function toggleInstrument(k) {
  setManual(true);
  const a = assignments.find(x => x.k === k);
  if (a) releaseAssignment(a);
  else {
    const level = levelFor(hOf(dist[k]));
    assignments.push({ k, id: null, box: { cx: 0.5, cy: 0.5, w: 0.2, h: hOf(dist[k]) }, hits: 0, level, enteredAt: performance.now(), missingSince: null, hold: false });
    fadeTo(k, level, FADE_IN_MS); audio.on[k] = true; paintChip(k, true, false);
  }
  audio.count = assignments.length;
  paintMix();
}
// modalità manuale: volume ed effetti di ogni strumento acceso seguono la sua distanza simulata
function manualStep(now) {
  for (const a of assignments) {
    a.box.h = hOf(dist[a.k]);
    if (now - a.enteredAt >= FADE_IN_MS) {
      const tgt = levelFor(a.box.h);
      if (Math.abs(tgt - a.level) > PROX_STEP) { a.level = tgt; fadeTo(a.k, tgt, PROX_FADE_MS); }
    }
    fxFromProximity(a);
  }
}

// ─────────────── Pannello mixer (tasto M) ───────────────
// Per ogni strumento: interruttore on/off e slider della distanza simulata (da lontano a vicino), con il volume risultante.
const mix = document.createElement('div');
mix.id = 'mix';
mix.innerHTML = '<h3>Mixer <small>M per chiudere · Esc = webcam</small></h3>' + ORDER.map((k, i) =>
  `<div class="mrow" data-k="${k}"><button type="button" title="Accendi/spegni (tasto ${i + 1})">${chips[k].textContent}</button>` +
  `<input type="range" min="0" max="1" step="0.01" value="${dist[k]}"><span class="mv">–</span></div>`).join('') +
  '<p>Distanza simulata: sinistra = lontano (volume basso), destra = vicino (volume alto).</p>';
document.body.appendChild(mix);
for (const k of ORDER) {
  const row = mix.querySelector(`[data-k="${k}"]`), range = row.querySelector('input'), out = row.querySelector('.mv');
  mixUI[k] = { row, range, out };
  row.querySelector('button').addEventListener('click', () => toggleInstrument(k));
  range.addEventListener('input', () => {
    dist[k] = Number(range.value);
    if (!manual) { setManual(true); }                                   // toccare uno slider passa al controllo manuale
    if (!assignments.some(a => a.k === k)) toggleInstrument(k);          // e accende lo strumento se era spento
    paintMix();
  });
  range.addEventListener('change', () => range.blur());                 // i tasti 1-5 devono continuare a funzionare
}
function paintMix() {
  for (const k of ORDER) {
    const on = assignments.some(a => a.k === k);
    mixUI[k].row.classList.toggle('on', on);
    mixUI[k].out.textContent = on ? 'vol ' + levelFor(hOf(dist[k])).toFixed(2) : 'spento';
  }
}
paintMix();

addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;          // non interferire con il pannello colori (tasto H)
  if (e.key === 'm' || e.key === 'M') { mix.classList.toggle('open'); return; }
  if (!audio.started) return;
  if (e.key === 'Escape') { setManual(false); paintMix(); }
  else if (e.key === '0') { setManual(true); for (const a of [...assignments]) releaseAssignment(a); audio.count = 0; paintMix(); }
  else if (/^[1-5]$/.test(e.key)) toggleInstrument(ORDER[Number(e.key) - 1]);
  else if (e.key === 'i' || e.key === 'I') document.getElementById('hud').classList.toggle('hidden');
});

let last = performance.now();
function tick() {
  const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
  const app = window.app;
  if (app) {
    app.audio = audio;
    if (audio.started) { if (manual) manualStep(now); else updatePeople(realSources(app, now / 1000), now); }
  }
  fxKeys.cur += (fxKeys.target - fxKeys.cur) * (1 - Math.exp(-dt / 0.3));   // transizione morbida del sustain
  globalThis.__fx.keysSustain = fxKeys.cur;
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
  audio.started = true;   // da qui in poi updatePeople() assegna gli strumenti alle persone presenti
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
