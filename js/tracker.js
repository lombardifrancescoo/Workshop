// Tracking a istanze (max 5 slot) + formazione con "latch" + uscita ancorata alla maschera
import { MAXP, GW, GH } from './config.js';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Slot {
  constructor(i) {
    this.i = i;
    this.idx = new Uint16Array(GW * GH);
    this.val = new Uint8Array(GW * GH);
    this.mask = new Uint8Array(GW * GH);   // maschera esatta
    this.keep = new Uint8Array(GW * GH);   // maschera dilatata di 1 cella (tolleranza anti-sfarfallio)
    this.edge = new Uint16Array(GW * GH);  // celle di contorno
    this.ne = 0;
    this.reset();
  }
  buildMaps() {
    const m = this.mask, k = this.keep, n = this.n, idx = this.idx, T = GW * GH;
    m.fill(0); k.fill(0);
    for (let j = 0; j < n; j++) m[idx[j]] = 1;
    let ne = 0;
    for (let j = 0; j < n; j++) {
      const c = idx[j], gx = c % GW;
      const L = gx > 0 ? m[c - 1] : 0, R = gx < GW - 1 ? m[c + 1] : 0, U = c >= GW ? m[c - GW] : 0, D = c < T - GW ? m[c + GW] : 0;
      if (!(L && R && U && D)) this.edge[ne++] = c;
      k[c] = 1; if (gx > 0) k[c - 1] = 1; if (gx < GW - 1) k[c + 1] = 1; if (c >= GW) k[c - GW] = 1; if (c < T - GW) k[c + GW] = 1;
    }
    this.ne = ne;
  }
  reset() {
    this.state = 'free';       // free | tentative | active | exiting
    this.f = 0; this.ft = 0; this.latched = false;
    this.n = 0; this.hits = 0; this.matched = false;
    this.cx = 0.5; this.cy = 0.5; this.h = 0.1; this.w = 0.1; this.vx = 0; this.vy = 0;
    this.lastSeen = 0; this.exitT = 0;
  }
}

export class Tracker {
  constructor() { this.slots = Array.from({ length: MAXP }, (_, i) => new Slot(i)); }

  // persone presenti: attive + quelle che stanno ancora uscendo dal campo
  get count() { let c = 0; for (const s of this.slots) if (s.state === 'active' || s.state === 'exiting') c++; return c; }

  _alloc() { for (const s of this.slots) if (s.state === 'free') return s; return null; }  // la sesta persona e oltre: ignorata

  _apply(s, d, now) {
    const dtd = Math.max(0.016, now - s.lastSeen);
    s.idx.set(d.idx.subarray(0, d.n)); s.val.set(d.val.subarray(0, d.n)); s.n = d.n; s.buildMaps();
    const ncx = (d.x0 + d.x1) / 2, ncy = (d.y0 + d.y1) / 2, nh = d.y1 - d.y0, nw = d.x1 - d.x0;
    if (s.hits === 0) { s.cx = ncx; s.cy = ncy; s.h = nh; s.w = nw; }
    else {
      const a = 0.6;
      s.vx += ((ncx - s.cx) / dtd - s.vx) * 0.3; s.vy += ((ncy - s.cy) / dtd - s.vy) * 0.3;
      s.cx += (ncx - s.cx) * a; s.cy += (ncy - s.cy) * a; s.h += (nh - s.h) * a; s.w += (nw - s.w) * a;
    }
    s.hits++; s.lastSeen = now; s.matched = true;
    if (s.state === 'exiting') { s.state = 'active'; s.exitT = 0; }   // e' rientrata
    if (s.state === 'tentative' && s.hits >= 3) s.state = 'active';
  }

  // dets: [{n, idx, val, x0,y0,x1,y1 (uv schermo)}]
  update(dets, now, dt, cfg) {
    const S = this.slots;
    for (const s of S) s.matched = false;
    const pairs = [];
    for (const d of dets) {
      const cx = (d.x0 + d.x1) / 2, cy = (d.y0 + d.y1) / 2, h = d.y1 - d.y0;
      for (const s of S) {
        if (s.state === 'free') continue;
        const dist = Math.hypot(cx - (s.cx + s.vx * 0.05), cy - s.cy);
        if (dist < 0.18 + 0.35 * Math.max(h, s.h)) pairs.push({ d, s, dist });
      }
    }
    pairs.sort((a, b) => a.dist - b.dist);
    const used = new Set();
    for (const p of pairs) {
      if (used.has(p.d) || p.s.matched) continue;
      used.add(p.d); this._apply(p.s, p.d, now);
    }
    for (const d of dets) {              // nuove istanze (oltre la quinta: ignorate)
      if (used.has(d) || d.n < 70) continue;
      const s = this._alloc(); if (!s) continue;
      s.reset(); s.state = 'tentative'; s.lastSeen = now; this._apply(s, d, now);
    }
    for (const s of S) {
      if ((s.state === 'tentative' || s.state === 'active') && !s.matched && now - s.lastSeen > (s.state === 'active' ? cfg.grace : 0.25)) {
        if (s.state === 'active') {      // la sagoma prosegue verso il bordo piu' vicino, ancorata alla maschera
          s.state = 'exiting'; s.exitT = 0;
          const dir = Math.abs(s.vx) > 0.04 ? Math.sign(s.vx) : (s.cx < 0.5 ? -1 : 1);
          s.vx = dir * Math.max(0.12, Math.abs(s.vx)); s.vy = 0;
        } else s.reset();
      }
      if (s.state === 'active') {
        s.ft = Math.max(s.ft, smooth(cfg.sizeStart, cfg.sizeFull, s.h));
        if (s.latched) s.f = 1;                 // latch: sagoma integra finche' la persona resta
        else {
          s.f += Math.min(s.ft - s.f, dt * 0.6);
          if (s.f >= 0.985) { s.latched = true; s.f = 1; }
        }
      } else if (s.state === 'exiting') {
        s.exitT += dt; s.cx += s.vx * dt;
        const out = s.cx - s.w / 2 > 1.02 || s.cx + s.w / 2 < -0.02;
        if (out || s.exitT > 6) s.reset();      // uscita completa: il contatore si aggiorna
      }
    }
  }
}
