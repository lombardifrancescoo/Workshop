// Grana dello sfondo: particelle posizionate in GPU (flusso lento, vedi render.js).
// Grana delle sagome: GRIGLIA STRATIFICATA 1:1. Lo schermo e' diviso in celle regolari (passo cellPx) e ogni
// cella ha UNA sola particella: due particelle non possono mai finire nella stessa cella, quindi niente mucchi
// ne' buchi. Non ci sono forze di spinta: a ogni frame la maschera (morbida, bilineare) viene campionata su ogni
// cella e ne decide la visibilita'. Cella che entra nella maschera -> appare subito; cella scoperta -> sfuma
// sul posto (persistenza della scia). La fluttuazione lenta attorno al centro della cella e' nello shader.
import { MAXP, GW, GH } from './config.js';

export const CW = 96, CH = 54;
// Smoothing della migrazione delle particelle tra le sagome (tutti 1/s, tempo di assestamento ~3/rate):
const WEIGHT_UP = 1.6;    // un nuovo bersaglio guadagna peso in ~1.9 s: le particelle scivolano verso la nuova figura
const WEIGHT_DOWN = 1.2;  // un bersaglio che esce perde peso in ~2.5 s: le sue particelle confluiscono sulle altre
const CELL_RISE = 14;     // velocita' con cui una cella si accende (1/s; era 30): comparsa graduale invece di un pop, i movimenti restano reattivi
const BOX_RATE = 8;       // inseguimento del box bersaglio (~0.4 s)
   // raggio (celle maschera) del blur largo che da' il nucleo pieno al centro del corpo   // griglia della "nebbia" che dà corpo alle sagome

export class Particles {
  constructor(N) {
    this.alloc(N);
    this.cov = new Float32Array(CW * CH); this.covU8 = new Uint8Array(CW * CH);
    this.cellPx = 0; this._W = 0; this._H = 0; this.PW = 0; this.PH = 0; this.nc = 0; this.version = 0;
    this.cellW = 1; this.cellH = 1;
    this.G = 0; this.nT = 0; this.nS = 0; this.nD = 0;
    this.uTw = new Float32Array(5);   // peso (0..1) di ogni slot come bersaglio di cattura, con easing: niente salti quando una persona entra/esce   // cattura delle particelle di sfondo + flussi di duplicazione
    this.uT = new Float32Array(20); this.uS = new Float32Array(20); this.uD = new Float32Array(20); this.uDS = new Float32Array(5);
    this.tA = new Float32Array(GW * GH); this.tB = new Float32Array(GW * GH); this.tC = new Float32Array(GW * GH);
  }

  // blur a scatola separabile (somma mobile) di dn dentro il rettangolo [x0..x1]x[y0..y1]; risultato in out (0..255)
  _blur(dn, out, R, x0, x1, y0, y1) {
    const A = this.tA, inv = 1 / (2 * R + 1);
    for (let y = y0; y <= y1; y++) {           // passata orizzontale
      let acc = 0; const r = y * GW;
      for (let x = x0 - R; x <= x0 + R; x++) if (x >= 0 && x < GW) acc += dn[r + x];
      for (let x = x0; x <= x1; x++) {
        A[r + x] = acc * inv;
        const a = x + R + 1, b = x - R; if (a < GW) acc += dn[r + a]; if (b >= 0) acc -= dn[r + b];
      }
    }
    for (let x = x0; x <= x1; x++) {           // passata verticale
      let acc = 0;
      for (let y = y0 - R; y <= y0 + R; y++) if (y >= 0 && y < GH) acc += A[y * GW + x];
      for (let y = y0; y <= y1; y++) {
        out[y * GW + x] = acc * inv;
        const a = y + R + 1, b = y - R; if (a < GH) acc += A[a * GW + x]; if (b >= 0) acc -= A[b * GW + x];
      }
    }
  }

