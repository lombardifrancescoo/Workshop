// Rilevamento multi-persona con MediaPipe: ObjectDetector (istanze "person") + ImageSegmenter (maschera).
// Gira in un Web Worker (detector.worker.js) per non rallentare il rendering a 60 fps.
// La maschera viene campionata su una griglia ridotta (GW x GH) con interpolazione bilineare: contorni
// morbidi, costo fisso indipendente dalla risoluzione della webcam. Buffer preallocati (niente GC nel ciclo).
// Le maschere delle persone NON sono mutuamente esclusive: possono sovrapporsi.
import { GW, GH, MAXP } from './config.js';

const N = GW * GH;
const MIN_LEFTOVER = 1400;  // celle minime per un'istanza trovata solo dalla maschera
const url = p => new URL(p, import.meta.url).href;
const makeAcc = () => ({ idx: new Uint16Array(N), val: new Uint8Array(N), n: 0, x0: GW, x1: -1, y0: GH, y1: -1 });
const resetAcc = a => { a.n = 0; a.x0 = GW; a.x1 = -1; a.y0 = GH; a.y1 = -1; };
function add(a, c, p) {
  a.idx[a.n] = c; a.val[a.n++] = p >= 1 ? 255 : (p * 255) | 0;
  const gx = c % GW, gy = (c / GW) | 0;
  if (gx < a.x0) a.x0 = gx; if (gx > a.x1) a.x1 = gx; if (gy < a.y0) a.y0 = gy; if (gy > a.y1) a.y1 = gy;
}

export class PoseDetector {
  constructor() {
    this.od = null; this.seg = null; this.pl = null; this.pn = 0; this.poses = null; this.sig = '';
    this.tl = new Int32Array(N); this.tr = new Int32Array(N); this.bl = new Int32Array(N); this.br = new Int32Array(N);
    this.fx = new Float32Array(N); this.fy = new Float32Array(N); this.lu = new Float32Array(N); this.lv = new Float32Array(N);
    this.union = new Uint8Array(N); this.label = new Int8Array(N); this.seen = new Uint8Array(N);
    this.pm = new Float32Array(N); this.left = new Int32Array(N); this.stack = new Int32Array(N);
    this.accs = Array.from({ length: 2 * MAXP + 2 }, makeAcc);
    this.boxes = []; this.n = 0; this.out = [];
    this.diag = { boxes: 0, maskCells: 0, inst: 0, ms: 0 };
  }

