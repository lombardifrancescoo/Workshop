// Tracking a istanze (max 5 slot) + formazione con "latch" + uscita ancorata alla maschera
import { MAXP, GW, GH } from './config.js';
import { countPeople } from './headcount.js';

// Una persona non puo' sparire a meta' inquadratura: puo' solo uscire dai bordi sinistro/destro
// oppure essere nascosta da un'altra persona (quando le sagome si fondono il detector ne vede una sola).
const EDGE_MARGIN = 0.08;   // fascia (8% della larghezza) vicino a sinistra/destra = "bordo"
const OCC_OVERLAP = 0.3;    // intersezione / area del box piu' piccolo per dire "nascosta da un altro"
const OCC_TTL = 600;        // s: persa perche' NASCOSTA da un'altra figura: resta li' finche' non riappare (esce solo dal lato dell'inquadratura)
const GAP_TTL = 2.0;        // s: persa in mezzo al frame senza una sagoma fusa davanti (buco del detector): la point cloud resta com'e' per 2 s
const WIDE = 1.3;           // la sagoma che la copre deve essere almeno 1.3x piu' larga di lei: altrimenti non e' una fusione
const HELD_GATE = 0.05;     // il raggio di ricerca di una persona "tenuta" cresce di 0.05/s…
const HELD_GATE_MAX = 0.3;  // …fino a +0.3
const MIN_NEW_H = 0.25;     // una nuova persona deve essere alta almeno il 25% dello schermo (scarta frammenti: testa, braccio, ombre)
const FRAGMENT_IN = 0.8;    // ...e non puo' stare per l'80% dentro il box di una persona gia' attiva, se e' molto piu' piccola (frammento)
const NEW_HITS = 5;         // frame consecutivi prima che una nuova persona diventi attiva
const MATURE_HITS = 20;     // solo chi e' stato visto cosi' a lungo viene "tenuto" (hold/uscita); i frammenti sparisce subito
const CROWD_N = 64, CROWD_WIN = 1.2;   // finestra del conteggio per teste: ultimi 1.2 s (max 64 risultati)