  // campo di densita' interno: maschera * (0.35 + 0.65 * nucleo). Il nucleo e' il blur LARGO (gradiente centro->bordo del corpo)
  // piu' un blur STRETTO per le parti sottili: in un braccio o una gamba il blur largo vede quasi solo "bordo" e dava ~0.35^gamma
  // (cioe' ~10% delle celle accese): gli arti apparivano radi e sfocati. Dove il blur largo e' basso ma lo stretto e' pieno
  // (struttura sottile) il nucleo viene alzato: gli arti restano densi lungo il loro asse, il corpo mantiene il suo gradiente.
  _core(sl) {
    const dn = sl.dense, out = sl.core, B = this.tB, C = this.tC;
    const BR = Math.max(6, Math.min(26, Math.round((sl.bx1 - sl.bx0) * GW * 0.3)));   // raggio proporzionale alla larghezza della persona
    const pad = BR + 2;
    const x0 = Math.max(0, Math.floor(sl.bx0 * GW) - pad), x1 = Math.min(GW - 1, Math.ceil(sl.bx1 * GW) + pad);
    const y0 = Math.max(0, Math.floor(sl.by0 * GH) - pad), y1 = Math.min(GH - 1, Math.ceil(sl.by1 * GH) + pad);
    this._blur(dn, B, BR, x0, x1, y0, y1);
    this._blur(dn, C, 2, x0, x1, y0, y1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * GW + x, w = B[i] * (1 / 255), k = (w - 0.12) / 0.8;
      let nuc = k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
      const ws = C[i] * (1 / 255);
      if (ws > 0.55 && w < 0.55) {                                   // struttura sottile: stretto pieno, largo vuoto
        const t = Math.min(1, (ws - 0.55) / 0.3), u = Math.min(1, (0.55 - w) / 0.2);
        const thin = 0.9 * t * t * (3 - 2 * t) * u * u * (3 - 2 * u); if (thin > nuc) nuc = thin;
      }
      out[i] = dn[i] * (0.35 + 0.65 * nuc);
    }
    sl.dirty = false;
  }

  alloc(N) {   // grana di sfondo
    this.N = N;
    this.base = new Float32Array(N * 2); this.seed = new Float32Array(N);
    for (let i = 0; i < N; i++) { this.base[2 * i] = Math.random(); this.base[2 * i + 1] = Math.random(); this.seed[i] = Math.random(); }
  }

