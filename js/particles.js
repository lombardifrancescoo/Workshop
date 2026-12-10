// Sistema particellare. Sfondo: posizionato in GPU (flusso lento). Sagome: le particelle vivono
// SEMPRE dentro la maschera attuale; quando la maschera si ritira, la particella lascia un "fantasma"
// che si dissolve sul posto (scia) e rinasce subito in un punto valido della maschera.
import { MAXP, GW, GH } from './config.js';

export const CW = 96, CH = 54;   // griglia della "nebbia" che dà corpo alle sagome
const TRAIL_MAX = 80000;
const CGW = 48, CGH = 27;      // campo curl-noise (moto lento e continuo, come lo sfondo)

function hash(x, y) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const psi = (x, y, t) => vnoise(x + t * 0.06, y - t * 0.045) + 0.5 * vnoise(x * 2.1 - t * 0.05 + 7.3, y * 2.1 + t * 0.04 + 3.1);

export class Particles {
  constructor(N) { this.alloc(N); this.trail = new Float32Array(TRAIL_MAX * 6); this.tHead = 0; this.covU8 = new Uint8Array(CW * CH); this.cov = new Float32Array(CW * CH);
    this.cfx = new Float32Array(CGW * CGH); this.cfy = new Float32Array(CGW * CGH); this.flow = null; this.flowT = -1; }

