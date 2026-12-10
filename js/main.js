import { loadConfig, hexToRgb, stateForCount, STATE_NAMES, MAXP } from './config.js';
import { Renderer } from './render.js';
import { Particles } from './particles.js';
import { Tracker } from './tracker.js';
import { startCamera } from './detector.js';
import { DetectClient } from './detect-client.js';
import { buildPanel } from './panel.js';
import { startAudio, setPeople } from '../src/audio.js';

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
  const st = stateForCount(Math.min(MAXP, app.count)), t = hexes()[st];
  const a = palInit ? 1 - Math.exp(-dt / Math.max(0.05, app.cfg.colorTime / 3)) : 1; palInit = true;
  ['a', 'b', 'grain', 'body'].forEach((k, i) => { for (let j = 0; j < 3; j++) pal[k][j] += (t[i][j] - pal[k][j]) * a; });
  app.state = st;
}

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
  app.count = Math.min(MAXP, manualCount ?? app.tracker.count);
  if (app.count !== shown) { shown = app.count; countEl.textContent = shown; setPeople(shown); }   // 1 persona = 1 strumento

  // 2) particelle + colori
  ps.update(dt, now, app.tracker.slots, cfg, W, H);
  let sumF = 0; for (const s of app.tracker.slots) sumF += s.f;
  const dTarget = (0.3 + 0.7 * (1 - Math.min(1, sumF * 0.6))) * cfg.bgDensity;
  dens += (dTarget - dens) * (1 - Math.exp(-dt * 2));
  stepPalette(dt);
  renderer.draw(ps, pal, cfg, now % 4000, dens);

  fpsAcc += dt; fpsN++; if (fpsAcc > 0.5) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  if (panelOpen) statEl().textContent = `${fps.toFixed(0)} fps · reali ${app.real} · persone ${app.count} → ${STATE_NAMES[app.state]} · ${app.status} · video ${video.videoWidth}x${video.videoHeight} rs${video.readyState} · ${client.mode}/${client.delegate || client.det?.delegate || '-'} · inferenza ${client.stat.total ?? 0}ms (${client.stat.ips ?? 0}/s) · box ${client.stat.boxes ?? 0}`;
  requestAnimationFrame(frame);
}

// UI: H pannello, F fullscreen, cursore nascosto a riposo
let panelOpen = false, manualCount = null; const panelEl = document.getElementById('panel');
// Un gesto dell'utente (F, doppio click, primo click/tasto) porta a schermo intero E avvia la musica:
// il browser non permette né fullscreen né audio senza gesto, quindi basta uno solo di questi.
const hintEl = document.getElementById('hint');
function bootAudio() {
  startAudio().then(() => hintEl.classList.add('hide')).catch(e => { console.error(e); showErr('errore audio: ' + (e.message || e)); });
}
function toggleFullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
  if (e.key === 'h' || e.key === 'H') { panelOpen = !panelOpen; panelEl.classList.toggle('open', panelOpen); }
  if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); bootAudio(); }
  else if (/^[0-5]$/.test(e.key)) manualCount = Number(e.key);   // test senza webcam: 0-5 simula le persone, Esc torna alla webcam
  else if (e.key === 'Escape') manualCount = null;
});
addEventListener('fullscreenchange', () => { if (document.fullscreenElement) bootAudio(); });   // anche se si entra in fullscreen da altrove (es. F11)
addEventListener('pointerdown', bootAudio, { once: true });
let cursorT; addEventListener('mousemove', () => { document.body.style.cursor = 'default'; clearTimeout(cursorT); cursorT = setTimeout(() => { if (!panelOpen) document.body.style.cursor = 'none'; }, 2000); });
document.body.style.cursor = 'none';
addEventListener('dblclick', () => { toggleFullscreen(); bootAudio(); });

requestAnimationFrame(frame);
app.startCamera();
client.init().then(() => { app.status = 'modello pronto'; }).catch(e => { console.error(e); app.status = 'errore modello: ' + e.message; showErr(app.status); });
window.app = app;