  // (ri)costruisce la griglia di celle quando cambiano risoluzione o passo; ritorna true se e' cambiata
  layout(W, H, cellPx) {
    if (W === this._W && H === this._H && cellPx === this.cellPx) return false;
    this._W = W; this._H = H; this.cellPx = cellPx;
    const PW = Math.max(1, Math.round(W / cellPx)), PH = Math.max(1, Math.round(H / cellPx)), nc = PW * PH;
    this.PW = PW; this.PH = PH; this.nc = nc; this.cellW = W / PW; this.cellH = H / PH;
    this.centers = new Float32Array(nc * 2); this.rank = new Float32Array(nc); this.thr = new Float32Array(nc);
    this.e = new Float32Array(nc); this.tgt = new Float32Array(nc); this.e2 = new Float32Array(nc); this.tgt2 = new Float32Array(nc); this.covIdx = new Uint16Array(nc);
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const c = y * PW + x;
      this.centers[2 * c] = (x + 0.5) * this.cellW; this.centers[2 * c + 1] = (y + 0.5) * this.cellH;
      this.rank[c] = (x * 0.7548776662 + y * 0.5698402910) % 1;          // sequenza R2: sfoltimento uniforme (mai a grumi)
      this.thr[c] = Math.random();                                         // soglia fissa per cella: distribuzione organica
      this.covIdx[c] = Math.min(CH - 1, (y * CH / PH) | 0) * CW + Math.min(CW - 1, (x * CW / PW) | 0);
    }
    this.version++;
    return true;
  }

  // Ciclo di vita delle particelle: G = quota di sfondo catturata (segue la formazione della prima persona, resta a 1 finche'
  // c'e' qualcuno, torna a 0 in ~3 s quando esce l'ultimo). Le persone successive si formano duplicando le sagome gia' presenti:
  // flussi sorgente -> destinazione finche' la loro formazione non e' completa.
  _flows(slots, dt, W, H) {
    let maxF = 0, nT = 0, nS = 0, nD = 0; const T = this.uT, S = this.uS, D = this.uD, DS = this.uDS, TW = this.uTw, slotOn = this._slotOn || (this._slotOn = new Uint8Array(5));
    slotOn.fill(0);
    for (let i = 0; i < MAXP; i++) {
      const sl = slots[i]; if (sl.state === 'free') continue;
      if (sl.f > maxF) maxF = sl.f;
      if (sl.f <= 0.001) continue;
      const cx = sl.cx * W, cy = sl.cy * H, hx = Math.max(8, sl.w * W * 0.32), hy = Math.max(8, sl.h * H * 0.38);
      slotOn[i] = 1; const o = i * 4;
      if (TW[i] < 0.02) { T[o] = cx; T[o + 1] = cy; T[o + 2] = hx; T[o + 3] = hy; }          // slot appena comparso: parte da li'
      else { const kb = 1 - Math.exp(-dt * BOX_RATE); T[o] += (cx - T[o]) * kb; T[o + 1] += (cy - T[o + 1]) * kb; T[o + 2] += (hx - T[o + 2]) * kb; T[o + 3] += (hy - T[o + 3]) * kb; }
      nT++;
      if ((sl.state === 'active' || sl.state === 'exiting') && sl.f >= 0.6 && nS < 5) { const o = nS++ * 4; S[o] = cx; S[o + 1] = cy; S[o + 2] = hx; S[o + 3] = hy; }
      if (sl.state === 'active' && sl.f < 0.995 && nD < 5) { const o = nD * 4; D[o] = cx; D[o + 1] = cy; D[o + 2] = hx; D[o + 3] = hy; DS[nD++] = Math.pow(1 - sl.f, 0.8); }
    }
    // pesi dei bersagli: salgono/scendono con easing (WEIGHT_UP / WEIGHT_DOWN al secondo) invece di cambiare di colpo.
    // Senza persone si tengono gli ultimi bersagli e pesi: le particelle tornano da li' allo sfondo (G -> 0)
    if (nT > 0) {
      this.nT = 5;
      for (let i = 0; i < 5; i++) { const tgtW = slotOn[i], r = tgtW > TW[i] ? WEIGHT_UP : WEIGHT_DOWN; TW[i] += (tgtW - TW[i]) * (1 - Math.exp(-dt * r)); if (TW[i] < 0.001 && !tgtW) TW[i] = 0; }
    }
    this.nS = nS; this.nD = nD;
    this.G = maxF >= this.G ? maxF : Math.max(maxF, this.G - dt / 3);
  }

  update(dt, now, slots, cfg, W, H) {
    this.layout(W, H, cfg.cellPx);
    this._flows(slots, dt, W, H);
    const PW = this.PW, PH = this.PH, nc = this.nc, cw = this.cellW, ch = this.cellH, tgt = this.tgt, e = this.e, rank = this.rank, tgt2 = this.tgt2, e2 = this.e2;
    tgt.fill(0); tgt2.fill(0);
    for (let s = 0; s < MAXP; s++) {
      const sl = slots[s]; if (sl.state === 'free' || sl.f <= 0.001 || !sl.n) continue;
      if (sl.dirty) this._core(sl);
      const f = sl.f, dn = sl.core, thr = this.thr, gam = cfg.edgeGrad;
      // persona in uscita: la maschera (ultima nota) viaggia rigidamente con la sagoma verso il bordo
      const shift = sl.state === 'exiting' ? (sl.cx - sl.cx0) * W : 0;
      const xa = Math.max(0, Math.floor((sl.bx0 * W + shift) / cw) - 2), xb = Math.min(PW - 1, Math.ceil((sl.bx1 * W + shift) / cw) + 2);
      const ya = Math.max(0, Math.floor(sl.by0 * H / ch) - 2), yb = Math.min(PH - 1, Math.ceil(sl.by1 * H / ch) + 2);
      for (let cy = ya; cy <= yb; cy++) {
        const gyf = (cy + 0.5) * ch / H * GH - 0.5, y0 = Math.floor(gyf), fy = gyf - y0;
        if (y0 < -1 || y0 >= GH) continue;
        const ra = y0 >= 0 ? y0 * GW : -1, rb = y0 + 1 < GH ? (y0 + 1) * GW : -1;
        for (let cx = xa; cx <= xb; cx++) {
          const gxf = ((cx + 0.5) * cw - shift) / W * GW - 0.5, x0 = Math.floor(gxf), fx = gxf - x0;
          if (x0 < -1 || x0 >= GW) continue;
          const xl = x0 >= 0, xr = x0 + 1 < GW;
          const v00 = ra >= 0 && xl ? dn[ra + x0] : 0, v10 = ra >= 0 && xr ? dn[ra + x0 + 1] : 0;
          const v01 = rb >= 0 && xl ? dn[rb + x0] : 0, v11 = rb >= 0 && xr ? dn[rb + x0 + 1] : 0;
          let m = ((v00 + (v10 - v00) * fx) * (1 - fy) + (v01 + (v11 - v01) * fx) * fy) * (1 / 255);
          if (m < 0.02) continue;
          const m0 = gam === 2.2 ? m : Math.pow(m, gam * (1 / 2.2));   // il nucleo extra segue lo stesso gradiente (a 2.2 = invariato)
          if (gam !== 1) m = Math.pow(m, gam);
          const c = cy * PW + cx;
          // fattore di formazione = moltiplicatore globale (densita' + opacita'), bloccato a 1 a formazione completa
          let k = (f - rank[c] * 0.5) * 2; k = k < 0 ? 0 : k > 1 ? 1 : k;
          // layer di micro-particelle del nucleo: sale con coreDepth (0.5 -> 0.95), indipendente dalla saturazione del layer base
          let b = (m0 - 0.5) * (1 / 0.45); b = b <= 0 ? 0 : b >= 1 ? 1 : b * b * (3 - 2 * b); b *= k; if (b > tgt2[c]) tgt2[c] = b;
          // attivazione probabilistica: la cella si accende solo se coreDensity supera la sua soglia fissa
          const on = (m - thr[c]) * 12 + 0.5; if (on <= 0) continue;
          const v = (on > 1 ? 1 : on) * (0.7 + 0.3 * m) * k; if (v > tgt[c]) tgt[c] = v;     // unione delle persone: nessun taglio, nessuna sovraesposizione
        }
      }
    }
    // visibilita': sale subito, scende lentamente sul posto (persistenza della scia)
    const kUp = 1 - Math.exp(-dt * (cfg.cellRise ?? CELL_RISE)), dec = Math.exp(-dt / Math.max(0.08, cfg.trailLife * 0.35)), cov = this.cov, covIdx = this.covIdx;
    cov.fill(0);
    for (let c = 0; c < nc; c++) {
      const t = tgt[c]; let v = e[c];
      v = t > v ? v + (t - v) * kUp : t + (v - t) * dec;
      if (v < 0.004) v = 0;
      e[c] = v;
      const t2 = tgt2[c]; let w = e2[c]; w = t2 > w ? w + (t2 - w) * kUp : t2 + (w - t2) * dec; e2[c] = w < 0.004 ? 0 : w;
      if (v > 0.25) cov[covIdx[c]] += v;
    }
    // nebbia che dà corpo alle sagome: normalizza + sfoca (box 5x5)
    const norm = 1 / (25 * Math.max(1, nc / (CW * CH)));
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      let a = 0;
      for (let yy = -2; yy <= 2; yy++) { const Y = y + yy; if (Y < 0 || Y >= CH) continue; for (let xx = -2; xx <= 2; xx++) { const X = x + xx; if (X >= 0 && X < CW) a += cov[Y * CW + X]; } }
      const v = a * norm * 1.1; this.covU8[y * CW + x] = v > 1 ? 255 : (v * 255) | 0;
    }
  }
}
