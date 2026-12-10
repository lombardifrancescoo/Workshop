// Un frame: istanze + maschere (usato dal worker o, in fallback, dal main thread).
// Nessun flusso ottico e nessuna spinta: la sagoma segue il corpo solo tramite la maschera di ogni frame.
export function processFrame(det, m) {
  const bmp = m.bitmap, vw = bmp.width, vh = bmp.height, t0 = performance.now();
  const dets = det.detect(bmp, vw, vh, m.ts, m.W, m.H, m.mirror).slice();
  bmp.close();
  return { type: 'result', dets, poses: det.takePoses(), diag: { ...det.diag, total: Math.round(performance.now() - t0) } };
}
export function transferables(r) {
  const t = []; for (const d of r.dets) t.push(d.idx.buffer, d.val.buffer); return t;
}
