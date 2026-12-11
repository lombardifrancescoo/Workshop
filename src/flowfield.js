// Grafica dell'installazione: particelle GPGPU "flow field" (github.com/niccolofanton/particles-shaders, preset "Dust"; vedi
// src/flowfield/README.md). Posizioni e velocita' vivono in due texture aggiornate in GPU da un campo di rumore simplex 4D.
//   - STANDBY: nessuna persona -> una nuvola di punti ondeggianti a tutto schermo.
//   - Una persona entra -> le particelle si conformano alla sua sagoma (celle della maschera del tracker). Ogni particella
//     appartiene a UNA persona (niente scambi tra figure); la parte che non serve resta nella nuvola.
//   - Ogni persona ha il suo colore (le 5 palette della config, per slot). Il movimento delle persone spinge le particelle.
//   - Bloom + scia (trail) + profondita' di campo come nel repository originale. La musica modula dimensione, flusso e bloom.
// G (debug): nasconde la grafica e mostra il feed della camera.
import * as THREE from 'three';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { initTrail } from './flowfield/trail.js';
import { params as trailParams } from './flowfield/params.js';
import noise from './flowfield/simplexNoise4d.glsl?raw';
import computeParticles from './flowfield/compute-particles.glsl?raw';
import computeVelocity from './flowfield/compute-velocity.glsl?raw';
import renderVertex from './flowfield/render-vertex.glsl?raw';
import renderFragment from './flowfield/render-fragment.glsl?raw';

