// Rilevamento multi-persona con MediaPipe: ObjectDetector (istanze "person") + ImageSegmenter (maschera).
// Gira in un Web Worker (detector.worker.js) per non rallentare il rendering a 60 fps.
// Le maschere delle persone NON sono mutuamente esclusive: possono sovrapporsi.
import { GW, GH, MAXP } from './config.js';

const MIN_LEFTOVER = 900;   // celle minime per un'istanza trovata solo dalla maschera
const url = p => new URL(p, import.meta.url).href;

export class PoseDetector {
  constructor() {
    this.od = null; this.seg = null; this.sig = '';
    this.lookup = new Int32Array(GW * GH); this.lu = new Float32Array(GW * GH); this.lv = new Float32Array(GW * GH);
    this.union = new Uint8Array(GW * GH); this.label = new Int8Array(GW * GH); this.seen = new Uint8Array(GW * GH);
    this.boxes = []; this.n = 0;
    this.diag = { boxes: 0, maskCells: 0, inst: 0, ms: 0 };
  }

  async init() {
    const { ObjectDetector, ImageSegmenter, FilesetResolver } = await import('../vendor/mediapipe/vision_bundle.mjs');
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
    };
    try { await mk('GPU'); this.delegate = 'GPU'; } catch (e) { console.warn('GPU delegate non disponibile, uso CPU', e); await mk('CPU'); this.delegate = 'CPU'; }
  }

  // tabella cella-griglia(schermo) -> indice maschera + coordinate sorgente normalizzate (cover-fit + mirror)
  _buildLookup(mw, mh, vw, vh, W, H, mirror) {
    const sig = [mw, mh, vw, vh, W, H, mirror].join();
    if (sig === this.sig) return; this.sig = sig;
    const s = Math.max(W / vw, H / vh), kx = vw * s / W, ky = vh * s / H;
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
      let u = ((gx + 0.5) / GW - 0.5) / kx + 0.5; const v = ((gy + 0.5) / GH - 0.5) / ky + 0.5;
      if (mirror) u = 1 - u;
      const c = gy * GW + gx;
      this.lu[c] = u; this.lv[c] = v;
      this.lookup[c] = (u < 0 || u >= 1 || v < 0 || v >= 1) ? -1 : ((v * mh) | 0) * mw + ((u * mw) | 0);
    }
  }

  // src: ImageBitmap / video. Ritorna istanze [{n, idx, val, x0,y0,x1,y1}] (array nuovi, trasferibili)
  detect(src, vw, vh, tsMs, W, H, mirror) {
    const t0 = performance.now();
    if ((this.n++ & 1) === 0) {          // box: ogni 2 frame, nel mezzo si riusano
      const r = this.od.detectForVideo(src, tsMs);
      this.boxes = (r.detections || []).map(d => {
        const b = d.boundingBox, px = 0.1;                           // margine 10%
        return { u0: b.originX / vw - b.width / vw * px, u1: (b.originX + b.width) / vw + b.width / vw * px,
                 v0: b.originY / vh - b.height / vh * px, v1: (b.originY + b.height) / vh + b.height / vh * px };
      }).slice(0, MAXP);
    }
    let mask = null, mw = 0, mh = 0;
    this.seg.segmentForVideo(src, tsMs, r => {
      const m = r.confidenceMasks && r.confidenceMasks[0];
      if (m) { mw = m.width; mh = m.height; mask = m.getAsFloat32Array().slice(); }
      (r.confidenceMasks || []).forEach(x => x.close());
    });
    this.union.fill(0);
    if (!mask) return [];
    this._buildLookup(mw, mh, vw, vh, W, H, mirror);
    const B = this.boxes, nb = B.length, N = GW * GH, lab = this.label, union = this.union;
    const acc = B.map(() => ({ idx: [], val: [], x0: GW, x1: -1, y0: GH, y1: -1 }));
    const left = [];
    for (let c = 0; c < N; c++) {
      lab[c] = -1;
      const li = this.lookup[c]; if (li < 0) continue;
      const p = mask[li]; if (p < 0.5) continue;
      union[c] = 1;
      const u = this.lu[c], v = this.lv[c]; let hit = false;
      const val = p >= 1 ? 255 : (p * 255) | 0, gx = c % GW, gy = (c / GW) | 0;
      for (let i = 0; i < nb; i++) {     // una cella puo' appartenere a piu' persone: nessun taglio netto
        const b = B[i]; if (u < b.u0 || u > b.u1 || v < b.v0 || v > b.v1) continue;
        const a = acc[i]; a.idx.push(c); a.val.push(val); hit = true;
        if (gx < a.x0) a.x0 = gx; if (gx > a.x1) a.x1 = gx; if (gy < a.y0) a.y0 = gy; if (gy > a.y1) a.y1 = gy;
      }
      if (!hit) { lab[c] = -2; left.push(c); }
    }
    const out = acc.filter(a => a.idx.length >= 100);
    // celle fuori da ogni box: componenti connesse = istanze trovate solo dalla maschera
    if (left.length >= MIN_LEFTOVER && out.length < MAXP) {
      const seen = this.seen; seen.fill(0);
      for (const s of left) {
        if (seen[s] || out.length >= MAXP) continue;
        const a = { idx: [], val: [], x0: GW, x1: -1, y0: GH, y1: -1 };
        const stack = [s]; seen[s] = 1;
        while (stack.length) {
          const c = stack.pop(), p = mask[this.lookup[c]], gx = c % GW, gy = (c / GW) | 0;
          a.idx.push(c); a.val.push(p >= 1 ? 255 : (p * 255) | 0);
          if (gx < a.x0) a.x0 = gx; if (gx > a.x1) a.x1 = gx; if (gy < a.y0) a.y0 = gy; if (gy > a.y1) a.y1 = gy;
          if (gx > 0 && lab[c - 1] === -2 && !seen[c - 1]) { seen[c - 1] = 1; stack.push(c - 1); }
          if (gx < GW - 1 && lab[c + 1] === -2 && !seen[c + 1]) { seen[c + 1] = 1; stack.push(c + 1); }
          if (c >= GW && lab[c - GW] === -2 && !seen[c - GW]) { seen[c - GW] = 1; stack.push(c - GW); }
          if (c < N - GW && lab[c + GW] === -2 && !seen[c + GW]) { seen[c + GW] = 1; stack.push(c + GW); }
        }
        if (a.idx.length >= MIN_LEFTOVER) out.push(a);
      }
    }
    const dets = out.map(a => ({ n: a.idx.length, idx: Uint16Array.from(a.idx), val: Uint8Array.from(a.val),
      x0: a.x0 / GW, x1: (a.x1 + 1) / GW, y0: a.y0 / GH, y1: (a.y1 + 1) / GH }));
    this.diag = { boxes: nb, maskCells: left.length + dets.reduce((s, d) => s + d.n, 0), inst: dets.length, ms: Math.round(performance.now() - t0), delegate: this.delegate };
    return dets;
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
