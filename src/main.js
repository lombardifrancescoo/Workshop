import { initStrudel, evaluate, samples, getAudioContext, initAudio } from '@strudel/web/web.mjs'; // sorgente non pre-impacchettato: condivide una sola istanza di core/superdough con soundfonts
import { registerSoundfonts } from '@strudel/soundfonts';
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import song from './song.strudel.js?raw';

// ─────────────── Configurazione ───────────────
const ORDER = ['bass', 'keys', 'drums', 'guitar', 'synth']; // 1 persona → 1° strumento, ecc.
const MAX_PEOPLE = 5;
const UP_MS = 600;     // una persona in più deve restare visibile per 0.6 s prima di far entrare uno strumento
const DOWN_MS = 1800;  // una persona in meno deve mancare per 1.8 s prima di spegnere (tollera movimenti/occlusioni)
const FADE_MS = 1200;  // durata del fade di volume di ogni strumento (ms)
const DS = 'https://raw.githubusercontent.com/felixroos/dough-samples/main';

// ─────────────── Volumi reattivi ───────────────
// Il brano legge globalThis.__vol[nome] a ogni nota (vedi vol() in song.strudel.js).
// Il tempo non viene mai fermato: cambiamo solo il volume, con rampa lineare → niente click.
const target = Object.fromEntries(ORDER.map(k => [k, 0]));
globalThis.__vol = Object.fromEntries(ORDER.map(k => [k, 0]));

let lastTick = performance.now();
setInterval(() => {
  const now = performance.now();
  const step = (now - lastTick) / FADE_MS;
  lastTick = now;
  for (const k of ORDER) {
    const cur = globalThis.__vol[k];
    const t = target[k];
    globalThis.__vol[k] = cur < t ? Math.min(t, cur + step) : Math.max(t, cur - step);
  }
}, 30);

// ─────────────── UI ───────────────
const $ = id => document.getElementById(id);
const video = $('video'), canvas = $('overlay'), ctx2d = canvas.getContext('2d');
const chips = Object.fromEntries([...document.querySelectorAll('.chip')].map(c => [c.dataset.k, c]));

function setActiveCount(n) {
  ORDER.forEach((k, i) => {
    const on = i < n;
    target[k] = on ? 1 : 0;
    chips[k].classList.toggle('on', on);
  });
}

// ─────────────── Conteggio persone con debounce ───────────────
let stable = 0, pending = 0, pendingSince = performance.now();
let manual = null; // tasti 0-5 per testare senza webcam; Esc torna alla webcam

function updateCount(raw) {
  const now = performance.now();
  if (raw !== pending) { pending = raw; pendingSince = now; }
  const wait = pending > stable ? UP_MS : DOWN_MS;
  if (pending !== stable && now - pendingSince >= wait) {
    // si sale/scende di un gradino alla volta, così l'ordine di ingresso resta cumulativo e fluido
    stable += Math.sign(pending - stable);
    pendingSince = now;
    setActiveCount(stable);
    $('count').firstChild.nodeValue = String(stable);
  }
}

addEventListener('keydown', e => {
  if (e.key === 'Escape') manual = null;
  else if (/^[0-5]$/.test(e.key)) manual = Number(e.key);
});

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
  const ac = getAudioContext(); console.log('audio ctx:', ac.state);
  if (ac.state === 'suspended') await ac.resume();
  await initAudio();      // carica gli AudioWorklet di superdough sul contesto appena creato
  await evaluate(song);   // parte subito con tutti gli strumenti a volume 0
}

// ─────────────── MediaPipe ───────────────
async function startPose() {
  const fileset = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
  const make = delegate => PoseLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: '/models/pose_landmarker_lite.task', delegate },
    runningMode: 'VIDEO',
    numPoses: MAX_PEOPLE,
  });
  try { return await make('GPU'); } catch { return await make('CPU'); }
}

function draw(poses) {
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);
  ctx2d.lineWidth = 3; ctx2d.strokeStyle = '#7CFFB2'; ctx2d.fillStyle = '#7CFFB2';
  ctx2d.font = '20px system-ui';
  poses.forEach((lm, i) => {
    const xs = lm.map(p => p.x * canvas.width), ys = lm.map(p => p.y * canvas.height);
    const x0 = Math.min(...xs), y0 = Math.min(...ys);
    ctx2d.strokeRect(x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0);
    // il canvas è specchiato via CSS: il numero va ri-specchiato per restare leggibile
    ctx2d.save(); ctx2d.translate(x0 + 6, y0 + 22); ctx2d.scale(-1, 1);
    ctx2d.fillText(String(i + 1), 0, 0); ctx2d.restore();
  });
}

async function loop(landmarker) {
  let lastTime = -1;
  const tick = () => {
    if (video.readyState >= 2 && video.currentTime !== lastTime) {
      lastTime = video.currentTime;
      const res = landmarker.detectForVideo(video, performance.now());
      draw(res.landmarks);
      updateCount(Math.min(manual ?? res.landmarks.length, MAX_PEOPLE));
    } else if (manual !== null) {
      updateCount(manual);
    }
    requestAnimationFrame(tick);
  };
  tick();
}

// ─────────────── Avvio ───────────────
$('start').addEventListener('click', async () => {
  $('start').style.display = 'none';
  $('app').style.display = 'flex';
  const status = $('status');
  try {
    status.textContent = 'Carico audio e suoni…';
    await startAudio();
    status.textContent = 'Attivo la webcam e il rilevamento…';
    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
    await video.play();
    const landmarker = await startPose();
    status.textContent = 'In ascolto: entra nell’inquadratura. (Prova: tasti 0–5 per simulare, Esc per tornare alla webcam)';
    loop(landmarker);
  } catch (e) {
    console.error(e);
    status.textContent = 'Errore: ' + (e?.message ?? e);
  }
});
