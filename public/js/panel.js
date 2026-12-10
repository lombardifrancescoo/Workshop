// Pannello di calibrazione nascosto (tasto H)
import { STATE_NAMES, DEFAULT_COLORS, saveConfig, resetConfig } from './config.js';

const SLIDERS = [
  ['Formazione', null],
  ['Inizio formazione (altezza)', 'sizeStart', 0.05, 0.9, 0.01],
  ['Sagoma completa (altezza)', 'sizeFull', 0.1, 1, 0.01],
  ['Particelle', null],
  ['Grana di sfondo (particelle)', 'particles', 10000, 200000, 5000, 'realloc'],
  ['Densità point cloud (passo px, meno = più fitta)', 'cellPx', 2, 8, 0.5],
  ['Gradiente centro-bordo', 'edgeGrad', 0.2, 6, 0.05],
  ['Densità centro sagoma', 'coreDens', 0.5, 3, 0.1],
  ['Intensità aloni sfondo', 'haloInt', 0, 1, 0.02],
  ['Velocità fluttuazione sagome', 'floatSpeed', 0.1, 3, 0.05],
  ['Densità grana sfondo', 'bgDensity', 0.1, 1, 0.05],
  ['Dimensione grana', 'grainSize', 0.4, 2.5, 0.05],
  ['Nebbia nelle sagome', 'haze', 0, 1, 0.05],
  ['Velocità flusso sfondo', 'flowSpeed', 0.1, 3, 0.05],
  ['Scia', null],
  ['Persistenza scia (s)', 'trailLife', 0.3, 8, 0.1],
  ['Colore', null],
  ['Transizione colore (s)', 'colorTime', 0.2, 3, 0.1],
  ['Musica', null],
  ['Reattività alla musica', 'audioReact', 0, 2, 0.05],
  ['Volume per prossimità', null],
  ['Altezza persona lontana', 'PROX_MIN_H', 0.05, 0.9, 0.01],
  ['Altezza persona vicina', 'PROX_MAX_H', 0.1, 1, 0.01],
  ['Volume minimo (lontano)', 'VOLUME_MIN', 0, 1.5, 0.01],
  ['Volume massimo (vicino)', 'VOLUME_MAX', 0.5, 1.5, 0.01],
  ['Ripidità curva volume', 'VOLUME_CURVE', 0.6, 3, 0.05],
  ['Hold su occlusione (ms)', 'HOLD_MS', 0, 15000, 250],
  ['Sovrapposizione per occlusione', 'OCCLUSION_OVERLAP_MIN', 0.05, 1, 0.05],
  ['Mani ed effetti', null],
  ['Soglia mano alzata (polso sopra spalla)', 'HAND_RAISE_MARGIN', -0.05, 0.3, 0.005],
  ['Mano alzata dopo (ms)', 'HAND_UP_MS', 0, 600, 10],
  ['Mano abbassata dopo (ms)', 'HAND_DOWN_MS', 0, 1000, 10],
  ['Intensità effetti', 'FX_INTENSITY', 0, 1.5, 0.05],
];

export function buildPanel(app) {
  const cfg = app.cfg, el = document.getElementById('panel');
  const save = () => saveConfig(cfg);
  el.innerHTML = `<h3>Calibrazione <small>H = nascondi · F = fullscreen</small></h3><div class="stat" id="stat"></div>`;
  const sec = t => { const d = document.createElement('h4'); d.textContent = t; el.appendChild(d); };

  // --- sliders
  for (const s of SLIDERS) {
    if (s[1] === null) { sec(s[0]); continue; }
    const [label, key, min, max, step, flag] = s;
    const r = document.createElement('label'); r.className = 'row';
    r.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}"><output></output>`;
    const inp = r.querySelector('input'), out = r.querySelector('output');
    inp.value = cfg[key]; out.textContent = cfg[key];
    inp.oninput = () => { cfg[key] = +inp.value; out.textContent = cfg[key]; if (flag !== 'realloc') save(); };
    if (flag === 'realloc') inp.onchange = () => { save(); app.reallocate(); };
    el.appendChild(r);
  }

  // --- colori
  sec('Colori (sfondo A · sfondo B · grana · sagoma)');
  cfg.colors.forEach((cols, si) => {
    const row = document.createElement('div'); row.className = 'colrow';
    row.innerHTML = `<span>${STATE_NAMES[si]}</span>`;
    cols.forEach((hex, ci) => {
      const wrap = document.createElement('span'); wrap.className = 'cw';
      const c = document.createElement('input'); c.type = 'color'; c.value = hex;
      const tx = document.createElement('input'); tx.type = 'text'; tx.value = hex; tx.maxLength = 7; tx.spellcheck = false;
      const set = v => { if (/^#[0-9a-f]{6}$/i.test(v)) { cfg.colors[si][ci] = v.toLowerCase(); c.value = v.toLowerCase(); tx.value = v.toLowerCase(); save(); } };
      c.oninput = () => set(c.value); tx.onchange = () => set(tx.value.startsWith('#') ? tx.value : '#' + tx.value);
      wrap.append(c, tx); row.appendChild(wrap);
    });
    el.appendChild(row);
  });

  const rb = document.createElement('button'); rb.className = 'reset'; rb.textContent = 'Ripristina predefiniti';
  rb.onclick = () => { resetConfig(cfg); buildPanel.rebuild(); app.reallocate(); };
  el.appendChild(rb);
  buildPanel.rebuild = () => { el.innerHTML = ''; buildPanel(app); };
}