const GW = 320, GH = 180, MAXP = 5;          // stessa griglia delle maschere (public/js/config.js)
const inc = s => s.replace(/#include\s+\S*simplexNoise4d\.glsl/, noise);
// preset "Dust" + parametri delle persone
const P = {
  count: 22500, respawnRate: 0.29,
  size: 0.033, shapeSoftness: 0.7, opacityVariance: 1.63, colorVariance: 1.2, sizeVariance: 1.6, flash: 1.2, dim: 1.2,
  flowStrength: 3.913, flowFrequency: 0.522, flowInfluence: 1, turbulence: 1.6, turbulenceFreq: 2.7, damping: 2, morphStrength: 5,
  windStrength: 3.5,                              // quanto il movimento delle persone spinge le particelle
  ownFlow: 0.03, ownMorph: 0, ownDamping: 8, ownWind: 0, ownFollow: 16, joinFollow: 2.2,   // particelle delle persone: quasi niente flusso, molla ~critica (k=26, c~2*sqrt(k)*0.85): ferme sulla sagoma, la seguono con ~0.2 s di ritardo senza rimbalzi
  perCell: 5,                                     // particelle per cella di maschera (la nuvola mantiene quelle che avanzano)
  bg: '#010a0f', cloud: [0.66, 0.66, 0.66],       // sfondo e colore della nuvola in standby (grigio come "Dust")
  bloom: 0.3, bloomRadius: 0.3, bloomThreshold: 0.6, exposure: 1,
  dofFocus: 18, dofAperture: 0.215, dofMaxBlur: 2,
  camZ: 18, fov: 35, cloudDepth: 3, bodyDepth: 0.5,
};

const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
// colore di una persona: tra i 4 colori della sua palette il piu' saturo e luminoso (visibile sullo sfondo scuro) + il secondo come variazione
function personColors(cols) {
  const sc = cols.map(h => { const c = hex(h), mx = Math.max(...c), mn = Math.min(...c); return { c, s: (mx - mn + 0.08) * (0.3 + 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) }; }).sort((a, b) => b.s - a.s);
  return [sc[0].c, sc[1].c];
}

function start() {
  const app = window.app;
  const canvas = document.getElementById('c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(P.bg); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = P.exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(P.fov, 1, 0.01, 100); camera.position.z = P.camZ; scene.add(camera);
  const worldH = 2 * P.camZ * Math.tan(THREE.MathUtils.degToRad(P.fov / 2));
  let W = innerWidth, H = innerHeight, worldW = worldH * W / H;

  // --- simulazione GPGPU
  const size = Math.ceil(Math.sqrt(P.count)), N = size * size;
  const gpu = new GPUComputationRenderer(size, size, renderer);
  const base = gpu.createTexture(), base2 = gpu.createTexture(), vel0 = gpu.createTexture(), bd = base.image.data;
  const home = new Float32Array(N * 3), rank = new Float32Array(N), jx = new Float32Array(N), jy = new Float32Array(N), jz = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    home[3 * i] = Math.random() - 0.5; home[3 * i + 1] = Math.random() - 0.5;   // x, y normalizzati: la nuvola riempie lo schermo a qualsiasi proporzione home[3 * i + 2] = (Math.random() - 0.5) * 2 * P.cloudDepth;
    rank[i] = Math.random(); jx[i] = Math.random() - 0.5; jy[i] = Math.random() - 0.5; jz[i] = Math.random() - 0.5;
    bd[4 * i] = home[3 * i] * worldW * 1.08; bd[4 * i + 1] = home[3 * i + 1] * worldH * 1.08; bd[4 * i + 2] = home[3 * i + 2]; bd[4 * i + 3] = 0;   // w = 0: nuvola
  }
  // stato iniziale delle particelle: vita (a) casuale, cosi' la nuvola non muore e rinasce tutta insieme
  const init = gpu.createTexture(), id = init.image.data;
  for (let i = 0; i < N; i++) { id[4 * i] = bd[4 * i]; id[4 * i + 1] = bd[4 * i + 1]; id[4 * i + 2] = bd[4 * i + 2]; id[4 * i + 3] = Math.random() * 0.98; }
  const pv = gpu.addVariable('uParticles', inc(computeParticles), init), vv = gpu.addVariable('uVelocity', inc(computeVelocity), vel0);
  gpu.setVariableDependencies(pv, [pv, vv]); gpu.setVariableDependencies(vv, [vv, pv]);
  const pU = pv.material.uniforms, vU = vv.material.uniforms, far = new THREE.Vector3(9999, 9999, 9999);
  const movers = Array.from({ length: MAXP }, () => new THREE.Vector4(0, 0, 1, 0)), moverVel = Array.from({ length: MAXP }, () => new THREE.Vector3());
  Object.assign(pU, { uTime: { value: 0 }, uDeltaTime: { value: 0 }, uBase: { value: base }, uBase2: { value: base2 }, uMorphAmount: { value: 0 },
    uMouse: { value: far }, uMouseRadius: { value: 10 }, uMouseAspect: { value: 3 }, uSuckAmount: { value: 0 }, uMouseTrail: { value: 0 }, uDecayRate: { value: P.respawnRate } });
  Object.assign(vU, { uTime: { value: 0 }, uDeltaTime: { value: 0 }, uBase: { value: base }, uBase2: { value: base2 }, uMorphAmount: { value: 0 }, uMorphStrength: { value: P.morphStrength },
    uMouse: { value: far }, uMouseRadius: { value: 10 }, uMouseAspect: { value: 3 }, uSuckAmount: { value: 0 }, uSuckStrength: { value: 0 }, uMouseVelocity: { value: new THREE.Vector3() }, uWindStrength: { value: P.windStrength },
    uDamping: { value: P.damping }, uTurbulenceStrength: { value: P.turbulence }, uTurbulenceFrequency: { value: P.turbulenceFreq },
    uFlowFieldFrequency: { value: P.flowFrequency }, uFlowFieldStrength: { value: P.flowStrength }, uFlowFieldInfluence: { value: P.flowInfluence },
    uMovers: { value: movers }, uMoverVel: { value: moverVel }, uOwnFlow: { value: P.ownFlow }, uOwnMorph: { value: P.ownMorph }, uOwnDamping: { value: P.ownDamping }, uOwnWind: { value: P.ownWind } });
  pU.uOwnFollow = { value: P.ownFollow }; pU.uJoinFollow = { value: P.joinFollow };
  const err = gpu.init(); if (err) { console.warn('flowfield: GPGPU non disponibile', err); return; }

  // --- punti
  const uv = new Float32Array(N * 2), rnd = new Float32Array(N);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = y * size + x; uv[2 * i] = (x + 0.5) / size; uv[2 * i + 1] = (y + 0.5) / size; rnd[i] = Math.random(); }
  const geo = new THREE.BufferGeometry(); geo.setDrawRange(0, N);
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));   // le posizioni arrivano dalla texture; three vuole comunque l'attributo
  geo.setAttribute('aParticlesUv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('aSize', new THREE.BufferAttribute(rnd, 1));
  const colorData = new Float32Array(N * 4), owner = new Int8Array(N).fill(-1);
  for (let i = 0; i < N; i++) { colorData[4 * i] = P.cloud[0]; colorData[4 * i + 1] = P.cloud[1]; colorData[4 * i + 2] = P.cloud[2]; colorData[4 * i + 3] = 1; }
  const colorTex = new THREE.DataTexture(colorData, size, size, THREE.RGBAFormat, THREE.FloatType); colorTex.needsUpdate = true;
  const mat = new THREE.ShaderMaterial({
    vertexShader: renderVertex, fragmentShader: renderFragment, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      uSize: { value: 1 }, uPointPx: { value: 2.5 }, uResolution: { value: new THREE.Vector2(W, H) }, uParticlesTexture: { value: null }, uColorTexture: { value: colorTex }, uUsePerParticleColor: { value: 1 },
      uColor: { value: new THREE.Vector3(1, 1, 1) }, uColorShift: { value: new THREE.Vector3(...P.cloud) }, uTime: { value: 0 },
      uOpacityVariance: { value: P.opacityVariance }, uColorVariance: { value: P.colorVariance }, uSizeVariance: { value: P.sizeVariance },
      uFlashIntensity: { value: P.flash }, uDimIntensity: { value: P.dim }, uParticleShape: { value: 0 }, uShapeSoftness: { value: P.shapeSoftness },
      uDofFocus: { value: P.dofFocus }, uDofAperture: { value: P.dofAperture }, uDofMaxBlur: { value: P.dofMaxBlur }, uSaturation: { value: 1 }, uGlobalFade: { value: 1 },
      uMouseWorld: { value: far }, uRevealRadius: { value: 0 }, uRevealSoftness: { value: 0.6 },
    },
  });
  const points = new THREE.Points(geo, mat); points.frustumCulled = false; scene.add(points);

  // --- post: bloom + scia
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), P.bloom, P.bloomRadius, P.bloomThreshold); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const trail = initTrail();
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1); W = innerWidth; H = innerHeight; worldW = worldH * W / H;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H); composer.setPixelRatio(dpr); composer.setSize(W, H);
    camera.aspect = W / H; camera.updateProjectionMatrix(); mat.uniforms.uResolution.value.set(W * dpr, H * dpr); mat.uniforms.uPointPx.value = 2.5 * dpr;   // punti di 2.5 x dpr pixel
  };
  resize(); addEventListener('resize', resize);

  // --- persone -> bersagli
  const lists = Array.from({ length: MAXP }, () => new Int32Array(GW * GH)), lens = new Int32Array(MAXP), shift = new Float32Array(MAXP), want = new Float32Array(MAXP);
  const tcell = new Int32Array(N).fill(-1), cover = new Uint8Array(GW * GH);   // cella-bersaglio stabile di ogni particella + particelle per cella
  const kept = new Uint8Array(N), budget = new Int32Array(MAXP), dbgF = {}; let stealAt = 0, curPc = P.perCell; const free = new Int32Array(N), holesO = Array.from({ length: MAXP }, () => new Int32Array(GW * GH)), nhO = new Int32Array(MAXP);
  const cnt = new Int32Array(MAXP), excess = new Int32Array(MAXP), deficit = new Int32Array(MAXP);
  const prev = Array.from({ length: MAXP }, () => ({ x: 0, y: 0, ok: false })), pcols = Array.from({ length: MAXP }, () => [[1, 1, 1], [1, 1, 1]]);
  let last = performance.now(), t = 0, frame = 0, colorDirty = true;

  function gather(slots) {          // celle della maschera di ogni persona (spazio schermo, 320x180)
    for (let s = 0; s < MAXP; s++) {
      const sl = slots[s]; lens[s] = 0; want[s] = 0;
      if (sl.state === 'free' || sl.f <= 0.02 || !sl.n) continue;
      shift[s] = sl.state === 'exiting' ? sl.cx - sl.cx0 : 0;
      const x0 = Math.max(0, Math.floor(sl.bx0 * GW)), x1 = Math.min(GW - 1, Math.ceil(sl.bx1 * GW)), y0 = Math.max(0, Math.floor(sl.by0 * GH)), y1 = Math.min(GH - 1, Math.ceil(sl.by1 * GH));
      const L = lists[s], dn = sl.dense; let n = 0;
      for (let y = y0; y <= y1; y++) { const r = y * GW; for (let x = x0; x <= x1; x++) if (dn[r + x] > 100) L[n++] = r + x; }
      lens[s] = n; want[s] = n * sl.f;
    }
  }

  // Appartenenza delle particelle alle persone. Regole:
  //  - con almeno una persona TUTTE le particelle appartengono a qualcuno: nello sfondo non ne resta nessuna che vaga
  //    (la nuvola esiste solo in stand-by, senza figure);
  //  - il totale si divide in parti uguali tra le persone presenti: non dipende da braccia alzate o dalla forma, quindi una
  //    particella che fa parte di una figura NON la lascia mai mentre la figura si muove;
  //  - le particelle cambiano proprietario solo quando cambia il NUMERO di persone: una persona nuova "duplica" le figure
  //    esistenti (ognuna cede la sua quota in eccesso, che confluisce nella nuova); se una persona sparisce (dopo che
  //    il tracker l'ha persa per piu' di 2 s) la sua quota va alle altre, o alla nuvola se non resta nessuno;
  //  - una persona recluta le particelle piu' vicine al suo centro (in x), al massimo MAX_MOVE per frame (flusso visibile).
  const MAX_MOVE = 400, joinT = new Float32Array(N);
  const byX = Array.from({ length: N }, (_, i) => i).sort((a, b) => home[3 * a] - home[3 * b]), byXv = Float32Array.from(byX, i => home[3 * i]);
  let pcS = 0;
  function assign(dt, slots) {
    let k = 0, tc = 0; for (let s = 0; s < MAXP; s++) if (lens[s] > 0) { k++; tc += lens[s]; }
    const pcT = k ? N / tc : 0; pcS = pcS > 0 && pcT > 0 ? pcS + (pcT - pcS) * (1 - Math.exp(-dt / 0.4)) : pcT;   // particelle per cella (filtrate: niente scatti quando la sagoma cambia)
    curPc = Math.max(1, pcS);
    cnt.fill(0); for (let i = 0; i < N; i++) if (owner[i] >= 0) cnt[owner[i]]++;
    const share = k ? Math.ceil(N / k) : 0, tol = Math.max(60, share * 0.03);
    for (let s = 0; s < MAXP; s++) {
      if (!lens[s]) { excess[s] = cnt[s]; deficit[s] = 0; continue; }
      excess[s] = cnt[s] > share + tol ? cnt[s] - share : 0;      // cede solo se qualcun altro ne ha bisogno (cambio del numero di persone)
      deficit[s] = cnt[s] < share ? share - cnt[s] : 0;           // chi e' sotto quota prende subito (nessuna particella resta libera)
    }
    let moved = 0;
    for (let i = 0; i < N; i++) { const o = owner[i]; if (o >= 0 && excess[o] > 0 && (moved < MAX_MOVE || !lens[o])) { owner[i] = -1; tcell[i] = -1; excess[o]--; colorDirty = true; moved++; } }
    for (let sp = 0; sp < MAXP; sp++) {
      let need = Math.min(deficit[sp], MAX_MOVE); if (need <= 0) continue;
      const cx = slots[sp].cx - 0.5;
      let lo = 0, hi = N; while (lo < hi) { const m = (lo + hi) >> 1; if (byXv[m] < cx) lo = m + 1; else hi = m; }
      let l = lo - 1, r = lo;                                // due puntatori che si allargano dal centro della persona
      while (need > 0 && (l >= 0 || r < N)) {
        const takeL = l >= 0 && (r >= N || cx - byXv[l] <= byXv[r] - cx), i = takeL ? byX[l--] : byX[r++];
        if (owner[i] >= 0) continue;
        owner[i] = sp; tcell[i] = -1; joinT[i] = 1.2; need--; colorDirty = true;
      }
    }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const gfx = canvas.style.visibility !== 'hidden';      // tasto G (debug): grafica spenta
    if (!gfx) return;
    const cfg = app.cfg, slots = app.tracker.slots, L = app.audio?.started ? app.audio.levels : null, k = cfg.audioReact ?? 1;
    gather(slots); assign(dt, slots);

    // bersagli: persona -> cella della sua maschera; nuvola -> posizione di riposo a tutto schermo.
    // Ogni particella TIENE la sua cella finche' questa e' dentro la maschera e non e' sovraffollata: la sagoma sta ferma e
    // si muove solo con il corpo. Le particelle "liberate" (cella uscita dalla maschera, es. il braccio che si e' spostato,
    // o cella oltre il tetto) vanno nei BUCHI: celle della maschera scoperte (poche particelle). Cosi' gli arti che si muovono
    // richiamano subito le particelle, con il ritardo naturale della molla del velocity shader.
    const cw = worldW / GW, ch = worldH / GH, tgtPc = Math.max(1, Math.round(curPc)), cap = tgtPc + 1;
    const holeBelow = Math.max(1, Math.ceil(curPc * 0.5)), fillTo = Math.max(1, Math.round(curPc * 0.8));   // isteresi: buco se < holeBelow, si riempie fino a fillTo
    cover.fill(0); kept.fill(0); let nFree = 0;
    for (let i = 0; i < N; i++) if (joinT[i] > 0) joinT[i] -= dt;
    const put = (i, o, c) => {
      const gx = c % GW, gy = (c / GW) | 0;
      bd[4 * i] = ((gx + 0.5) / GW - 0.5 + shift[o]) * worldW + jx[i] * cw; bd[4 * i + 1] = (0.5 - (gy + 0.5) / GH) * worldH + jy[i] * ch; bd[4 * i + 2] = jz[i] * P.bodyDepth; bd[4 * i + 3] = joinT[i] > 0 ? 0.6 : 1;   // 0.6 = sta entrando: raggiunge la sagoma piu' lentamente (flusso visibile)
    };
    for (let i = 0; i < N; i++) {
      const o = owner[i];
      if (o >= 0 && lens[o] > 0) {
        const c = tcell[i];
        if (c >= 0 && slots[o].dense[c] > 60 && cover[c] < cap) { cover[c]++; kept[i] = 1; put(i, o, c); }
        else free[nFree++] = i;
      } else { tcell[i] = -1; bd[4 * i] = home[3 * i] * worldW * 1.08; bd[4 * i + 1] = home[3 * i + 1] * worldH * 1.08; bd[4 * i + 2] = home[3 * i + 2]; bd[4 * i + 3] = 0; }
    }
    // buchi di ogni persona = celle della maschera scoperte (arto appena spostato/alzato). Se non bastano le particelle
    // liberate, se ne prendono un po' ogni frame (4% del fabbisogno) dalle celle piu' affollate: il braccio si riempie in ~1 s
    let deficit = 0;
    for (let s = 0; s < MAXP; s++) {
      const Ls = lists[s], H = holesO[s]; let nh = 0, d = 0;
      for (let j = 0, n = lens[s]; j < n; j++) { const c = cover[Ls[j]]; if (c < holeBelow) { H[nh++] = Ls[j]; d += fillTo - c; } }
      nhO[s] = nh; budget[s] = Math.ceil(d * 0.04); deficit += d;
    }
    if (deficit > nFree) {
      for (let q = 0, i = stealAt; q < N; q++, i = i + 1 === N ? 0 : i + 1) {
        const o = owner[i]; if (o < 0 || !kept[i] || budget[o] <= 0) continue;
        const c = tcell[i]; if (cover[c] > curPc) { cover[c]--; kept[i] = 0; free[nFree++] = i; budget[o]--; }
      }
      stealAt = (stealAt + 4099) % N;
    }
    for (let q = 0; q < nFree; q++) {
      const i = free[q], o = owner[i]; let c;
      if (nhO[o] > 0) {
        const H = holesO[o], r = (Math.random() * nhO[o]) | 0; c = H[r]; cover[c]++;
        if (cover[c] >= fillTo) H[r] = H[--nhO[o]];
      } else {                                               // nessun buco: cella meno coperta tra alcune casuali
        const Ls = lists[o], n = lens[o]; c = Ls[(Math.random() * n) | 0];
        for (let k = 1; k < 3; k++) { const x = Ls[(Math.random() * n) | 0]; if (cover[x] < cover[c]) c = x; }
        cover[c]++;
      }
      tcell[i] = c; put(i, o, c);
    }
    dbgF.nFree = nFree; dbgF.cap = cap; dbgF.tgtPc = tgtPc; dbgF.curPc = curPc;
    base.needsUpdate = true;

    // colori per persona (slot -> palette della config); la nuvola resta grigia
    if (colorDirty || (frame % 120) === 0) {
      for (let s = 0; s < MAXP; s++) pcols[s] = personColors(cfg.colors[s % cfg.colors.length]);
      for (let i = 0; i < N; i++) {
        const o = owner[i], c = o >= 0 ? pcols[o][jy[i] < -0.28 ? 1 : 0] : P.cloud;
        colorData[4 * i] = c[0]; colorData[4 * i + 1] = c[1]; colorData[4 * i + 2] = c[2];
      }
      colorTex.needsUpdate = true; colorDirty = false;
    }

    // movimento delle persone -> vento sulle particelle vicine
    for (let s = 0; s < MAXP; s++) {
      const sl = slots[s], m = movers[s], v = moverVel[s], p = prev[s];
      const on = lens[s] > 0 && (sl.state === 'active' || sl.state === 'exiting');
      if (!on) { m.w = 0; p.ok = false; v.set(0, 0, 0); continue; }
      const x = (sl.cx - 0.5) * worldW, y = (0.5 - sl.cy) * worldH;
      if (p.ok) { const a = 1 - Math.exp(-dt / 0.12); v.x += ((x - p.x) / Math.max(dt, 1e-3) - v.x) * a; v.y += ((y - p.y) / Math.max(dt, 1e-3) - v.y) * a; }
      p.x = x; p.y = y; p.ok = true; v.z = 0;
      m.set(x, y, Math.max(2.5, sl.h * worldH * 0.75), 1);
    }

    // musica -> grafica
    const bass = L ? L.bass * k : 0, drums = L ? L.drums * k : 0, guitar = L ? L.guitar * k : 0, synth = L ? L.synth * k : 0;
    mat.uniforms.uSize.value = 1 + 0.35 * drums;
    vU.uFlowFieldStrength.value = P.flowStrength * (1 + 0.5 * guitar);
    bloom.strength = P.bloom + 0.35 * bass + 0.25 * synth;

    t += dt;
    pU.uTime.value = vU.uTime.value = t; pU.uDeltaTime.value = vU.uDeltaTime.value = dt;
    gpu.compute();
    mat.uniforms.uParticlesTexture.value = gpu.getCurrentRenderTarget(pv).texture; mat.uniforms.uTime.value = t;
    trail.renderTrail(renderer, composer, true);
    frame++;
  }
  requestAnimationFrame(loop);
  app.flow = { dbg: dbgF, P, owner, renderer, gpu, pv, bd, N };
}

(function wait() { if (window.app?.tracker) start(); else requestAnimationFrame(wait); })();
