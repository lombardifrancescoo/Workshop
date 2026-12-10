// Tracker di persone sopra i landmark di MediaPipe.
// Idea: una persona non può sparire a metà inquadratura. Quando il detector la perde,
// la teniamo viva ("coasting") finché non c'è un motivo credibile per cui se n'è andata:
//   1. era vicina al bordo sinistro/destro quando l'abbiamo persa  → è uscita, TTL breve
//   2. è nascosta/sovrapposta a un'altra persona                    → TTL lungo (occlusione)
//   3. sparita in mezzo al frame senza nessuno davanti              → TTL medio (buco del detector)

export const TRACK = {
  CONFIRM_HITS: 3,         // frame consecutivi prima che un nuovo track conti (filtra i falsi positivi)
  IOU_MATCH: 0.15,         // IoU minima per associare detection ↔ track
  DIST_MATCH: 0.6,         // oppure: distanza tra i centri / altezza box sotto questa soglia
  GATE_GROWTH: 0.5,        // il raggio di ricerca di un track perso cresce di +50% al secondo…
  GATE_MAX: 2.0,           // …fino a un massimo (×2)
  EDGE_MARGIN: 0.08,       // fascia (8% della larghezza) vicino a sinistra/destra = "bordo"
  EDGE_TTL_MS: 500,        // persa al bordo: esce quasi subito
  INTERIOR_TTL_MS: 5000,   // persa in mezzo al frame: aspetta il detector
  OCCLUDED_TTL_MS: 15000,  // persa dietro/dentro un'altra persona: aspetta che si separino
  OCCLUSION_OVERLAP: 0.3,  // intersezione / area del box più piccolo per dire "sovrapposti"
  SMOOTH: 0.6,             // peso della nuova misura nell'aggiornamento del box
};

// Box normalizzato [0..1] dai landmark della parte alta del corpo (0–24: viso, spalle, braccia, fianchi).
// Le gambe sono quasi sempre tagliate fuori frame o "inventate" dal modello: meglio ignorarle.
function toBox(lm) {
  const pts = lm.slice(0, 25);
  const clamp = v => Math.min(1, Math.max(0, v));
  const xs = pts.map(p => clamp(p.x)), ys = pts.map(p => clamp(p.y));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x0, y0, x1, y1 };
}

const area = b => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);
const center = b => ({ x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 });
const height = b => Math.max(0.05, b.y1 - b.y0);

function inter(a, b) {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  return w > 0 && h > 0 ? w * h : 0;
}
const iou = (a, b) => { const i = inter(a, b); return i / (area(a) + area(b) - i || 1); };
const overlapMin = (a, b) => inter(a, b) / (Math.min(area(a), area(b)) || 1);

function dist(a, b) {
  const ca = center(a), cb = center(b);
  return Math.hypot(ca.x - cb.x, ca.y - cb.y) / Math.max(height(a), height(b));
}

const blend = (old, nu, k) => ({
  x0: old.x0 + (nu.x0 - old.x0) * k, y0: old.y0 + (nu.y0 - old.y0) * k,
  x1: old.x1 + (nu.x1 - old.x1) * k, y1: old.y1 + (nu.y1 - old.y1) * k,
});

export class PersonTracker {
  constructor() { this.tracks = []; this.nextId = 1; }

  update(poses, now) {
    const T = TRACK;
    const dets = poses.map(toBox);

    // 1. Associazione greedy: prima le coppie migliori (distanza bassa, IoU alta)
    const pairs = [];
    this.tracks.forEach((t, ti) => dets.forEach((d, di) => {
      const lostFor = (now - t.lastSeen) / 1000;
      const gate = Math.min(T.GATE_MAX, 1 + lostFor * T.GATE_GROWTH);
      const o = iou(t.box, d), dd = dist(t.box, d);
      if (o >= T.IOU_MATCH || dd <= T.DIST_MATCH * gate) pairs.push({ ti, di, score: dd - o });
    }));
    pairs.sort((a, b) => a.score - b.score);
    const usedT = new Set(), usedD = new Set();
    for (const p of pairs) {
      if (usedT.has(p.ti) || usedD.has(p.di)) continue;
      usedT.add(p.ti); usedD.add(p.di);
      const t = this.tracks[p.ti];
      t.box = blend(t.box, dets[p.di], T.SMOOTH);
      t.lastSeen = now; t.hits++; t.lost = false;
      t.atEdge = t.box.x0 <= T.EDGE_MARGIN || t.box.x1 >= 1 - T.EDGE_MARGIN;
    }

    // 2. Detection senza track → nuovo track (ancora "tentativo" finché non ha CONFIRM_HITS)
    dets.forEach((d, di) => {
      if (usedD.has(di)) return;
      this.tracks.push({
        id: this.nextId++, box: d, lastSeen: now, hits: 1, lost: false,
        atEdge: d.x0 <= T.EDGE_MARGIN || d.x1 >= 1 - T.EDGE_MARGIN,
      });
      usedT.add(this.tracks.length - 1);
    });

    // 3. Track non visti in questo frame: tenerli o buttarli?
    this.tracks.forEach((t, ti) => { t.lost = !usedT.has(ti); }); // prima di decidere: "hidden" deve vedere lo stato aggiornato
    this.tracks = this.tracks.filter((t, ti) => {
      if (usedT.has(ti)) return true;
      if (t.hits < T.CONFIRM_HITS) return false;           // falso positivo mai confermato
      const age = now - t.lastSeen;
      const hidden = this.tracks.some((o, oi) => oi !== ti && !o.lost && overlapMin(t.box, o.box) >= T.OCCLUSION_OVERLAP);
      const ttl = t.atEdge ? T.EDGE_TTL_MS : hidden ? T.OCCLUDED_TTL_MS : T.INTERIOR_TTL_MS;
      return age <= ttl;
    });

    const confirmed = this.tracks.filter(t => t.hits >= T.CONFIRM_HITS);
    return { tracks: confirmed, count: confirmed.length };
  }
}
