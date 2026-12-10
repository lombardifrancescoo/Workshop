// Prepara i file di MediaPipe in locale (public/), così la webcam funziona senza CDN a runtime.
// - copia i file WASM da node_modules
// - scarica (una sola volta) il modello Pose Landmarker "lite"
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wasmSrc = resolve(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const wasmDst = resolve(root, 'public/mediapipe/wasm');
const modelDst = resolve(root, 'public/models/pose_landmarker_lite.task');
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task';

if (existsSync(wasmSrc)) {
  mkdirSync(wasmDst, { recursive: true });
  cpSync(wasmSrc, wasmDst, { recursive: true });
  console.log('[setup] WASM MediaPipe copiati in public/mediapipe/wasm');
} else {
  console.warn('[setup] node_modules/@mediapipe/tasks-vision/wasm non trovato (esegui npm install)');
}

if (!existsSync(modelDst)) {
  try {
    const res = await fetch(MODEL_URL);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    mkdirSync(dirname(modelDst), { recursive: true });
    writeFileSync(modelDst, Buffer.from(await res.arrayBuffer()));
    console.log('[setup] modello scaricato in public/models/');
  } catch (e) {
    console.warn('[setup] download del modello fallito:', e.message, '\n        Scaricalo a mano da', MODEL_URL, 'e mettilo in public/models/');
  }
}
