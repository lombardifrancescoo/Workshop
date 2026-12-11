// Rilevamento multi-persona con MediaPipe: ObjectDetector (istanze "person") + ImageSegmenter (maschera).
// Gira in un Web Worker (detector.worker.js) per non rallentare il rendering a 60 fps.
// La maschera viene campionata su una griglia ridotta (GW x GH) con interpolazione bilineare: contorni
// morbidi, costo fisso indipendente dalla risoluzione della webcam. Buffer preallocati (niente GC nel ciclo).
// Le maschere delle persone NON sono mutuamente esclusive: possono sovrapporsi.
import { GW, GH, MAXP } from './config.js';

const N = GW * GH;
const MIN_LEFTOVER = 800;  // celle minime per un'istanza trovata solo dalla maschera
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
    this.od = null; this.seg = null; this.sig = '';
    this.tl = new Int32Array(N); this.tr = new Int32Array(N); this.bl = new Int32Array(N); this.br = new Int32Array(N);
    this.fx = new Float32Array(N); this.fy = new Float32Array(N); this.lu = new Float32Array(N); this.lv = new Float32Array(N);
    this.union = new Uint8Array(N); this.label = new Int8Array(N); this.seen = new Uint8Array(N);
    this.pm = new Float32Array(N); this.left = new Int32Array(N); this.stack = new Int32Array(N);
    this.accs = Array.from({ length: 3 * MAXP + 2 }, makeAcc); this.mark = new Uint32Array(N); this.stamp = 0; this.rawPoses = null; this.pose = null; this.mir = false; this.kx = 1; this.ky = 1;
    this.boxes = []; this.n = 0; this.out = []; this.weak = []; this.nLeft = 0; this.cm = new Float32Array(256 * 256); this.cc = null; this.kxy = 1;
    this.diag = { boxes: 0, maskCells: 0, inst: 0, ms: 0 };
  }

  async init() {
    const { ObjectDetector, ImageSegmenter, PoseLandmarker, FilesetResolver } = await import('../vendor/mediapipe/vision_bundle.mjs');
    const fileset = await FilesetResolver.forVisionTasks(url('../vendor/mediapipe/wasm'));
    const mk = async delegate => {
      this.od = await ObjectDetector.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: url('../vendor/models/efficientdet_lite0.tflite'), delegate },
        runningMode: 'VIDEO', maxResults: 8, scoreThreshold: 0.25, categoryAllowlist: ['person'],
      });
      this.seg = await ImageSegmenter.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: url('../vendor/models/selfie_segmenter.tflite'), delegate },
        runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false,
      });
      this.segImg = await ImageSegmenter.createFromOptions(fileset, {     // stesso modello su un RITAGLIO attorno a una persona (vedi _fixWeak)
        baseOptions: { modelAssetPath: url('../vendor/models/selfie_segmenter.tflite'), delegate },
        runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false,
      });
    };
    try { await mk('GPU'); this.delegate = 'GPU'; } catch (e) { console.warn('GPU delegate non disponibile, uso CPU', e); await mk('CPU'); this.delegate = 'CPU'; }
    try {   // scheletro: serve a completare la sagoma dove la segmentazione fallisce (braccia alzate, persone piccole). Facoltativo.
      this.pose = await PoseLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: url('../vendor/models/pose_landmarker_lite.task'), delegate: this.delegate },
        runningMode: 'VIDEO', numPoses: MAXP, minPoseDetectionConfidence: 0.35, minPosePresenceConfidence: 0.35, minTrackingConfidence: 0.35,
      });
    } catch (e) { console.warn('PoseLandmarker non disponibile', e); this.pose = null; }
  }

  // cella-griglia(schermo) -> 4 indici della maschera + pesi bilineari (cover-fit + mirror)
  _buildLookup(mw, mh, vw, vh, W, H, mirror) {
    const sig = [mw, mh, vw, vh, W, H, mirror].join();
    if (sig === this.sig) return; this.sig = sig;
    const s = Math.max(W / vw, H / vh), kx = vw * s / W, ky = vh * s / H; this.kxy = kx * ky; this.kx = kx; this.ky = ky; this.mir = !!mirror;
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
                 v0: b.originY / vh - b.height / vh * px, v1: (b.originY + b.height) / vh + b.height / vh * px,
                 // box ESTESO (solo per le celle della maschera fuori da ogni box): il detector sottostima gambe (persona tagliata dal
                 // bordo basso) e soprattutto BRACCIA alzate / aperte, che altrimenti verrebbero scartate e la sagoma resterebbe troncata
                 ex0: b.originX / vw - b.width / vw * 0.4, ex1: (b.originX + b.width) / vw + b.width / vw * 0.4,
                 ev0: b.originY / vh - b.height / vh * 0.55, ev1: (b.originY + b.height) / vh + b.height / vh * 0.45,
                 cu: (b.originX + b.width / 2) / vw, cv: (b.originY + b.height / 2) / vh };
      }).slice(0, MAXP);
    } else if (this.pose) {              // frame alterni: scheletro (la maschera si aggiorna comunque a ogni frame)
      const r = this.pose.detectForVideo(src, tsMs + 1); this.rawPoses = r.landmarks && r.landmarks.length ? r.landmarks : null;
    }
    const out = this.out; out.length = 0; this.union.fill(0);
    let nLeft = 0, got = false;
    this.seg.segmentForVideo(src, tsMs, r => {          // la maschera e' valida solo qui: nessuna copia
      const m = r.confidenceMasks && r.confidenceMasks[0]; if (!m) return;
      got = true; this._process(m.getAsFloat32Array(), m.width, m.height, vw, vh, W, H, mirror);
      r.confidenceMasks.forEach(x => x.close());
    });
    if (!got) return out;
    this._fixWeak(src, vw, vh);
    nLeft = this._finish();
    let cells = nLeft; for (const d of out) cells += d.n;
    this.diag = { boxes: this.boxes.length, maskCells: cells, inst: out.length, ms: Math.round(performance.now() - t0), delegate: this.delegate };
    return out;
  }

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
      let p = top + (bot - top) * fy; if (p < 0.35) continue;   // soglia bassa: il segmenter e' poco sicuro su persone piccole/lontane o con le braccia alzate
      p = p * 1.6 > 1 ? 1 : p * 1.6;
      union[c] = 1; this.pm[c] = p;
      const u = this.lu[c], v = this.lv[c]; let hit = false;
      for (let i = 0; i < nb; i++) {     // una cella puo' appartenere a piu' persone: nessun taglio netto
        const b = B[i]; if (u < b.u0 || u > b.u1 || v < b.v0 || v > b.v1) continue;
        add(accs[i], c, p); hit = true;
      }
      if (!hit) {                         // fuori dal box ma dentro quello esteso (braccia alzate, gambe): alla persona piu' vicina
        let bi = -1, bd = 1e9;
        for (let i = 0; i < nb; i++) {
          const b = B[i]; if (u < b.ex0 || u > b.ex1 || v < b.ev0 || v > b.ev1) continue;
          const d = (u - b.cu) * (u - b.cu) + (v - b.cv) * (v - b.cv); if (d < bd) { bd = d; bi = i; }
        }
        if (bi >= 0) { add(accs[bi], c, p); hit = true; }
      }
      if (!hit) { lab[c] = -2; left[nLeft++] = c; }
    }
    // persone con box ma maschera quasi vuota: il segmenter e' poco affidabile sulle figure piccole/lontane o con le braccia alzate.
    // Si segnalano e _fixWeak() le rilegge segmentando un RITAGLIO ingrandito attorno al box.
    this.weak.length = 0; this.nLeft = nLeft;
    for (let i = 0; i < nb; i++) { const b = B[i]; if (accs[i].n < 0.2 * (b.u1 - b.u0) * (b.v1 - b.v0) * N * this.kxy * 0.45) this.weak.push(i); }
  }

  // Segmenta un ritaglio (box esteso: braccia alzate comprese) a piena risoluzione del modello e ricostruisce la maschera di quella persona.
  _fixWeak(src, vw, vh) {
    if (!this.weak.length || !this.segImg) return;
    const B = this.boxes, accs = this.accs, cm = this.cm;
    if (!this.cc) this.cc = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(256, 256) : Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
    const g = this.cc.getContext('2d');
    for (const i of this.weak) {
      const b = B[i], rx0 = Math.max(0, b.ex0), rx1 = Math.min(1, b.ex1), ry0 = Math.max(0, b.ev0), ry1 = Math.min(1, b.ev1), rw = rx1 - rx0, rh = ry1 - ry0;
      if (rw < 0.02 || rh < 0.02) continue;
      g.drawImage(src, rx0 * vw, ry0 * vh, rw * vw, rh * vh, 0, 0, 256, 256);
      let ok = false;
      this.segImg.segment(this.cc, r => { const m = r.confidenceMasks && r.confidenceMasks[0]; if (!m || m.width * m.height !== cm.length) return; cm.set(m.getAsFloat32Array()); ok = true; r.confidenceMasks.forEach(x => x.close()); });
      if (!ok) continue;
      const a = accs[i]; resetAcc(a);
      for (let c = 0; c < N; c++) {
        if (this.tl[c] < 0) continue;
        const u = this.lu[c], v = this.lv[c]; if (u < rx0 || u >= rx1 || v < ry0 || v >= ry1) continue;
        let other = false; for (let k = 0; k < B.length; k++) if (k !== i && u >= B[k].u0 && u <= B[k].u1 && v >= B[k].v0 && v <= B[k].v1) { other = true; break; }
        if (other) continue;                                            // cella dentro il box di un'altra persona: non e' sua
        const sx = (u - rx0) / rw * 256 - 0.5, sy = (v - ry0) / rh * 256 - 0.5, x0 = Math.max(0, Math.min(254, Math.floor(sx))), y0 = Math.max(0, Math.min(254, Math.floor(sy)));
        const fx = Math.min(1, Math.max(0, sx - x0)), fy = Math.min(1, Math.max(0, sy - y0)), o = y0 * 256 + x0;
        const top = cm[o] + (cm[o + 1] - cm[o]) * fx, bot = cm[o + 256] + (cm[o + 257] - cm[o + 256]) * fx;
        let p = top + (bot - top) * fy; if (p < 0.4) continue;
        add(a, c, p * 1.6 > 1 ? 1 : p * 1.6);
      }
    }
  }

  // Capsule dello scheletro (braccia, mani, gambe) aggiunte alla sagoma: la segmentazione perde spesso le braccia alzate e
  // le persone piccole, lo scheletro no. Il corpo resta quello della maschera; qui si aggiungono solo le celle mancanti.
  _capsules(a, lm, withTorso) {
    const GWf = GW, mark = this.mark, st = ++this.stamp, kx = this.kx, ky = this.ky, mir = this.mir;
    for (let j = 0; j < a.n; j++) mark[a.idx[j]] = st;
    const P = j => { const q = lm[j]; return [(((mir ? 1 - q.x : q.x) - 0.5) * kx + 0.5) * GWf, ((q.y - 0.5) * ky + 0.5) * GH, q.visibility ?? 1]; };
    const ls = P(11), rs = P(12), lh = P(23), rh = P(24);
    const mx = (ls[0] + rs[0]) / 2, my = (ls[1] + rs[1]) / 2;
    const torso = lh[2] > 0.4 && rh[2] > 0.4 ? Math.hypot(mx - (lh[0] + rh[0]) / 2, my - (lh[1] + rh[1]) / 2) : Math.hypot(ls[0] - rs[0], (ls[1] - rs[1]) * 1.6) * 1.3;
    const r = Math.max(1.6, 0.05 * torso);
    const cap = (A, B, rad) => {
      const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0]) - rad)), x1 = Math.min(GW - 1, Math.ceil(Math.max(A[0], B[0]) + rad));
      const y0 = Math.max(0, Math.floor(Math.min(A[1], B[1]) - rad)), y1 = Math.min(GH - 1, Math.ceil(Math.max(A[1], B[1]) + rad));
      const dx = B[0] - A[0], dy = B[1] - A[1], l2 = dx * dx + dy * dy || 1e-6;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        let t = ((x + 0.5 - A[0]) * dx + (y + 0.5 - A[1]) * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x + 0.5 - A[0] - dx * t, ey = y + 0.5 - A[1] - dy * t;
        if (ex * ex + ey * ey > rad * rad) continue;
        const c = y * GW + x; if (mark[c] === st) continue; mark[c] = st; add(a, c, 1);
      }
    };
    const bone = (i, j, k = 1) => { const A = P(i), B = P(j); if (A[2] > 0.4 && B[2] > 0.4) cap(A, B, r * k); };
    bone(11, 13); bone(13, 15); bone(15, 19, 1.4); bone(12, 14); bone(14, 16); bone(16, 20, 1.4);   // braccia + mani
    bone(23, 25, 1.3); bone(25, 27); bone(24, 26, 1.3); bone(26, 28);                                    // gambe
    if (withTorso) {                                                                                      // senza maschera: anche busto e testa
      const sw = Math.hypot(ls[0] - rs[0], ls[1] - rs[1]);
      if (lh[2] > 0.4 && rh[2] > 0.4) cap([mx, my], [(lh[0] + rh[0]) / 2, (lh[1] + rh[1]) / 2], Math.max(r * 2, sw * 0.55));
      else cap([mx, my], [mx, my + torso], Math.max(r * 2, sw * 0.55));
      const n = P(0); if (n[2] > 0.4) cap(n, [n[0], n[1] + 0.001], Math.max(r * 2, torso * 0.2));
      bone(11, 12, 1.6);
    }
  }

  _finish() {
    const B = this.boxes, nb = B.length, accs = this.accs, left = this.left, lab = this.label, nLeft = this.nLeft;
    const out = this.out, list = [];
    for (let i = 0; i < nb; i++) if (accs[i].n >= 150) list.push(accs[i]);
    // celle fuori da ogni box: componenti connesse = istanze trovate solo dalla maschera
    if (nLeft >= MIN_LEFTOVER && list.length < MAXP) {
      const seen = this.seen, stack = this.stack; seen.fill(0);
      let extra = nb;
      for (let k = 0; k < nLeft && list.length < MAXP && extra < 2 * MAXP + 2; k++) {
        const s = left[k]; if (seen[s]) continue;
        const a = accs[extra]; resetAcc(a); let sp = 0; stack[sp++] = s; seen[s] = 1;
        while (sp) {
          const c = stack[--sp], gx = c % GW; add(a, c, this.pm[c]);
          if (gx > 0 && lab[c - 1] === -2 && !seen[c - 1]) { seen[c - 1] = 1; stack[sp++] = c - 1; }
          if (gx < GW - 1 && lab[c + 1] === -2 && !seen[c + 1]) { seen[c + 1] = 1; stack[sp++] = c + 1; }
          if (c >= GW && lab[c - GW] === -2 && !seen[c - GW]) { seen[c - GW] = 1; stack[sp++] = c - GW; }
          if (c < N - GW && lab[c + GW] === -2 && !seen[c + GW]) { seen[c + GW] = 1; stack[sp++] = c + GW; }
        }
        if (a.n >= MIN_LEFTOVER) { list.push(a); extra++; }
      }
    }
    // scheletri -> sagome: ogni scheletro completa l'istanza che lo contiene; se il detector/segmenter non vedono nulla, lo scheletro basta da solo
    const P = this.rawPoses;
    if (P) {
      let only = 2 * MAXP + 2;
      for (const lm of P) {
        if ((lm[11].visibility ?? 1) < 0.4 || (lm[12].visibility ?? 1) < 0.4) continue;
        const vx = (lm[11].x + lm[12].x + lm[23].x + lm[24].x) / 4, vy = (lm[11].y + lm[12].y + lm[23].y + lm[24].y) / 4;
        const gx = ((((this.mir ? 1 - vx : vx) - 0.5) * this.kx + 0.5)), gy = (vy - 0.5) * this.ky + 0.5;   // posizione del busto in coordinate schermo (0..1)
        let hit = null, bd = 1e9;
        for (const a of list) { if (a.n < 1 || gx * GW < a.x0 - 6 || gx * GW > a.x1 + 6 || gy * GH < a.y0 - 6 || gy * GH > a.y1 + 6) continue; const d = Math.hypot(gx * GW - (a.x0 + a.x1) / 2, gy * GH - (a.y0 + a.y1) / 2); if (d < bd) { bd = d; hit = a; } }
        if (!hit) {                                          // box esteso senza maschera, oppure nessun box
          for (let i = 0; i < nb; i++) { const b = B[i]; if (vx >= b.ex0 && vx <= b.ex1 && vy >= b.ev0 && vy <= b.ev1 && !list.includes(accs[i])) { hit = accs[i]; break; } }
          if (hit && list.length < MAXP) list.push(hit);
        }
        if (hit) this._capsules(hit, lm, hit.n < 150);
        else if (list.length < MAXP && only < accs.length) { const a = accs[only++]; resetAcc(a); this._capsules(a, lm, true); if (a.n >= 150) list.push(a); }
      }
    }
    for (const a of list) if (a.n >= 150 && out.length < MAXP) out.push(this._emit(a));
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
