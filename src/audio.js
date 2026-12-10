import { initStrudel, evaluate, samples, getAudioContext, getSuperdoughAudioController, initAudio } from '@strudel/web/web.mjs'; // sorgente non pre-impacchettato: condivide una sola istanza di core/superdough con soundfonts
import { registerSoundfonts } from '@strudel/soundfonts';
import song from './song.strudel.js?raw';

// Musica dell'installazione: 1 persona → 1° strumento, 2 → anche il 2°, ecc.
// Il brano parte una volta sola e non si ferma mai: gli strumenti "spenti" girano a volume 0
// (così rientrano sempre a tempo) e se ne alza/abbassa il volume con un fade a livello Web Audio.

const ORDER = ['bass', 'keys', 'drums', 'guitar', 'synth'];
const ORBIT = { bass: 1, keys: 2, drums: 3, guitar: 4, synth: 5 }; // stessi numeri di .orbit(n) in song.strudel.js
const FADE_IN_MS = 1000; // fade-in di uno strumento che entra
const FADE_OUT_MS = 400; // fade-out di uno strumento che esce (parte subito, non aspetta la fine della nota)
const DS = 'https://raw.githubusercontent.com/felixroos/dough-samples/main';

let ready = false, starting = null, people = 0;
const on = Object.fromEntries(ORDER.map(k => [k, false]));

const orbitGain = k => getSuperdoughAudioController().getOrbit(ORBIT[k], [0, 1]).output.gain;

function fadeTo(k, level) {
  const g = orbitGain(k), now = getAudioContext().currentTime;
  const dur = (level > g.value ? FADE_IN_MS : FADE_OUT_MS) / 1000;
  g.cancelScheduledValues(now);
  g.setValueAtTime(g.value, now);
  g.linearRampToValueAtTime(level, now + dur);
}

function apply() {
  ORDER.forEach((k, i) => {
    const want = i < people;
    if (on[k] !== want) { on[k] = want; fadeTo(k, want ? 1 : 0); }
  });
}

// Quante persone ci sono ora. Si può chiamare in qualsiasi momento: se l'audio non è ancora partito
// il valore viene ricordato e applicato appena parte.
export function setPeople(n) {
  people = Math.max(0, Math.min(ORDER.length, n | 0));
  if (ready) apply();
}

export const audioReady = () => ready;

// Da chiamare dentro un gesto dell'utente (tasto, click, fullscreen): il browser non fa partire l'audio da solo.
export function startAudio() {
  if (!starting) starting = (async () => {
    // Contesto audio nuovo e passato esplicitamente: con superdough 1.4 il default viene chiuso da setAudioContext()
    await initStrudel({
      audioContext: new AudioContext(),
      prebake: async () => {
        await Promise.all([
          registerSoundfonts(),                       // gm_epiano1, gm_electric_guitar_clean
          samples(`${DS}/tidal-drum-machines.json`),  // RolandTR909
        ]);
      },
    });
    const ac = getAudioContext();
    if (ac.state === 'suspended') await ac.resume();
    await initAudio();                                // carica gli AudioWorklet di superdough sul contesto appena creato
    for (const k of ORDER) orbitGain(k).value = 0;    // crea gli orbit già muti: nessun lampo a volume pieno
    await evaluate(song);                             // parte subito con tutti gli strumenti a volume 0
    ready = true;
    apply();                                          // chi è già nell'inquadratura entra subito
  })().catch(e => { starting = null; throw e; });
  return starting;
}
