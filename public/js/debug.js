// Overlay di debug della rilevazione (tasto D per mostrarlo/nasconderlo). Disegna sopra la grafica, in coordinate schermo
// (le stesse del tracker: normalizzate 0..1, gia' specchiate), senza toccare il rendering WebGL:
//   - rettangoli CIANO tratteggiati = rilevazioni grezze del detector (prima del tracker)
//   - rettangoli del tracker (uno per persona): VERDE = vista adesso, GIALLO = "tenuta" (nascosta/persa dal detector),
//     ARANCIO = in uscita, GRIGIO = ancora in conferma. Etichetta: #slot, stato, mani L/R alzate (dopo il debounce)
//   - punto + numeri della posa: centro delle spalle e di quanto il polso sta sopra la spalla (dl = sinistra, dr = destra);
//     VERDE se supera la soglia HAND_RAISE_MARGIN (mano alzata), ROSSO "?" se il polso/la spalla non si vedono
const COL = { seen: '#7CFFB2', held: '#FFD24A', exiting: '#FF8A3D', tentative: '#9aa0a6', raw: '#4FD8FF' };

export function createDebug() {
  const cv = document.createElement('canvas');
  cv.id = 'dbg'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:3';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  let on = true, dpr = 1, W = 0, H = 0, poses = null, posesAt = 0;

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  addEventListener('resize', resize); resize();

  const label = (t, x, y, c) => {
    ctx.font = '12px ui-monospace, Menlo, monospace';
    const w = ctx.measureText(t).width + 8, yy = Math.max(2, Math.min(H - 18, y));
    ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(x, yy, w, 16);
    ctx.fillStyle = c; ctx.fillText(t, x + 4, yy + 12);
  };

  return {
    toggle() { on = !on; if (!on) ctx.clearRect(0, 0, cv.width, cv.height); return on; },
    get on() { return on; },
    setPoses(p, now) { poses = p; posesAt = now; },
    draw(slots, dets, now, cfg) {
      if (!on) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1.5;

      // rilevazioni grezze del detector
      ctx.setLineDash([6, 5]); ctx.strokeStyle = COL.raw;
      for (const d of dets) ctx.strokeRect(d.x0 * W, d.y0 * H, (d.x1 - d.x0) * W, (d.y1 - d.y0) * H);

      // persone del tracker
      ctx.lineWidth = 3;
      for (const s of slots) {
        if (s.state === 'free') continue;
        const seen = now - s.lastSeen <= 0.25;
        const kind = s.state === 'tentative' ? 'tentative' : s.state === 'exiting' ? 'exiting' : seen ? 'seen' : 'held';
        const x = (s.cx - s.w / 2) * W, y = (s.cy - s.h / 2) * H;
        ctx.setLineDash(kind === 'seen' ? [] : [10, 6]); ctx.strokeStyle = COL[kind];
        ctx.strokeRect(x, y, s.w * W, s.h * H);
        label(`#${s.i} ${kind === 'held' ? 'TENUTA' : s.state}  mani ${s.handL ? 'L' : '-'}${s.handR ? 'R' : '-'}`, x, y - 18, COL[kind]);
      }

      // pose: spalle + polso sopra la spalla
      ctx.setLineDash([]);
      const margin = cfg.HAND_RAISE_MARGIN ?? 0.04;
      if (poses && now - posesAt < 1.5) {
        for (const p of poses) {
          const x = p.cx * W, y = p.cy * H;
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
          const fmt = v => v === -9 ? '?' : v.toFixed(2);
          const col = v => v === -9 ? '#ff5a5a' : v > margin ? '#7CFFB2' : '#ffffff';
          label(`SX ${fmt(p.dl)}`, x - 80, y + 8, col(p.dl));
          label(`DX ${fmt(p.dr)}`, x + 10, y + 8, col(p.dr));
        }
      }

      // legenda
      label(`D = overlay · rilevazioni ${dets.length} · pose ${poses && now - posesAt < 1.5 ? poses.length : 0} · soglia mano ${margin.toFixed(2)}`, 12, H - 22, '#ddd');
    },
  };
}
