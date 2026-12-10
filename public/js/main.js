import { loadConfig, hexToRgb, stateForCount, STATE_NAMES, MAXP } from './config.js';
import { Renderer } from './render.js';
import { Particles } from './particles.js';
import { Tracker } from './tracker.js';
import { startCamera } from './detector.js';
import { DetectClient } from './detect-client.js';
import { buildPanel } from './panel.js';

const canvas = document.getElementById('c'), video = document.getElementById('cam'), statEl = () => document.getElementById('stat');
const app = { cfg: loadConfig(), tracker: new Tracker(), status: 'avvio…', real: 0 };
const client = new DetectClient();
const errEl = document.getElementById('err');
function showErr(t) { errEl.textContent = t; errEl.style.display = 'block'; }
const renderer = new Renderer(canvas);
let ps;

app.reallocate = () => { ps = new Particles(app.cfg.particles); app.ps = ps; renderer.setParticles(ps); };
app.startCamera = async () => {
  try { await startCamera(video, app.cfg.deviceId); app.camOk = true; app.status = 'camera ok'; errEl.style.display = 'none'; }
  catch (e) { app.camOk = false; app.status = 'camera non disponibile (' + (e.name || e) + ')'; showErr(app.status); }
};
function resize() { renderer.resize(); }
addEventListener('resize', resize); resize(); app.reallocate();
buildPanel(app);

// palette corrente (interpolata)
const hexes = () => app.cfg.colors.map(c => c.map(hexToRgb));
const pal = { a: [0, 0, 0], b: [0, 0, 0], grain: [0, 0, 0], body: [0, 0, 0] }; let palInit = false;
function stepPalette(dt) {
  // il colore segue gli strumenti attivi (conteggio con debounce del modulo audio), se presente
  const st = stateForCount(Math.min(MAXP, app.audio ? app.audio.count : app.count)), t = hexes()[st];
  const a = palInit ? 1 - Math.exp(-dt / Math.max(0.05, app.cfg.colorTime / 3)) : 1; palInit = true;
  ['a', 'b', 'grain', 'body'].forEach((k, i) => { for (let j = 0; j < 3; j++) pal[k][j] += (t[i][j] - pal[k][j]) * a; });
  app.state = st;
}

// Musica → grafica. Restituisce una copia della config modulata per questo frame (la config salvata non cambia).
//   Basso    → nebbia che dà corpo alle sagome (respira con le note lunghe del sub)
//   Tastiera → densità della grana di sfondo (gli stab di Rhodes "accendono" lo sfondo)
//   Batteria → dimensione della grana (pulsa sulla cassa)
//   Chitarra → scie più lunghe e mobili quando le sagome si muovono
//   Synth    → schiarisce grana e sfondo (luce sull'arpeggio finale)
// Non si tocca flowSpeed: è usata come fattore di fase nei shader e farebbe saltare l'animazione.
function modulate(cfg, au) {
  const k = cfg.audioReact ?? 1, L = au && au.started ? au.levels : null;
  if (!L || k <= 0) return { ...cfg, densBoost: 1, synthLift: 0 };
  return {
    ...cfg,
    haze: Math.min(1, cfg.haze * (1 + 0.9 * k * L.bass)),
    densBoost: 1 + 0.3 * k * L.keys,
    grainSize: cfg.grainSize * (1 + 0.35 * k * L.drums),
    trailSpeed: cfg.trailSpeed * (1 + 1.2 * k * L.guitar),
    trailLife: cfg.trailLife * (1 + 0.5 * k * L.guitar),
    synthLift: Math.min(0.6, 0.3 * k * L.synth),
  };
}
const toWhite = (c, a) => c.map(v => v + (1 - v) * a);
function lift(p, a) { return { a: p.a, b: toWhite(p.b, a * 0.4), grain: toWhite(p.grain, a), body: p.body }; }

