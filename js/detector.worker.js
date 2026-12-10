// Worker CLASSICO (MediaPipe usa importScripts per caricare il wasm, vietato nei module worker);
// i moduli ES si caricano con import() dinamico.
let det = null, flow = null, mods = null;
self.onmessage = async ev => {
  const m = ev.data;
  if (m.type === 'init') {
    try {
      const [d, f, p] = await Promise.all([import('./detector.js'), import('./flow.js'), import('./pipeline.js')]);
      mods = { p }; det = new d.PoseDetector(); await det.init(); flow = new f.FlowEstimator();
      self.postMessage({ type: 'ready', delegate: det.delegate });
    } catch (e) { self.postMessage({ type: 'error', message: String((e && e.message) || e) }); }
  } else if (m.type === 'frame') {
    try { const r = mods.p.processFrame(det, flow, m); self.postMessage(r, mods.p.transferables(r)); }
    catch (e) { try { m.bitmap.close(); } catch (_) {} self.postMessage({ type: 'frameError', message: String((e && e.message) || e) }); }
  }
};
