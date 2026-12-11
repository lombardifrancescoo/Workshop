// Dimensioni della finestra + callback di resize (sostituisce core/viewport.js del repository originale)
export const viewport = { width: innerWidth, height: innerHeight, pixelRatio: Math.min(devicePixelRatio || 1, 1) };
const cbs = [];
export const onResize = cb => { cbs.push(cb); };
addEventListener('resize', () => {
  viewport.width = innerWidth; viewport.height = innerHeight; viewport.pixelRatio = Math.min(devicePixelRatio || 1, 1);
  cbs.forEach(cb => cb(viewport));
});
