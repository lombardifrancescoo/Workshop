// Configurazione, palette e persistenza (localStorage)
export const MAXP = 5;          // persone tracciate contemporaneamente
export const GW = 320, GH = 180; // griglia delle maschere (spazio schermo): analisi ridotta, mai a piena risoluzione webcam
export const CCW = GW / 4, CCH = GH / 4; // griglia grossa per il controllo di densita' // griglia delle maschere (spazio schermo)

export const STATE_NAMES = ['Viola (0-1)', 'Blu (2)', 'Verde (3)', 'Giallo (4)', 'Rosso (5)'];

// per ogni stato: sfondo A, sfondo B, grana di sfondo, grana della sagoma
export const DEFAULT_COLORS = [
  ['#07041f', '#9a38c0', '#8d5af0', '#f79ee0'], // viola  (ref_2)
  ['#c4ecf8', '#6cc3ee', '#2a4df0', '#0e1ab0'], // blu    (ref_3)
  ['#e6f6e8', '#b6e0bd', '#5aa655', '#3b8a44'], // verde  (ref_4)
  ['#f8ee6e', '#eb9f3c', '#e0562f', '#cf4426'], // giallo (ref_5)
  ['#f58a4c', '#f3b85c', '#b02c16', '#2a0b08'], // rosso  (ref_6)
];

export const DEFAULTS = {
  particles: 60000,    // particelle della grana di sfondo
  cellPx: 3,           // passo della griglia di grana delle sagome (px): 1 particella per cella
  edgeGrad: 0.8,       // gradiente centro->bordo della point cloud (alto = bordo piu' rado)
  floatSpeed: 1.0,     // velocita' della fluttuazione lenta dentro la cella
  bgDensity: 1.0,      // densita' grana di sfondo
  grainSize: 1.0,      // dimensione dei punti
  flowSpeed: 1.0,      // velocita' del fluire dello sfondo
  haze: 0.35,          // nebbia che dà corpo alla sagoma
  sizeStart: 0.30,     // altezza bbox (0-1) a cui inizia la formazione
  sizeFull: 0.70,      // altezza bbox a cui la sagoma e' completa
  trailLife: 3.0,      // persistenza scia (s)
  colorTime: 1.2,      // durata transizione colore (s)
  grace: 0.5,          // secondi di tolleranza prima di considerare uscita
  audioReact: 1.0,     // quanto la musica modula la grafica (0 = per niente)
  // volume per prossimita' (altezza bbox della persona = vicinanza alla webcam) e hold su occlusione
  PROX_MIN_H: 0.30,    // altezza bbox (0-1) sotto cui lo strumento sta al volume minimo
  PROX_MAX_H: 0.70,    // altezza bbox sopra cui lo strumento sta al volume massimo
  VOLUME_MIN: 0.18,    // volume dello strumento di una persona lontana: basso ma ancora udibile
  VOLUME_MAX: 1.18,    // volume dello strumento di una persona vicina (oltre 1: il master ha un limiter)
  VOLUME_CURVE: 1.4,   // esponente della curva di prossimita' (1 = smoothstep, >1 = piu' ripida verso il vicino)
  HOLD_MS: 4000,       // quanto tempo uno strumento resta congelato se la sua persona e' coperta da un'altra
  OCCLUSION_OVERLAP_MIN: 0.30, // quota dell'area della persona persa coperta dalla persona piu' vicina
  // mani alzate (PoseLandmarker) → effetti audio: mano destra = effetto 1, sinistra = effetto 2
  HAND_RAISE_MARGIN: 0.04, // il polso deve stare sopra la spalla di almeno questa frazione dell'altezza immagine
  HAND_UP_MS: 120,         // la mano deve restare alzata per questo tempo prima di contare (anti-sfarfallio)
  HAND_DOWN_MS: 250,       // ...e abbassata per questo tempo prima di spegnere l'effetto
  FX_INTENSITY: 1.0,       // intensita' (wet) di tutti gli effetti: 0 = nessun effetto, 1 = default, >1 = piu' estremi
  detectFps: 25,
  mirror: true,
  deviceId: '',
  colors: DEFAULT_COLORS.map(c => c.slice()),
};

const KEY = 'corridoio-installazione-v1';

export function loadConfig() {
  const cfg = JSON.parse(JSON.stringify(DEFAULTS));
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    for (const k in cfg) if (k in s && k !== 'colors') cfg[k] = s[k];
    if (Array.isArray(s.colors)) s.colors.forEach((c, i) => { if (cfg.colors[i] && Array.isArray(c)) c.forEach((h, j) => { if (/^#[0-9a-f]{6}$/i.test(h)) cfg.colors[i][j] = h; }); });
  } catch (e) { /* ignore */ }
  return cfg;
}
export function saveConfig(cfg) { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* ignore */ } }
export function resetConfig(cfg) { localStorage.removeItem(KEY); Object.assign(cfg, JSON.parse(JSON.stringify(DEFAULTS))); }

export function hexToRgb(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
export function stateForCount(n) { return n <= 1 ? 0 : Math.min(n, 5) - 1; }
