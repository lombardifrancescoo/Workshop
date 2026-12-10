// Ciclo di inferenza disaccoppiato dal rendering: Web Worker (fallback: main thread, ma asincrono)
import { processFrame } from './pipeline.js';

export class DetectClient {
  constructor() { this.busy = false; this.ready = false; this.latest = null; this.err = ''; this.mode = '-'; this.lastVT = -1; this.stat = { total: 0, ips: 0 }; this._n = 0; this._t = performance.now(); this.args = null; }

  async init() {
    try { await this._initWorker(); this.mode = 'worker'; }
    catch (e) {
      console.warn('Worker non disponibile, inferenza sul main thread:', e);
      const { PoseDetector } = await import('./detector.js'), { FlowEstimator } = await import('./flow.js');
      this.det = new PoseDetector(); await this.det.init(); this.fl = new FlowEstimator(); this.mode = 'main';
    }
    this.ready = true;
  }

  _initWorker() {
    return new Promise((res, rej) => {
      const w = new Worker(new URL('./detector.worker.js', import.meta.url), { type: 'classic' });
      const to = setTimeout(() => { w.terminate(); rej(new Error('timeout worker')); }, 30000);
      w.onmessage = ev => {
        const m = ev.data;
        if (m.type === 'ready') { clearTimeout(to); this.worker = w; this.delegate = m.delegate; w.onmessage = e => this._onMsg(e.data); res(); }
        else if (m.type === 'error') { clearTimeout(to); w.terminate(); rej(new Error(m.message)); }
      };
      w.onerror = e => { clearTimeout(to); rej(new Error(e.message || 'errore worker')); };
      w.postMessage({ type: 'init' });
    });
  }

  // da chiamare a ogni frame di rendering: parte solo se il worker e' libero e c'e' un nuovo frame video
  pump(video, W, H, mirror) {
    this.args = [video, W, H, mirror];
    if (!this.ready || this.busy || video.readyState < 2 || video.currentTime === this.lastVT || !video.videoWidth) return;
    this.lastVT = video.currentTime; this.busy = true;
    const vw = video.videoWidth, vh = video.videoHeight, rw = Math.min(640, vw), rh = Math.round(rw * vh / vw);
    createImageBitmap(video, { resizeWidth: rw, resizeHeight: rh, resizeQuality: 'low' }).then(bmp => {
      const msg = { type: 'frame', bitmap: bmp, ts: performance.now(), W, H, mirror };
      if (this.worker) this.worker.postMessage(msg, [bmp]);
      else setTimeout(() => { try { this._onMsg(processFrame(this.det, this.fl, msg)); } catch (e) { bmp.close(); this._onMsg({ type: 'frameError', message: e.message }); } }, 0);
    }).catch(e => { this.busy = false; this.err = e.message; });
  }

  _onMsg(m) {
    this.busy = false;
    if (m.type === 'result') {
      this.latest = m; this.err = ''; this.stat = m.diag; this._n++;
      const now = performance.now(); if (now - this._t > 1000) { this.stat.ips = Math.round(this._n * 1000 / (now - this._t)); this._n = 0; this._t = now; this.ips = this.stat.ips; }
    } else if (m.type === 'frameError') { this.err = m.message; console.error(m.message); }
    if (this.args) this.pump(...this.args);
  }

  take() { const r = this.latest; this.latest = null; return r; }
}