const countEl = document.getElementById('count'); let shown = -1;
let dens = 1, last = performance.now() / 1000, lastDet = 0, lastVT = -1, fpsAcc = 0, fpsN = 0, fps = 0, realDets = [];
app.count = 0;
function frame() {
  const now = performance.now() / 1000, dt = Math.min(0.05, now - last); last = now;
  const cfg = app.cfg, W = renderer.W, H = renderer.H;

  // 1) inferenza asincrona (worker) disaccoppiata dal rendering: qui si prende solo l'ultimo risultato
  if (app.camOk) client.pump(video, W, H, true);
  const r = client.take();
  if (r) { realDets = r.dets; app.real = r.dets.length; app.detNew = true; ps.setFlow(r.flow, now); }
  if (client.err) showErr('errore rilevamento: ' + client.err);
  // il tracker riceve le detections solo quando sono nuove
  const dets = app.detNew ? realDets : []; app.detNew = false;
  app.tracker.update(dets, now, dt, cfg);
  app.count = Math.min(MAXP, app.tracker.count);
  const shownCount = app.audio ? app.audio.count : app.count;   // il numero mostrato = strumenti attivi
  if (shownCount !== shown) { shown = shownCount; countEl.textContent = shown; }

  // 2) musica → grafica: ogni strumento modula un parametro, in proporzione al suo livello reale
  //    (0 quando è spento o sfumato, quindi la modulazione entra ed esce insieme allo strumento)
  const vc = modulate(cfg, app.audio);

  // 3) particelle + colori
  ps.update(dt, now, app.tracker.slots, vc, W, H);
  let sumF = 0; for (const s of app.tracker.slots) sumF += s.f;
  const dTarget = (0.3 + 0.7 * (1 - Math.min(1, sumF * 0.6))) * cfg.bgDensity * vc.densBoost;
  dens += (dTarget - dens) * (1 - Math.exp(-dt * 2));
  stepPalette(dt);
  renderer.draw(ps, vc.synthLift ? lift(pal, vc.synthLift) : pal, vc, now % 4000, Math.min(1, dens));

  fpsAcc += dt; fpsN++; if (fpsAcc > 0.5) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  if (panelOpen) statEl().textContent = `${fps.toFixed(0)} fps · reali ${app.real} · persone ${app.count} → ${STATE_NAMES[app.state]} · ${app.status} · video ${video.videoWidth}x${video.videoHeight} rs${video.readyState} · ${client.mode}/${client.delegate || client.det?.delegate || '-'} · inferenza ${client.stat.total ?? 0}ms (${client.stat.ips ?? 0}/s) · box ${client.stat.boxes ?? 0} · audio ${app.audio?.started ? 'on' : 'off'} [${app.audio ? Object.values(app.audio.levels).map(v => v.toFixed(2)).join(' ') : '-'}]`;
  requestAnimationFrame(frame);
}

// UI: H pannello, F fullscreen, cursore nascosto a riposo
let panelOpen = false; const panelEl = document.getElementById('panel');
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
  if (e.key === 'h' || e.key === 'H') { panelOpen = !panelOpen; panelEl.classList.toggle('open', panelOpen); }
  if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); bootAudio(); }
});
// Fullscreen e audio hanno bisogno entrambi di un gesto dell'utente: un solo gesto (F, doppio click,
// primo click, o fullscreen da altrove come F11) li fa partire insieme. Il click sul pulsante di avvio
// del modulo audio (src/main.js) è l'unico punto d'ingresso dell'audio: se è già partito non fa nulla.
function toggleFullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }
function bootAudio() { document.getElementById('start')?.click(); }
addEventListener('fullscreenchange', () => { if (document.fullscreenElement) bootAudio(); });
addEventListener('pointerdown', bootAudio, { once: true });
let cursorT; addEventListener('mousemove', () => { document.body.style.cursor = 'default'; clearTimeout(cursorT); cursorT = setTimeout(() => { if (!panelOpen) document.body.style.cursor = 'none'; }, 2000); });
document.body.style.cursor = 'none';
addEventListener('dblclick', () => { toggleFullscreen(); bootAudio(); });

requestAnimationFrame(frame);
app.startCamera();
client.init().then(() => { app.status = 'modello pronto'; }).catch(e => { console.error(e); app.status = 'errore modello: ' + e.message; showErr(app.status); });
window.app = app;
