// Un frame: istanze + maschere + flusso ottico (usato dal worker o, in fallback, dal main thread)
export function processFrame(det, flow, m) {
  const bmp = m.bitmap, vw = bmp.width, vh = bmp.height, t0 = performance.now();
  const dets = det.detect(bmp, vw, vh, m.ts, m.W, m.H, m.mirror);
  const fl = flow.estimate(bmp, m.W, m.H, m.mirror, m.ts, det.union);
  bmp.close();
  return { type: 'result', dets, flow: fl, diag: { ...det.diag, total: Math.round(performance.now() - t0) } };
}
export function transferables(r) {
  const t = []; for (const d of r.dets) t.push(d.idx.buffer, d.val.buffer); t.push(r.flow.fx.buffer, r.flow.fy.buffer); return t;
}