function ovl(ax0, ay0, ax1, ay1, bx0, by0, bx1, by1) {   // intersezione / area del piu' piccolo (scalari: nessuna allocazione)
  const w = Math.min(ax1, bx1) - Math.max(ax0, bx0), h = Math.min(ay1, by1) - Math.max(ay0, by0);
  if (w <= 0 || h <= 0) return 0;
  return w * h / (Math.min((ax1 - ax0) * (ay1 - ay0), (bx1 - bx0) * (by1 - by0)) || 1);
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Slot {
  constructor(i) {
    this.i = i;
    this.idx = new Uint16Array(GW * GH);
    this.val = new Uint8Array(GW * GH);
    this.core = new Float32Array(GW * GH); this.dirty = false;   // campo di densita' interno 0..1 (ricalcolato a ogni nuova maschera)
    this.dense = new Uint8Array(GW * GH);  // maschera morbida (0..255) campionata dalla griglia di grana
    this.bx0 = 0; this.bx1 = 1; this.by0 = 0; this.by1 = 1; this.cx0 = 0.5;   // bbox ultimo rilevamento; cx0 = centro al momento della perdita
    // ultima maschera INTERA (non tagliata dal bordo): quando la persona esce dal lato, la sagoma che continua a uscire e' questa
    this.idx2 = new Uint16Array(GW * GH); this.val2 = new Uint8Array(GW * GH); this.n2 = 0;
    this.reset();
  }
  buildMaps() {
    const dn = this.dense, n = this.n, idx = this.idx, val = this.val;
    dn.fill(0); this.dirty = true;
    for (let j = 0; j < n; j++) dn[idx[j]] = val[j];
  }
  reset() {
    this.state = 'free';       // free | tentative | active | exiting
    this.f = 0; this.ft = 0; this.latched = false;
    this.n = 0; this.hits = 0; this.matched = false;
    this.cx = 0.5; this.cy = 0.5; this.h = 0.1; this.w = 0.1; this.vx = 0; this.vy = 0;
    this.lastSeen = 0; this.exitT = 0; this.held = false; this.need = NEW_HITS;
    this.n2 = 0; this.clipped = false;
  }
}

export class Tracker {
  constructor() {
    this.slots = Array.from({ length: MAXP }, (_, i) => new Slot(i));
    // buffer riusati a ogni frame: il tracker non alloca nulla nel loop grafico
    this.pd = new Float32Array(64); this.pdi = new Uint8Array(64); this.psi = new Uint8Array(64);
    this.usedD = new Uint8Array(16); this.asgD = new Uint8Array(MAXP); this.asgS = new Uint8Array(MAXP);
    // conteggio per teste (headcount.js) su una finestra temporale, in un anello di dimensione fissa
    this.crowd = 0; this.csT = new Float64Array(CROWD_N); this.csK = new Uint8Array(CROWD_N); this.csHead = 0; this.csLen = 0;
    this.csHist = new Uint8Array(MAXP + 1);
  }

  // persone presenti: attive + quelle che stanno ancora uscendo dal campo
  get count() { let c = 0; for (const s of this.slots) if (s.state === 'active' || s.state === 'exiting') c++; return c; }

  // Conteggio "a colpo d'occhio" di ogni nuovo risultato del detector: ogni sagoma vale quante teste distinte ha
  // (headcount.js). Un frame e' rumoroso, quindi si usa il valore che regge per ~1 s: il 30° percentile degli
  // ultimi 1.2 s (per salire serve che il numero più alto compaia nel 70% dei risultati; lo stesso per scendere).
  _crowd(dets, nd, now) {
    if (nd) {
      let k = 0; for (let i = 0; i < nd; i++) k += countPeople(dets[i]);
      this.csT[this.csHead] = now; this.csK[this.csHead] = Math.min(MAXP, k);
      this.csHead = (this.csHead + 1) % CROWD_N; if (this.csLen < CROWD_N) this.csLen++;
    }
    const h = this.csHist; h.fill(0);
    let n = 0, mn = MAXP;
    for (let j = 0; j < this.csLen; j++) {
      const i = (this.csHead - 1 - j + CROWD_N) % CROWD_N;
      if (now - this.csT[i] > CROWD_WIN) { this.csLen = j; break; }   // i piu' vecchi sono fuori finestra
      h[this.csK[i]]++; n++; if (this.csK[i] < mn) mn = this.csK[i];
    }
    if (n === 0) { this.crowd = 0; return; }
    if (n < 5) { this.crowd = mn; return; }
    let acc = 0, target = Math.floor(n * 0.3);                        // 30° percentile dall'istogramma
    for (let v = 0; v <= MAXP; v++) { acc += h[v]; if (acc > target) { this.crowd = v; return; } }
    this.crowd = MAXP;
  }

  // La rilevazione e' piccola e sta (quasi) tutta dentro il box di una persona attiva molto piu' grande?
  _isFragment(d) {
    const da = (d.x1 - d.x0) * (d.y1 - d.y0);
    for (let i = 0; i < MAXP; i++) {
      const o = this.slots[i]; if (o.state !== 'active') continue;
      const oa = o.w * o.h; if (da > 0.5 * oa) continue;
      if (ovl(d.x0, d.y0, d.x1, d.y1, o.cx - o.w / 2, o.cy - o.h / 2, o.cx + o.w / 2, o.cy + o.h / 2) >= FRAGMENT_IN) return true;
    }
    return false;
  }

  _alloc() { for (const s of this.slots) if (s.state === 'free') return s; return null; }  // la sesta persona e oltre: ignorata

  // Parte l'uscita dal lato: la sagoma INTERA (ultima maschera non tagliata dal bordo) continua a muoversi verso l'esterno
  // alla velocita' della persona, e le particelle la seguono fuori dallo schermo invece di restare ammassate sul bordo.
  _startExit(s, dir, now) {
    if (s.n2 > 0) {
      s.idx.set(s.idx2.subarray(0, s.n2)); s.val.set(s.val2.subarray(0, s.n2)); s.n = s.n2; s.buildMaps();
      s.cx0 = s.scx; s.cx = s.scx + s.vx * Math.min(1, now - s.sT);
      s.bx0 = s.sbx0; s.bx1 = s.sbx1; s.by0 = s.sby0; s.by1 = s.sby1;
    } else s.cx0 = s.cx;
    s.state = 'exiting'; s.exitT = 0; s.held = false;
    s.vx = dir * Math.max(0.12, Math.abs(s.vx)); s.vy = 0;
  }

  _apply(s, d, now, merged) {
    const clipped = d.x0 <= 0.012 || d.x1 >= 0.988;               // la sagoma tocca il lato dell'inquadratura
    if (s.state === 'exiting' && clipped) { s.lastSeen = now; s.matched = true; return; }   // sta ancora uscendo: la sagoma continua da sola
    const dtd = Math.max(0.016, now - s.lastSeen);
    s.idx.set(d.idx); s.val.set(d.val); s.n = d.n; s.buildMaps();
    s.bx0 = d.x0; s.bx1 = d.x1; s.by0 = d.y0; s.by1 = d.y1;
    const ncx = (d.x0 + d.x1) / 2, ncy = (d.y0 + d.y1) / 2, nh = d.y1 - d.y0, nw = d.x1 - d.x0;
    if (merged) { /* il box e' di due persone insieme: la maschera si aggiorna, posizione e misure restano della singola persona */ }
    else if (s.hits === 0) { s.cx = ncx; s.cy = ncy; s.h = nh; s.w = nw; }
    else {
      const a = 0.6;
      s.vx += ((ncx - s.cx) / dtd - s.vx) * 0.3; s.vy += ((ncy - s.cy) / dtd - s.vy) * 0.3;
      s.cx += (ncx - s.cx) * a; s.cy += (ncy - s.cy) * a; s.h += (nh - s.h) * a; s.w += (nw - s.w) * a;
    }
    s.hits++; s.lastSeen = now; s.matched = true; s.held = false; s.clipped = clipped;
    if (!clipped && !merged) {                                    // snapshot della sagoma intera (serve se esce dal lato)
      s.idx2.set(d.idx); s.val2.set(d.val); s.n2 = d.n; s.scx = s.cx; s.sT = now; s.sbx0 = d.x0; s.sbx1 = d.x1; s.sby0 = d.y0; s.sby1 = d.y1;
    }
    if (s.state === 'exiting') { s.state = 'active'; s.exitT = 0; }   // e' rientrata
    if (clipped && s.state === 'active' && s.hits >= MATURE_HITS) {   // tagliata dal bordo e si muove verso l'esterno: sta uscendo
      const dir = d.x0 <= 0.012 ? -1 : 1;
      if (s.vx * dir > 0.05) this._startExit(s, dir, now);
    }
    if (s.state === 'tentative' && s.hits >= s.need) s.state = 'active';
  }

  // dets: [{n, idx, val, x0,y0,x1,y1 (uv schermo)}]
  update(dets, now, dt, cfg) {
    const S = this.slots, nd = Math.min(dets.length, 16), pd = this.pd, pdi = this.pdi, psi = this.psi, used = this.usedD;
    this._crowd(dets, nd, now);
    for (let i = 0; i < MAXP; i++) S[i].matched = false;
    used.fill(0);
    let np = 0, na = 0;
    for (let di = 0; di < nd; di++) {
      const d = dets[di], cx = (d.x0 + d.x1) / 2, cy = (d.y0 + d.y1) / 2, h = d.y1 - d.y0;
      for (let si = 0; si < MAXP; si++) {
        const s = S[si]; if (s.state === 'free' || np >= 64) continue;
        const dist = Math.hypot(cx - (s.cx + s.vx * 0.05), cy - s.cy);
        const extra = s.held ? Math.min(HELD_GATE_MAX, (now - s.lastSeen) * HELD_GATE) : 0;   // chi e' nascosto puo' riapparire piu' lontano
        if (dist < 0.18 + 0.35 * Math.max(h, s.h) + extra) { pd[np] = dist; pdi[np] = di; psi[np] = si; np++; }
      }
    }
    for (;;) {                           // assegnazione greedy per distanza crescente
      let best = -1, bd = 1e9;
      for (let k = 0; k < np; k++) if (pd[k] < bd && !used[pdi[k]] && !S[psi[k]].matched) { bd = pd[k]; best = k; }
      if (best < 0) break;
      used[pdi[best]] = 1; S[psi[best]].matched = true; this.asgD[na] = pdi[best]; this.asgS[na] = psi[best]; na++;
    }
    // detection "fusa": il suo box contiene il centro di un'altra persona che nessuno ha raccolto (e' nascosta lì dentro)
    for (let k = 0; k < na; k++) {
      const d = dets[this.asgD[k]], s = S[this.asgS[k]]; let merged = false;
      for (let i = 0; i < MAXP; i++) {
        const o = S[i];
        if (o !== s && o.state === 'active' && !o.matched && o.cx >= d.x0 && o.cx <= d.x1 && o.cy >= d.y0 && o.cy <= d.y1) { merged = true; break; }
      }
      this._apply(s, d, now, merged);
    }
    for (let di = 0; di < nd; di++) {    // nuove istanze (oltre la quinta: ignorate)
      const d = dets[di]; if (used[di] || d.n < 70) continue;
      if (d.y1 - d.y0 < MIN_NEW_H || this._isFragment(d)) continue;   // frammento di una persona gia' tracciata: non e' una persona nuova
      const s = this._alloc(); if (!s) continue;
      s.reset(); s.state = 'tentative'; s.lastSeen = now; this._apply(s, d, now);
    }
    for (let i = 0; i < MAXP; i++) {
      const s = S[i];
      if ((s.state === 'tentative' || (s.state === 'active' && s.hits < MATURE_HITS)) && !s.matched && now - s.lastSeen > 0.25) s.reset();   // frammenti/falsi positivi: spariscono subito, niente hold
      else if (s.state === 'active' && !s.matched) {
        const bx0 = s.cx - s.w / 2, bx1 = s.cx + s.w / 2, by0 = s.cy - s.h / 2, by1 = s.cy + s.h / 2;
        const dirE = bx0 <= EDGE_MARGIN && (bx1 >= 1 - EDGE_MARGIN ? s.cx < 0.5 : true) ? -1 : 1;
        const atEdge = (bx0 <= EDGE_MARGIN || bx1 >= 1 - EDGE_MARGIN) && (s.clipped || s.vx * dirE > 0.03);   // vicina al bordo E diretta verso l'esterno
        // "coperta" = nascosta da un'altra figura: sagoma fusa piu' larga che la contiene, oppure un'altra figura visibile che si sovrappone al suo ultimo box
        let covered = false;
        for (let di = 0; di < nd && !covered; di++) {
          const d = dets[di];
          covered = d.x1 - d.x0 >= WIDE * s.w && ovl(bx0, by0, bx1, by1, d.x0, d.y0, d.x1, d.y1) >= OCC_OVERLAP;
        }
        for (let k = 0; k < MAXP && !covered; k++) {
          const o = S[k]; if (o === s || o.state !== 'active') continue;
          covered = ovl(bx0, by0, bx1, by1, o.cx - o.w / 2, o.cy - o.h / 2, o.cx + o.w / 2, o.cy + o.h / 2) >= 0.2;
        }
        // priorita': nascosta -> resta (niente uscita); esce dal lato -> la sagoma esce; altrimenti persa in mezzo al frame -> tenuta GAP_TTL e poi sparisce sul posto
        s.held = covered || !atEdge;
        const ttl = covered ? OCC_TTL : atEdge ? 0.25 : GAP_TTL;
        if (now - s.lastSeen > ttl) { if (atEdge && !covered) this._startExit(s, dirE, now); else s.reset(); }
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
