// Flusso ottico locale (block matching sub-pixel sulla luminanza, solo dentro le maschere).
// Il video serve solo a misurare lo spostamento: non viene mai disegnato.
import { GW, GH } from './config.js';

const FW = 192, FH = 108, BS = 12, STEP = 6, R = 4;
const BW = Math.floor((FW - BS - 2 * R) / STEP) + 1, BH = Math.floor((FH - BS - 2 * R) / STEP) + 1;
const OFF = R + BS / 2;

export class FlowEstimator {
  constructor() {
    this.cv = new OffscreenCanvas(FW, FH); this.ctx = this.cv.getContext('2d', { willReadFrequently: true });
    this.cur = new Uint8Array(FW * FH); this.prev = new Uint8Array(FW * FH); this.has = false; this.prevTs = 0;
    this.mx = new Float32Array(BW * BH); this.my = new Float32Array(BW * BH); this.ok = new Uint8Array(BW * BH); this.act = new Uint8Array(BW * BH);
    this.sad = new Float32Array((2 * R + 1) ** 2);
  }

  estimate(bmp, W, H, mirror, ts, union) {
    const ctx = this.ctx, vw = bmp.width, vh = bmp.height, sA = W / H, vA = vw / vh;
    let sx = 0, sy = 0, sw = vw, sh = vh;
    if (vA > sA) { sw = vh * sA; sx = (vw - sw) / 2; } else { sh = vw / sA; sy = (vh - sh) / 2; }
    ctx.setTransform(mirror ? -1 : 1, 0, 0, 1, mirror ? FW : 0, 0);
    ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, FW, FH);
    const px = ctx.getImageData(0, 0, FW, FH).data, cur = this.cur;
    for (let i = 0, j = 0; i < cur.length; i++, j += 4) cur[i] = (px[j] * 77 + px[j + 1] * 150 + px[j + 2] * 29) >> 8;
    const dt = Math.min(0.2, Math.max(0.008, (ts - this.prevTs) / 1000));
    const res = { BW, BH, off: OFF, step: STEP, FW, FH, fx: new Float32Array(BW * BH), fy: new Float32Array(BW * BH), valid: false, dt };
    if (this.has && ts - this.prevTs < 300) {
      this._match(union, W / FW, H / FH, dt, res); res.valid = true;
    }
    const t = this.prev; this.prev = this.cur; this.cur = t; this.has = true; this.prevTs = ts;
    return res;
  }

  _match(union, kx, ky, dt, res) {
    const cur = this.cur, prev = this.prev, sad = this.sad, S = 2 * R + 1, ok = this.ok, act = this.act, mx = this.mx, my = this.my;
    ok.fill(0); act.fill(0); mx.fill(0); my.fill(0);
    for (let by = 0; by < BH; by++) for (let bx = 0; bx < BW; bx++) {
      const X = R + bx * STEP, Y = R + by * STEP, bi = by * BW + bx;
      const cgx = ((X + BS / 2) / FW * GW) | 0, cgy = ((Y + BS / 2) / FH * GH) | 0;
      if (!union[cgy * GW + cgx]) continue;
      act[bi] = 1;
      let tex = 0;                                            // texture sufficiente?
      for (let j = 0; j < BS; j++) { const o = (Y + j) * FW + X; for (let i = 0; i < BS - 1; i++) tex += Math.abs(cur[o + i + 1] - cur[o + i]); }
      if (tex < BS * BS * 1.5) continue;
      let best = 1e9, bi2 = 0, mean = 0;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        let s = 0;
        for (let j = 0; j < BS; j++) { const oc = (Y + j) * FW + X, op = (Y + j + dy) * FW + X + dx; for (let i = 0; i < BS; i++) s += Math.abs(cur[oc + i] - prev[op + i]); }
        const k = (dy + R) * S + dx + R; sad[k] = s; mean += s; if (s < best) { best = s; bi2 = k; }
      }
      mean /= S * S;
      if (mean - best < mean * 0.12) continue;                // match ambiguo
      const ix = bi2 % S, iy = (bi2 / S) | 0;
      if (ix === 0 || iy === 0 || ix === S - 1 || iy === S - 1) continue;   // saturato
      const c = sad[bi2], l = sad[bi2 - 1], r = sad[bi2 + 1], u = sad[bi2 - S], d = sad[bi2 + S];
      const cx = l - 2 * c + r, cy = u - 2 * c + d;
      const sx = cx > 1e-6 ? (l - r) / (2 * cx) : 0, sy = cy > 1e-6 ? (u - d) / (2 * cy) : 0;
      mx[bi] = -((ix - R) + Math.max(-1, Math.min(1, sx))); my[bi] = -((iy - R) + Math.max(-1, Math.min(1, sy))); ok[bi] = 1;
    }
    // riempie i blocchi attivi senza stima con la media dei vicini validi (raggio 2)
    for (let by = 0; by < BH; by++) for (let bx = 0; bx < BW; bx++) {
      const bi = by * BW + bx; if (!act[bi]) continue;
      let ax = 0, ay = 0, n = 0;
      if (ok[bi]) { ax = mx[bi]; ay = my[bi]; n = 1; }
      else for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        const X = bx + i, Y = by + j; if (X < 0 || Y < 0 || X >= BW || Y >= BH) continue;
        const q = Y * BW + X; if (ok[q]) { ax += mx[q]; ay += my[q]; n++; }
      }
      if (n) { res.fx[bi] = ax / n * kx / dt; res.fy[bi] = ay / n * ky / dt; }
    }
  }
}