  async init() {
    const { ObjectDetector, ImageSegmenter, PoseLandmarker, FilesetResolver } = await import('../vendor/mediapipe/vision_bundle.mjs');
    const fileset = await FilesetResolver.forVisionTasks(url('../vendor/mediapipe/wasm'));
    const mk = async delegate => {
      this.od = await ObjectDetector.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: url('../vendor/models/efficientdet_lite0.tflite'), delegate },
        runningMode: 'VIDEO', maxResults: 8, scoreThreshold: 0.3, categoryAllowlist: ['person'],
      });
      this.seg = await ImageSegmenter.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: url('../vendor/models/selfie_segmenter.tflite'), delegate },
        runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false,
      });
      // scheletri (solo per le mani alzate): opzionale, se il modello non carica il resto funziona lo stesso
      try {
        this.pl = await PoseLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: url('../models/pose_landmarker_lite.task'), delegate },
          runningMode: 'VIDEO', numPoses: MAXP,
          minPoseDetectionConfidence: 0.4, minPosePresenceConfidence: 0.4, minTrackingConfidence: 0.4,
        });
      } catch (e) { this.pl = null; console.warn('PoseLandmarker non disponibile: niente mani alzate', e); }
    };
    try { await mk('GPU'); this.delegate = 'GPU'; } catch (e) { console.warn('GPU delegate non disponibile, uso CPU', e); await mk('CPU'); this.delegate = 'CPU'; }
  }

  // cella-griglia(schermo) -> 4 indici della maschera + pesi bilineari (cover-fit + mirror)
  _buildLookup(mw, mh, vw, vh, W, H, mirror) {
    const sig = [mw, mh, vw, vh, W, H, mirror].join();
    if (sig === this.sig) return; this.sig = sig;
    const s = Math.max(W / vw, H / vh), kx = vw * s / W, ky = vh * s / H;
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
      let u = ((gx + 0.5) / GW - 0.5) / kx + 0.5; const v = ((gy + 0.5) / GH - 0.5) / ky + 0.5;
      if (mirror) u = 1 - u;
      const c = gy * GW + gx; this.lu[c] = u; this.lv[c] = v;
      if (u < 0 || u >= 1 || v < 0 || v >= 1) { this.tl[c] = -1; continue; }
      const sx = u * mw - 0.5, sy = v * mh - 0.5, x0 = Math.max(0, Math.floor(sx)), y0 = Math.max(0, Math.floor(sy));
      const x1 = Math.min(mw - 1, x0 + 1), y1 = Math.min(mh - 1, y0 + 1);
      this.fx[c] = Math.min(1, Math.max(0, sx - x0)); this.fy[c] = Math.min(1, Math.max(0, sy - y0));
      this.tl[c] = y0 * mw + x0; this.tr[c] = y0 * mw + x1; this.bl[c] = y1 * mw + x0; this.br[c] = y1 * mw + x1;
    }
  }

  // src: ImageBitmap / video. Ritorna istanze [{n, idx, val, x0,y0,x1,y1}] (copie trasferibili al main thread)
  detect(src, vw, vh, tsMs, W, H, mirror) {
    const t0 = performance.now();
    if ((this.n++ & 1) === 0) {          // box: ogni 2 frame, nel mezzo si riusano
      const r = this.od.detectForVideo(src, tsMs);
      this.boxes = (r.detections || []).map(d => {
        const b = d.boundingBox, px = 0.1;
        return { u0: b.originX / vw - b.width / vw * px, u1: (b.originX + b.width) / vw + b.width / vw * px,
                 v0: b.originY / vh - b.height / vh * px, v1: (b.originY + b.height) / vh + b.height / vh * px };
      }).slice(0, MAXP);
    }
    const out = this.out; out.length = 0; this.union.fill(0);
    let nLeft = 0, got = false;
    this.seg.segmentForVideo(src, tsMs, r => {          // la maschera e' valida solo qui: nessuna copia
      const m = r.confidenceMasks && r.confidenceMasks[0]; if (!m) return;
      got = true; nLeft = this._process(m.getAsFloat32Array(), m.width, m.height, vw, vh, W, H, mirror);
      r.confidenceMasks.forEach(x => x.close());
    });
    if (this.pl && (this.pn++ % 3) === 0) this.poses = this._poses(src, vw, vh, tsMs, W, H, mirror);   // le mani cambiano piano: ogni 3 frame
    if (!got) return out;
    let cells = nLeft; for (const d of out) cells += d.n;
    this.diag = { boxes: this.boxes.length, maskCells: cells, inst: out.length, ms: Math.round(performance.now() - t0), delegate: this.delegate };
    return out;
  }

  // Scheletri → per ogni persona: centro delle spalle in spazio schermo (come i box del tracker) e di quanto il
  // polso sta sopra la spalla (frazione dell'altezza immagine; positivo = mano alzata; -9 = non visibile).
  // Nei landmark MediaPipe 'left'/'right' sono quelli della persona (15/16 polsi, 11/12 spalle), a prescindere dallo specchio.
  _poses(src, vw, vh, tsMs, W, H, mirror) {
    const r = this.pl.detectForVideo(src, tsMs);
    const s = Math.max(W / vw, H / vh), kx = vw * s / W, ky = vh * s / H;
    const mx = x => ((mirror ? 1 - x : x) - 0.5) * kx + 0.5, my = y => (y - 0.5) * ky + 0.5;
    return (r.landmarks || []).map(lm => {
      const up = (w, sh) => ((lm[w].visibility ?? 1) > 0.4 && (lm[sh].visibility ?? 1) > 0.4) ? lm[sh].y - lm[w].y : -9;
      return { cx: mx((lm[11].x + lm[12].x) / 2), cy: my((lm[11].y + lm[12].y) / 2), dl: up(15, 11), dr: up(16, 12) };
    });
  }
  takePoses() { const p = this.poses; this.poses = null; return p; }

  _process(mask, mw, mh, vw, vh, W, H, mirror) {
    this._buildLookup(mw, mh, vw, vh, W, H, mirror);
    const B = this.boxes, nb = B.length, lab = this.label, union = this.union, accs = this.accs, left = this.left;
    for (let i = 0; i < nb; i++) resetAcc(accs[i]);
    let nLeft = 0;
    for (let c = 0; c < N; c++) {
      lab[c] = -1;
      if (this.tl[c] < 0) continue;
      const fx = this.fx[c], fy = this.fy[c];
      const top = mask[this.tl[c]] + (mask[this.tr[c]] - mask[this.tl[c]]) * fx, bot = mask[this.bl[c]] + (mask[this.br[c]] - mask[this.bl[c]]) * fx;
      const p = top + (bot - top) * fy; if (p < 0.5) continue;
      union[c] = 1; this.pm[c] = p;
      const u = this.lu[c], v = this.lv[c]; let hit = false;
      for (let i = 0; i < nb; i++) {     // una cella puo' appartenere a piu' persone: nessun taglio netto
        const b = B[i]; if (u < b.u0 || u > b.u1 || v < b.v0 || v > b.v1) continue;
        add(accs[i], c, p); hit = true;
      }
      if (!hit) { lab[c] = -2; left[nLeft++] = c; }
    }
    const out = this.out;
    for (let i = 0; i < nb; i++) if (accs[i].n >= 150) out.push(this._emit(accs[i]));
    // celle fuori da ogni box: componenti connesse = istanze trovate solo dalla maschera
    if (nLeft >= MIN_LEFTOVER && out.length < MAXP) {
      const seen = this.seen, stack = this.stack; seen.fill(0);
      let extra = nb;
      for (let k = 0; k < nLeft && out.length < MAXP && extra < accs.length; k++) {
        const s = left[k]; if (seen[s]) continue;
        const a = accs[extra]; resetAcc(a); let sp = 0; stack[sp++] = s; seen[s] = 1;
        while (sp) {
          const c = stack[--sp], gx = c % GW; add(a, c, this.pm[c]);
          if (gx > 0 && lab[c - 1] === -2 && !seen[c - 1]) { seen[c - 1] = 1; stack[sp++] = c - 1; }
          if (gx < GW - 1 && lab[c + 1] === -2 && !seen[c + 1]) { seen[c + 1] = 1; stack[sp++] = c + 1; }
          if (c >= GW && lab[c - GW] === -2 && !seen[c - GW]) { seen[c - GW] = 1; stack[sp++] = c - GW; }
          if (c < N - GW && lab[c + GW] === -2 && !seen[c + GW]) { seen[c + GW] = 1; stack[sp++] = c + GW; }
        }
        if (a.n >= MIN_LEFTOVER) { out.push(this._emit(a)); extra++; }
      }
    }
    return nLeft;
  }

  _emit(a) {
    return { n: a.n, idx: a.idx.slice(0, a.n), val: a.val.slice(0, a.n), x0: a.x0 / GW, x1: (a.x1 + 1) / GW, y0: a.y0 / GH, y1: (a.y1 + 1) / GH };
  }
}

export async function startCamera(video, deviceId) {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: 1280 }, height: { ideal: 720 }, ...(deviceId ? { deviceId: { exact: deviceId } } : {}) }, audio: false,
  });
  if (video.srcObject) video.srcObject.getTracks().forEach(t => t.stop());
  video.srcObject = stream; await video.play();
  return stream;
}
