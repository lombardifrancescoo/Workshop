import { initStrudel, evaluate, samples, getAudioContext, getSuperdoughAudioController, initAudio } from '@strudel/web/web.mjs'; // sorgente non pre-impacchettato: condivide una sola istanza di core/superdough con soundfonts
import { registerSoundfonts } from '@strudel/soundfonts';
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import song from './song.strudel.js?raw';

// ─────────────── Configurazione ───────────────
const ORDER = ['bass', 'keys', 'drums', 'guitar', 'synth']; // 1 persona → 1° strumento, ecc.
const MAX_PEOPLE = 5;
const UP_MS = 600;       // una persona in più deve restare visibile per 0.6 s prima di far entrare uno strumento
const DOWN_MS = 300;     // una persona in meno deve mancare per 0.3 s prima di spegnere (tollera micro-perdite di tracking)
const FADE_IN_MS = 1000; // fade-in di uno strumento che entra
const FADE_OUT_MS = 400; // fade-out di uno strumento che esce (parte subito, non aspetta la fine della nota)
const DS = 'https://raw.githubusercontent.com/felixroos/dough-samples/main';
const ORBIT = { bass: 1, keys: 2, drums: 3, guitar: 4, synth: 5 }; // stessi numeri di .orbit(n) in song.strudel.js

// ─────────────── Volumi in tempo reale (Web Audio) ───────────────
// Ogni strumento suona su un proprio orbit di superdough; qui ne rampiamo il GainNode di uscita.
// Il fade è a livello di segnale continuo: parte subito, anche in mezzo a una nota lunga del basso.
// Il tempo del brano non viene mai toccato: gli strumenti spenti girano a volume 0.
function orbitGain(k) {
  return getSuperdoughAudioController().getOrbit(ORBIT[k], [0, 1]).output.gain;
}

function prepareOrbits() {
  for (const k of ORDER) orbitGain(k).value = 0; // crea gli orbit già muti: nessun lampo a volume pieno
}

function fadeTo(k, level) {
  const g = orbitGain(k), ac = getAudioContext(), now = ac.currentTime;
  const dur = (level > g.value ? FADE_IN_MS : FADE_OUT_MS) / 1000;
  g.cancelScheduledValues(now);
  g.setValueAtTime(g.value, now);
  g.linearRampToValueAtTime(level, now + dur);
}

// ─────────────── UI ───────────────
const $ = id => document.getElementById(id);
const video = $('video'), canvas = $('overlay'), ctx2d = canvas.getContext('2d');
const chips = Object.fromEntries([...document.querySelectorAll('.chip')].map(c => [c.dataset.k, c]));

function setActiveCount(n) {
  ORDER.forEach((k, i) => {
    const on = i < n;
    if (chips[k].classList.contains('on') !== on) fadeTo(k, on ? 1 : 0);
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
    // in salita un gradino alla volta (ingressi scaglionati); in discesa tutto subito al nuovo conteggio
    stable = pending > stable ? stable + 1 : pending;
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
  prepareOrbits();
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
