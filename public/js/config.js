// Configurazione, palette e persistenza (localStorage)
export const MAXP = 5;          // persone tracciate contemporaneamente
export const GW = 320, GH = 180; // griglia delle maschere (spazio schermo): analisi ridotta, mai a piena risoluzione webcam
export const CCW = GW / 4, CCH = GH / 4; // griglia grossa per il controllo di densita' // griglia delle maschere (spazio schermo)

export const STATE_NAMES = ['Viola (0-1)', 'Blu (2)', 'Verde (3)', 'Giallo (4)', 'Rosso (5)'];

// per ogni stato: sfondo A, sfondo B, grana di sfondo, grana della sagoma
export const DEFAULT_COLORS = [   // [base nera, alone scuro, grana sfondo, grana sagome]
  ['#030108', '#4a1a78', '#8d5af0', '#f0b4ff'], // 0/1 persone: nero + aloni viola scuro
  ['#010308', '#12408f', '#4f8cff', '#a8d4ff'], // 2: blu scuro
  ['#010603', '#17703c', '#4fcf7a', '#bff5c8'], // 3: verde scuro
  ['#070500', '#8f7a0e', '#e8c43a', '#fff0a0'], // 4: giallo scuro
  ['#080101', '#a01c14', '#ff5a3c', '#ffb4a0'], // 5: rosso scuro
];

export const DEFAULTS = {
  particles: 60000,    // particelle della grana di sfondo
  cellPx: 5,           // passo della griglia di grana delle sagome (px): 1 particella per cella (piu' alto = piu' ariosa)
  edgeGrad: 2.2,       // gradiente centro->bordo della point cloud (alto = bordo piu' rado)
  coreDens: 0.6,       // densita' del nucleo: micro-particelle extra dove coreDepth e' alto (0.5x..3x)
  haloInt: 0.4,        // intensita' degli aloni colorati dello sfondo
  floatSpeed: 1.0,     // velocita' della fluttuazione lenta dentro la cella
  microAmp: 1.0,       // ampiezza della turbolenza interna (curl noise) delle sagome: 0 = ferme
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
  PROX_MIN_H: 0.55,    // altezza bbox (0-1) sotto cui lo strumento sta al volume minimo
  PROX_MAX_H: 0.95,    // altezza bbox sopra cui lo strumento sta al volume massimo
  VOLUME_MIN: 0.04,    // volume dello strumento di una persona lontana: basso ma ancora udibile
  VOLUME_MAX: 1.35,    // volume dello strumento di una persona vicina (oltre 1: il master ha un limiter)
  VOLUME_CURVE: 2.0,   // esponente della curva di prossimita' (1 = smoothstep, >1 = piu' ripida verso il vicino)
  HOLD_MS: 4000,       // quanto tempo uno strumento resta congelato se la sua persona e' coperta da un'altra
  OCCLUSION_OVERLAP_MIN: 0.30, // quota dell'area della persona persa coperta dalla persona piu' vicina
  FX_START: 0.78,          // gli effetti iniziano solo quando la vicinanza (0 lontano … 1 vicino) supera questo valore
  FX_INTENSITY: 1.3,       // intensita' (wet) di tutti gli effetti: 0 = nessun effetto, 1 = default, >1 = piu' estremi
  detectFps: 25,
  mirror: true,
  deviceId: '',
  colors: DEFAULT_COLORS.map(c => c.slice()),
};

const KEY = 'corridoio-installazione-v2';
const VER = 6;   // v3: densita' piu' ariosa (cellPx 3.5, coreDens 1.3) + turbolenza: i valori salvati di questi due parametri vengono riportati ai nuovi default

export function loadConfig() {
  const cfg = JSON.parse(JSON.stringify(DEFAULTS));
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (s._v !== VER) { delete s.cellPx; delete s.coreDens; for (const k of ['PROX_MIN_H', 'PROX_MAX_H', 'VOLUME_MIN', 'VOLUME_MAX', 'VOLUME_CURVE', 'FX_START', 'FX_INTENSITY']) delete s[k]; }
    for (const k in cfg) if (k in s && k !== 'colors') cfg[k] = s[k];
    if (Array.isArray(s.colors)) s.colors.forEach((c, i) => { if (cfg.colors[i] && Array.isArray(c)) c.forEach((h, j) => { if (/^#[0-9a-f]{6}$/i.test(h)) cfg.colors[i][j] = h; }); });
  } catch (e) { /* ignore */ }
  return cfg;
}
export function saveConfig(cfg) { try { localStorage.setItem(KEY, JSON.stringify({ ...cfg, _v: VER })); } catch (e) { /* ignore */ } }
export function resetConfig(cfg) { localStorage.removeItem(KEY); Object.assign(cfg, JSON.parse(JSON.stringify(DEFAULTS))); }

export function hexToRgb(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
export function stateForCount(n) { return n <= 1 ? 0 : Math.min(n, 5) - 1; }