  alloc(N) {
    this.N = N;
    this.base = new Float32Array(N * 2); this.seed = new Float32Array(N);       // statici (GPU)
    this.dyn = new Float32Array(N * 3);                                         // px,py,e (GPU)
    this.rank = new Float32Array(N); this.e = new Float32Array(N); this.was = new Uint8Array(N);
    this.vx = new Float32Array(N); this.vy = new Float32Array(N); this.spd = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      this.base[2 * i] = Math.random(); this.base[2 * i + 1] = Math.random();
      this.seed[i] = Math.random(); this.rank[i] = Math.random();
      this.spd[i] = 0.7 + Math.random() * 0.6; this.vx[i] = (Math.random() - 0.5) * 4; this.vy[i] = (Math.random() - 0.5) * 4;
    }
  }

  // nuova posizione dentro la maschera (40% sul contorno anatomico per renderlo leggibile)
  _spawn(i, sl, W, H) {
    if (!sl.n) return false;
    const c = (sl.ne > 0 && Math.random() < 0.4) ? sl.edge[(Math.random() * sl.ne) | 0] : sl.idx[(Math.random() * sl.n) | 0];
    this.dyn[i * 3] = ((c % GW) + Math.random()) / GW * W;
    this.dyn[i * 3 + 1] = (((c / GW) | 0) + Math.random()) / GH * H;
    return true;
  }

  _ghost(x, y, now, cfg) {
    const tr = this.trail, o = this.tHead * 6; this.tHead = (this.tHead + 1) % TRAIL_MAX;
    const sp = 1.2 * cfg.trailSpeed;
    tr[o] = x; tr[o + 1] = y; tr[o + 2] = (Math.random() - 0.5) * sp; tr[o + 3] = (Math.random() - 0.5) * sp - sp * 0.2;
    tr[o + 4] = now; tr[o + 5] = cfg.trailLife * (0.6 + Math.random() * 0.8);
  }

  // flusso ottico dal worker (px/s in spazio schermo)
  setFlow(f, now) { if (f && f.valid) { this.flow = f; this.flowT = now; } }

  _stepFields(dt, now, cfg, W, H) {
    // campo curl: velocita' = (dpsi/dy, -dpsi/dx), ampiezza lenta come lo sfondo a 0 persone
    const amp = 14 * cfg.flowSpeed * (H / 1080), e = 0.02, fq = 5.5, cfx = this.cfx, cfy = this.cfy, t = now;
    for (let y = 0; y < CGH; y++) for (let x = 0; x < CGW; x++) {
      const X = (x + 0.5) / CGW * fq * (W / H), Y = (y + 0.5) / CGH * fq;
      const dx = (psi(X + e, Y, t) - psi(X - e, Y, t)) / (2 * e), dy = (psi(X, Y + e, t) - psi(X, Y - e, t)) / (2 * e);
      cfx[y * CGW + x] = dy * amp * 0.45; cfy[y * CGW + x] = -dx * amp * 0.45;
    }
    // il flusso ottico decade se non arrivano nuovi risultati
    const f = this.flow; this.flowGain = f ? (now - this.flowT > 0.25 ? Math.max(0, 1 - (now - this.flowT - 0.25) * 4) : 1) : 0;
  }

  update(dt, now, slots, cfg, W, H) {
    const N = this.N, { dyn, e, was, rank, spd, vx, vy } = this;
    this._stepFields(dt, now, cfg, W, H);
    const fl = this.flow, fg = this.flowGain, cfx = this.cfx, cfy = this.cfy;
    const fEff = [0, 0, 0, 0, 0], live = [0, 0, 0, 0, 0], shx = [0, 0, 0, 0, 0], exiting = [0, 0, 0, 0, 0];
    for (let s = 0; s < MAXP; s++) {
      const sl = slots[s]; live[s] = sl.state === 'free' ? 0 : 1; fEff[s] = sl.f * cfg.bodyShare;
      if (sl.state === 'exiting') { exiting[s] = 1; shx[s] = sl.vx * W * dt; }
    }
    const kIn = 1 - Math.exp(-dt * 10), kOut = 1 - Math.exp(-dt * 4), kv = 1 - Math.exp(-dt * 1.2);
    this.cov.fill(0);
    const cov = this.cov, cw = CW / W, ch = CH / H;
    let s = 0;
    for (let i = 0; i < N; i++, s = s === 4 ? 0 : s + 1) {
      const sl = slots[s], o = i * 3;
      let ei = e[i];
      if (live[s] && rank[i] < fEff[s]) {
        if (!was[i]) {                       // arruolata: appare dentro la maschera
          ei = 0; was[i] = this._spawn(i, sl, W, H) ? 1 : 0;
        } else {
          let px = dyn[o], py = dyn[o + 1];
          // 1) moto continuo e lento: la velocita' non viene mai azzerata, segue il campo curl
          const ci = Math.min(CGH - 1, Math.max(0, (py / H * CGH) | 0)) * CGW + Math.min(CGW - 1, Math.max(0, (px / W * CGW) | 0));
          vx[i] += (cfx[ci] * spd[i] - vx[i]) * kv; vy[i] += (cfy[ci] * spd[i] - vy[i]) * kv;
          px += vx[i] * dt; py += vy[i] * dt;
          if (exiting[s]) px += shx[s];       // persona in uscita: viaggiano rigidamente con la sagoma
          else if (sl.n) {
            // 2) spinta del corpo: flusso ottico locale misurato tra frame consecutivi
            if (fl && fg > 0) {
              const bx = Math.round((px / W * fl.FW - fl.off) / fl.step), by = Math.round((py / H * fl.FH - fl.off) / fl.step);
              if (bx >= 0 && by >= 0 && bx < fl.BW && by < fl.BH) { const q = by * fl.BW + bx; px += fl.fx[q] * fg * dt; py += fl.fy[q] * fg * dt; }
            }
            const ix = (px / W * GW) | 0, iy = (py / H * GH) | 0;
            if (px < 0 || py < 0 || ix >= GW || iy >= GH || !sl.keep[iy * GW + ix]) {
              if (ei > 0.5) this._ghost(dyn[o], dyn[o + 1], now, cfg);   // si dissolve sul posto (scia)
              this._spawn(i, sl, W, H); ei = 0; px = dyn[o]; py = dyn[o + 1];
            }
          }
          dyn[o] = px; dyn[o + 1] = py;
        }
        if (was[i]) ei += (1 - ei) * kIn;
      } else {
        was[i] = 0;
        if (ei > 0.002) ei -= ei * kOut; else ei = 0;
      }
      e[i] = ei; dyn[o + 2] = ei;
      if (ei > 0.25) { const ix = (dyn[o] * cw) | 0, iy = (dyn[o + 1] * ch) | 0; if (ix >= 0 && ix < CW && iy >= 0 && iy < CH) cov[iy * CW + ix] += ei; }
    }
    const norm = 1 / (25 * (N / 120000));
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      let a = 0;
      for (let yy = -2; yy <= 2; yy++) { const Y = y + yy; if (Y < 0 || Y >= CH) continue; for (let xx = -2; xx <= 2; xx++) { const X = x + xx; if (X >= 0 && X < CW) a += cov[Y * CW + X]; } }
      const v = a * norm * 1.1; this.covU8[y * CW + x] = v > 1 ? 255 : (v * 255) | 0;
    }
  }
}
