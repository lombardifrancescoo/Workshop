// Tracking a istanze (max 5 slot) + formazione con "latch" + uscita ancorata alla maschera
import { MAXP, GW, GH } from './config.js';

// Una persona non puo' sparire a meta' inquadratura: puo' solo uscire dai bordi sinistro/destro
// oppure essere nascosta da un'altra persona (quando le sagome si fondono il detector ne vede una sola).
const EDGE_MARGIN = 0.08;   // fascia (8% della larghezza) vicino a sinistra/destra = "bordo"
const OCC_OVERLAP = 0.3;    // intersezione / area del box piu' piccolo per dire "nascosta da un altro"
const OCC_TTL = 12;         // s: persa dietro un'altra persona, aspetta che si separino
const GAP_TTL = 4;          // s: persa in mezzo al frame senza nessuno davanti (buco del detector)
const HELD_GATE = 0.05;     // il raggio di ricerca di una persona "tenuta" cresce di 0.05/s…
const HELD_GATE_MAX = 0.3;  // …fino a +0.3

function overlapMin(a, b) {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  if (w <= 0 || h <= 0) return 0;
  return w * h / (Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)) || 1);
}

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
    this.lastSeen = 0; this.exitT = 0; this.held = false;
  }
}

export class Tracker {
  constructor() { this.slots = Array.from({ length: MAXP }, (_, i) => new Slot(i)); }

  // persone presenti: attive + quelle che stanno ancora uscendo dal campo
  get count() { let c = 0; for (const s of this.slots) if (s.state === 'active' || s.state === 'exiting') c++; return c; }

  _alloc() { for (const s of this.slots) if (s.state === 'free') return s; return null; }  // la sesta persona e oltre: ignorata

  _apply(s, d, now, merged) {
    const dtd = Math.max(0.016, now - s.lastSeen);
    s.idx.set(d.idx.subarray(0, d.n)); s.val.set(d.val.subarray(0, d.n)); s.n = d.n; s.buildMaps();
    const ncx = (d.x0 + d.x1) / 2, ncy = (d.y0 + d.y1) / 2, nh = d.y1 - d.y0, nw = d.x1 - d.x0;
    if (merged) { /* il box e' di due persone insieme: la maschera si aggiorna, posizione e misure restano della singola persona */ }
    else if (s.hits === 0) { s.cx = ncx; s.cy = ncy; s.h = nh; s.w = nw; }
    else {
      const a = 0.6;
      s.vx += ((ncx - s.cx) / dtd - s.vx) * 0.3; s.vy += ((ncy - s.cy) / dtd - s.vy) * 0.3;
      s.cx += (ncx - s.cx) * a; s.cy += (ncy - s.cy) * a; s.h += (nh - s.h) * a; s.w += (nw - s.w) * a;
    }
    s.hits++; s.lastSeen = now; s.matched = true; s.held = false;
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
        const extra = s.held ? Math.min(HELD_GATE_MAX, (now - s.lastSeen) * HELD_GATE) : 0;   // chi e' nascosto puo' riapparire piu' lontano
        if (dist < 0.18 + 0.35 * Math.max(h, s.h) + extra) pairs.push({ d, s, dist });
      }
    }
    pairs.sort((a, b) => a.dist - b.dist);
    const used = new Set(), assigned = [];
    for (const p of pairs) {
      if (used.has(p.d) || p.s.matched) continue;
      used.add(p.d); p.s.matched = true; assigned.push(p);
    }
    // detection "fusa": il suo box contiene il centro di un'altra persona che nessuno ha raccolto (e' nascosta lì dentro)
    for (const { d, s } of assigned) {
      const merged = S.some(o => o !== s && o.state === 'active' && !o.matched && o.cx >= d.x0 && o.cx <= d.x1 && o.cy >= d.y0 && o.cy <= d.y1);
      this._apply(s, d, now, merged);
    }
    for (const d of dets) {              // nuove istanze (oltre la quinta: ignorate)
      if (used.has(d) || d.n < 70) continue;
      const s = this._alloc(); if (!s) continue;
      s.reset(); s.state = 'tentative'; s.lastSeen = now; this._apply(s, d, now);
    }
    const boxOf = o => ({ x0: o.cx - o.w / 2, x1: o.cx + o.w / 2, y0: o.cy - o.h / 2, y1: o.cy + o.h / 2 });
    for (const s of S) {
      if (s.state === 'tentative' && !s.matched && now - s.lastSeen > 0.25) s.reset();
      else if (s.state === 'active' && !s.matched) {
        const b = boxOf(s), atEdge = b.x0 <= EDGE_MARGIN || b.x1 >= 1 - EDGE_MARGIN;
        const covered = dets.some(d => overlapMin(b, d) >= OCC_OVERLAP) ||
                        S.some(o => o !== s && o.state === 'active' && o.matched && overlapMin(b, boxOf(o)) >= OCC_OVERLAP);
        s.held = !atEdge;                                           // al bordo esce, altrimenti la teniamo
        const ttl = atEdge ? cfg.grace : covered ? OCC_TTL : GAP_TTL;
        if (now - s.lastSeen > ttl) {    // la sagoma prosegue verso il bordo piu' vicino, ancorata alla maschera
          s.state = 'exiting'; s.exitT = 0; s.held = false;
          const dir = Math.abs(s.vx) > 0.04 ? Math.sign(s.vx) : (s.cx < 0.5 ? -1 : 1);
          s.vx = dir * Math.max(0.12, Math.abs(s.vx)); s.vy = 0;
        }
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
