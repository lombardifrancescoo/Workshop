// Stima quante persone ci sono in UNA rilevazione (sagoma).
// Il detector (EfficientDet) sopprime i box molto sovrapposti: due persone vicine diventano una sola
// rilevazione. Qui la maschera si legge dall'alto: ogni testa è un picco nel profilo "altezza del bordo
// superiore" di ogni colonna; due teste distinte (con una valle netta tra l'una e l'altra) = due persone.
// NON modifica la rilevazione (la grafica resta liscia come prima): restituisce solo il numero.
// Il numero di un singolo frame è rumoroso: il tracker lo filtra nel tempo (vedi Tracker.crowd).
import { GW, GH } from './config.js';

const MIN_ASPECT = 0.5;   // larghezza/altezza minima del blob per sospettare più persone
const PROM = 0.15;        // quanto una testa deve sporgere sopra la valle che la separa dall'altra (frazione dell'altezza)
const SEP = 0.25;         // distanza minima tra due teste (frazione dell'altezza)
const MIN_PEAK = 0.4;     // una testa deve arrivare ad almeno il 40% del picco piu' alto
const MIN_W = 0.07;       // larghezza minima di una testa, a 0.08*altezza dalla cima (scarta braccia alzate, strette)
const MAX_PARTS = 3;

// buffer riusati: nessuna allocazione a ogni frame
const top = new Int16Array(GW), cnt = new Uint16Array(GW), raw = new Float32Array(GW), sm = new Float32Array(GW);

// Profilo dall'alto della sagoma: per ogni colonna, quanto in alto arriva la maschera rispetto alla base del blob.
// Riempie i buffer di modulo (raw = grezzo, sm = media mobile su 5 colonne) e ritorna { W, maxS } (0 se non utilizzabile).
let profW = 0, profMax = 0;
function profile(d) {
  const n = d.n, idx = d.idx;
  const gx0 = Math.max(0, Math.floor(d.x0 * GW)), gx1 = Math.min(GW, Math.ceil(d.x1 * GW)), W = gx1 - gx0;
  top.fill(10000, 0, W); cnt.fill(0, 0, W);
  let yBot = 0;
  for (let j = 0; j < n; j++) {
    const c = idx[j], x = (c % GW) - gx0, y = (c / GW) | 0;
    if (x < 0 || x >= W) continue;
    cnt[x]++; if (y < top[x]) top[x] = y; if (y > yBot) yBot = y;
  }
  let maxS = 0;
  for (let x = 0; x < W; x++) raw[x] = cnt[x] >= 3 ? yBot - top[x] : 0;
  for (let x = 0; x < W; x++) {
    let a = 0, k = 0; for (let i = -2; i <= 2; i++) { const q = x + i; if (q >= 0 && q < W) { a += raw[q]; k++; } }
    sm[x] = a / k; if (sm[x] > maxS) maxS = sm[x];
  }
  profW = W; profMax = maxS;
}

export function countPeople(d) {
  const W0 = Math.min(GW, Math.ceil(d.x1 * GW)) - Math.max(0, Math.floor(d.x0 * GW));
  const H = (d.y1 - d.y0) * GH;
  if (W0 < 12 || W0 < MIN_ASPECT * H) return 1;
  profile(d);
  const W = profW, maxS = profMax;
  if (maxS < 20) return 1;

  const cand = [];                                    // massimi locali, dal più alto
  for (let x = 1; x < W - 1; x++) if (sm[x] >= sm[x - 1] && sm[x] > sm[x + 1] && sm[x] >= MIN_PEAK * maxS) cand.push(x);
  cand.sort((a, b) => sm[b] - sm[a]);
  const heads = [];
  for (const c of cand) {
    if (heads.length >= MAX_PARTS) break;
    let wd = 0; for (let x = 0; x < W; x++) if (Math.abs(x - c) < 0.2 * maxS && raw[x] >= raw[c] - 0.08 * maxS) wd++;
    if (wd < MIN_W * maxS) continue;                   // troppo stretto per essere una testa
    let ok = true;
    for (const a of heads) {
      if (Math.abs(c - a) < SEP * maxS) { ok = false; break; }
      let v = Infinity; for (let x = Math.min(a, c); x <= Math.max(a, c); x++) if (sm[x] < v) v = sm[x];
      if (Math.min(sm[c], sm[a]) - v < PROM * maxS) { ok = false; break; }   // nessuna valle netta tra le due teste
    }
    if (ok) heads.push(c);
  }
  return Math.max(1, heads.length);
}
