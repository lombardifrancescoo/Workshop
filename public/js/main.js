import { loadConfig, MAXP } from './config.js';
import { Tracker } from './tracker.js';
import { startCamera } from './detector.js';
import { DetectClient } from './detect-client.js';
import { buildPanel } from './panel.js';
import { createDebug } from './debug.js';

const canvas = document.getElementById('c'), video = document.getElementById('cam'), statEl = () => document.getElementById('stat');
const app = { cfg: loadConfig(), tracker: new Tracker(), status: 'avvio…', real: 0 };
const client = new DetectClient();
const errEl = document.getElementById('err');
function showErr(t) { errEl.textContent = t; errEl.style.display = 'block'; }
const dbg = createDebug();   // overlay di debug della rilevazione (tasto D)
const applyGraphics = () => { canvas.style.visibility = showGraphics ? 'visible' : 'hidden'; video.classList.toggle('show', !showGraphics); };   // grafica spenta = si vede il feed della camera
let showGraphics = true;     // Tasto G (debug): spegne la grafica e mostra il feed della camera con l'overlay
applyGraphics();
app.reallocate = () => {};   // il flow field (src/flowfield.js) ha un numero fisso di particelle
app.startCamera = async () => {
  try { await startCamera(video, app.cfg.deviceId); app.camOk = true; app.status = 'camera ok'; errEl.style.display = 'none'; }
  catch (e) { app.camOk = false; app.status = 'camera non disponibile (' + (e.name || e) + ')'; showErr(app.status); }
};
buildPanel(app);

// Bus dati condiviso grafica <-> audio (window.app.bus): UNICA sorgente per conteggio, eventi e movimento.
// Lo scrive solo questo loop, a partire dal tracker; l'audio (src/main.js) lo legge senza ricalcolare nulla.
const bus = app.bus = { count: 0, stable: 0, motion: 0, entered: 0, exited: 0, t: 0 };
let pendN = 0, pendSince = 0;   // isteresi del conteggio stabile: +1 dopo 250 ms, -1 dopo 300 ms
const wasActive = new Uint8Array(MAXP);
const SEEN_S = 0.25;   // una sagoma conta se il detector l'ha vista negli ultimi 0.25 s
function publishBus(now, dt, W, H) {
  let n = 0, mv = 0;
  const S = app.tracker.slots;
  for (let i = 0; i < MAXP; i++) {
    const s = S[i], on = s.state === 'active' && (s.held || now - s.lastSeen <= SEEN_S);   // 'held': nascosta/persa dal detector ma ancora presente
    if (on) {
      n++;
      const spd = Math.hypot(s.vx * W / H, s.vy);                     // altezze-schermo / s
      const m = Math.min(1, Math.max(0, (spd - 0.04) / 0.5)); if (m > mv) mv = m;
    }
    if (on && !wasActive[i]) bus.entered++; else if (!on && wasActive[i]) bus.exited++;   // eventi (contatori monotoni)
    wasActive[i] = on ? 1 : 0;
  }
  // persone fuse in un'unica sagoma: le teste contate (tracker.crowd) possono superare le sagome tracciate
  if (n > 0 && app.tracker.crowd > n) n = app.tracker.crowd;
  bus.count = Math.min(n, MAXP);
  if (bus.count !== pendN) { pendN = bus.count; pendSince = now; }
  if (pendN !== bus.stable && now - pendSince >= (pendN > bus.stable ? 0.25 : 0.3)) bus.stable = pendN;   // numero ufficiale (UI + colori)
  bus.motion += (mv - bus.motion) * (1 - Math.exp(-dt / (mv > bus.motion ? 0.08 : 0.4)));   // intensita' del movimento 0..1
  bus.t = now;
}

const countEl = document.getElementById('count'); let shown = -1;
let last = performance.now() / 1000, lastDet = 0, lastVT = -1, fpsAcc = 0, fpsN = 0, fps = 0, realDets = [];
app.count = 0;
function frame() {
  const now = performance.now() / 1000, dt = Math.min(0.05, now - last); last = now;
  const cfg = app.cfg, W = innerWidth, H = innerHeight;

  // 1) inferenza asincrona (worker) disaccoppiata dal rendering: qui si prende solo l'ultimo risultato
  if (app.camOk) client.pump(video, W, H, true);
  const r = client.take();
  if (r) { realDets = r.dets; app.real = r.dets.length; app.detNew = true; }
  if (client.err) showErr('errore rilevamento: ' + client.err);
  // il tracker riceve le detections solo quando sono nuove
  const dets = app.detNew ? realDets : []; app.detNew = false;
  app.tracker.update(dets, now, dt, cfg);
  app.count = Math.min(MAXP, app.tracker.count);
  publishBus(now, dt, W, H);
  const shownCount = app.audio?.started ? app.audio.count : bus.stable;   // con l'audio attivo = strumenti accesi; altrimenti conteggio stabile del tracker
  app.personCount = shownCount;
  if (shownCount !== shown) { shown = shownCount; countEl.textContent = shown; }

  // la grafica (src/flowfield.js) legge tracker, bus e livelli audio direttamente da window.app

  dbg.draw(app.tracker.slots, realDets, now, cfg);

  fpsAcc += dt; fpsN++; if (fpsAcc > 0.5) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  if (panelOpen) statEl().textContent = `${fps.toFixed(0)} fps · reali ${app.real} · Persone rilevate: ${shownCount} (tracker ${bus.count}) | Livelli audio attivi: ${app.audio ? Object.values(app.audio.levels).filter(v => v > 0.05).length : 0} · ${app.status} · video ${video.videoWidth}x${video.videoHeight} rs${video.readyState} · ${client.mode}/${client.delegate || client.det?.delegate || '-'} · inferenza ${client.stat.total ?? 0}ms (${client.stat.ips ?? 0}/s) · box ${client.stat.boxes ?? 0} · audio ${app.audio?.started ? 'on' : 'off'} [${app.audio ? Object.values(app.audio.levels).map(v => v.toFixed(2)).join(' ') : '-'}]`;
  requestAnimationFrame(frame);
}

// UI: H pannello, F fullscreen, cursore nascosto a riposo
let panelOpen = false; const panelEl = document.getElementById('panel');
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
  if (e.key === 'h' || e.key === 'H') { panelOpen = !panelOpen; panelEl.classList.toggle('open', panelOpen); }
  if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); bootAudio(); }
  if (e.key === 'd' || e.key === 'D') dbg.toggle();
  if (e.key === 'g' || e.key === 'G') { showGraphics = !showGraphics; applyGraphics(); }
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
