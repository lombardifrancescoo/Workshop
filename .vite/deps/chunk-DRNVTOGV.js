import {
  Bp,
  al,
  dist_exports
} from "./chunk-U3LU4C2M.js";
import {
  $,
  H,
  Nt,
  S,
  __publicField,
  a,
  ae,
  f,
  ge,
  he,
  q,
  st
} from "./chunk-AU2CSTRE.js";

// node_modules/nanostores/clean-stores/index.js
var clean = Symbol("clean");

// node_modules/nanostores/atom/index.js
var listenerQueue = [];
var lqIndex = 0;
var QUEUE_ITEMS_PER_LISTENER = 4;
var epoch = 0;
var atom = (initialValue) => {
  let listeners = [];
  let $atom = {
    get() {
      if (!$atom.lc) {
        $atom.listen(() => {
        })();
      }
      return $atom.value;
    },
    lc: 0,
    listen(listener) {
      $atom.lc = listeners.push(listener);
      return () => {
        for (let i = lqIndex + QUEUE_ITEMS_PER_LISTENER; i < listenerQueue.length; ) {
          if (listenerQueue[i] === listener) {
            listenerQueue.splice(i, QUEUE_ITEMS_PER_LISTENER);
          } else {
            i += QUEUE_ITEMS_PER_LISTENER;
          }
        }
        let index = listeners.indexOf(listener);
        if (~index) {
          listeners.splice(index, 1);
          if (!--$atom.lc) $atom.off();
        }
      };
    },
    notify(oldValue, changedKey) {
      epoch++;
      let runListenerQueue = !listenerQueue.length;
      for (let listener of listeners) {
        listenerQueue.push(
          listener,
          $atom.value,
          oldValue,
          changedKey
        );
      }
      if (runListenerQueue) {
        for (lqIndex = 0; lqIndex < listenerQueue.length; lqIndex += QUEUE_ITEMS_PER_LISTENER) {
          listenerQueue[lqIndex](
            listenerQueue[lqIndex + 1],
            listenerQueue[lqIndex + 2],
            listenerQueue[lqIndex + 3]
          );
        }
        listenerQueue.length = 0;
      }
    },
    /* It will be called on last listener unsubscribing.
       We will redefine it in onMount and onStop. */
    off() {
    },
    set(newValue) {
      let oldValue = $atom.value;
      if (oldValue !== newValue) {
        $atom.value = newValue;
        $atom.notify(oldValue);
      }
    },
    subscribe(listener) {
      let unbind = $atom.listen(listener);
      listener($atom.value);
      return unbind;
    },
    value: initialValue
  };
  if (true) {
    $atom[clean] = () => {
      listeners = [];
      $atom.lc = 0;
      $atom.off();
    };
  }
  return $atom;
};

// node_modules/nanostores/map/index.js
var map = (initial = {}) => {
  let $map = atom(initial);
  $map.setKey = function(key, value) {
    let oldMap = $map.value;
    if (typeof value === "undefined" && key in $map.value) {
      $map.value = { ...$map.value };
      delete $map.value[key];
      $map.notify(oldMap, key);
    } else if ($map.value[key] !== value) {
      $map.value = {
        ...$map.value,
        [key]: value
      };
      $map.notify(oldMap, key);
    }
  };
  return $map;
};

// node_modules/superdough/dist/index.mjs
if (typeof DelayNode < "u") {
  class e extends DelayNode {
    constructor(n, o, a2, s) {
      return super(n), o = Math.abs(o), this.delayTime.value = a2, this.feedbackGain = n.createGain(), this.feedbackGain.gain.value = Math.min(Math.abs(s), 0.995), this.feedback = this.feedbackGain.gain, this.delayGain = n.createGain(), this.delayGain.gain.value = o, this.connect(this.feedbackGain), this.connect(this.delayGain), this.feedbackGain.connect(this), this.connect = (c) => this.delayGain.connect(c), this;
    }
    start(n) {
      this.delayGain.gain.setValueAtTime(this.delayGain.gain.value, n + this.delayTime.value);
    }
  }
  BaseAudioContext.prototype.createFeedbackDelay = function(t, n, o) {
    return new e(this, t, n, o);
  };
}
var Ye = /* @__PURE__ */ new Map();
var ft = Symbol("nodePoolKey");
var fn = (e) => !!e[ft];
var yn = () => {
  for (const e of Ye)
    for (const t of e)
      t instanceof AudioNode && R(t);
  Ye.clear();
};
var It = (e) => {
  var _a;
  return ((_a = e.context) == null ? void 0 : _a.currentTime) ?? 0;
};
var Xn = (e) => {
  var _a;
  const t = /* @__PURE__ */ new Set();
  (_a = e.parameters) == null ? void 0 : _a.forEach((a2) => t.add(a2));
  const n = /* @__PURE__ */ new Set();
  let o = e;
  for (; o !== Object.prototype; ) {
    for (const a2 of Object.getOwnPropertyNames(o)) {
      if (n.has(a2)) continue;
      n.add(a2);
      const s = e[a2];
      s instanceof AudioParam && t.add(s);
    }
    o = Object.getPrototypeOf(o);
  }
  return t;
};
var yt = (e) => {
  if (e.disconnect(), e instanceof AudioScheduledSourceNode)
    return;
  const t = e[ft];
  if (t == null) return;
  const n = It(e);
  Xn(e).forEach((a2) => a2.cancelScheduledValues(n));
  const o = Ye.get(t) ?? [];
  o.push(new WeakRef(e)), Ye.set(t, o);
};
var Gn = (e) => {
  var _a;
  if (!(e instanceof AudioWorkletNode)) return true;
  const t = It(e), n = ((_a = e == null ? void 0 : e.parameters) == null ? void 0 : _a.get("end").value) ?? 0;
  return t < n + 0.45;
};
var Ce = (e, t) => {
  var _a;
  const n = Ye.get(e) ?? [];
  let o, a2 = false;
  for (; n.length; )
    if (o = (_a = n.pop()) == null ? void 0 : _a.deref(), o != null && Gn(o)) {
      a2 = true;
      break;
    }
  return a2 || (o = t()), o[ft] = e, o;
};
function Vn(e, t, n, o) {
  return t + (e - t) * Math.exp(-n * o);
}
var Wn = class {
  constructor(t) {
    __publicField(this, "p");
    // smoothed clock offset
    __publicField(this, "lastTime");
    __publicField(this, "audioContext");
    this.audioContext = t;
  }
  // delta between audio and performance time in ms
  getOffset() {
    const { contextTime: t, performanceTime: n } = this.audioContext.getOutputTimestamp();
    if (!t || !n)
      return;
    const o = n - t * 1e3, a2 = n - (this.lastTime ?? n), s = o - this.p;
    return Math.abs(s) > 20 ? (console.log(`[ClockBridge] snap with ${(s / 1e3).toFixed(2)}s deprivation`), this.p = o) : this.p = Vn(this.p ?? o, o, 1e-4, a2), this.lastTime = n, this.p;
  }
  getPerformanceTime(t) {
    const n = this.getOffset();
    return t * 1e3 + n;
  }
  getAudioContextTime(t) {
    const n = this.getOffset();
    return (t - n) / 1e3;
  }
};
var me;
var lt;
var xn = () => Mn(new AudioContext());
var Mn = (e) => (yn(), me && me.state !== "closed" && me.close(), me = e, lt = new Wn(me), me);
var g = () => me || xn();
function qo() {
  return lt || g(), lt;
}
function _o() {
  return g().currentTime;
}
var Jt = (e) => console.log(e);
function it(e, t = "superdough") {
  console.error(e), Q(`[${t}] error: ${e.message}`);
}
var Q = (...e) => Jt(...e);
var $o = (e) => {
  Jt = e;
};
var ot = {};
function vt(e, t) {
  const n = g();
  if (ot[e])
    return ot[e];
  const o = 2 * n.sampleRate, a2 = n.createBuffer(1, o, n.sampleRate), s = a2.getChannelData(0);
  let c = 0, d, l, i, u, r, m, p;
  d = l = i = u = r = m = p = 0;
  for (let h = 0; h < o; h++)
    if (e === "white")
      s[h] = Math.random() * 2 - 1;
    else if (e === "brown") {
      let b = Math.random() * 2 - 1;
      s[h] = (c + 0.02 * b) / 1.02, c = s[h];
    } else if (e === "pink") {
      let b = Math.random() * 2 - 1;
      d = 0.99886 * d + b * 0.0555179, l = 0.99332 * l + b * 0.0750759, i = 0.969 * i + b * 0.153852, u = 0.8665 * u + b * 0.3104856, r = 0.55 * r + b * 0.5329522, m = -0.7616 * m - b * 0.016898, s[h] = d + l + i + u + r + m + p + b * 0.5362, s[h] *= 0.11, p = b * 0.115926;
    } else if (e === "crackle") {
      const b = t * 0.01;
      Math.random() < b ? s[h] = Math.random() * 2 - 1 : s[h] = 0;
    }
  return e !== "crackle" && (ot[e] = a2), a2;
}
function rt(e = "white", t, n = 0.02) {
  const a2 = g().createBufferSource();
  return a2.buffer = vt(e, n), a2.loop = true, a2.start(t), {
    node: a2,
    stop: (s) => a2.stop(s)
  };
}
function gn(e, t, n) {
  const o = rt("pink", n), a2 = Hn(e, o.node, t);
  return ce(o.node, () => {
    R(o.node);
  }), {
    node: a2.node,
    stop: (s) => o == null ? void 0 : o.stop(s),
    teardown: a2.teardown
  };
}
var Ln = (e) => {
  var _a;
  if (typeof e != "string")
    return [];
  const [t, n = "", o] = ((_a = e.match(/^([a-gA-G])([#bsf]*)(-?[0-9]*)$/)) == null ? void 0 : _a.slice(1)) || [];
  return t ? [t, n, o ? Number(o) : void 0] : [];
};
var Rn = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
var Tn = { "#": 1, b: -1, s: 1, f: -1 };
var Kn = (e) => (e == null ? void 0 : e.split("").reduce((t, n) => t + Tn[n], 0)) || 0;
var De = (e, t = 3) => {
  const [n, o, a2 = t] = Ln(e);
  if (!n)
    throw new Error('not a note: "' + e + '"');
  const s = Rn[n.toLowerCase()], c = Kn(o);
  return (Number(a2) + 1) * 12 + s + c;
};
var Ut = (e) => Math.pow(2, (e - 69) / 12) * 440;
var de = (e, t, n) => Math.min(Math.max(e, t), n);
var zn = (e) => 12 * Math.log(e / 440) / Math.LN2 + 69;
var Sn = (e, t) => {
  if (typeof e != "object")
    throw new Error("valueToMidi: expected object value");
  let { freq: n, note: o } = e;
  return typeof n == "number" ? zn(n) : typeof o == "string" ? De(o) : typeof o == "number" ? o : t;
};
function ue(e, t = 0, n) {
  return isNaN(Number(e)) ? (!n && Q(`"${e}" is not a number, falling back to ${t}`, "warning"), t) : e;
}
var jt = (e, t) => (e % t + t) % t;
var Tt = (e, t) => jt(Math.round(ue(e, 0)), t);
function Kt(e, t) {
  return e / t;
}
function Qt(e, t) {
  const { s: n, n: o = 0 } = e;
  let a2 = Sn(e, 36), s = a2 - 36, c, d = 0;
  if (Array.isArray(t))
    d = Tt(o, t.length), c = t[d];
  else {
    const i = (r) => De(r) - a2, u = Object.keys(t).filter((r) => !r.startsWith("_")).reduce(
      (r, m, p) => !r || Math.abs(i(m)) < Math.abs(i(r)) ? m : r,
      null
    );
    s = -i(u), d = Tt(o, t[u].length), c = t[u][d];
  }
  const l = `${n}:${d}`;
  return { transpose: s, url: c, index: d, midi: a2, label: l };
}
var st2 = (e, t) => Object.fromEntries(Object.entries(t).map(([n, o]) => [n, e[o]]));
var Bt = (e) => {
  try {
    return new URL(".", new URL(e)).href.replace(/\/$/, "");
  } catch {
    return e.split("/").slice(0, -1).join("/");
  }
};
var Et = ["pink", "white", "brown", "crackle"];
function F(e, t = g()) {
  const n = t.createGain();
  return n.gain.value = e, n;
}
var ze;
var je;
function es() {
  ze && je === g() || (je = g(), ze = new ConstantSourceNode(je), ze.offset.value = 1e-7, ze.connect(je.destination), ze.start());
}
function Be(e, t, n) {
  const o = F(n);
  return e.connect(o), o.connect(t), o;
}
var zt = (e, t, n, o) => o - n === 0 ? 0 : (t - e) / (o - n);
function A(e, t, n, o) {
  const a2 = new AudioWorkletNode(e, t, o);
  return Object.entries(n).forEach(([s, c]) => {
    c !== void 0 && (a2.parameters.get(s).value = c);
  }), a2;
}
var _ = (e, t, n, o, a2, s, c, d, l, i = "exponential") => {
  t = ue(t), n = ue(n), o = ue(o), a2 = ue(a2);
  const u = i === "exponential" ? "exponentialRampToValueAtTime" : "linearRampToValueAtTime";
  i === "exponential" && (s = s === 0 ? 1e-3 : s, c = c === 0 ? 1e-3 : c);
  const r = c - s, m = s + o * r, p = l - d, h = (b) => {
    let f2;
    return t > b ? f2 = b * zt(s, c, 0, t) + s : f2 = (b - t) * zt(c, m, 0, n) + c, i === "exponential" && (f2 = f2 || 1e-3), f2;
  };
  e.setValueAtTime(s, d), t > p ? e[u](h(p), l) : t + n > p ? (e[u](h(t), d + t), e[u](h(p), l)) : (e[u](h(t), d + t), e[u](h(t + n), d + t + n), e.setValueAtTime(m, l)), e[u](s, l + a2);
};
function wn(e) {
  return typeof e == "number" ? e % 5 : { tri: 0, triangle: 0, sine: 1, ramp: 2, saw: 3, square: 4 }[e] ?? 0;
}
function Nn(e, t = {}) {
  return A(e, "envelope-processor", t);
}
function Pe(e, t = {}) {
  const {
    shape: n = 0,
    begin: o = 0,
    end: a2 = 0,
    time: s,
    depth: c = 1,
    dcoffset: d = -0.5,
    frequency: l = 1,
    skew: i = 0.5,
    phaseoffset: u = 0,
    curve: r = 1,
    min: m,
    max: p,
    ...h
  } = t, b = {
    begin: o,
    end: a2,
    time: s ?? o,
    depth: c,
    dcoffset: d,
    frequency: l,
    skew: i,
    phaseoffset: u,
    curve: r,
    shape: wn(n),
    min: m ?? d * c,
    max: p ?? d * c + c,
    ...h
  };
  return A(e, "lfo-processor", b);
}
function Yn(e, t, n, o, a2, s) {
  const c = Ce("compressor", () => new DynamicsCompressorNode(e, {}));
  return Object.entries({
    threshold: t ?? -3,
    ratio: n ?? 10,
    knee: o ?? 10,
    attack: a2 ?? 5e-3,
    release: s ?? 0.05
  }).forEach(([l, i]) => {
    c[l].value = i;
  }), c;
}
var $2 = (e, t = "linear", n) => {
  const [c, d, l, i] = e;
  if (c == null && d == null && l == null && i == null)
    return n ?? [1e-3, 1e-3, 1, 0.01];
  const u = l ?? (c != null && d == null || c == null && d == null ? 1 : 1e-3);
  return [Math.max(c ?? 0, 1e-3), Math.max(d ?? 0, 1e-3), Math.min(u, 1), Math.max(i ?? 0, 0.01)];
};
function Dt(e, t, n, o, a2) {
  let { defaultDepth: s = 1, depth: c, dcoffset: d, ...l } = a2;
  c == null && (c = Object.values(l).some((r) => r != null) ? s : 0);
  let i;
  return c && (i = Pe(e, {
    begin: n,
    end: o,
    depth: c,
    dcoffset: d,
    ...l
  }), i.connect(t)), i;
}
function St(e, t, n, o, a2, s) {
  let { amount: c, offset: d, defaultAmount: l = 1, curve: i = "linear", values: u, holdEnd: r, defaultValues: m } = a2;
  c == null && (c = u.some((y2) => y2 != null) ? l : 0);
  const p = d ?? 0, h = c + p;
  if (Math.abs(h - p)) {
    const [W3, y2, X2, G2] = $2(u, i, m);
    _(t, W3, y2, X2, G2, p, h, n, r, i);
  }
  return Dt(e, t, n, o, s);
}
function Fn(e, t, n, o, a2, s) {
  let {
    frequency: c,
    anchor: d,
    env: l,
    type: i,
    model: u,
    q: r = 1,
    drive: m = 0.69,
    depth: p,
    depthfrequency: h,
    dcoffset: b = -0.5,
    skew: f2,
    shape: W3,
    rate: y2,
    sync: X2
  } = o, G2, V2;
  u === "ladder" && i === "lowpass" ? (V2 = A(e, "ladder-processor", { frequency: c, q: r, drive: m }), G2 = V2.parameters.get("frequency")) : (V2 = Ce("filter", () => e.createBiquadFilter()), V2.type = i, Object.entries({ Q: r, frequency: c }).forEach(([k, N2]) => {
    V2[k].value = N2;
  }), G2 = V2.frequency);
  const T = [o.attack, o.decay, o.sustain, o.release], [H3, C2, S2, w2] = $2(T, "exponential", [5e-3, 0.14, 0, 0.1]);
  if ([...T, l].some((U) => U !== void 0)) {
    l = ue(l, 1, true), d = ue(d, 0, true);
    const U = Math.abs(l), k = U * d;
    let N2 = de(2 ** -k * c, 0, 2e4), D3 = de(2 ** (U - k) * c, 0, 2e4);
    l < 0 && ([N2, D3] = [D3, N2]), _(G2, H3, C2, S2, w2, N2, D3, t, n, "exponential");
  }
  X2 != null && (y2 = a2 * X2);
  const z2 = [p, h, f2, W3, y2].some((U) => U !== void 0);
  let v;
  if (z2) {
    p = p ?? 1;
    const U = s / a2, N2 = {
      depth: h ?? (p ?? 1) * c,
      dcoffset: b,
      skew: f2,
      shape: W3,
      frequency: y2 ?? a2,
      min: -c + 30,
      max: 2e4 - c,
      time: U,
      curve: 1
    };
    v = Dt(e, G2, t, n, N2);
  }
  return { filter: V2, lfo: v };
}
var wt = (e) => e < 0.5 ? 1 : 1 - (e - 0.5) / 0.5;
function Hn(e, t, n = 0) {
  const o = g();
  if (!n)
    return e;
  let a2 = o.createGain(), s = o.createGain();
  e.connect(a2), t.connect(s), a2.gain.value = wt(n), s.gain.value = wt(1 - n);
  let c = o.createGain();
  return a2.connect(c), s.connect(c), {
    node: c,
    teardown: () => {
      R(a2), R(s), e.disconnect(a2), t.disconnect(s);
    }
  };
}
var Cn = ["linear", "exponential"];
function Fe(e, t, n, o) {
  if ((t.pattack ?? t.pdecay ?? t.psustain ?? t.prelease ?? t.penv) === void 0)
    return;
  const s = ue(t.penv, 1, true), c = Cn[t.pcurve ?? 0];
  let [d, l, i, u] = $2(
    [t.pattack, t.pdecay, t.psustain, t.prelease],
    c,
    [0.2, 1e-3, 1, 1e-3]
  ), r = t.panchor ?? i;
  const m = s * 100, p = 0 - m * r, h = m - m * r;
  _(e, d, l, i, u, p, h, n, o, c);
}
function He(e, t, n) {
  const { vibmod: o = 0.5, vib: a2 } = t;
  let s;
  if (a2 > 0) {
    s = g().createOscillator(), s.frequency.value = a2;
    const c = g().createGain();
    return c.gain.value = o * 100, s.connect(c), c.connect(e), ce(s, () => {
      R(c), R(s);
    }), s.start(n), { stop: (d) => s.stop(d), nodes: { vib: [s], vib_gain: [c] } };
  }
}
function ts(e, t, n = g()) {
  const o = n.currentTime;
  pe(n, e, o, t);
}
function pe(e, t, n, o) {
  const a2 = new ConstantSourceNode(e), s = F(0, e);
  return s.connect(e.destination), a2.connect(s), ce(a2, () => {
    R(s), R(a2), t();
  }), a2.start(n), a2.stop(o), a2;
}
var Pn = (e, t = "sine") => {
  const n = g();
  let o;
  return Et.includes(t) ? (o = n.createBufferSource(), o.buffer = vt(t, 2), o.loop = true) : (o = n.createOscillator(), o.type = t, o.frequency.value = e), o.start(), o;
};
var kn = (e, t, n = "sine") => {
  const a2 = e.value * t;
  return { osc: Pn(a2, n), freq: a2 };
};
function Ee(e, t, n) {
  const o = g(), a2 = [], s = {}, c = {};
  for (let d = 1; d <= 8; d++)
    for (let l = 0; l <= 8; l++) {
      let i;
      d === l + 1 ? i = `fmi${d === 1 ? "" : d}` : i = `fmi${d}${l}`;
      const u = t[i] ?? (d === l + 1 ? t[`fmi${d}${l}`] : void 0);
      if (!u) continue;
      let r = [];
      for (let [m, p] of [
        [true, d],
        // source
        [false, l]
        // target
      ]) {
        if (p === 0) {
          r.push(e);
          continue;
        }
        if (!s[p]) {
          const V2 = p === 1 ? "" : p, { osc: T, freq: H3 } = kn(e, t[`fmh${V2}`] ?? 1, t[`fmwave${V2}`] ?? "sine");
          a2.push(T);
          const C2 = [T], S2 = ["attack", "decay", "sustain", "release"].map((P) => t[`fm${P}${V2}`]);
          let w2 = T;
          if (S2.some((P) => P !== void 0)) {
            const P = o.createGain(), [z2, v, U, k] = $2(S2), N2 = n + t.duration, D3 = t[`fmenv${V2}`] ?? "exp";
            _(
              P.gain,
              z2,
              v,
              U,
              k,
              0,
              1,
              n,
              N2,
              D3 === "exp" ? "exponential" : "linear"
            ), C2.push(P), w2 = T.connect(P);
          }
          s[p] = { input: T.frequency, output: w2, freq: H3, osc: T, toCleanup: C2 }, c[`fm_${p}`] = [T];
        }
        const { input: h, output: b, freq: f2, osc: W3, toCleanup: y2 } = s[p], X2 = F(u), G2 = F(f2);
        r.push(m ? b.connect(X2).connect(G2) : h), Dn(W3, [...y2, X2, G2]), c[`fm_${p}_gain`] = [X2];
      }
      if (!r[1]) {
        Q(
          `[superdough] control ${i} failed to connect FM ${d} to target ${l} due to missing frequency parameter (likely because fm${l} is noise)`,
          "warning"
        );
        continue;
      }
      r[0].connect(r[1]);
    }
  return {
    nodes: c,
    stop: (d) => a2.forEach((l) => l == null ? void 0 : l.stop(d))
  };
}
var Ot = (e) => e / (1 + e);
var In = (e, t) => (e % t + t) % t;
var Jn = (e, t) => (1 + t) * e / (1 + t * Math.abs(e));
var Me = (e, t) => Math.tanh(e * (1 + t));
var vn = (e, t) => de((1 + t) * e, -1, 1);
var At = (e, t) => {
  let n = (1 + 0.5 * t) * e;
  const o = In(n + 1, 4);
  return 1 - Math.abs(o - 2);
};
var Un = (e, t) => Math.sin(Math.PI / 2 * At(e, t));
var jn = (e, t) => {
  const n = Ot(Math.log1p(t)), o = (e - n / 3 * e * e * e) / (1 - n / 3);
  return Me(o, t);
};
var qt = (e, t, n = false) => {
  const o = 1 + 2 * t, s = 0.07 * Ot(Math.log1p(t)), c = Me(e + s, 2 * t), d = Me(n ? s : -e + s, 2 * t), l = c - d, i = 1 / Math.cosh(o * s), u = i * i, r = Math.max(1e-8, (n ? 1 : 2) * o * u);
  return Me(l / r, t);
};
var Qn = (e, t) => qt(e, t, true);
var Bn = (e, t) => {
  const n = 10 * Math.log1p(t);
  let o = 1, a2 = e, s, c = 0;
  for (let d = 1; d < 64; d++) {
    if (d < 2) {
      c += d == 0 ? o : a2;
      continue;
    }
    s = 2 * e * o - a2, a2 = o, o = s, d % 2 === 0 && (c += Math.min(1.3 * n / d, 2) * s);
  }
  return Me(c, n / 20);
};
var _t = {
  scurve: Jn,
  soft: Me,
  hard: vn,
  cubic: jn,
  diode: qt,
  asym: Qn,
  fold: At,
  sinefold: Un,
  chebyshev: Bn
};
var Se = Object.freeze(Object.keys(_t));
var ns = (e) => {
  let t = e;
  typeof e == "string" && (t = Se.indexOf(e), t === -1 && (Q(`[superdough] Could not find waveshaping algorithm ${e}.
        Available options are ${Se.join(", ")}.
        Defaulting to ${Se[0]}.`), t = 0));
  const n = Se[t % Se.length];
  return _t[n];
};
var En = (e, t, n) => A(g(), "distort-processor", { distort: e, postgain: t }, { processorOptions: { algorithm: n } });
var fe = (e, t = 36) => {
  let { note: n, freq: o, octave: a2 = 0 } = e;
  return n = n || t, typeof n == "string" && (n = De(n)), !o && typeof n == "number" && (o = Ut(n)), o *= Math.pow(2, a2), Number(o);
};
var ce = (e, t) => {
  const n = t;
  e.onended = function() {
    n && n(), this.onended = null;
  };
};
var R = (e) => {
  var _a;
  if (e != null) {
    if (!(e instanceof AudioNode))
      throw new Error("releaseAudioNode can only release an AudioNode");
    if (e.disconnect(), e instanceof AudioScheduledSourceNode) {
      e.onended && e.onended.name !== "cleanup" && Q(
        "[superdough] Deprecation warning: it seems your code path is setting 'node.onended = callback' instead of using the onceEnded helper"
      );
      try {
        e.stop();
      } catch {
        e.start(e.context.currentTime + 5), e.stop();
      }
    }
    e instanceof AudioWorkletNode && ((_a = e.parameters.get("end")) == null ? void 0 : _a.setValueAtTime(0, 0));
  }
};
var Dn = (e, t) => {
  ce(e, () => t.forEach((n) => R(n)));
};
var Xt = {};
Xt.generateReverb = function(e, t) {
  for (var n = e.audioContext || new AudioContext(), o = n.sampleRate, a2 = e.numChannels || 2, s = e.decayTime * 1.5, c = Math.round(e.decayTime * o), d = Math.round(s * o), l = Math.round((e.fadeInTime || 0) * o), i = Math.pow(1 / 1e3, 1 / c), u = n.createBuffer(a2, d, o), r = 0; r < a2; r++) {
    for (var m = u.getChannelData(r), p = 0; p < d; p++)
      m[p] = qn() * Math.pow(i, p);
    for (var p = 0; p < l; p++)
      m[p] *= p / l;
  }
  On(u, e.lpFreqStart || 0, e.lpFreqEnd || 0, e.decayTime, t);
};
Xt.generateGraph = function(e, t, n, o, a2) {
  var s = document.createElement("canvas");
  s.width = t, s.height = n;
  var c = s.getContext("2d");
  c.fillStyle = "#000", c.fillRect(0, 0, s.width, s.height), c.fillStyle = "#fff";
  for (var d = t / e.length, l = n / (a2 - o), i = 0; i < e.length; i++)
    c.fillRect(i * d, n - (e[i] - o) * l, 1, 1);
  return s;
};
var On = function(e, t, n, o, a2) {
  if (t == 0) {
    a2(e);
    return;
  }
  var s = An(e), c = new OfflineAudioContext(e.numberOfChannels, s[0].length, e.sampleRate), d = c.createBufferSource();
  d.buffer = e;
  var l = c.createBiquadFilter();
  t = Math.min(t, e.sampleRate / 2), n = Math.min(n, e.sampleRate / 2), l.type = "lowpass", l.Q.value = 1e-4, l.frequency.setValueAtTime(t, 0), l.frequency.linearRampToValueAtTime(n, o), d.connect(l), l.connect(c.destination), d.start(), c.oncomplete = function(i) {
    a2(i.renderedBuffer), R(l), R(d);
  }, c.startRendering(), window.filterNode = l;
};
var An = function(e) {
  for (var t = [], n = 0; n < e.numberOfChannels; n++)
    t[n] = e.getChannelData(n);
  return t;
};
var qn = function() {
  return Math.random() * 2 - 1;
};
typeof AudioContext < "u" && (BaseAudioContext.prototype.adjustLength = function(e, t, n = 1, o = 0) {
  const a2 = Math.floor(de(o, 0, 1) * t.length), s = t.sampleRate * e, c = this.createBuffer(t.numberOfChannels, t.length, t.sampleRate);
  for (let d = 0; d < t.numberOfChannels; d++) {
    let l = t.getChannelData(d), i = c.getChannelData(d);
    for (let u = 0; u < s; u++) {
      let r = (a2 + u * Math.abs(n)) % l.length;
      n < 1 && (r = r * -1), i[u] = l.at(r) || 0;
    }
  }
  return c;
}, BaseAudioContext.prototype.createReverb = function(e, t, n, o, a2, s, c) {
  const d = this.createConvolver();
  return d.generate = (l = 2, i = 0.1, u = 15e3, r = 1e3, m, p, h) => {
    d.duration = l, d.fade = i, d.lp = u, d.dim = r, d.ir = m, d.irspeed = p, d.irbegin = h, m ? d.buffer = this.adjustLength(l, m, p, h) : Xt.generateReverb(
      {
        audioContext: this,
        numChannels: 2,
        decayTime: l,
        fadeInTime: i,
        lpFreqStart: u,
        lpFreqEnd: r
      },
      (b) => {
        d.buffer = b;
      }
    );
  }, d.generate(e, t, n, o, a2, s, c), d;
});
var Nt2 = {
  a: { freqs: [660, 1120, 2750, 3e3, 3350], gains: [1, 0.5012, 0.0708, 0.0631, 0.0126], qs: [80, 90, 120, 130, 140] },
  e: { freqs: [440, 1800, 2700, 3e3, 3300], gains: [1, 0.1995, 0.1259, 0.1, 0.1], qs: [70, 80, 100, 120, 120] },
  i: { freqs: [270, 1850, 2900, 3350, 3590], gains: [1, 0.0631, 0.0631, 0.0158, 0.0158], qs: [40, 90, 100, 120, 120] },
  o: { freqs: [430, 820, 2700, 3e3, 3300], gains: [1, 0.3162, 0.0501, 0.0794, 0.01995], qs: [40, 80, 100, 120, 120] },
  u: { freqs: [370, 630, 2750, 3e3, 3400], gains: [1, 0.1, 0.0708, 0.0316, 0.01995], qs: [40, 60, 100, 120, 120] },
  ae: { freqs: [650, 1515, 2400, 3e3, 3350], gains: [1, 0.5, 0.1008, 0.0631, 0.0126], qs: [80, 90, 120, 130, 140] },
  aa: { freqs: [560, 900, 2570, 3e3, 3300], gains: [1, 0.5, 0.0708, 0.0631, 0.0126], qs: [80, 90, 120, 130, 140] },
  oe: { freqs: [500, 1430, 2300, 3e3, 3300], gains: [1, 0.2, 0.0708, 0.0316, 0.01995], qs: [40, 60, 100, 120, 120] },
  ue: { freqs: [250, 1750, 2150, 3200, 3300], gains: [1, 0.1, 0.0708, 0.0316, 0.01995], qs: [40, 60, 100, 120, 120] },
  y: { freqs: [400, 1460, 2400, 3e3, 3300], gains: [1, 0.2, 0.0708, 0.0316, 0.02995], qs: [40, 60, 100, 120, 120] },
  uh: { freqs: [600, 1250, 2100, 3100, 3500], gains: [1, 0.3, 0.0608, 0.0316, 0.01995], qs: [40, 70, 100, 120, 130] },
  un: { freqs: [500, 1240, 2280, 3e3, 3500], gains: [1, 0.1, 0.1708, 0.0216, 0.02995], qs: [40, 60, 100, 120, 120] },
  en: { freqs: [600, 1480, 2450, 3200, 3300], gains: [1, 0.15, 0.0708, 0.0316, 0.02995], qs: [40, 60, 100, 120, 120] },
  an: { freqs: [700, 1050, 2500, 3e3, 3300], gains: [1, 0.1, 0.0708, 0.0316, 0.02995], qs: [40, 60, 100, 120, 120] },
  on: { freqs: [500, 1080, 2350, 3e3, 3300], gains: [1, 0.1, 0.0708, 0.0316, 0.02995], qs: [40, 60, 100, 120, 120] },
  get æ() {
    return this.ae;
  },
  get ø() {
    return this.oe;
  },
  get ɑ() {
    return this.aa;
  },
  get å() {
    return this.aa;
  },
  get ö() {
    return this.oe;
  },
  get ü() {
    return this.ue;
  },
  get ı() {
    return this.y;
  }
};
if (typeof GainNode < "u") {
  class e extends GainNode {
    constructor(n, o) {
      if (super(n), !Nt2[o])
        throw new Error("vowel: unknown vowel " + o);
      const { gains: a2, qs: s, freqs: c } = Nt2[o];
      this.makeupGain = n.createGain(), this.filters = [], this.gains = [];
      for (let d = 0; d < 5; d++) {
        const l = n.createGain();
        l.gain.value = a2[d];
        const i = n.createBiquadFilter();
        i.type = "bandpass", i.Q.value = s[d], i.frequency.value = c[d], super.connect(i), i.connect(l), this.filters.push(i), l.connect(this.makeupGain), this.gains.push(l);
      }
      return this.makeupGain.gain.value = 8, this;
    }
    connect(n) {
      this.makeupGain.connect(n);
    }
    disconnect() {
      R(this.makeupGain), this.filters.forEach(R), this.gains.forEach(R), super.disconnect(), this.makeupGain = null, this.filters = null, this.gains = null;
    }
  }
  BaseAudioContext.prototype.createVowelFilter = function(t) {
    return new e(this, t);
  };
}
var _n = "data:text/javascript;base64,dmFyIF89ZnVuY3Rpb24oRSl7InVzZSBzdHJpY3QiO3ZhciBDZT1PYmplY3QuZGVmaW5lUHJvcGVydHk7dmFyIGtlPShFLEwsJCk9PkwgaW4gRT9DZShFLEwse2VudW1lcmFibGU6ITAsY29uZmlndXJhYmxlOiEwLHdyaXRhYmxlOiEwLHZhbHVlOiR9KTpFW0xdPSQ7dmFyIEF0PShFLEwsJCk9PmtlKEUsdHlwZW9mIEwhPSJzeW1ib2wiP0wrIiI6TCwkKTtjbGFzcyAkIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29ye2NvbnN0cnVjdG9yKHQpe3N1cGVyKHQpLHRoaXMuc3RhcnRlZD0hMSx0aGlzLm5iSW5wdXRzPXQubnVtYmVyT2ZJbnB1dHMsdGhpcy5uYk91dHB1dHM9dC5udW1iZXJPZk91dHB1dHMsdGhpcy5ibG9ja1NpemU9dC5wcm9jZXNzb3JPcHRpb25zLmJsb2NrU2l6ZSx0aGlzLmhvcFNpemU9MTI4LHRoaXMubmJPdmVybGFwcz10aGlzLmJsb2NrU2l6ZS90aGlzLmhvcFNpemUsdGhpcy5pbnB1dEJ1ZmZlcnM9bmV3IEFycmF5KHRoaXMubmJJbnB1dHMpLHRoaXMuaW5wdXRCdWZmZXJzSGVhZD1uZXcgQXJyYXkodGhpcy5uYklucHV0cyksdGhpcy5pbnB1dEJ1ZmZlcnNUb1NlbmQ9bmV3IEFycmF5KHRoaXMubmJJbnB1dHMpO2ZvcihsZXQgZT0wO2U8dGhpcy5uYklucHV0cztlKyspdGhpcy5hbGxvY2F0ZUlucHV0Q2hhbm5lbHMoZSwxKTt0aGlzLm91dHB1dEJ1ZmZlcnM9bmV3IEFycmF5KHRoaXMubmJPdXRwdXRzKSx0aGlzLm91dHB1dEJ1ZmZlcnNUb1JldHJpZXZlPW5ldyBBcnJheSh0aGlzLm5iT3V0cHV0cyk7Zm9yKGxldCBlPTA7ZTx0aGlzLm5iT3V0cHV0cztlKyspdGhpcy5hbGxvY2F0ZU91dHB1dENoYW5uZWxzKGUsMSl9cmVhbGxvY2F0ZUNoYW5uZWxzSWZOZWVkZWQodCxlKXtmb3IobGV0IHM9MDtzPHRoaXMubmJJbnB1dHM7cysrKXtsZXQgbj10W3NdLmxlbmd0aDtuIT10aGlzLmlucHV0QnVmZmVyc1tzXS5sZW5ndGgmJnRoaXMuYWxsb2NhdGVJbnB1dENoYW5uZWxzKHMsbil9Zm9yKGxldCBzPTA7czx0aGlzLm5iT3V0cHV0cztzKyspe2xldCBuPWVbc10ubGVuZ3RoO24hPXRoaXMub3V0cHV0QnVmZmVyc1tzXS5sZW5ndGgmJnRoaXMuYWxsb2NhdGVPdXRwdXRDaGFubmVscyhzLG4pfX1hbGxvY2F0ZUlucHV0Q2hhbm5lbHModCxlKXt0aGlzLmlucHV0QnVmZmVyc1t0XT1uZXcgQXJyYXkoZSk7Zm9yKGxldCBzPTA7czxlO3MrKyl0aGlzLmlucHV0QnVmZmVyc1t0XVtzXT1uZXcgRmxvYXQzMkFycmF5KHRoaXMuYmxvY2tTaXplKzEyOCksdGhpcy5pbnB1dEJ1ZmZlcnNbdF1bc10uZmlsbCgwKTt0aGlzLmlucHV0QnVmZmVyc0hlYWRbdF09bmV3IEFycmF5KGUpLHRoaXMuaW5wdXRCdWZmZXJzVG9TZW5kW3RdPW5ldyBBcnJheShlKTtmb3IobGV0IHM9MDtzPGU7cysrKXRoaXMuaW5wdXRCdWZmZXJzSGVhZFt0XVtzXT10aGlzLmlucHV0QnVmZmVyc1t0XVtzXS5zdWJhcnJheSgwLHRoaXMuYmxvY2tTaXplKSx0aGlzLmlucHV0QnVmZmVyc1RvU2VuZFt0XVtzXT1uZXcgRmxvYXQzMkFycmF5KHRoaXMuYmxvY2tTaXplKX1hbGxvY2F0ZU91dHB1dENoYW5uZWxzKHQsZSl7dGhpcy5vdXRwdXRCdWZmZXJzW3RdPW5ldyBBcnJheShlKTtmb3IobGV0IHM9MDtzPGU7cysrKXRoaXMub3V0cHV0QnVmZmVyc1t0XVtzXT1uZXcgRmxvYXQzMkFycmF5KHRoaXMuYmxvY2tTaXplKSx0aGlzLm91dHB1dEJ1ZmZlcnNbdF1bc10uZmlsbCgwKTt0aGlzLm91dHB1dEJ1ZmZlcnNUb1JldHJpZXZlW3RdPW5ldyBBcnJheShlKTtmb3IobGV0IHM9MDtzPGU7cysrKXRoaXMub3V0cHV0QnVmZmVyc1RvUmV0cmlldmVbdF1bc109bmV3IEZsb2F0MzJBcnJheSh0aGlzLmJsb2NrU2l6ZSksdGhpcy5vdXRwdXRCdWZmZXJzVG9SZXRyaWV2ZVt0XVtzXS5maWxsKDApfXJlYWRJbnB1dHModCl7aWYodFswXS5sZW5ndGgmJnRbMF1bMF0ubGVuZ3RoPT0wKXtmb3IobGV0IGU9MDtlPHRoaXMubmJJbnB1dHM7ZSsrKWZvcihsZXQgcz0wO3M8dGhpcy5pbnB1dEJ1ZmZlcnNbZV0ubGVuZ3RoO3MrKyl0aGlzLmlucHV0QnVmZmVyc1tlXVtzXS5maWxsKDAsdGhpcy5ibG9ja1NpemUpO3JldHVybn1mb3IobGV0IGU9MDtlPHRoaXMubmJJbnB1dHM7ZSsrKWZvcihsZXQgcz0wO3M8dGhpcy5pbnB1dEJ1ZmZlcnNbZV0ubGVuZ3RoO3MrKyl7bGV0IG49dFtlXVtzXTt0aGlzLmlucHV0QnVmZmVyc1tlXVtzXS5zZXQobix0aGlzLmJsb2NrU2l6ZSl9fXdyaXRlT3V0cHV0cyh0KXtmb3IobGV0IGU9MDtlPHRoaXMubmJJbnB1dHM7ZSsrKWZvcihsZXQgcz0wO3M8dGhpcy5pbnB1dEJ1ZmZlcnNbZV0ubGVuZ3RoO3MrKyl7bGV0IG49dGhpcy5vdXRwdXRCdWZmZXJzW2VdW3NdLnN1YmFycmF5KDAsMTI4KTt0W2VdW3NdLnNldChuKX19c2hpZnRJbnB1dEJ1ZmZlcnMoKXtmb3IobGV0IHQ9MDt0PHRoaXMubmJJbnB1dHM7dCsrKWZvcihsZXQgZT0wO2U8dGhpcy5pbnB1dEJ1ZmZlcnNbdF0ubGVuZ3RoO2UrKyl0aGlzLmlucHV0QnVmZmVyc1t0XVtlXS5jb3B5V2l0aGluKDAsMTI4KX1zaGlmdE91dHB1dEJ1ZmZlcnMoKXtmb3IobGV0IHQ9MDt0PHRoaXMubmJPdXRwdXRzO3QrKylmb3IobGV0IGU9MDtlPHRoaXMub3V0cHV0QnVmZmVyc1t0XS5sZW5ndGg7ZSsrKXRoaXMub3V0cHV0QnVmZmVyc1t0XVtlXS5jb3B5V2l0aGluKDAsMTI4KSx0aGlzLm91dHB1dEJ1ZmZlcnNbdF1bZV0uc3ViYXJyYXkodGhpcy5ibG9ja1NpemUtMTI4KS5maWxsKDApfXByZXBhcmVJbnB1dEJ1ZmZlcnNUb1NlbmQoKXtmb3IobGV0IHQ9MDt0PHRoaXMubmJJbnB1dHM7dCsrKWZvcihsZXQgZT0wO2U8dGhpcy5pbnB1dEJ1ZmZlcnNbdF0ubGVuZ3RoO2UrKyl0aGlzLmlucHV0QnVmZmVyc1RvU2VuZFt0XVtlXS5zZXQodGhpcy5pbnB1dEJ1ZmZlcnNIZWFkW3RdW2VdKX1oYW5kbGVPdXRwdXRCdWZmZXJzVG9SZXRyaWV2ZSgpe2ZvcihsZXQgdD0wO3Q8dGhpcy5uYk91dHB1dHM7dCsrKWZvcihsZXQgZT0wO2U8dGhpcy5vdXRwdXRCdWZmZXJzW3RdLmxlbmd0aDtlKyspZm9yKGxldCBzPTA7czx0aGlzLmJsb2NrU2l6ZTtzKyspdGhpcy5vdXRwdXRCdWZmZXJzW3RdW2VdW3NdKz10aGlzLm91dHB1dEJ1ZmZlcnNUb1JldHJpZXZlW3RdW2VdW3NdL3RoaXMubmJPdmVybGFwc31wcm9jZXNzKHQsZSxzKXtjb25zdCBpPXRbMF1bMF0hPT12b2lkIDA7cmV0dXJuIHRoaXMuc3RhcnRlZCYmIWk/ITE6KHRoaXMuc3RhcnRlZD1pLHRoaXMucmVhbGxvY2F0ZUNoYW5uZWxzSWZOZWVkZWQodCxlKSx0aGlzLnJlYWRJbnB1dHModCksdGhpcy5zaGlmdElucHV0QnVmZmVycygpLHRoaXMucHJlcGFyZUlucHV0QnVmZmVyc1RvU2VuZCgpLHRoaXMucHJvY2Vzc09MQSh0aGlzLmlucHV0QnVmZmVyc1RvU2VuZCx0aGlzLm91dHB1dEJ1ZmZlcnNUb1JldHJpZXZlLHMpLHRoaXMuaGFuZGxlT3V0cHV0QnVmZmVyc1RvUmV0cmlldmUoKSx0aGlzLndyaXRlT3V0cHV0cyhlKSx0aGlzLnNoaWZ0T3V0cHV0QnVmZmVycygpLCEwKX1wcm9jZXNzT0xBKHQsZSxzKXtjb25zb2xlLmFzc2VydCghMSwiTm90IG92ZXJyaWRlbiIpfX1jbGFzcyBMdHtjb25zdHJ1Y3Rvcih0KXtpZih0aGlzLnNpemU9dHwwLHRoaXMuc2l6ZTw9MXx8dGhpcy5zaXplJnRoaXMuc2l6ZS0xKXRocm93IG5ldyBFcnJvcigiRkZUIHNpemUgbXVzdCBiZSBhIHBvd2VyIG9mIHR3byBhbmQgYmlnZ2VyIHRoYW4gMSIpO3RoaXMuX2NzaXplPXQ8PDE7Zm9yKHZhciBlPW5ldyBBcnJheSh0aGlzLnNpemUqMikscz0wO3M8ZS5sZW5ndGg7cys9Mil7Y29uc3QgYz1NYXRoLlBJKnMvdGhpcy5zaXplO2Vbc109TWF0aC5jb3MoYyksZVtzKzFdPS1NYXRoLnNpbihjKX10aGlzLnRhYmxlPWU7Zm9yKHZhciBuPTAsaT0xO3RoaXMuc2l6ZT5pO2k8PD0xKW4rKzt0aGlzLl93aWR0aD1uJTI9PT0wP24tMTpuLHRoaXMuX2JpdHJldj1uZXcgQXJyYXkoMTw8dGhpcy5fd2lkdGgpO2Zvcih2YXIgbz0wO288dGhpcy5fYml0cmV2Lmxlbmd0aDtvKyspe3RoaXMuX2JpdHJldltvXT0wO2Zvcih2YXIgYT0wO2E8dGhpcy5fd2lkdGg7YSs9Mil7dmFyIHU9dGhpcy5fd2lkdGgtYS0yO3RoaXMuX2JpdHJldltvXXw9KG8+Pj5hJjMpPDx1fX10aGlzLl9vdXQ9bnVsbCx0aGlzLl9kYXRhPW51bGwsdGhpcy5faW52PTB9ZnJvbUNvbXBsZXhBcnJheSh0LGUpe2Zvcih2YXIgcz1lfHxuZXcgQXJyYXkodC5sZW5ndGg+Pj4xKSxuPTA7bjx0Lmxlbmd0aDtuKz0yKXNbbj4+PjFdPXRbbl07cmV0dXJuIHN9Y3JlYXRlQ29tcGxleEFycmF5KCl7Y29uc3QgdD1uZXcgQXJyYXkodGhpcy5fY3NpemUpO2Zvcih2YXIgZT0wO2U8dC5sZW5ndGg7ZSsrKXRbZV09MDtyZXR1cm4gdH10b0NvbXBsZXhBcnJheSh0LGUpe2Zvcih2YXIgcz1lfHx0aGlzLmNyZWF0ZUNvbXBsZXhBcnJheSgpLG49MDtuPHMubGVuZ3RoO24rPTIpc1tuXT10W24+Pj4xXSxzW24rMV09MDtyZXR1cm4gc31jb21wbGV0ZVNwZWN0cnVtKHQpe2Zvcih2YXIgZT10aGlzLl9jc2l6ZSxzPWU+Pj4xLG49MjtuPHM7bis9Mil0W2Utbl09dFtuXSx0W2UtbisxXT0tdFtuKzFdfXRyYW5zZm9ybSh0LGUpe2lmKHQ9PT1lKXRocm93IG5ldyBFcnJvcigiSW5wdXQgYW5kIG91dHB1dCBidWZmZXJzIG11c3QgYmUgZGlmZmVyZW50Iik7dGhpcy5fb3V0PXQsdGhpcy5fZGF0YT1lLHRoaXMuX2ludj0wLHRoaXMuX3RyYW5zZm9ybTQoKSx0aGlzLl9vdXQ9bnVsbCx0aGlzLl9kYXRhPW51bGx9cmVhbFRyYW5zZm9ybSh0LGUpe2lmKHQ9PT1lKXRocm93IG5ldyBFcnJvcigiSW5wdXQgYW5kIG91dHB1dCBidWZmZXJzIG11c3QgYmUgZGlmZmVyZW50Iik7dGhpcy5fb3V0PXQsdGhpcy5fZGF0YT1lLHRoaXMuX2ludj0wLHRoaXMuX3JlYWxUcmFuc2Zvcm00KCksdGhpcy5fb3V0PW51bGwsdGhpcy5fZGF0YT1udWxsfWludmVyc2VUcmFuc2Zvcm0odCxlKXtpZih0PT09ZSl0aHJvdyBuZXcgRXJyb3IoIklucHV0IGFuZCBvdXRwdXQgYnVmZmVycyBtdXN0IGJlIGRpZmZlcmVudCIpO3RoaXMuX291dD10LHRoaXMuX2RhdGE9ZSx0aGlzLl9pbnY9MSx0aGlzLl90cmFuc2Zvcm00KCk7Zm9yKHZhciBzPTA7czx0Lmxlbmd0aDtzKyspdFtzXS89dGhpcy5zaXplO3RoaXMuX291dD1udWxsLHRoaXMuX2RhdGE9bnVsbH1fdHJhbnNmb3JtNCgpe3ZhciB0PXRoaXMuX291dCxlPXRoaXMuX2NzaXplLHM9dGhpcy5fd2lkdGgsbj0xPDxzLGk9ZS9uPDwxLG8sYSx1PXRoaXMuX2JpdHJldjtpZihpPT09NClmb3Iobz0wLGE9MDtvPGU7bys9aSxhKyspe2NvbnN0IG09dVthXTt0aGlzLl9zaW5nbGVUcmFuc2Zvcm0yKG8sbSxuKX1lbHNlIGZvcihvPTAsYT0wO288ZTtvKz1pLGErKyl7Y29uc3QgbT11W2FdO3RoaXMuX3NpbmdsZVRyYW5zZm9ybTQobyxtLG4pfXZhciBjPXRoaXMuX2ludj8tMToxLGw9dGhpcy50YWJsZTtmb3Iobj4+PTI7bj49MjtuPj49Mil7aT1lL248PDE7dmFyIGY9aT4+PjI7Zm9yKG89MDtvPGU7bys9aSlmb3IodmFyIGQ9bytmLGg9byxwPTA7aDxkO2grPTIscCs9bil7Y29uc3QgbT1oLEk9bStmLFQ9SStmLGI9VCtmLHc9dFttXSxNPXRbbSsxXSx2PXRbSV0sUz10W0krMV0seT10W1RdLHg9dFtUKzFdLEE9dFtiXSxPPXRbYisxXSxOPXcsRj1NLHE9bFtwXSxWPWMqbFtwKzFdLFc9dipxLVMqVixDPXYqVitTKnEsaj1sWzIqcF0sc3Q9YypsWzIqcCsxXSxLPXkqai14KnN0LEc9eSpzdCt4KmosVT1sWzMqcF0sWj1jKmxbMypwKzFdLGs9QSpVLU8qWixodD1BKlorTypVLGx0PU4rSyxudD1GK0cscnQ9Ti1LLGZ0PUYtRyxkdD1XK2ssaXQ9QytodCxvdD1jKihXLWspLHB0PWMqKEMtaHQpLG10PWx0K2R0LEJ0PW50K2l0LHd0PWx0LWR0LFB0PW50LWl0LE10PXJ0K3B0LFN0PWZ0LW90LFZ0PXJ0LXB0LHh0PWZ0K290O3RbbV09bXQsdFttKzFdPUJ0LHRbSV09TXQsdFtJKzFdPVN0LHRbVF09d3QsdFtUKzFdPVB0LHRbYl09VnQsdFtiKzFdPXh0fX19X3NpbmdsZVRyYW5zZm9ybTIodCxlLHMpe2NvbnN0IG49dGhpcy5fb3V0LGk9dGhpcy5fZGF0YSxvPWlbZV0sYT1pW2UrMV0sdT1pW2Urc10sYz1pW2UrcysxXSxsPW8rdSxmPWErYyxkPW8tdSxoPWEtYztuW3RdPWwsblt0KzFdPWYsblt0KzJdPWQsblt0KzNdPWh9X3NpbmdsZVRyYW5zZm9ybTQodCxlLHMpe2NvbnN0IG49dGhpcy5fb3V0LGk9dGhpcy5fZGF0YSxvPXRoaXMuX2ludj8tMToxLGE9cyoyLHU9cyozLGM9aVtlXSxsPWlbZSsxXSxmPWlbZStzXSxkPWlbZStzKzFdLGg9aVtlK2FdLHA9aVtlK2ErMV0sbT1pW2UrdV0sST1pW2UrdSsxXSxUPWMraCxiPWwrcCx3PWMtaCxNPWwtcCx2PWYrbSxTPWQrSSx5PW8qKGYtbSkseD1vKihkLUkpLEE9VCt2LE89YitTLE49dyt4LEY9TS15LHE9VC12LFY9Yi1TLFc9dy14LEM9TSt5O25bdF09QSxuW3QrMV09TyxuW3QrMl09TixuW3QrM109RixuW3QrNF09cSxuW3QrNV09VixuW3QrNl09VyxuW3QrN109Q31fcmVhbFRyYW5zZm9ybTQoKXt2YXIgdD10aGlzLl9vdXQsZT10aGlzLl9jc2l6ZSxzPXRoaXMuX3dpZHRoLG49MTw8cyxpPWUvbjw8MSxvLGEsdT10aGlzLl9iaXRyZXY7aWYoaT09PTQpZm9yKG89MCxhPTA7bzxlO28rPWksYSsrKXtjb25zdCB5dD11W2FdO3RoaXMuX3NpbmdsZVJlYWxUcmFuc2Zvcm0yKG8seXQ+Pj4xLG4+Pj4xKX1lbHNlIGZvcihvPTAsYT0wO288ZTtvKz1pLGErKyl7Y29uc3QgeXQ9dVthXTt0aGlzLl9zaW5nbGVSZWFsVHJhbnNmb3JtNChvLHl0Pj4+MSxuPj4+MSl9dmFyIGM9dGhpcy5faW52Py0xOjEsbD10aGlzLnRhYmxlO2ZvcihuPj49MjtuPj0yO24+Pj0yKXtpPWUvbjw8MTt2YXIgZj1pPj4+MSxkPWY+Pj4xLGg9ZD4+PjE7Zm9yKG89MDtvPGU7bys9aSlmb3IodmFyIHA9MCxtPTA7cDw9aDtwKz0yLG0rPW4pe3ZhciBJPW8rcCxUPUkrZCxiPVQrZCx3PWIrZCxNPXRbSV0sdj10W0krMV0sUz10W1RdLHk9dFtUKzFdLHg9dFtiXSxBPXRbYisxXSxPPXRbd10sTj10W3crMV0sRj1NLHE9dixWPWxbbV0sVz1jKmxbbSsxXSxDPVMqVi15Klcsaj1TKlcreSpWLHN0PWxbMiptXSxLPWMqbFsyKm0rMV0sRz14KnN0LUEqSyxVPXgqSytBKnN0LFo9bFszKm1dLGs9YypsWzMqbSsxXSxodD1PKlotTiprLGx0PU8qaytOKlosbnQ9RitHLHJ0PXErVSxmdD1GLUcsZHQ9cS1VLGl0PUMraHQsb3Q9aitsdCxwdD1jKihDLWh0KSxtdD1jKihqLWx0KSxCdD1udCtpdCx3dD1ydCtvdCxQdD1mdCttdCxNdD1kdC1wdDtpZih0W0ldPUJ0LHRbSSsxXT13dCx0W1RdPVB0LHRbVCsxXT1NdCxwPT09MCl7dmFyIFN0PW50LWl0LFZ0PXJ0LW90O3RbYl09U3QsdFtiKzFdPVZ0O2NvbnRpbnVlfWlmKHAhPT1oKXt2YXIgeHQ9ZnQsd2U9LWR0LFBlPW50LE1lPS1ydCxTZT0tYyptdCxWZT0tYypwdCx4ZT0tYypvdCx5ZT0tYyppdCxBZT14dCtTZSxPZT13ZStWZSxOZT1QZSt5ZSxGZT1NZS14ZSxxdD1vK2QtcCxXdD1vK2YtcDt0W3F0XT1BZSx0W3F0KzFdPU9lLHRbV3RdPU5lLHRbV3QrMV09RmV9fX19X3NpbmdsZVJlYWxUcmFuc2Zvcm0yKHQsZSxzKXtjb25zdCBuPXRoaXMuX291dCxpPXRoaXMuX2RhdGEsbz1pW2VdLGE9aVtlK3NdLHU9bythLGM9by1hO25bdF09dSxuW3QrMV09MCxuW3QrMl09YyxuW3QrM109MH1fc2luZ2xlUmVhbFRyYW5zZm9ybTQodCxlLHMpe2NvbnN0IG49dGhpcy5fb3V0LGk9dGhpcy5fZGF0YSxvPXRoaXMuX2ludj8tMToxLGE9cyoyLHU9cyozLGM9aVtlXSxsPWlbZStzXSxmPWlbZSthXSxkPWlbZSt1XSxoPWMrZixwPWMtZixtPWwrZCxJPW8qKGwtZCksVD1oK20sYj1wLHc9LUksTT1oLW0sdj1wLFM9STtuW3RdPVQsblt0KzFdPTAsblt0KzJdPWIsblt0KzNdPXcsblt0KzRdPU0sblt0KzVdPTAsblt0KzZdPXYsblt0KzddPVN9fWxldCBZdD1yPT5jb25zb2xlLmxvZyhyKTtjb25zdCBqdD0oLi4ucik9Pll0KC4uLnIpLEd0PShyLHQsZSk9Pk1hdGgubWluKE1hdGgubWF4KHIsdCksZSksT3Q9cj0+ci8oMStyKSxIdD0ocix0KT0+KHIldCt0KSV0LEt0PShyLHQpPT4oMSt0KSpyLygxK3QqTWF0aC5hYnMocikpLFE9KHIsdCk9Pk1hdGgudGFuaChyKigxK3QpKSxVdD0ocix0KT0+R3QoKDErdCkqciwtMSwxKSxOdD0ocix0KT0+e2xldCBlPSgxKy41KnQpKnI7Y29uc3Qgcz1IdChlKzEsNCk7cmV0dXJuIDEtTWF0aC5hYnMocy0yKX0sWnQ9KHIsdCk9Pk1hdGguc2luKE1hdGguUEkvMipOdChyLHQpKSwkdD0ocix0KT0+e2NvbnN0IGU9T3QoTWF0aC5sb2cxcCh0KSkscz0oci1lLzMqcipyKnIpLygxLWUvMyk7cmV0dXJuIFEocyx0KX0sRnQ9KHIsdCxlPSExKT0+e2NvbnN0IHM9MSsyKnQsaT0uMDcqT3QoTWF0aC5sb2cxcCh0KSksbz1RKHIraSwyKnQpLGE9UShlP2k6LXIraSwyKnQpLHU9by1hLGM9MS9NYXRoLmNvc2gocyppKSxsPWMqYyxmPU1hdGgubWF4KDFlLTgsKGU/MToyKSpzKmwpO3JldHVybiBRKHUvZix0KX0sQ3Q9e3NjdXJ2ZTpLdCxzb2Z0OlEsaGFyZDpVdCxjdWJpYzokdCxkaW9kZTpGdCxhc3ltOihyLHQpPT5GdChyLHQsITApLGZvbGQ6TnQsc2luZWZvbGQ6WnQsY2hlYnlzaGV2OihyLHQpPT57Y29uc3QgZT0xMCpNYXRoLmxvZzFwKHQpO2xldCBzPTEsbj1yLGksbz0wO2ZvcihsZXQgYT0xO2E8NjQ7YSsrKXtpZihhPDIpe28rPWE9PTA/czpuO2NvbnRpbnVlfWk9MipyKnMtbixuPXMscz1pLGElMj09PTAmJihvKz1NYXRoLm1pbigxLjMqZS9hLDIpKmkpfXJldHVybiBRKG8sZS8yMCl9fSxhdD1PYmplY3QuZnJlZXplKE9iamVjdC5rZXlzKEN0KSksUXQ9cj0+e2xldCB0PXI7dHlwZW9mIHI9PSJzdHJpbmciJiYodD1hdC5pbmRleE9mKHIpLHQ9PT0tMSYmKGp0KGBbc3VwZXJkb3VnaF0gQ291bGQgbm90IGZpbmQgd2F2ZXNoYXBpbmcgYWxnb3JpdGhtICR7cn0uCiAgICAgICAgQXZhaWxhYmxlIG9wdGlvbnMgYXJlICR7YXQuam9pbigiLCAiKX0uCiAgICAgICAgRGVmYXVsdGluZyB0byAke2F0WzBdfS5gKSx0PTApKTtjb25zdCBlPWF0W3QlYXQubGVuZ3RoXTtyZXR1cm4gQ3RbZV19LEg9MTI4LFI9TWF0aC5QSSx6PTIqUixEPTEvc2FtcGxlUmF0ZSx2dD1yPT4xLU1hdGguZXhwKC1EL3IpLGt0PXI9Pk1hdGgucG93KDEwLHIvMjApLEI9KHIsdCxlKT0+TWF0aC5taW4oTWF0aC5tYXgocix0KSxlKSxjdD0ocix0LGUpPT5lKih0LXIpK3IsZz0ocix0KT0+clt0XT8/clswXSxKPXI9PnItTWF0aC5mbG9vcihyKSxYPXI9PnJ8MCx0dD1yPT5YKHIrLjUpLEp0PXI9PlgocisxKSxFdD1yPT5yLVgociksWT1yPT57Y29uc3QgdD1yKioyO3JldHVybiByKigyNyt0KS8oMjcrOSp0KX0sUnQ9KHIsdCk9PntpZihyPDIpcmV0dXJuIG49PjA7Y29uc3QgZT10LyhyLTEpLHM9dCouNTtyZXR1cm4gbj0+biplLXN9LGV0PShyLHQpPT5yKk1hdGgucG93KDIsdC8xMik7ZnVuY3Rpb24gWHQocix0KXt0PU1hdGgubWluKHQsMS10KTtjb25zdCBlPTEvdDtyZXR1cm4gcjx0PyhyKj1lLDIqci1yKioyLTEpOnI+MS10PyhyPShyLTEpKmUscioqMisyKnIrMSk6MH1jb25zdCBndD17dHJpKHIsdD0uNSl7Y29uc3QgZT0xLXQ7cmV0dXJuIHI+PXQ/MS9lLXIvZTpyL3R9LHNpbmUocil7cmV0dXJuIE1hdGguc2luKHoqcikqLjUrLjV9LHJhbXAocil7cmV0dXJuIHJ9LHNhdyhyKXtyZXR1cm4gMS1yfSxzcXVhcmUocix0PS41KXtyZXR1cm4gcj49dD8wOjF9LGN1c3RvbShyLHQ9WzAsMV0pe2NvbnN0IGU9dC5sZW5ndGgtMSxzPU1hdGguZmxvb3IociplKSxuPTEvZSxpPUIodFtzXSwwLDEpLGE9Qih0W3MrMV0sMCwxKSx1PWksYz0wLGw9bjtyZXR1cm4oYS11KS8obC1jKSooci1uKnMpK2l9LHNhd2JsZXAocix0KXtyZXR1cm4gMipyLTEtWHQocix0KX19LHRlPU9iamVjdC5rZXlzKGd0KTtjbGFzcyBlZSBleHRlbmRzIEF1ZGlvV29ya2xldFByb2Nlc3NvcntzdGF0aWMgZ2V0IHBhcmFtZXRlckRlc2NyaXB0b3JzKCl7cmV0dXJuW3tuYW1lOiJiZWdpbiIsZGVmYXVsdFZhbHVlOjB9LHtuYW1lOiJ0aW1lIixkZWZhdWx0VmFsdWU6MH0se25hbWU6ImVuZCIsZGVmYXVsdFZhbHVlOjB9LHtuYW1lOiJmcmVxdWVuY3kiLGRlZmF1bHRWYWx1ZTouNX0se25hbWU6InNrZXciLGRlZmF1bHRWYWx1ZTouNX0se25hbWU6ImRlcHRoIixkZWZhdWx0VmFsdWU6MX0se25hbWU6InBoYXNlb2Zmc2V0IixkZWZhdWx0VmFsdWU6MH0se25hbWU6InNoYXBlIixkZWZhdWx0VmFsdWU6MH0se25hbWU6ImN1cnZlIixkZWZhdWx0VmFsdWU6MX0se25hbWU6ImRjb2Zmc2V0IixkZWZhdWx0VmFsdWU6MH0se25hbWU6Im1pbiIsZGVmYXVsdFZhbHVlOi0xZTl9LHtuYW1lOiJtYXgiLGRlZmF1bHRWYWx1ZToxZTl9XX1jb25zdHJ1Y3Rvcigpe3N1cGVyKCksdGhpcy5waGFzZX1pbmNyZW1lbnRQaGFzZSh0KXt0aGlzLnBoYXNlKz10LHRoaXMucGhhc2U+MSYmKHRoaXMucGhhc2U9dGhpcy5waGFzZS0xKX1wcm9jZXNzKHQsZSxzKXtjb25zdCBuPXMuYmVnaW5bMF0saT1zLmVuZFswXTtpZihjdXJyZW50VGltZT49aSlyZXR1cm4hMTtpZihjdXJyZW50VGltZTw9bilyZXR1cm4hMDtjb25zdCBvPWVbMF0sYT1zLmZyZXF1ZW5jeVswXSx1PXMudGltZVswXSxjPXMuZGVwdGhbMF0sbD1zLnNrZXdbMF0sZj1zLnBoYXNlb2Zmc2V0WzBdLGQ9cy5jdXJ2ZVswXSxoPXMuZGNvZmZzZXRbMF0scD1zLm1pblswXSxtPXMubWF4WzBdLEk9dGVbcy5zaGFwZVswXV0sVD1vWzBdLmxlbmd0aD8/MDt0aGlzLnBoYXNlPT1udWxsJiYodGhpcy5waGFzZT1FdCh1KmErZikpO2NvbnN0IGI9YSpEO2ZvcihsZXQgdz0wO3c8VDt3Kyspe2ZvcihsZXQgTT0wO008by5sZW5ndGg7TSsrKXtsZXQgdj0oZ3RbSV0odGhpcy5waGFzZSxsKStoKSpjO3Y9TWF0aC5wb3codixkKSxvW01dW3ddPUIodixwLG0pfXRoaXMuaW5jcmVtZW50UGhhc2UoYil9cmV0dXJuITB9fXJlZ2lzdGVyUHJvY2Vzc29yKCJsZm8tcHJvY2Vzc29yIixlZSk7Y2xhc3Mgc2UgZXh0ZW5kcyBBdWRpb1dvcmtsZXRQcm9jZXNzb3J7c3RhdGljIGdldCBwYXJhbWV0ZXJEZXNjcmlwdG9ycygpe3JldHVyblt7bmFtZToiY29hcnNlIixkZWZhdWx0VmFsdWU6MX1dfWNvbnN0cnVjdG9yKCl7c3VwZXIoKSx0aGlzLnN0YXJ0ZWQ9ITF9cHJvY2Vzcyh0LGUscyl7Y29uc3Qgbj10WzBdLGk9ZVswXSxvPW5bMF0hPT12b2lkIDA7aWYodGhpcy5zdGFydGVkJiYhbylyZXR1cm4hMTt0aGlzLnN0YXJ0ZWQ9bztsZXQgYT1zLmNvYXJzZVswXT8/MDthPU1hdGgubWF4KDEsYSk7Zm9yKGxldCB1PTA7dTxIO3UrKylmb3IobGV0IGM9MDtjPG4ubGVuZ3RoO2MrKylpW2NdW3VdPXUlYTwxP25bY11bdV06aVtjXVt1LTFdO3JldHVybiEwfX1yZWdpc3RlclByb2Nlc3NvcigiY29hcnNlLXByb2Nlc3NvciIsc2UpO2NsYXNzIG5lIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29ye3N0YXRpYyBnZXQgcGFyYW1ldGVyRGVzY3JpcHRvcnMoKXtyZXR1cm5be25hbWU6ImNydXNoIixkZWZhdWx0VmFsdWU6MH1dfWNvbnN0cnVjdG9yKCl7c3VwZXIoKSx0aGlzLnN0YXJ0ZWQ9ITF9cHJvY2Vzcyh0LGUscyl7Y29uc3Qgbj10WzBdLGk9ZVswXSxvPW5bMF0hPT12b2lkIDA7aWYodGhpcy5zdGFydGVkJiYhbylyZXR1cm4hMTt0aGlzLnN0YXJ0ZWQ9bztsZXQgYT1zLmNydXNoWzBdPz84O2E9TWF0aC5tYXgoMSxhKTtmb3IobGV0IHU9MDt1PEg7dSsrKWZvcihsZXQgYz0wO2M8bi5sZW5ndGg7YysrKXtjb25zdCBsPU1hdGgucG93KDIsYS0xKTtpW2NdW3VdPU1hdGgucm91bmQobltjXVt1XSpsKS9sfXJldHVybiEwfX1yZWdpc3RlclByb2Nlc3NvcigiY3J1c2gtcHJvY2Vzc29yIixuZSk7Y2xhc3MgcmUgZXh0ZW5kcyBBdWRpb1dvcmtsZXRQcm9jZXNzb3J7c3RhdGljIGdldCBwYXJhbWV0ZXJEZXNjcmlwdG9ycygpe3JldHVyblt7bmFtZToic2hhcGUiLGRlZmF1bHRWYWx1ZTowfSx7bmFtZToicG9zdGdhaW4iLGRlZmF1bHRWYWx1ZToxfV19Y29uc3RydWN0b3IoKXtzdXBlcigpLHRoaXMuc3RhcnRlZD0hMX1wcm9jZXNzKHQsZSxzKXtjb25zdCBuPXRbMF0saT1lWzBdLG89blswXSE9PXZvaWQgMDtpZih0aGlzLnN0YXJ0ZWQmJiFvKXJldHVybiExO3RoaXMuc3RhcnRlZD1vO2xldCBhPXMuc2hhcGVbMF07YT1hPDE/YTouOTk5OTk5OTk5NixhPTIqYS8oMS1hKTtjb25zdCB1PU1hdGgubWF4KC4wMDEsTWF0aC5taW4oMSxzLnBvc3RnYWluWzBdKSk7Zm9yKGxldCBjPTA7YzxIO2MrKylmb3IobGV0IGw9MDtsPG4ubGVuZ3RoO2wrKylpW2xdW2NdPSgxK2EpKm5bbF1bY10vKDErYSpNYXRoLmFicyhuW2xdW2NdKSkqdTtyZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoInNoYXBlLXByb2Nlc3NvciIscmUpO2NsYXNzIHp0e2NvbnN0cnVjdG9yKCl7QXQodGhpcywiczAiLDApO0F0KHRoaXMsInMxIiwwKX11cGRhdGUodCxlLHM9MCl7cz1CKHMsMCwxKSxlPUIoZSwwLHNhbXBsZVJhdGUvMi0xKTtjb25zdCBuPUIoMipNYXRoLnNpbihlKlIqRCksMCwxLjE0KSxvPTEtTWF0aC5wb3coLjUsOCpzKzEpKm47cmV0dXJuIHRoaXMuczA9byp0aGlzLnMwLW4qdGhpcy5zMStuKnQsdGhpcy5zMT1vKnRoaXMuczErbip0aGlzLnMwLHRoaXMuczF9fWNsYXNzIGllIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29ye3N0YXRpYyBnZXQgcGFyYW1ldGVyRGVzY3JpcHRvcnMoKXtyZXR1cm5be25hbWU6InZhbHVlIixkZWZhdWx0VmFsdWU6LjV9XX1jb25zdHJ1Y3Rvcigpe3N1cGVyKCksdGhpcy5maWx0ZXJzPVtuZXcgenQsbmV3IHp0XX1wcm9jZXNzKHQsZSxzKXtjb25zdCBuPXRbMF0saT1lWzBdLG89blswXSE9PXZvaWQgMDt0aGlzLnN0YXJ0ZWQ9bztjb25zdCBhPUIocy52YWx1ZVswXSwwLDEpO2xldCB1PSJub25lIixjLGw9MTthPi41MT8odT0iaGlwYXNzIixsPShhLS41KSoyKTphPC40OSYmKHU9ImxvcGFzcyIsbD1hKjIpLGM9TWF0aC5wb3cobCoxMSw0KTtmb3IobGV0IGY9MDtmPG4ubGVuZ3RoO2YrKylmb3IobGV0IGQ9MDtkPEg7ZCsrKXU9PSJub25lIj9pW2ZdW2RdPW5bZl1bZF06KHRoaXMuZmlsdGVyc1tmXS51cGRhdGUobltmXVtkXSxjLC4xKSx1PT09ImxvcGFzcyI/aVtmXVtkXT10aGlzLmZpbHRlcnNbZl0uczE6dT09PSJoaXBhc3MiP2lbZl1bZF09bltmXVtkXS10aGlzLmZpbHRlcnNbZl0uczE6aVtmXVtkXT1uW2ZdW2RdKTtyZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoImRqZi1wcm9jZXNzb3IiLGllKTtjbGFzcyBvZSBleHRlbmRzIEF1ZGlvV29ya2xldFByb2Nlc3NvcntzdGF0aWMgZ2V0IHBhcmFtZXRlckRlc2NyaXB0b3JzKCl7cmV0dXJuW3tuYW1lOiJmcmVxdWVuY3kiLGRlZmF1bHRWYWx1ZTo1MDB9LHtuYW1lOiJxIixkZWZhdWx0VmFsdWU6MX0se25hbWU6ImRyaXZlIixkZWZhdWx0VmFsdWU6LjY5fV19Y29uc3RydWN0b3IoKXtzdXBlcigpLHRoaXMuc3RhcnRlZD0hMSx0aGlzLnAwPVswLDBdLHRoaXMucDE9WzAsMF0sdGhpcy5wMj1bMCwwXSx0aGlzLnAzPVswLDBdLHRoaXMucDMyPVswLDBdLHRoaXMucDMzPVswLDBdLHRoaXMucDM0PVswLDBdfXByb2Nlc3ModCxlLHMpe2NvbnN0IG49dFswXSxpPWVbMF0sbz1uWzBdIT09dm9pZCAwO2lmKHRoaXMuc3RhcnRlZCYmIW8pcmV0dXJuITE7dGhpcy5zdGFydGVkPW87Y29uc3QgYT1zLnFbMF0sdT1CKE1hdGguZXhwKHMuZHJpdmVbMF0pLC4xLDJlMyk7bGV0IGM9cy5mcmVxdWVuY3lbMF07Yz1jKnoqRCxjPWM+MT8xOmM7Y29uc3QgbD1NYXRoLm1pbig4LGEqLjEzKTtsZXQgZj0xL3UqTWF0aC5taW4oMS43NSwxK2wpO2ZvcihsZXQgZD0wO2Q8SDtkKyspZm9yKGxldCBoPTA7aDxuLmxlbmd0aDtoKyspe2NvbnN0IHA9dGhpcy5wM1toXSouMzYwODkxK3RoaXMucDMyW2hdKi40MTcyOSt0aGlzLnAzM1toXSouMTc3ODk2K3RoaXMucDM0W2hdKi4wNDM5NzI1O3RoaXMucDM0W2hdPXRoaXMucDMzW2hdLHRoaXMucDMzW2hdPXRoaXMucDMyW2hdLHRoaXMucDMyW2hdPXRoaXMucDNbaF0sdGhpcy5wMFtoXSs9KFkobltoXVtkXSp1LWwqcCktWSh0aGlzLnAwW2hdKSkqYyx0aGlzLnAxW2hdKz0oWSh0aGlzLnAwW2hdKS1ZKHRoaXMucDFbaF0pKSpjLHRoaXMucDJbaF0rPShZKHRoaXMucDFbaF0pLVkodGhpcy5wMltoXSkpKmMsdGhpcy5wM1toXSs9KFkodGhpcy5wMltoXSktWSh0aGlzLnAzW2hdKSkqYyxpW2hdW2RdPXAqZn1yZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoImxhZGRlci1wcm9jZXNzb3IiLG9lKTtjbGFzcyBhZSBleHRlbmRzIEF1ZGlvV29ya2xldFByb2Nlc3NvcntzdGF0aWMgZ2V0IHBhcmFtZXRlckRlc2NyaXB0b3JzKCl7cmV0dXJuW3tuYW1lOiJkaXN0b3J0IixkZWZhdWx0VmFsdWU6MH0se25hbWU6InBvc3RnYWluIixkZWZhdWx0VmFsdWU6MX1dfWNvbnN0cnVjdG9yKHtwcm9jZXNzb3JPcHRpb25zOnR9KXtzdXBlcigpLHRoaXMuc3RhcnRlZD0hMSx0aGlzLmFsZ29yaXRobT1RdCh0LmFsZ29yaXRobSl9cHJvY2Vzcyh0LGUscyl7Y29uc3Qgbj10WzBdLGk9ZVswXSxvPW5bMF0hPT12b2lkIDA7aWYodGhpcy5zdGFydGVkJiYhbylyZXR1cm4hMTt0aGlzLnN0YXJ0ZWQ9bztmb3IobGV0IGE9MDthPEg7YSsrKXtjb25zdCB1PUIoZyhzLnBvc3RnYWluLGEpLC4wMDEsMSksYz1NYXRoLmV4cG0xKGcocy5kaXN0b3J0LGEpKTtmb3IobGV0IGw9MDtsPG4ubGVuZ3RoO2wrKyl7Y29uc3QgZj1uW2xdW2FdO2lbbF1bYV09dSp0aGlzLmFsZ29yaXRobShmLGMpfX1yZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoImRpc3RvcnQtcHJvY2Vzc29yIixhZSk7Y2xhc3MgY2UgZXh0ZW5kcyBBdWRpb1dvcmtsZXRQcm9jZXNzb3J7Y29uc3RydWN0b3IoKXtzdXBlcigpLHRoaXMucG9ydC5vbm1lc3NhZ2U9dD0+e2NvbnN0e3R5cGU6ZSxwYXlsb2FkOnN9PXQuZGF0YXx8e307ZT09PSJpbml0aWFsaXplIiYmdGhpcy5pbml0aWFsaXplKHMpfSx0aGlzLmluaXRpYWxpemUoKX1pbml0aWFsaXplKHQpe3RoaXMucGhhc2U9W119c3RhdGljIGdldCBwYXJhbWV0ZXJEZXNjcmlwdG9ycygpe3JldHVyblt7bmFtZToiYmVnaW4iLGRlZmF1bHRWYWx1ZTotMSxtYXg6TnVtYmVyLlBPU0lUSVZFX0lORklOSVRZLG1pbjotMX0se25hbWU6ImVuZCIsZGVmYXVsdFZhbHVlOi0xLG1heDpOdW1iZXIuUE9TSVRJVkVfSU5GSU5JVFksbWluOi0xfSx7bmFtZToiZnJlcXVlbmN5IixkZWZhdWx0VmFsdWU6NDQwLG1pbjpOdW1iZXIuRVBTSUxPTn0se25hbWU6InBhbnNwcmVhZCIsZGVmYXVsdFZhbHVlOi40LG1pbjowLG1heDoxfSx7bmFtZToiZnJlcXNwcmVhZCIsZGVmYXVsdFZhbHVlOi4yLG1pbjowfSx7bmFtZToiZGV0dW5lIixkZWZhdWx0VmFsdWU6MCxtaW46MH0se25hbWU6InZvaWNlcyIsZGVmYXVsdFZhbHVlOjUsbWluOjEsYXV0b21hdGlvblJhdGU6ImstcmF0ZSJ9XX1wcm9jZXNzKHQsZSxzKXtjb25zdCBuPXMuYmVnaW5bMF0saT1zLmVuZFswXSxvPW4+PTAsYT1pPj0wLHU9YSYmY3VycmVudFRpbWU+PWkrLjUsYz1hJiZjdXJyZW50VGltZT49aSxsPWN1cnJlbnRUaW1lPD1uO2lmKHUpcmV0dXJuITE7aWYoY3x8bHx8IW8pcmV0dXJuITA7Y29uc3QgZj1lWzBdLGQ9cy52b2ljZXNbMF07Zm9yKGxldCBoPTA7aDxmWzBdLmxlbmd0aDtoKyspe2NvbnN0IHA9ZyhzLmRldHVuZSxoKSxtPWcocy5mcmVxc3ByZWFkLGgpLEk9ZyhzLnBhbnNwcmVhZCxoKSouNSsuNTtsZXQgVD1NYXRoLnNxcnQoMS1JKSxiPU1hdGguc3FydChJKSx3PWcocy5mcmVxdWVuY3ksaCk7dz1ldCh3LHAvMTAwKTtjb25zdCBNPVJ0KGQsbSk7Zm9yKGxldCB2PTA7djxkO3YrKyl7Y29uc3QgUz1ldCh3LE0odikpLHk9SihTKkQpO3RoaXMucGhhc2Vbdl09dGhpcy5waGFzZVt2XT8/TWF0aC5yYW5kb20oKTtjb25zdCB4PWd0LnNhd2JsZXAodGhpcy5waGFzZVt2XSx5KTtmWzBdW2hdKz14KlQsZlsxXVtoXSs9eCpiO2xldCBBPXRoaXMucGhhc2Vbdl0reTtBPj0xJiYoQS09MSksdGhpcy5waGFzZVt2XT1BO2NvbnN0IE89VDtUPWIsYj1PfX1yZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoInN1cGVyc2F3LW9zY2lsbGF0b3IiLGNlKTtjb25zdCB1ZT0yMDQ4LGJ0PW5ldyBNYXA7ZnVuY3Rpb24gaGUocil7aWYoIWJ0LmhhcyhyKSl7Y29uc3QgdD1uZXcgRmxvYXQzMkFycmF5KHIpO2ZvcihsZXQgZT0wO2U8cjtlKyspdFtlXT0uNSooMS1NYXRoLmNvcyh6KmUvcikpO2J0LnNldChyLHQpfXJldHVybiBidC5nZXQocil9Y2xhc3MgbGUgZXh0ZW5kcyAke3N0YXRpYyBnZXQgcGFyYW1ldGVyRGVzY3JpcHRvcnMoKXtyZXR1cm5be25hbWU6InBpdGNoRmFjdG9yIixkZWZhdWx0VmFsdWU6MX1dfWNvbnN0cnVjdG9yKHQpe3QucHJvY2Vzc29yT3B0aW9ucz17YmxvY2tTaXplOnVlfSxzdXBlcih0KSx0aGlzLnRpbWVDdXJzb3I9MCx0aGlzLmZmdFNpemU9dGhpcy5ibG9ja1NpemUsdGhpcy5pbnZmZnRTaXplPTEvdGhpcy5mZnRTaXplLHRoaXMuaGFubldpbmRvdz1oZSh0aGlzLmZmdFNpemUpLHRoaXMuZmZ0PW5ldyBMdCh0aGlzLmZmdFNpemUpLHRoaXMuZnJlcUNvbXBsZXhCdWZmZXI9dGhpcy5mZnQuY3JlYXRlQ29tcGxleEFycmF5KCksdGhpcy5mcmVxQ29tcGxleEJ1ZmZlclNoaWZ0ZWQ9dGhpcy5mZnQuY3JlYXRlQ29tcGxleEFycmF5KCksdGhpcy50aW1lQ29tcGxleEJ1ZmZlcj10aGlzLmZmdC5jcmVhdGVDb21wbGV4QXJyYXkoKSx0aGlzLm1hZ25pdHVkZXM9bmV3IEZsb2F0MzJBcnJheSh0aGlzLmZmdFNpemUvMisxKSx0aGlzLnBlYWtJbmRleGVzPW5ldyBJbnQzMkFycmF5KHRoaXMubWFnbml0dWRlcy5sZW5ndGgpLHRoaXMubmJQZWFrcz0wfXByb2Nlc3NPTEEodCxlLHMpe2xldCBuPXMucGl0Y2hGYWN0b3Jbcy5waXRjaEZhY3Rvci5sZW5ndGgtMV07bjwwJiYobj1uKi4yNSksbj1NYXRoLm1heCgwLG4rMSk7Zm9yKGxldCBpPTA7aTx0aGlzLm5iSW5wdXRzO2krKylmb3IobGV0IG89MDtvPHRbaV0ubGVuZ3RoO28rKyl7Y29uc3QgYT10W2ldW29dLHU9ZVtpXVtvXTt0aGlzLmFwcGx5SGFubldpbmRvdyhhKSx0aGlzLmZmdC5yZWFsVHJhbnNmb3JtKHRoaXMuZnJlcUNvbXBsZXhCdWZmZXIsYSksdGhpcy5jb21wdXRlTWFnbml0dWRlcygpLHRoaXMuZmluZFBlYWtzKCksdGhpcy5zaGlmdFBlYWtzKG4pLHRoaXMuZmZ0LmNvbXBsZXRlU3BlY3RydW0odGhpcy5mcmVxQ29tcGxleEJ1ZmZlclNoaWZ0ZWQpLHRoaXMuZmZ0LmludmVyc2VUcmFuc2Zvcm0odGhpcy50aW1lQ29tcGxleEJ1ZmZlcix0aGlzLmZyZXFDb21wbGV4QnVmZmVyU2hpZnRlZCksdGhpcy5mZnQuZnJvbUNvbXBsZXhBcnJheSh0aGlzLnRpbWVDb21wbGV4QnVmZmVyLHUpLHRoaXMuYXBwbHlIYW5uV2luZG93KHUpfXRoaXMudGltZUN1cnNvcis9dGhpcy5ob3BTaXplfWFwcGx5SGFubldpbmRvdyh0KXtmb3IobGV0IGU9MDtlPHRoaXMuYmxvY2tTaXplO2UrKyl0W2VdKj10aGlzLmhhbm5XaW5kb3dbZV0qMS42Mn1jb21wdXRlTWFnbml0dWRlcygpe2xldCB0PTAsZT0wO2Zvcig7dDx0aGlzLm1hZ25pdHVkZXMubGVuZ3RoOyl7Y29uc3Qgcz10aGlzLmZyZXFDb21wbGV4QnVmZmVyW2VdLG49dGhpcy5mcmVxQ29tcGxleEJ1ZmZlcltlKzFdO3RoaXMubWFnbml0dWRlc1t0XT1zKioyK24qKjIsdCs9MSxlKz0yfX1maW5kUGVha3MoKXt0aGlzLm5iUGVha3M9MDtsZXQgdD0yO2NvbnN0IGU9dGhpcy5tYWduaXR1ZGVzLmxlbmd0aC0yO2Zvcig7dDxlOyl7Y29uc3Qgcz10aGlzLm1hZ25pdHVkZXNbdF07aWYodGhpcy5tYWduaXR1ZGVzW3QtMV0+PXN8fHRoaXMubWFnbml0dWRlc1t0LTJdPj1zKXt0Kys7Y29udGludWV9aWYodGhpcy5tYWduaXR1ZGVzW3QrMV0+PXN8fHRoaXMubWFnbml0dWRlc1t0KzJdPj1zKXt0Kys7Y29udGludWV9dGhpcy5wZWFrSW5kZXhlc1t0aGlzLm5iUGVha3NdPXQsdGhpcy5uYlBlYWtzKyssdCs9Mn19c2hpZnRQZWFrcyh0KXt0aGlzLmZyZXFDb21wbGV4QnVmZmVyU2hpZnRlZC5maWxsKDApO2ZvcihsZXQgZT0wO2U8dGhpcy5uYlBlYWtzO2UrKyl7Y29uc3Qgcz10aGlzLnBlYWtJbmRleGVzW2VdLG49dHQocyp0KTtpZihuPnRoaXMubWFnbml0dWRlcy5sZW5ndGgpYnJlYWs7bGV0IGk9MCxvPXRoaXMuZmZ0U2l6ZTtlPjAmJihpPXMtdHQoKHMtdGhpcy5wZWFrSW5kZXhlc1tlLTFdKS8yKSksZTx0aGlzLm5iUGVha3MtMSYmKG89cytKdCgodGhpcy5wZWFrSW5kZXhlc1tlKzFdLXMpLzIpKTtjb25zdCBhPWktcyx1PW8tcyxjPXoqdGhpcy5pbnZmZnRTaXplKihuLXMpLGw9TWF0aC5jb3MoYyp0aGlzLnRpbWVDdXJzb3IpLGY9TWF0aC5zaW4oYyp0aGlzLnRpbWVDdXJzb3IpO2ZvcihsZXQgZD1hO2Q8dTtkKyspe2NvbnN0IGg9cytkLHA9bitkO2lmKHA+PXRoaXMubWFnbml0dWRlcy5sZW5ndGgpYnJlYWs7Y29uc3QgbT0yKmgsST1tKzEsVD10aGlzLmZyZXFDb21wbGV4QnVmZmVyW21dLGI9dGhpcy5mcmVxQ29tcGxleEJ1ZmZlcltJXSx3PVQqbC1iKmYsTT1UKmYrYipsLHY9MipwLFM9disxO3RoaXMuZnJlcUNvbXBsZXhCdWZmZXJTaGlmdGVkW3ZdKz13LHRoaXMuZnJlcUNvbXBsZXhCdWZmZXJTaGlmdGVkW1NdKz1NfX19fXJlZ2lzdGVyUHJvY2Vzc29yKCJwaGFzZS12b2NvZGVyLXByb2Nlc3NvciIsbGUpO2NsYXNzIGZlIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29ye2NvbnN0cnVjdG9yKCl7c3VwZXIoKSx0aGlzLnBoaT0tUix0aGlzLlkwPTAsdGhpcy5ZMT0wLHRoaXMuUFc9Uix0aGlzLkI9Mi4zLHRoaXMuZHBoaWY9MCx0aGlzLmVudmY9MH1zdGF0aWMgZ2V0IHBhcmFtZXRlckRlc2NyaXB0b3JzKCl7cmV0dXJuW3tuYW1lOiJiZWdpbiIsZGVmYXVsdFZhbHVlOjAsbWF4Ok51bWJlci5QT1NJVElWRV9JTkZJTklUWSxtaW46MH0se25hbWU6ImVuZCIsZGVmYXVsdFZhbHVlOjAsbWF4Ok51bWJlci5QT1NJVElWRV9JTkZJTklUWSxtaW46MH0se25hbWU6ImZyZXF1ZW5jeSIsZGVmYXVsdFZhbHVlOjQ0MCxtaW46TnVtYmVyLkVQU0lMT059LHtuYW1lOiJkZXR1bmUiLGRlZmF1bHRWYWx1ZTowLG1pbjpOdW1iZXIuTkVHQVRJVkVfSU5GSU5JVFksbWF4Ok51bWJlci5QT1NJVElWRV9JTkZJTklUWX0se25hbWU6InB1bHNld2lkdGgiLGRlZmF1bHRWYWx1ZToxLG1pbjowLG1heDpOdW1iZXIuUE9TSVRJVkVfSU5GSU5JVFl9XX1wcm9jZXNzKHQsZSxzKXtpZih0aGlzLmRpc2Nvbm5lY3RlZClyZXR1cm4hMTtpZihjdXJyZW50VGltZTw9cy5iZWdpblswXSlyZXR1cm4hMDtpZihjdXJyZW50VGltZT49cy5lbmRbMF0pcmV0dXJuITE7Y29uc3Qgbj1lWzBdO2xldCBpPTEsbztmb3IobGV0IGE9MDthPChuWzBdLmxlbmd0aD8/MCk7YSsrKXtjb25zdCB1PSgxLUIoZyhzLnB1bHNld2lkdGgsYSksLS45OSwuOTkpKSpSLGM9ZyhzLmRldHVuZSxhKSxsPWV0KGcocy5mcmVxdWVuY3ksYSksYy8xMDApO289bCp6KkQsdGhpcy5kcGhpZis9LjEqKG8tdGhpcy5kcGhpZiksaSo9Ljk5OTgsdGhpcy5lbnZmKz0uMSooaS10aGlzLmVudmYpLHRoaXMuQj0yLjMqKDEtMWUtNCpsKSx0aGlzLkI8MCYmKHRoaXMuQj0wKSx0aGlzLnBoaSs9dGhpcy5kcGhpZix0aGlzLnBoaT49UiYmKHRoaXMucGhpLT16KTtsZXQgZj1NYXRoLmNvcyh0aGlzLnBoaSt0aGlzLkIqdGhpcy5ZMCk7dGhpcy5ZMD0uNSooZit0aGlzLlkwKTtsZXQgZD1NYXRoLmNvcyh0aGlzLnBoaSt0aGlzLkIqdGhpcy5ZMSt1KTt0aGlzLlkxPS41KihkK3RoaXMuWTEpO2ZvcihsZXQgaD0wO2g8bi5sZW5ndGg7aCsrKW5baF1bYV09LjE1KihmLWQpKnRoaXMuZW52Zn1yZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoInB1bHNlLW9zY2lsbGF0b3IiLGZlKTtjb25zdCBJdD17Yml0QzpmdW5jdGlvbihyLHQsZSl7cmV0dXJuIHImdD9lOjB9LGJyOmZ1bmN0aW9uKHIsdD04KXtpZih0PjMyKXRocm93IG5ldyBFcnJvcigiYnIoKSBTaXplIGNhbm5vdCBiZSBncmVhdGVyIHRoYW4gMzIiKTtsZXQgZT0wO2ZvcihsZXQgcz0wO3M8dDtzKyspZXw9SXQuYml0QyhyLDE8PHMsMTw8dC0ocysxKSk7cmV0dXJuIGV9LHNpbmY6ZnVuY3Rpb24ocil7cmV0dXJuIE1hdGguc2luKHIqUi8xMjgpfSxjb3NmOmZ1bmN0aW9uKHIpe3JldHVybiBNYXRoLmNvcyhyKlIvMTI4KX0sdGFuZjpmdW5jdGlvbihyKXtyZXR1cm4gTWF0aC50YW4ocipSLzEyOCl9LHJlZ0c6ZnVuY3Rpb24ocix0KXtyZXR1cm4gdC50ZXN0KHIudG9TdHJpbmcoMikpfX07bGV0IHV0LF90O2Z1bmN0aW9uIGRlKHIpe2lmKHV0PT1udWxsKXt1dD1PYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyhNYXRoKSxfdD11dC5tYXAocz0+TWF0aFtzXSk7Y29uc3QgdD1PYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyhJdCksZT10Lm1hcChzPT5JdFtzXSk7dXQucHVzaCgiaW50Iiwid2luZG93IiwuLi50KSxfdC5wdXNoKE1hdGguZmxvb3IsZ2xvYmFsVGhpcywuLi5lKX1yZXR1cm4gbmV3IEZ1bmN0aW9uKC4uLnV0LCJ0IixgcmV0dXJuIDAsCiR7cnx8MH07YCkuYmluZChnbG9iYWxUaGlzLC4uLl90KX1jbGFzcyBwZSBleHRlbmRzIEF1ZGlvV29ya2xldFByb2Nlc3Nvcntjb25zdHJ1Y3Rvcigpe3N1cGVyKCksdGhpcy5wb3J0Lm9ubWVzc2FnZT10PT57bGV0e2NvZGVUZXh0OmV9PXQuZGF0YTtjb25zdHtieXRlQmVhdFN0YXJ0VGltZTpzfT10LmRhdGE7cyE9bnVsbCYmKHRoaXMudD0wLHRoaXMuaW5pdGlhbE9mZnNldD1NYXRoLmZsb29yKHMpKSxlPWUudHJpbSgpLnJlcGxhY2UoL15ldmFsXCh1bmVzY2FwZVwoZXNjYXBlKD86YHxcKCd8XCgifFwoYCkoLio/KSg/OmB8J1wpfCJcKXxgXCkpLnJlcGxhY2VcKFwvdVwoXC5cLlwpXC9nLFsiJ2BdXCQxJVsiJ2BdXClcKVwpJC8sKG4saSk9PnVuZXNjYXBlKGVzY2FwZShpKS5yZXBsYWNlKC91KC4uKS9nLCIkMSUiKSkpLHRoaXMuZnVuYz1kZShlKX0sdGhpcy5pbml0aWFsT2Zmc2V0PTAsdGhpcy50PW51bGwsdGhpcy5mdW5jPW51bGx9c3RhdGljIGdldCBwYXJhbWV0ZXJEZXNjcmlwdG9ycygpe3JldHVyblt7bmFtZToiYmVnaW4iLGRlZmF1bHRWYWx1ZTowLG1heDpOdW1iZXIuUE9TSVRJVkVfSU5GSU5JVFksbWluOjB9LHtuYW1lOiJmcmVxdWVuY3kiLGRlZmF1bHRWYWx1ZTo0NDAsbWluOk51bWJlci5FUFNJTE9OfSx7bmFtZToiZGV0dW5lIixkZWZhdWx0VmFsdWU6MCxtaW46TnVtYmVyLk5FR0FUSVZFX0lORklOSVRZLG1heDpOdW1iZXIuUE9TSVRJVkVfSU5GSU5JVFl9LHtuYW1lOiJlbmQiLGRlZmF1bHRWYWx1ZTowLG1heDpOdW1iZXIuUE9TSVRJVkVfSU5GSU5JVFksbWluOjB9XX1wcm9jZXNzKHQsZSxzKXtpZih0aGlzLmRpc2Nvbm5lY3RlZClyZXR1cm4hMTtpZihjdXJyZW50VGltZTw9cy5iZWdpblswXSlyZXR1cm4hMDtpZihjdXJyZW50VGltZT49cy5lbmRbMF0pcmV0dXJuITE7dGhpcy50PT1udWxsJiYodGhpcy50PXMuYmVnaW5bMF0qc2FtcGxlUmF0ZSk7Y29uc3Qgbj1lWzBdLGk9MjU2KkQ7Zm9yKGxldCBvPTA7bzxuWzBdLmxlbmd0aDtvKyspe2NvbnN0IGE9ZyhzLmRldHVuZSxvKSx1PWV0KGcocy5mcmVxdWVuY3ksbyksYS8xMDApLGM9aSp1KnRoaXMudCt0aGlzLmluaXRpYWxPZmZzZXQsZj0odGhpcy5mdW5jKGMpJjI1NSkvMTI3LjUtMSxkPUIoZiouMiwtLjQsLjQpO2ZvcihsZXQgaD0wO2g8bi5sZW5ndGg7aCsrKW5baF1bb109ZDt0aGlzLnQrK31yZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoImJ5dGUtYmVhdC1wcm9jZXNzb3IiLHBlKTtjbGFzcyBtZSBleHRlbmRzIEF1ZGlvV29ya2xldFByb2Nlc3NvcntzdGF0aWMgZ2V0IHBhcmFtZXRlckRlc2NyaXB0b3JzKCl7cmV0dXJuW3tuYW1lOiJiZWdpbiIsZGVmYXVsdFZhbHVlOjB9LHtuYW1lOiJlbmQiLGRlZmF1bHRWYWx1ZTowfSx7bmFtZToiZnJlcTAiLGRlZmF1bHRWYWx1ZTozNTIwfSx7bmFtZToiZnJlcTEiLGRlZmF1bHRWYWx1ZTo1NX0se25hbWU6InBjdXJ2ZSIsZGVmYXVsdFZhbHVlOi41fV19Y29uc3RydWN0b3IoKXtzdXBlcigpLHRoaXMucDA9LjAwNjY5OTY4Nyx0aGlzLnAxPTE4ODQ2MDZlLTExLHRoaXMudGltZT0wfXByb2Nlc3ModCxlLHMpe2NvbnN0IG49cy5iZWdpblswXSxpPXMuZW5kWzBdO2lmKGN1cnJlbnRUaW1lPj1pKXJldHVybiExO2lmKGN1cnJlbnRUaW1lPD1uKXJldHVybiEwO2NvbnN0IG89ZVswXVswXSxhPXMuZnJlcTBbMF0sdT1zLmZyZXExWzBdLGM9cy5wY3VydmVbMF0sbD0oMS1jKSp0aGlzLnAwK2MqdGhpcy5wMSxmPUQqMS8oaS1uKTtmb3IobGV0IGQ9MDtkPG8ubGVuZ3RoO2QrKylvW2RdPXUrKGEtdSkvKDErdGhpcy50aW1lL2wpLHRoaXMudGltZSs9ZjtyZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoImdvYWJkLWZyZXEtZW52LXByb2Nlc3NvciIsbWUpO2NsYXNzIHZlIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29ye3N0YXRpYyBnZXQgcGFyYW1ldGVyRGVzY3JpcHRvcnMoKXtyZXR1cm5be25hbWU6ImJlZ2luIixkZWZhdWx0VmFsdWU6MH0se25hbWU6ImVuZCIsZGVmYXVsdFZhbHVlOjB9LHtuYW1lOiJhdHRhY2siLGRlZmF1bHRWYWx1ZTouMDA1LG1pblZhbHVlOjB9LHtuYW1lOiJkZWNheSIsZGVmYXVsdFZhbHVlOi4xNCxtaW5WYWx1ZTowfSx7bmFtZToic3VzdGFpbiIsZGVmYXVsdFZhbHVlOjAsbWluVmFsdWU6MCxtYXhWYWx1ZToxfSx7bmFtZToicmVsZWFzZSIsZGVmYXVsdFZhbHVlOi4xLG1pblZhbHVlOjB9LHtuYW1lOiJhdHRhY2tDdXJ2ZSIsZGVmYXVsdFZhbHVlOjAsbWluVmFsdWU6LTEsbWF4VmFsdWU6MX0se25hbWU6ImRlY2F5Q3VydmUiLGRlZmF1bHRWYWx1ZTowLG1pblZhbHVlOi0xLG1heFZhbHVlOjF9LHtuYW1lOiJyZWxlYXNlQ3VydmUiLGRlZmF1bHRWYWx1ZTowLG1pblZhbHVlOi0xLG1heFZhbHVlOjF9LHtuYW1lOiJkZXB0aCIsZGVmYXVsdFZhbHVlOjF9LHtuYW1lOiJtaW4iLGRlZmF1bHRWYWx1ZTotMWU5fSx7bmFtZToibWF4IixkZWZhdWx0VmFsdWU6MWU5fSx7bmFtZToicmV0cmlnZ2VyIixkZWZhdWx0VmFsdWU6MSxtaW5WYWx1ZTowLG1heFZhbHVlOjF9XX1jb25zdHJ1Y3Rvcigpe3N1cGVyKCksdGhpcy52YWw9MCx0aGlzLnNlZ0lkeD0wLHRoaXMuc3RhdGU9MCx0aGlzLmJlZ2luVGltZT0wLHRoaXMuZW5kVGltZT0wLHRoaXMuYXR0YWNrU3RhcnQ9MH1fd2FycCh0LGUscz04KXtpZih0PT09MHx8dD09PTEpcmV0dXJuIHQ7aWYoZT4wKXtjb25zdCBuPTErcyplO3JldHVybiAxLU1hdGgucG93KDEtdCxuKX1lbHNle2NvbnN0IG49MS1zKmU7cmV0dXJuIE1hdGgucG93KHQsbil9fV9hZHZhbmNlKHQsZSxzLG4pe2lmKHM9PT0wfHx0PT09ZSl0aGlzLnZhbD1lO2Vsc2V7Y29uc3QgaT1NYXRoLm1pbigxLChjdXJyZW50VGltZS10aGlzLmJlZ2luVGltZSkvcyksbz10aGlzLl93YXJwKGksbik7dGhpcy52YWw9dCsoZS10KSpvfX1wcm9jZXNzKHQsZSxzKXtjb25zdCBuPXMuYmVnaW5bMF0saT1zLmVuZFswXTtpZihjdXJyZW50VGltZT49aSlyZXR1cm4hMTtpZihjdXJyZW50VGltZTw9bilyZXR1cm4hMDtjb25zdCBvPWVbMF1bMF0sYT1nKHMucmV0cmlnZ2VyLDApPj0uNTtuIT09dGhpcy5iZWdpblRpbWUmJih0aGlzLnN0YXRlPT09MHx8YSkmJih0aGlzLmJlZ2luVGltZT1uLHRoaXMuc3RhdGU9MSx0aGlzLmVuZFRpbWU9ZyhzLmVuZCwwKSx0aGlzLmF0dGFja1N0YXJ0PXRoaXMudmFsKTtjb25zdCB1PXRoaXMuZW5kVGltZS10aGlzLmJlZ2luVGltZTtmb3IobGV0IGM9MDtjPG8ubGVuZ3RoO2MrKyl7Y29uc3QgbD1nKHMuYXR0YWNrLGMpLGY9ZyhzLmRlY2F5LGMpLGQ9ZyhzLnN1c3RhaW4sYyksaD1nKHMucmVsZWFzZSxjKSxwPWcocy5hdHRhY2tDdXJ2ZSxjKSxtPWcocy5kZWNheUN1cnZlLGMpLEk9ZyhzLnJlbGVhc2VDdXJ2ZSxjKSxUPWcocy5kZXB0aCxjKSxiPWcocy5taW4sYyksdz1nKHMubWF4LGMpLE09W3t0aW1lOk51bWJlci5QT1NJVElWRV9JTkZJTklUWSxzdGFydDowLHRhcmdldDowfSx7dGltZTpsLHN0YXJ0OnRoaXMuYXR0YWNrU3RhcnQsdGFyZ2V0OjEsY3VydmU6cH0se3RpbWU6bCtmLHN0YXJ0OjEsdGFyZ2V0OmQsY3VydmU6bX0se3RpbWU6dSxzdGFydDpkLHRhcmdldDpkfSx7dGltZTp1K2gsc3RhcnQ6ZCx0YXJnZXQ6MCxjdXJ2ZTpJfV07bGV0e3RpbWU6dixzdGFydDpTLHRhcmdldDp5LGN1cnZlOnh9PU1bdGhpcy5zdGF0ZV07Zm9yKHRoaXMuX2FkdmFuY2UoUyx5LHYseCk7Y3VycmVudFRpbWUtdGhpcy5iZWdpblRpbWU+PXY7KXRoaXMuc3RhdGU9KHRoaXMuc3RhdGUrMSklTS5sZW5ndGgsdj1NW3RoaXMuc3RhdGVdLnRpbWU7b1tjXT1CKHRoaXMudmFsKlQsYix3KX1yZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoImVudmVsb3BlLXByb2Nlc3NvciIsdmUpO2NvbnN0IFA9T2JqZWN0LmZyZWV6ZSh7Tk9ORTowLEFTWU06MSxNSVJST1I6MixCRU5EUDozLEJFTkRNOjQsQkVORE1QOjUsU1lOQzo2LFFVQU5UOjcsRk9MRDo4LFBXTTo5LE9SQklUOjEwLFNQSU46MTEsQ0hBT1M6MTIsUFJJTUVTOjEzLEJJTkFSWToxNCxCUk9XTklBTjoxNSxSRUNJUFJPQ0FMOjE2LFdPUk1IT0xFOjE3LExPR0lTVElDOjE4LFNJR01PSUQ6MTksRlJBQ1RBTDoyMCxGTElQOjIxfSk7ZnVuY3Rpb24gZ2Uocil7cmV0dXJuIHI9cisyMTI3OTEyMjE0KyhyPDwxMikscj1yXjMzNDUwNzI3MDBecj4+PjE5LHI9ciszNzQ3NjEzOTMrKHI8PDUpLHI9ciszNTUwNjM1MTE2XnI8PDkscj1yKzQyNTE5OTM3OTcrKHI8PDMpLHI9cl4zMDQyNTk0NTY5XnI+Pj4xNixyPj4+MH1jb25zdCBEdD1yPT4oZ2Uocik+Pj44KS8xNjc3NzIxNjtmdW5jdGlvbiBiZShyLHQpe2xldCBlPTA7Zm9yKGxldCBzPTA7czx0O3MrKyllPWU8PDF8ciYxLHI+Pj49MTtyZXR1cm4gZX1mdW5jdGlvbiBJZShyKXtjb25zdCB0PU1hdGguZmxvb3IociksZT1yLXQscz1EdCh0KSxuPUR0KHQrMSk7cmV0dXJuIHMrKG4tcykqZX1mdW5jdGlvbiBfZShyLHQ9NCl7bGV0IGU9LjUscz0wLG49MCxpPTE7Zm9yKGxldCBvPTA7bzx0O28rKylzKz1lKkllKHIqaSksbis9ZSxlKj0uNSxpKj0yO3JldHVybiBzL24qMi0xfWNvbnN0IFR0PXt9O2NsYXNzIFRlIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29ye3N0YXRpYyBnZXQgcGFyYW1ldGVyRGVzY3JpcHRvcnMoKXtyZXR1cm5be25hbWU6ImJlZ2luIixkZWZhdWx0VmFsdWU6LTEsbWluOi0xLG1heDpOdW1iZXIuUE9TSVRJVkVfSU5GSU5JVFl9LHtuYW1lOiJlbmQiLGRlZmF1bHRWYWx1ZTotMSxtaW46LTEsbWF4Ok51bWJlci5QT1NJVElWRV9JTkZJTklUWX0se25hbWU6ImZyZXF1ZW5jeSIsZGVmYXVsdFZhbHVlOjQ0MCxtaW46TnVtYmVyLkVQU0lMT059LHtuYW1lOiJkZXR1bmUiLGRlZmF1bHRWYWx1ZTowfSx7bmFtZToiZnJlcXNwcmVhZCIsZGVmYXVsdFZhbHVlOi4xOCxtaW46MH0se25hbWU6InBvc2l0aW9uIixkZWZhdWx0VmFsdWU6MCxtaW46MCxtYXg6MX0se25hbWU6IndhcnAiLGRlZmF1bHRWYWx1ZTowLG1pbjowLG1heDoxfSx7bmFtZToid2FycE1vZGUiLGRlZmF1bHRWYWx1ZTowfSx7bmFtZToidm9pY2VzIixkZWZhdWx0VmFsdWU6MSxtaW46MSxhdXRvbWF0aW9uUmF0ZToiay1yYXRlIn0se25hbWU6InBhbnNwcmVhZCIsZGVmYXVsdFZhbHVlOi43LG1pbjowLG1heDoxfSx7bmFtZToicGhhc2VyYW5kIixkZWZhdWx0VmFsdWU6MCxtaW46MCxtYXg6MX1dfWNvbnN0cnVjdG9yKHQpe3N1cGVyKHQpLHRoaXMucG9ydC5vbm1lc3NhZ2U9ZT0+e2NvbnN0e3R5cGU6cyxwYXlsb2FkOm59PWUuZGF0YXx8e307cz09PSJpbml0aWFsaXplIiYmdGhpcy5pbml0aWFsaXplKG4pfSx0aGlzLmluaXRpYWxpemUoKX1pbml0aWFsaXplKHQpe2lmKHRoaXMudGFibGU9bnVsbCx0aGlzLmZyYW1lTGVuPW51bGwsdGhpcy5udW1GcmFtZXM9bnVsbCx0aGlzLnBoYXNlPVtdLHQhPW51bGwmJnQua2V5KXtjb25zdCBlPXQua2V5O3RoaXMuZnJhbWVMZW49dC5mcmFtZUxlbixUdFtlXXx8KFR0W2VdPXQuZnJhbWVzKSx0aGlzLnRhYmxlPVR0W2VdLHRoaXMubnVtRnJhbWVzPXRoaXMudGFibGUubGVuZ3RofX1fbWlycm9yKHQpe3JldHVybiAxLU1hdGguYWJzKDIqdC0xKX1fdG9CaXRzKHQsZT0yLHM9MTIpe2NvbnN0IG49cysoZS1zKSp0O3JldHVybntiOm4sbjp0dChNYXRoLnBvdygyLG4pKX19X3dhcnBQaGFzZSh0LGUscyl7c3dpdGNoKHMpe2Nhc2UgUC5OT05FOnJldHVybiB0O2Nhc2UgUC5BU1lNOntjb25zdCBuPS4wMSsuOTkqZTtyZXR1cm4gdDxuPy41KnQvbjouNSsuNSoodC1uKS8oMS1uKX1jYXNlIFAuTUlSUk9SOnJldHVybiB0aGlzLl9taXJyb3IodGhpcy5fd2FycFBoYXNlKHQsZSxQLkFTWU0pKTtjYXNlIFAuQkVORFA6cmV0dXJuIE1hdGgucG93KHQsMSszKmUpO2Nhc2UgUC5CRU5ETTpyZXR1cm4gTWF0aC5wb3codCwxLygxKzMqZSkpO2Nhc2UgUC5CRU5ETVA6cmV0dXJuIGU8LjU/dGhpcy5fd2FycFBoYXNlKHQsMS0yKmUsMyk6dGhpcy5fd2FycFBoYXNlKHQsMiplLTEsMik7Y2FzZSBQLlNZTkM6e2NvbnN0IG49TWF0aC5wb3coMTYsZSoqMik7cmV0dXJuIHQqbiUxfWNhc2UgUC5RVUFOVDp7Y29uc3R7bn09dGhpcy5fdG9CaXRzKGUpO3JldHVybiBYKHQqbikvbn1jYXNlIFAuRk9MRDp7Y29uc3QgaT0xK01hdGgubWF4KDEsdHQoNyplKSk7cmV0dXJuIE1hdGguYWJzKEV0KGkqdCktLjUpKjJ9Y2FzZSBQLlBXTTp7Y29uc3Qgbj1CKC41Ky40OSooMiplLTEpLDAsMSk7cmV0dXJuIHQ8bj90L24qLjU6LjUrKHQtbikvKDEtbikqLjV9Y2FzZSBQLk9SQklUOntjb25zdCBuPS41KmU7cmV0dXJuIEoodCtuKk1hdGguc2luKHoqMyp0KSl9Y2FzZSBQLlNQSU46e2NvbnN0IG49LjUqZSx7bjppfT10aGlzLl90b0JpdHMoZSwxLDYpO3JldHVybiBKKHQrbipNYXRoLnNpbih6KmkqdCkpfWNhc2UgUC5DSEFPUzp7Y29uc3QgaT0oMy43Ky4zKmUpKnQqKDEtdCk7cmV0dXJuIEIoKDEtZSkqdCtlKmksMCwxKX1jYXNlIFAuUFJJTUVTOntjb25zdCBuPW89PntpZihvPDIpcmV0dXJuITE7aWYobyUyPT09MClyZXR1cm4gbz09PTI7Zm9yKGxldCBhPTM7YSoqMjw9bzthKz0yKWlmKG8lYT09PTApcmV0dXJuITE7cmV0dXJuITB9O2xldHtuOml9PXRoaXMuX3RvQml0cyhlLDMpO2Zvcig7IW4oaSk7KWkrKztyZXR1cm4gWCh0KmkpL2l9Y2FzZSBQLkJJTkFSWTp7bGV0e2I6bn09dGhpcy5fdG9CaXRzKGUsMyk7bj10dChuKTtjb25zdCBpPTE8PG4sbz1YKHQqaSk7cmV0dXJuIGJlKG8sbikvaX1jYXNlIFAuQlJPV05JQU46e2NvbnN0IG49LjI1KmUqX2UoNjQqdCw0KTtyZXR1cm4gSih0K24pfWNhc2UgUC5SRUNJUFJPQ0FMOntjb25zdCBuPTIrNCplLGk9dCpuLG89dCsoMS10KSpuLGE9bz4xZS0xMj9pL286MDtyZXR1cm4gQihhLDAsMSl9Y2FzZSBQLldPUk1IT0xFOntjb25zdCBuPUIoLjgqZSwwLDEpLGk9LjUqKDEtbiksbz0uNSooMStuKTtyZXR1cm4gdDxpP3QvaSouNTp0Pm8/LjUqKDErKHQtbykvKDEtbykpOi41fWNhc2UgUC5MT0dJU1RJQzp7bGV0IG49dDtjb25zdCBpPTMuNisuNCplLG89MSt0dCgyKmUpO2ZvcihsZXQgYT0wO2E8bzthKyspbj1pKm4qKDEtbik7cmV0dXJuIEIobiwwLDEpfWNhc2UgUC5TSUdNT0lEOntjb25zdCBuPTErMTAqZSxpPXQtLjUsbz0xLygxK01hdGguZXhwKC1uKmkpKSxhPTEvKDErTWF0aC5leHAoLjUqbikpLHU9MS8oMStNYXRoLmV4cCgtLjUqbikpO3JldHVybihvLWEpLyh1LWEpfWNhc2UgUC5GUkFDVEFMOntjb25zdCBuPS41Kk1hdGguc2luKHoqdCkqZTtyZXR1cm4gSih0K24pfWNhc2UgUC5GTElQOnJldHVybiB0O2RlZmF1bHQ6cmV0dXJuIHR9fV9zYW1wbGVGcmFtZSh0LGUpe2NvbnN0IHM9dC5sZW5ndGgsbj1lKnM7bGV0IGk9bnwwO2k+PXMmJihpPTApO2NvbnN0IG89bi1pLGE9dFtpXTtsZXQgdT1pKzE7dT49cyYmKHU9MCk7Y29uc3QgYz10W3VdO3JldHVybiBhKyhjLWEpKm99cHJvY2Vzcyh0LGUscyl7Y29uc3Qgbj1zLmJlZ2luWzBdLGk9cy5lbmRbMF0sbz1uPj0wLGE9aT49MCx1PWEmJmN1cnJlbnRUaW1lPj1pKy41LGM9YSYmY3VycmVudFRpbWU+PWksbD1jdXJyZW50VGltZTw9bjtpZih1KXJldHVybiExO2lmKGN8fGx8fCFvKXJldHVybiEwO2NvbnN0IGY9ZVswXVswXSxkPWVbMF1bMV18fGVbMF1bMF07aWYoIXRoaXMudGFibGUpcmV0dXJuIGYuZmlsbCgwKSxkIT09ZiYmZC5zZXQoZiksITA7Y29uc3QgaD1zLnZvaWNlc1swXTtmb3IobGV0IHA9MDtwPGYubGVuZ3RoO3ArKyl7Y29uc3QgbT1nKHMuZGV0dW5lLHApLEk9ZyhzLmZyZXFzcHJlYWQscCksYj1CKGcocy5wb3NpdGlvbixwKSwwLDEpKih0aGlzLm51bUZyYW1lcy0xKSx3PWJ8MCxNPWItdyx2PUIoZyhzLndhcnAscCksMCwxKSxTPWcocy53YXJwTW9kZSxwKSx5PUIoZyhzLnBoYXNlcmFuZCxwKSwwLDEpLHg9aD4xP0IoZyhzLnBhbnNwcmVhZCxwKSwwLDEpOjAsQT1NYXRoLnNxcnQoLjUtLjUqeCksTz1NYXRoLnNxcnQoLjUrLjUqeCk7bGV0IE49ZyhzLmZyZXF1ZW5jeSxwKTtOPWV0KE4sbS8xMDApO2NvbnN0IEY9MS9NYXRoLnNxcnQoaCkscT1SdChoLEkpO2ZvcihsZXQgVj0wO1Y8aDtWKyspe2NvbnN0IFc9KFYmMSk9PTE7bGV0IEM9QSxqPU87VyYmKEM9TyxqPUEpO2NvbnN0IEs9ZXQoTixxKFYpKSpEO3RoaXMucGhhc2VbVl09dGhpcy5waGFzZVtWXT8/TWF0aC5yYW5kb20oKSp5O2NvbnN0IEc9dGhpcy5fd2FycFBoYXNlKHRoaXMucGhhc2VbVl0sdixTKSxVPXRoaXMuX3NhbXBsZUZyYW1lKHRoaXMudGFibGVbd10sRyksWj10aGlzLl9zYW1wbGVGcmFtZSh0aGlzLnRhYmxlW01hdGgubWluKHRoaXMubnVtRnJhbWVzLTEsdysxKV0sRyk7bGV0IGs9Y3QoVSxaLE0pO1M9PT1QLkZMSVAmJnRoaXMucGhhc2VbVl08diYmKGs9LWspLGZbcF0rPWsqQypGLGRbcF0rPWsqaipGLHRoaXMucGhhc2VbVl09Sih0aGlzLnBoYXNlW1ZdK0spfX1yZXR1cm4hMH19cmVnaXN0ZXJQcm9jZXNzb3IoIndhdmV0YWJsZS1vc2NpbGxhdG9yLXByb2Nlc3NvciIsVGUpO2NsYXNzIEJlIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29ye3N0YXRpYyBnZXQgcGFyYW1ldGVyRGVzY3JpcHRvcnMoKXtyZXR1cm5bXX1jb25zdHJ1Y3Rvcih0KXtzdXBlcigpLHRoaXMuZ2FpbkNvZWZmPXZ0KC4yKSx0aGlzLmF2Z0dhaW49MTtsZXR7YXR0YWNrVGltZTplPS4wMDMsc3VzdGFpblRpbWU6cz0uMDgsYXR0YWNrOm49MCxzdXN0YWluOmk9MCxzZW5zaXRpdml0eTpvPS4xLG1peDphPTEsYmVnaW46dT0wLGVuZDpjPTB9PXQucHJvY2Vzc29yT3B0aW9ucztlPUIoZSw1ZS00LC4wNSkscz1CKHMsLjAxLC41KSx0aGlzLmF0dGFja0NvZWZmPXZ0KGUpLHRoaXMuc3VzdGFpbkNvZWZmPXZ0KHMpLHRoaXMuYXR0YWNrQW10PUIobiwtMSwxKSx0aGlzLnN1c3RhaW5BbXQ9QihpLC0xLDEpLHRoaXMuc2NhbGluZz0uNSs1KkIobywwLDEpLHRoaXMubWl4PUIoYSwwLDEpLHRoaXMuYmVnaW49dSx0aGlzLmVuZD1jLHRoaXMuYXR0YWNrRW52PW5ldyBGbG9hdDMyQXJyYXkoMiksdGhpcy5zdXN0YWluRW52PW5ldyBGbG9hdDMyQXJyYXkoMil9cHJvY2Vzcyh0LGUscyl7Y29uc3Qgbj10WzBdLGk9ZVswXTtpZihjdXJyZW50VGltZT49dGhpcy5lbmQpcmV0dXJuITE7aWYoY3VycmVudFRpbWU8PXRoaXMuYmVnaW4pcmV0dXJuITA7Y29uc3Qgbz1uLmxlbmd0aDtvPnRoaXMuYXR0YWNrRW52Lmxlbmd0aCYmKHRoaXMuYXR0YWNrRW52PW5ldyBGbG9hdDMyQXJyYXkobyksdGhpcy5zdXN0YWluRW52PW5ldyBGbG9hdDMyQXJyYXkobykpO2xldCBhPXRoaXMuYXZnR2Fpbjtmb3IobGV0IHU9MDt1PG87dSsrKXtsZXQgYz10aGlzLmF0dGFja0Vudlt1XSxsPXRoaXMuc3VzdGFpbkVudlt1XTtmb3IobGV0IGY9MDtmPEg7ZisrKXtjb25zdCBkPW5bdV1bZl0saD1NYXRoLmFicyhkKTtjPWN0KGMsaCx0aGlzLmF0dGFja0NvZWZmKSxsPWN0KGwsaCx0aGlzLnN1c3RhaW5Db2VmZik7Y29uc3QgcD1CKHRoaXMuc2NhbGluZyooYy1sKS8obCsxZS02KSwtMS41LDEuNSksbT1wPjA/cDowLEk9cDwwPy1wOjAsVD1rdCh0aGlzLmF0dGFja0FtdCptKjE4KSxiPWt0KHRoaXMuc3VzdGFpbkFtdCpJKjM2KSx3PUIoVCpiLDAsOCk7YT1jdChhLHcsdGhpcy5nYWluQ29lZmYpO2NvbnN0IE09YT4uMDAxPzEvYToxLHY9ZCp3Kk07bGV0IFM9Y3QoZCx2LHRoaXMubWl4KTtTLz0xK01hdGguYWJzKFMpLGlbdV1bZl09U310aGlzLmF0dGFja0Vudlt1XT1jLHRoaXMuc3VzdGFpbkVudlt1XT1sfXJldHVybiB0aGlzLmF2Z0dhaW49YSwhMH19cmV0dXJuIHJlZ2lzdGVyUHJvY2Vzc29yKCJ0cmFuc2llbnQtcHJvY2Vzc29yIixCZSksRS5XYXJwTW9kZT1QLE9iamVjdC5kZWZpbmVQcm9wZXJ0eShFLFN5bWJvbC50b1N0cmluZ1RhZyx7dmFsdWU6Ik1vZHVsZSJ9KSxFfSh7fSk7Cg==";
var $n = {
  stretch: { node: "stretch", param: "pitchFactor" },
  gain: { node: "gain", param: "gain" },
  postgain: { node: "post", param: "gain" },
  pan: { node: "pan", param: "pan" },
  tremolo: { node: "tremolo", param: "frequency" },
  tremolosync: { node: "tremolo", param: "frequency" },
  tremolodepth: { node: "tremolo_gain", param: "gain" },
  tremoloskew: { node: "tremolo", param: "skew" },
  tremolophase: { node: "tremolo", param: "phase" },
  tremoloshape: { node: "tremolo", param: "shape" },
  // MODULATORS
  lfo: { node: "lfo", param: "frequency" },
  lfo_rate: { node: "lfo", param: "frequency" },
  lfo_sync: { node: "lfo", param: "frequency" },
  lfo_depth: { node: "lfo", param: "depth" },
  lfo_depthabs: { node: "lfo", param: "depth" },
  lfo_skew: { node: "lfo", param: "skew" },
  lfo_curve: { node: "lfo", param: "curve" },
  lfo_dcoffset: { node: "lfo", param: "dcoffset" },
  env: { node: "env", param: "depth" },
  env_attack: { node: "env", param: "attack" },
  env_decay: { node: "env", param: "decay" },
  env_sustain: { node: "env", param: "sustain" },
  env_release: { node: "env", param: "release" },
  bmod: { node: "bmod", param: "depth" },
  bmod_depth: { node: "bmod", param: "depth" },
  bmod_depthabs: { node: "bmod", param: "depth" },
  // LPF
  cutoff: { node: "lpf", param: "frequency" },
  resonance: { node: "lpf", param: "Q" },
  lprate: { node: "lpf_lfo", param: "rate" },
  lpsync: { node: "lpf_lfo", param: "sync" },
  lpdepth: { node: "lpf_lfo", param: "depth" },
  lpdepthfrequency: { node: "lpf_lfo", param: "depth" },
  lpshape: { node: "lpf_lfo", param: "shape" },
  lpdc: { node: "lpf_lfo", param: "dcoffset" },
  lpskew: { node: "lpf_lfo", param: "skew" },
  // HPF
  hcutoff: { node: "hpf", param: "frequency" },
  hresonance: { node: "hpf", param: "Q" },
  hprate: { node: "hpf_lfo", param: "rate" },
  hpsync: { node: "hpf_lfo", param: "sync" },
  hpdepth: { node: "hpf_lfo", param: "depth" },
  hpdepthfrequency: { node: "hpf_lfo", param: "depth" },
  hpshape: { node: "hpf_lfo", param: "shape" },
  hpdc: { node: "hpf_lfo", param: "dcoffset" },
  hpskew: { node: "hpf_lfo", param: "skew" },
  // BPF
  bandf: { node: "bpf", param: "frequency" },
  bandq: { node: "bpf", param: "Q" },
  bprate: { node: "bpf_lfo", param: "rate" },
  bpsync: { node: "bpf_lfo", param: "sync" },
  bpdepth: { node: "bpf_lfo", param: "depth" },
  bpdepthfrequency: { node: "bpf_lfo", param: "depth" },
  bpshape: { node: "bpf_lfo", param: "shape" },
  bpdc: { node: "bpf_lfo", param: "dcoffset" },
  bpskew: { node: "bpf_lfo", param: "skew" },
  vowel: { node: "vowel", param: "frequency" },
  // DISTORTION
  coarse: { node: "coarse", param: "coarse" },
  crush: { node: "crush", param: "crush" },
  shape: { node: "shape", param: "shape" },
  shapevol: { node: "shape", param: "postgain" },
  distort: { node: "distort", param: "distort" },
  distortvol: { node: "distort", param: "postgain" },
  distorttype: { node: "distort", param: "distort" },
  // COMPRESSOR
  compressor: { node: "compressor", param: "threshold" },
  compressorRatio: { node: "compressor", param: "ratio" },
  compressorKnee: { node: "compressor", param: "knee" },
  compressorAttack: { node: "compressor", param: "attack" },
  compressorRelease: { node: "compressor", param: "release" },
  // PHASER
  phaserrate: { node: "phaser_lfo", param: "frequency" },
  phasersweep: { node: "phaser_lfo", param: "depth" },
  phasercenter: { node: "phaser", param: "frequency" },
  phaserdepth: { node: "phaser", param: "Q" },
  // ORBIT EFFECTS
  delay: { node: "delay_mix", param: "gain" },
  delaytime: { node: "delay", param: "delayTime" },
  delayfeedback: { node: "delay", param: "feedback" },
  delaysync: { node: "delay", param: "delayTime" },
  dry: { node: "dry", param: "gain" },
  room: { node: "room_mix", param: "gain" },
  djf: { node: "djf", param: "value" },
  busgain: { node: "bus", param: "gain" },
  // SYNTHS
  s: { node: "source", param: "frequency" },
  detune: { node: "source", param: "freqspread" },
  wt: { node: "source", param: "position" },
  warp: { node: "source", param: "warp" },
  freq: { node: "source", param: "frequency" },
  note: { node: "source", param: "frequency" },
  wtdc: { node: "wt_lfo", param: "dc" },
  wtskew: { node: "wt_lfo", param: "skew" },
  wtrate: { node: "wt_lfo", param: "frequency" },
  wtsync: { node: "wt_lfo", param: "frequency" },
  wtdepth: { node: "wt_lfo", param: "depth" },
  warpdc: { node: "warp_lfo", param: "dc" },
  warpskew: { node: "warp_lfo", param: "skew" },
  warprate: { node: "warp_lfo", param: "frequency" },
  warpsync: { node: "warp_lfo", param: "frequency" },
  warpdepth: { node: "warp_lfo", param: "depth" },
  fmi: { node: "fm_1_gain", param: "gain" },
  fmi2: { node: "fm_2_gain", param: "gain" },
  fmi3: { node: "fm_3_gain", param: "gain" },
  fmi4: { node: "fm_4_gain", param: "gain" },
  fmi5: { node: "fm_5_gain", param: "gain" },
  fmi6: { node: "fm_6_gain", param: "gain" },
  fmi7: { node: "fm_7_gain", param: "gain" },
  fmi8: { node: "fm_8_gain", param: "gain" },
  fmh: { node: "fm_1", param: "frequency" },
  fmh2: { node: "fm_2", param: "frequency" },
  fmh3: { node: "fm_3", param: "frequency" },
  fmh4: { node: "fm_4", param: "frequency" },
  fmh5: { node: "fm_5", param: "frequency" },
  fmh6: { node: "fm_6", param: "frequency" },
  fmh7: { node: "fm_7", param: "frequency" },
  fmh8: { node: "fm_8", param: "frequency" },
  pw: { node: "source", param: "pulsewidth" },
  pwrate: { node: "pw_lfo", param: "frequency" },
  pwsweep: { node: "pw_lfo", param: "depth" },
  vib: { node: "vib", param: "frequency" },
  vibmod: { node: "vib_gain", param: "gain" },
  byteBeatStartTime: { node: "source", param: "byteBeatStartTime" },
  spread: { node: "source", param: "panspread" },
  transient: { node: "transient", param: "attack" }
};
function eo() {
  return $n;
}
var to = (e, t) => {
  if (e == null ? void 0 : e.parameters) {
    const o = e.parameters.get(t);
    if (o instanceof AudioParam)
      return o;
  }
  let n = e == null ? void 0 : e[t];
  if (n === void 0 && t === "frequency" && (n = (e == null ? void 0 : e.detune) ?? (e == null ? void 0 : e.playbackRate)), n instanceof AudioParam)
    return n;
};
var Yt = eo();
var no = (e, t) => {
  const n = e.split("_")[0];
  return Yt[`${n}_${t}`] ?? Yt[n];
};
var Gt = (e, t) => e === "frequency" && t >= 30 ? { min: 20 - t, max: 24e3 - t } : { min: void 0, max: void 0 };
var oo = (e, t, n) => {
  const o = g(), a2 = new Float32Array(256);
  for (let d = 0; d < a2.length; d++) {
    const l = d / (a2.length - 1) * 2 - 1;
    a2[d] = de(l * n, t, n);
  }
  const s = new WaveShaperNode(o, { curve: a2 }), c = F(1 / n);
  return e.connect(c).connect(s), { modulator: e, toCleanup: [s, c] };
};
var Vt = (e, t, n) => {
  const o = no(e, n);
  if (!o)
    return it(
      new Error(`Could not find control data for target '${e}'. It may not be modulatable.`),
      "superdough"
    ), { targetParams: [], paramName: e };
  const a2 = o.param, s = t[o.node] ? o.node : e, c = t[s];
  if (!c) {
    const l = Object.keys(t);
    return it(
      new Error(`Could not connect to target '${s}' — it does not exist. Available targets: ${l.join(", ")}`),
      "superdough"
    ), { targetParams: [], paramName: a2 };
  }
  const d = [];
  return c.forEach((l) => {
    const i = to(l, a2);
    d.push(i);
  }), { targetParams: d, paramName: a2 };
};
var so = (e, t, n) => {
  const {
    rate: o = 1,
    sync: a2,
    cps: s,
    cycle: c,
    control: d = "lfo",
    subControl: l,
    fxi: i = "main",
    depth: u = 1,
    depthabs: r,
    retrig: m = 0,
    ...p
  } = t, { targetParams: h, paramName: b } = Vt(d, n[i], l);
  if (!h.length) return;
  let f2 = h[0].value;
  f2 = f2 === 0 ? 1 : f2;
  const { min: W3, max: y2 } = Gt(b, f2), X2 = r ?? u * f2, G2 = {
    ...p,
    frequency: a2 !== void 0 ? a2 * s : o,
    time: m > 0.5 ? 0 : c / s,
    depth: X2,
    min: W3,
    max: y2
  }, V2 = Pe(g(), G2);
  return n.main[`lfo_${e}`] = [V2], h.forEach((T) => V2.connect(T)), V2;
};
var ao = (e, t, n) => {
  const { control: o, subControl: a2, acurve: s, dcurve: c, rcurve: d, depth: l = 1, depthabs: i, fxi: u = "main", ...r } = t, { targetParams: m, paramName: p } = Vt(o, n[u], a2);
  if (!m.length) return;
  let h = m[0].value;
  h = h === 0 ? 1 : h;
  const { min: b, max: f2 } = Gt(p, h), W3 = i ?? l * h, y2 = Nn(g(), {
    ...r,
    depth: W3,
    min: b,
    max: f2,
    attackCurve: s,
    decayCurve: c,
    releaseCurve: d
  });
  return n.main[`env_${e}`] = [y2], m.forEach((X2) => y2.connect(X2)), y2;
};
var co = (e, t, n) => {
  const o = g(), { control: a2, subControl: s, depth: c = 1, depthabs: d, fxi: l = "main" } = e, { targetParams: i, paramName: u } = Vt(a2, t[l], s);
  if (!i.length) return { toCleanup: [] };
  const r = n.getBus(e.bus), m = new ConstantSourceNode(o, { offset: e.dc ?? 0 });
  m.start(e.begin);
  const p = m.connect(F(1));
  r.connect(p);
  let h = i[0].value;
  h = h === 0 ? 1 : h;
  const { min: b, max: f2 } = Gt(u, h), W3 = d ?? c * h, y2 = F(Math.sign(W3) * Math.abs(W3) / 0.3), X2 = p.connect(y2), G2 = [];
  let V2 = X2;
  if (b !== void 0 && f2 !== void 0) {
    const T = oo(X2, b, f2);
    V2 = T.modulator, G2.push(...T.toCleanup);
  }
  return pe(
    o,
    () => {
      i.forEach((T) => V2.connect(T));
    },
    0,
    e.begin
  ), G2.push(m, p, y2), { modulator: V2, toCleanup: G2 };
};
var Wt = {};
var at = {};
var os = (e) => Wt[e];
function lo(e, t) {
  var n = 1024;
  if (e < n) return e + " B";
  var o = ["KiB", "MiB", "GiB", "TiB", "PiB", "EiB", "ZiB", "YiB"], a2 = -1;
  do
    e /= n, ++a2;
  while (e >= n);
  return e.toFixed(1) + " " + o[a2];
}
var io = (e, t = 0) => $t({ s: e, n: t }, se.get(e)[e].data.samples).then((n) => n.bufferDuration);
var ss = io;
function ro(e, t) {
  const { speed: n = 1 } = e, { transpose: o, url: a2, index: s, midi: c, label: d } = Qt(e, t);
  let l = Math.abs(n) * Math.pow(2, o / 12);
  return { transpose: o, url: a2, index: s, midi: c, label: d, playbackRate: l };
}
var uo = async (e, t, n) => {
  let { url: o, label: a2, playbackRate: s } = ro(e, t);
  n && (o = await n(o));
  const c = g(), d = await ut(o, c, a2);
  return e.unit === "c" && (s = s * d.duration), { buffer: d, playbackRate: s };
};
var $t = async (e, t, n) => {
  let { buffer: o, playbackRate: a2 } = await uo(e, t, n);
  e.speed < 0 && (o = po(o));
  const c = g().createBufferSource();
  c.buffer = o, c.playbackRate.value = a2;
  const { loopBegin: d = 0, loopEnd: l = 1, begin: i = 0, end: u = 1 } = e, r = c.buffer.duration, m = i * r;
  e.loop && (c.loop = true, c.loopStart = d * r, c.loopEnd = l * r);
  const h = r / c.playbackRate.value, b = (u - i) * h;
  return { bufferSource: c, offset: m, bufferDuration: r, playbackDuration: h, sliceDuration: b };
};
var ut = (e, t, n, o = 0) => {
  const a2 = n ? `sound "${n}:${o}"` : "sample";
  if (e = e.replace("#", "%23"), !at[e]) {
    Q(`[sampler] load ${a2}..`, "load-sample", { url: e });
    const s = Date.now();
    at[e] = fetch(e).then((c) => c.arrayBuffer()).then(async (c) => {
      const d = Date.now() - s, l = lo(c.byteLength);
      Q(`[sampler] load ${a2}... done! loaded ${l} in ${d}ms`, "loaded-sample", { url: e });
      const i = await t.decodeAudioData(c);
      return Wt[e] = i, i;
    });
  }
  return at[e];
};
function po(e) {
  const t = g(), n = t.createBuffer(e.numberOfChannels, e.length, t.sampleRate);
  for (let o = 0; o < e.numberOfChannels; o++)
    n.copyToChannel(e.getChannelData(o).slice().reverse(), o, o);
  return n;
}
var as = (e) => Wt[e];
function en(e) {
  if (e.startsWith("bubo:")) {
    const [t, n] = e.split(":");
    e = `github:Bubobubobubobubo/dough-${n}`;
  }
  return e;
}
function tn(e, t = "") {
  if (!e.startsWith("github:"))
    throw new Error('expected "github:" at the start of pseudoUrl');
  let n = e.slice(7);
  n = n.endsWith("/") ? n.slice(0, -1) : n;
  let o = n.split("/"), a2 = o[0], s = o.length >= 2 ? o[1] : "samples", c = o.length >= 3 ? o[2] : "main", d = o.slice(3);
  return d.push(t || ""), d = d.join("/"), `https://raw.githubusercontent.com/${a2}/${s}/${c}/${d}`;
}
var mo = (e, t, n = e._base || "") => Object.entries(e).forEach(([o, a2]) => {
  if (typeof a2 == "string" && (a2 = [a2]), typeof a2 != "object")
    throw new Error("wrong sample map format for " + o);
  n = a2._base || n, n = en(n), n.startsWith("github:") && (n = tn(n, ""));
  const s = (c) => n + c;
  Array.isArray(a2) ? a2 = a2.map(s) : a2 = Object.fromEntries(
    Object.entries(a2).map(([c, d]) => [c, (typeof d == "string" ? [d] : d).map(s)])
  ), t(o, a2);
});
var nn = {};
function cs(e, t) {
  nn[e] = t;
}
function ho(e) {
  const t = Object.entries(nn).find(([n]) => e.startsWith(n));
  if (t)
    return t[1];
}
async function bo(e) {
  const t = ho(e);
  if (t)
    return t(e);
  if (e = en(e), e.startsWith("github:") && (e = tn(e, "strudel.json")), e.startsWith("local:") && (e = "http://localhost:5432"), e.startsWith("shabda:")) {
    let [a2, s] = e.split("shabda:");
    e = `https://shabda.ndre.gr/${s}.json?strudel=1`;
  }
  if (e.startsWith("shabda/speech")) {
    let [a2, s] = e.split("shabda/speech");
    s = s.startsWith("/") ? s.substring(1) : s;
    let [c, d] = s.split(":"), l = "f", i = "en-GB";
    c && ([i, l] = c.split("/")), e = `https://shabda.ndre.gr/speech/${d}.json?gender=${l}&language=${i}&strudel=1'`;
  }
  if (typeof fetch != "function")
    return;
  const n = Bt(e);
  if (typeof fetch > "u")
    return;
  const o = await fetch(e).then((a2) => a2.json()).catch((a2) => {
    throw console.error(a2), new Error(`error loading "${e}"`);
  });
  return [o, o._base || n];
}
var Zo = async (e, t = e._base || "", n = {}) => {
  if (typeof e == "string") {
    const [s, c] = await bo(e);
    return Zo(s, t || c, n);
  }
  const { prebake: o, tag: a2 } = n;
  mo(
    e,
    (s, c) => {
      Xo(s, c, { baseUrl: t, prebake: o, tag: a2 });
    },
    t
  );
};
var Ft = [];
var we = [];
async function fo(e, t, n, o, a2) {
  let {
    s,
    nudge: c = 0,
    // TODO: is this in seconds?
    cut: d,
    scut: l,
    loop: i,
    clip: u = void 0,
    // if set, samples will be cut off when the hap ends
    n: r = 0,
    speed: m = 1,
    // sample playback speed
    duration: p
  } = t;
  if (m === 0)
    return;
  const h = g();
  let [b, f2, W3, y2] = $2([t.attack, t.decay, t.sustain, t.release]);
  const { bufferSource: X2, sliceDuration: G2, offset: V2 } = await $t(t, o, a2);
  if (!X2) {
    Q(`[sampler] could not load "${s}:${r}"`, "error");
    return;
  }
  if (h.currentTime > e) {
    Q(`[sampler] loading sound "${s}:${r}" took too long`, "highlight"), R(X2);
    return;
  }
  const T = He(X2.detune, t, e), H3 = e + c;
  X2.start(H3, V2);
  const C2 = h.createGain(), S2 = X2.connect(C2);
  u == null && i == null && t.release == null && (p = G2);
  let w2 = e + p;
  _(S2.gain, b, f2, W3, y2, 0, 1, e, w2, "linear"), Fe(X2.detune, t, e, w2);
  const P = h.createGain();
  S2.connect(P), ce(X2, function() {
    R(X2), T == null ? void 0 : T.stop(), R(S2), R(P), n();
  });
  let z2 = w2 + y2 + 0.01;
  X2.stop(z2);
  const v = (k) => {
    X2.stop(k);
  }, U = { node: P, nodes: { source: [X2], ...T == null ? void 0 : T.nodes }, stop: v };
  if (d !== void 0) {
    const k = Ft[d];
    k && (k.node.gain.setValueAtTime(1, H3), k.node.gain.linearRampToValueAtTime(0, H3 + 0.01)), Ft[d] = U;
  }
  if (l !== void 0) {
    we[l] === void 0 && (we[l] = { t: e, handles: [] });
    const k = we[l];
    if (k.t !== e) {
      for (const N2 of k.handles)
        N2.node.gain.setValueAtTime(1, H3), N2.node.gain.linearRampToValueAtTime(0, H3 + 0.01);
      we[l] = { t: e, handles: [] };
    }
    we[l].handles.push(U);
  }
  return U;
}
function yo(e, t, n) {
  ne(e, (o, a2, s) => fo(o, a2, s, t), {
    type: "sample",
    samples: t,
    ...n
  });
}
function Xo(e, t, n) {
  e.startsWith("wt_") ? sn(e, t, n) : yo(e, t, n);
}
var We = (e, t) => e !== void 0 && e !== t;
var pt = (e) => new GainNode(e, { gain: 1, channelCount: 2, channelCountMode: "explicit" });
var Go = class {
  constructor(t) {
    __publicField(this, "reverbNode");
    __publicField(this, "delayNode");
    __publicField(this, "output");
    __publicField(this, "summingNode");
    __publicField(this, "djfNode");
    __publicField(this, "audioContext");
    this.audioContext = t, this.output = pt(t), this.summingNode = pt(t), this.summingNode.connect(this.output);
  }
  disconnect() {
    var _a, _b;
    this.output.disconnect(), this.summingNode.disconnect(), (_a = this.delayNode) == null ? void 0 : _a.disconnect(), (_b = this.reverbNode) == null ? void 0 : _b.disconnect();
  }
  getDjf(t, n = 0) {
    return this.djfNode == null && (this.djfNode = A(this.audioContext, "djf-processor", { value: t }), this.summingNode.disconnect(), this.summingNode.connect(this.djfNode), this.djfNode.connect(this.output)), this.djfNode.parameters.get("value").setValueAtTime(t, n), this.djfNode;
  }
  getDelay(t = 0, n = 0.5, o) {
    var _a, _b;
    return n = de(n, 0, 0.98), this.delayNode == null && (this.delayNode = this.audioContext.createFeedbackDelay(1, t, n), this.delayNode.connect(this.summingNode), (_b = (_a = this.delayNode).start) == null ? void 0 : _b.call(_a, o)), this.delayNode.delayTime.value !== t && this.delayNode.delayTime.setValueAtTime(t, o), this.delayNode.feedback.value !== n && this.delayNode.feedback.setValueAtTime(n, o), this.delayNode;
  }
  getReverb(t, n, o, a2, s, c, d) {
    return this.reverbNode == null && (this.reverbNode = this.audioContext.createReverb(t, n, o, a2, s, c, d), this.reverbNode.connect(this.summingNode)), (We(t, this.reverbNode.duration) || We(n, this.reverbNode.fade) || We(o, this.reverbNode.lp) || We(a2, this.reverbNode.dim) || We(c, this.reverbNode.irspeed) || We(d, this.reverbNode.irbegin) || this.reverbNode.ir !== s) && this.reverbNode.generate(t, n, o, a2, s, c, d), this.reverbNode;
  }
  sendReverb(t, n) {
    return Be(t, this.reverbNode, n);
  }
  sendDelay(t, n) {
    return Be(t, this.delayNode, n);
  }
  duck(t, n = 0, o = 0.1, a2 = 1) {
    const s = n, c = Math.max(o, 2e-3), d = this.output.gain;
    pe(
      this.audioContext,
      () => {
        const l = this.audioContext.currentTime, i = d.value;
        d.cancelScheduledValues(l), d.setValueAtTime(i, l);
        const u = Math.max(t, l), r = de(1 - Math.sqrt(a2), 0.01, i);
        d.exponentialRampToValueAtTime(r, u + s), d.exponentialRampToValueAtTime(1, u + s + c);
      },
      0,
      t - 0.01
    );
  }
  connectToOutput(t) {
    t.connect(this.summingNode);
  }
};
var Vo = class {
  constructor(t) {
    __publicField(this, "channelMerger");
    __publicField(this, "destinationGain");
    __publicField(this, "connectToDestination", (t, n = [0, 1]) => {
      const o = new StereoPannerNode(this.audioContext);
      t.connect(o);
      const a2 = new ChannelSplitterNode(this.audioContext, {
        numberOfOutputs: o.channelCount
      });
      o.connect(a2), n.forEach((s, c) => {
        a2.connect(this.channelMerger, c % o.channelCount, s % this.audioContext.destination.channelCount);
      });
    });
    this.audioContext = t, this.initializeAudio();
  }
  initializeAudio() {
    const t = this.audioContext, n = t.destination.maxChannelCount;
    this.audioContext.destination.channelCount = n, this.channelMerger = new ChannelMergerNode(t, { numberOfInputs: t.destination.channelCount }), this.destinationGain = new GainNode(t), this.channelMerger.connect(this.destinationGain), this.destinationGain.connect(t.destination);
  }
  reset() {
    this.disconnect(), this.initializeAudio();
  }
  disconnect() {
    this.channelMerger.disconnect(), this.destinationGain.disconnect(), this.destinationGain = null, this.channelMerger = null;
  }
};
var Wo = class {
  constructor(t) {
    __publicField(this, "audioContext");
    __publicField(this, "output");
    __publicField(this, "nodes", {});
    __publicField(this, "buses", {});
    this.audioContext = t, this.output = new Vo(t);
  }
  reset() {
    Object.values(this.nodes).forEach((t) => {
      t.disconnect();
    }), Object.values(this.buses).forEach((t) => {
      t.disconnect();
    }), this.nodes = {}, this.buses = {}, this.output.reset();
  }
  duck(t, n, o = 0, a2 = 0.1, s = 1) {
    const c = [t].flat(), d = [o].flat(), l = [a2].flat(), i = [s].flat();
    c.forEach((u, r) => {
      const m = this.nodes[u];
      if (m == null) {
        it(new Error(`duck target orbit ${u} does not exist`), "superdough");
        return;
      }
      const p = d[r] ?? d[0], h = Math.max(l[r] ?? l[0], 2e-3), b = i[r] ?? i[0];
      m.duck(n, p, h, b);
    });
  }
  getOrbit(t, n) {
    return this.nodes[t] == null && (this.nodes[t] = new Go(this.audioContext), this.output.connectToDestination(this.nodes[t].output, n)), this.nodes[t];
  }
  getBus(t) {
    return this.buses[t] == null && (this.buses[t] = pt(this.audioContext)), this.buses[t];
  }
};
var Ht = Object.freeze({
  NONE: 0,
  ASYM: 1,
  MIRROR: 2,
  BENDP: 3,
  BENDM: 4,
  BENDMP: 5,
  SYNC: 6,
  QUANT: 7,
  FOLD: 8,
  PWM: 9,
  ORBIT: 10,
  SPIN: 11,
  CHAOS: 12,
  PRIMES: 13,
  BINARY: 14,
  BROWNIAN: 15,
  RECIPROCAL: 16,
  WORMHOLE: 17,
  LOGISTIC: 18,
  SIGMOID: 19,
  FRACTAL: 20,
  FLIP: 21
});
var mt = /* @__PURE__ */ new Set();
function xo() {
  mt.clear();
}
async function Mo(e, t, n = 2048) {
  const o = `${e},${n}`;
  if (!mt.has(o)) {
    const s = (await To(e, t)).getChannelData(0), c = s.length, d = Math.max(1, Math.floor(c / n)), l = new Array(d);
    for (let i = 0; i < d; i++) {
      const u = i * n;
      l[i] = s.subarray(u, u + n);
    }
    return mt.add(o), { frames: l, frameLen: n, numFrames: d, key: o };
  }
  return { frameLen: n, key: o };
}
function go(e, t) {
  var n = 1024;
  if (e < n) return e + " B";
  var o = ["KiB", "MiB", "GiB", "TiB", "PiB", "EiB", "ZiB", "YiB"], a2 = -1;
  do
    e /= n, ++a2;
  while (e >= n);
  return e.toFixed(1) + " " + o[a2];
}
function Lo(e) {
  const t = new DataView(e);
  let n = 12;
  for (; n + 8 <= t.byteLength; ) {
    const o = String.fromCharCode(t.getUint8(n), t.getUint8(n + 1), t.getUint8(n + 2), t.getUint8(n + 3)), a2 = t.getUint32(n + 4, true);
    if (o === "fmt ")
      return t.getUint32(n + 12, true);
    n += 8 + a2 + (a2 & 1);
  }
  return null;
}
async function Ro(e) {
  const t = Lo(e) || 44100;
  return await new OfflineAudioContext(1, 1, t).decodeAudioData(e);
}
var ct = {};
var To = (e, t) => {
  if (e = e.replace("#", "%23"), !ct[e]) {
    Q(`[wavetable] load table ${t}..`, "load-table", { url: e });
    const n = Date.now();
    ct[e] = fetch(e).then((o) => o.arrayBuffer()).then(async (o) => {
      const a2 = Date.now() - n, s = go(o.byteLength);
      return Q(`[wavetable] load table ${t}... done! loaded ${s} in ${a2}ms`, "loaded-table", { url: e }), await Ro(o);
    });
  }
  return ct[e];
};
function on(e, t = "") {
  if (!e.startsWith("github:"))
    throw new Error('expected "github:" at the start of pseudoUrl');
  let [n, o] = e.split("github:");
  return o = o.endsWith("/") ? o.slice(0, -1) : o, o.split("/").length === 2 && (o += "/main"), `https://raw.githubusercontent.com/${o}/${t}`;
}
var Ct = (e, t, n, o = {}) => (t = e._base || t, Object.entries(e).forEach(([a2, s]) => {
  if (a2 === "_base") return false;
  if (typeof s == "string" && (s = [s]), typeof s != "object")
    throw new Error("wrong json format for " + a2);
  let c = t;
  c.startsWith("github:") && (c = on(c, "")), s = s.map((d) => c + d).filter((d) => d.toLowerCase().endsWith(".wav") ? true : (Q(`[wavetable] skipping ${d} -- wavetables must be ".wav" format`), false)), s.length && sn(a2, s, { baseUrl: t, frameLen: n });
}));
function sn(e, t, n) {
  ne(
    e,
    (o, a2, s, c) => Ko(o, a2, s, t, c, (n == null ? void 0 : n.frameLen) ?? 2048),
    {
      type: "wavetable",
      tables: t,
      ...n
    }
  );
}
var ds = async (e, t, n, o = {}) => {
  if (n !== void 0) return Ct(n, e, t);
  e.startsWith("github:") && (e = on(e, "strudel.json")), e.startsWith("local:") && (e = "http://localhost:5432");
  const a2 = Bt(e);
  if (typeof fetch == "function" && !(typeof fetch > "u"))
    return fetch(e).then((s) => s.json()).then((s) => Ct(s, a2, t, o)).catch((s) => {
      throw console.error(s), new Error(`error loading "${e}"`);
    });
};
async function Ko(e, t, n, o, a2, s) {
  const { s: c, n: d = 0, duration: l, clip: i } = t, u = g(), [r, m, p, h] = $2([t.attack, t.decay, t.sustain, t.release]);
  let { warpmode: b } = t;
  typeof b == "string" && (b = Ht[b.toUpperCase()] ?? Ht.NONE);
  const f2 = fe(t), { url: W3, label: y2 } = Qt(t, o), X2 = await Mo(W3, y2, s);
  let G2 = e + l;
  i !== void 0 && (G2 = Math.min(e + i * l, G2));
  const V2 = G2 + h, T = V2 + 0.01, H3 = {
    begin: e,
    end: T,
    frequency: f2,
    freqspread: t.detune,
    position: t.wt,
    warp: t.warp,
    warpMode: b,
    voices: Math.max(t.unison ?? 1, 1),
    panspread: t.spread,
    phaserand: t.wtphaserand ?? t.unison > 1 ? 1 : 0
  }, S2 = Ce("wavetable", () => new AudioWorkletNode(u, "wavetable-oscillator-processor", { outputChannelCount: [2] }));
  if (Object.entries(H3).forEach(([Te3, ae3]) => {
    const be3 = S2.parameters.get(Te3), qe2 = ae3 !== void 0 ? ae3 : be3.defaultValue;
    be3.value = qe2;
  }), S2.port.postMessage({ type: "initialize", payload: X2 }), u.currentTime > e) {
    Q(`[wavetable] still loading sound "${c}:${d}"`, "highlight");
    return;
  }
  const w2 = [t.wtattack, t.wtdecay, t.wtsustain, t.wtrelease], P = [t.warpattack, t.warpdecay, t.warpsustain, t.warprelease], z2 = S2.parameters, v = z2.get("position"), U = z2.get("warp");
  let k = t.wtrate;
  t.wtsync != null && (k = a2 * t.wtsync);
  const N2 = St(
    u,
    v,
    e,
    V2,
    {
      offset: t.wt,
      amount: t.wtenv,
      defaultAmount: 0.5,
      shape: "linear",
      values: w2,
      holdEnd: G2,
      defaultValues: [0, 0.5, 0, 0.1]
    },
    {
      frequency: k,
      depth: t.wtdepth,
      defaultDepth: 0.5,
      shape: t.wtshape,
      skew: t.wtskew,
      dcoffset: t.wtdc ?? 0
    }
  );
  let D3 = t.warprate;
  t.warpsync != null && (D3 = D3 = a2 * t.warpsync);
  const ee2 = St(
    u,
    U,
    e,
    V2,
    {
      offset: t.warp,
      amount: t.warpenv,
      defaultAmount: 0.5,
      shape: "linear",
      values: P,
      holdEnd: G2,
      defaultValues: [0, 0.5, 0, 0.1]
    },
    {
      frequency: D3,
      depth: t.warpdepth,
      defaultDepth: 0.5,
      shape: t.warpshape,
      skew: t.warpskew,
      dcoffset: t.warpdc ?? 0
    }
  ), he3 = He(S2.parameters.get("detune"), t, e), Re2 = Ee(S2.parameters.get("frequency"), t, e), Oe2 = u.createGain(), le2 = S2.connect(Oe2);
  _(le2.gain, r, m, p, h, 0, 0.3, e, G2, "linear"), Fe(S2.parameters.get("detune"), t, e, G2);
  const Xe = {
    node: le2,
    nodes: {
      source: [S2],
      wt_lfo: [N2],
      warp_lfo: [ee2],
      ...Re2 == null ? void 0 : Re2.nodes,
      ...he3 == null ? void 0 : he3.nodes
    }
  }, Ae3 = pe(
    u,
    () => {
      yt(S2), he3 == null ? void 0 : he3.stop(), Re2 == null ? void 0 : Re2.stop(), R(N2), R(ee2), n();
    },
    e,
    T
  );
  return Xe.stop = (Te3) => {
    Ae3.stop(Te3);
  }, Xe;
}
var an = 128;
var ht = "System Standard";
var cn = an;
function zo(e) {
  cn = parseInt(e) ?? an;
}
var dn = false;
function So(e) {
  dn = e == true;
}
var se = map();
function ne(e, t, n = {}) {
  e = e.toLowerCase().replace(/\s+/g, "_"), se.setKey(e, { onTrigger: t, data: n });
}
var bt = {};
function ls(e, t) {
  bt[e] = t;
}
var ln = (e) => e;
function re(e) {
  return ln(e);
}
function is(e) {
  ln = e;
}
function Zt(e) {
  for (const n in e)
    e[n.toLowerCase()] = e[n];
  const t = se.get();
  for (const n in t) {
    const [o, a2] = n.split("_");
    if (!a2) continue;
    const s = e[o];
    if (s) {
      if (typeof s == "string")
        t[`${s}_${a2}`.toLowerCase()] = t[n];
      else if (Array.isArray(s))
        for (const c of s)
          t[`${c}_${a2}`.toLowerCase()] = t[n];
    }
  }
  se.set({ ...t });
}
async function wo(e) {
  const n = await (await fetch(e)).json();
  Zt(n);
}
async function rs(...e) {
  switch (e.length) {
    case 1:
      return typeof e[0] == "string" ? wo(e[0]) : Zt(e[0]);
    case 2:
      return Zt({ [e[0]]: e[1] });
    default:
      throw new Error("aliasMap expects 1 or 2 arguments, received " + e.length);
  }
}
function us(e, t) {
  if (xe(e) == null) {
    Q("soundAlias: original sound not found");
    return;
  }
  se.setKey(t, xe(e));
}
function xe(e) {
  return typeof e != "string" ? (console.warn(`getSound: expected string got "${e}". fall back to triangle`), se.get().triangle) : se.get()[e.toLowerCase()];
}
var No = async () => {
  await navigator.mediaDevices.getUserMedia({ audio: true });
  let e = await navigator.mediaDevices.enumerateDevices();
  e = e.filter((n) => n.kind === "audiooutput" && n.deviceId !== "default");
  const t = /* @__PURE__ */ new Map();
  return t.set(ht, ""), e.forEach((n) => {
    t.set(n.label, n.deviceId);
  }), t;
};
var ke = {
  s: "triangle",
  gain: 0.8,
  postgain: 1,
  density: ".03",
  channels: [1, 2],
  phaserdepth: 0.75,
  shapevol: 1,
  distortvol: 1,
  distorttype: 0,
  delay: 0,
  busgain: 1,
  byteBeatExpression: "0",
  delayfeedback: 0.5,
  delaysync: 3 / 16,
  orbit: 1,
  i: 1,
  velocity: 1,
  fft: 8,
  tremolodepth: 1,
  tremolophase: 0,
  release: 0.01
};
var Yo = Object.freeze({ ...ke });
function ps(e, t) {
  ke[e] = t;
}
function ms() {
  ke = { ...Yo };
}
var xt = new Map(Object.entries(ke));
function rn(e, t) {
  xt.set(e, t);
}
function J(e) {
  return xt.get(e);
}
function hs(e) {
  Object.keys(e).forEach((t) => {
    rn(t, e[t]);
  });
}
function Fo() {
  xt = new Map(Object.entries(ke));
}
function bs(e) {
  Fo(), e === "1.0" && rn("fanchor", 0.5);
}
var Zs = () => se.set({});
var un = [];
function fs(e) {
  un.push(e);
}
var Qe;
function Ho() {
  if (!Qe) {
    const e = g(), t = un.concat([_n]);
    Qe = Promise.all(t.map((n) => e.audioWorklet.addModule(n))).then(
      () => Qe = void 0
    );
  }
  return Qe;
}
async function Co(e = {}) {
  const {
    disableWorklets: t = false,
    maxPolyphony: n,
    audioDeviceName: o = ht,
    multiChannelOrbits: a2 = false
  } = e;
  if (zo(n), So(a2), xo(), typeof window > "u")
    return;
  const s = g();
  if (o != null && o != ht)
    try {
      const d = (await No()).get(o), l = (d ?? "").length > 0;
      s.sinkId !== d && l && await s.setSinkId(d), Q(
        `[superdough] Audio Device set to ${o}, it might take a few seconds before audio plays on all output channels`
      );
    } catch {
      Q("[superdough] failed to set audio interface", "warning");
    }
  if (!s instanceof OfflineAudioContext && await s.resume(), t) {
    Q("[superdough]: AudioWorklets disabled with disableWorklets");
    return;
  }
  try {
    await Ho(), Q("[superdough] AudioWorklets loaded");
  } catch (c) {
    console.warn("could not load AudioWorklet effects", c);
  }
  Q("[superdough] ready");
}
var dt;
async function ys(e) {
  return dt || (dt = new Promise((t) => {
    document.addEventListener("mousedown", async function n() {
      document.removeEventListener("mousedown", n), await Co(e), t();
    });
  })), dt;
}
var ye;
function Mt() {
  return ye == null && (ye = new Wo(g())), ye;
}
function Xs(e) {
  return ye = e, ye;
}
function Gs(e, t) {
  Mt().output.connectToDestination(e, t);
}
function Po(e, t, n = 1, o = 0.5, a2 = 1e3, s = 2e3) {
  const c = g(), d = Pe(c, { frequency: n, depth: s * 2, begin: e, end: t }), l = 1;
  let i = 282;
  const u = [];
  for (let r = 0; r < l; r++) {
    const m = Ce("filter", () => c.createBiquadFilter());
    m.type = "notch", m.gain.value = 1, m.frequency.value = a2 + i, m.Q.value = 2 - Math.min(Math.max(o * 2, 0), 1.9), d.connect(m.detune), i += 282, u.push(m);
  }
  return { filterChain: u, lfo: d };
}
function ko(e) {
  e = e ?? 0;
  const t = ["12db", "ladder", "24db"];
  return typeof e == "number" ? t[Math.floor(jt(e, t.length))] : e;
}
var oe = {};
var ge2 = {};
function Io(e, t = 1024, n = 0.5) {
  if (!oe[e] || oe[e].context != g()) {
    const o = g().createAnalyser();
    o.fftSize = t, o.smoothingTimeConstant = n, oe[e] = o, ge2[e] = new Float32Array(oe[e].frequencyBinCount);
  }
  return oe[e].fftSize !== t && (oe[e].fftSize = t, ge2[e] = new Float32Array(oe[e].frequencyBinCount)), oe[e];
}
function Vs(e = "time", t = 1) {
  const n = {
    time: () => {
      var _a;
      return (_a = oe[t]) == null ? void 0 : _a.getFloatTimeDomainData(ge2[t]);
    },
    frequency: () => {
      var _a;
      return (_a = oe[t]) == null ? void 0 : _a.getFloatFrequencyData(ge2[t]);
    }
  }[e];
  if (!n)
    throw new Error(`getAnalyzerData: ${e} not supported. use one of ${Object.keys(n).join(", ")}`);
  return n(), ge2[t];
}
function Ws() {
  ye == null ? void 0 : ye.reset(), oe = {}, ge2 = {};
}
var Ne = /* @__PURE__ */ new Map();
function Pt(e) {
  return (Array.isArray(e) ? e : [e]).map((t) => t - 1);
}
var Jo = class {
  constructor() {
    this.audioNodes = [], this.tails = [];
  }
  connect(...t) {
    return t.forEach((n) => {
      this.tails.forEach((o) => {
        o.connect(n);
      });
    }), this.tails = t, this.audioNodes.push(...t), this;
  }
  connectOne(t, n) {
    return this.tails[t].connect(n), this.tails[t] = n, this.audioNodes.push(n), this;
  }
  releaseNodes() {
    this.audioNodes.forEach((t) => fn(t) ? yt(t) : R(t)), this.audioNodes = [], this.tails = [];
  }
};
var xs = async (e, t, n, o = 0.5, a2 = 0.5) => {
  var _a, _b, _c;
  const s = { main: {} }, c = g(), d = Mt();
  let { stretch: l } = e;
  if (l != null && (t = t - 0.04), typeof e != "object")
    throw new Error(
      `expected hap.value to be an object, but got "${e}". Hint: append .note() or .s() to the end`,
      "error"
    );
  if (e.duration = n, t < c.currentTime) {
    console.warn(
      `[superdough]: cannot schedule sounds in the past (target: ${t.toFixed(2)}, now: ${c.currentTime.toFixed(2)})`
    );
    return;
  }
  let {
    s: i = J("s"),
    bank: u,
    source: r,
    postgain: m = J("postgain"),
    duckorbit: p,
    duckonset: h,
    duckattack: b,
    duckdepth: f2,
    djf: W3,
    release: y2 = J("release"),
    dry: X2,
    delay: G2 = J("delay"),
    delayfeedback: V2 = J("delayfeedback"),
    delaysync: T = J("delaysync"),
    delaytime: H3,
    orbit: C2 = J("orbit"),
    bus: S2,
    busgain: w2 = J("busgain"),
    room: P,
    roomfade: z2,
    roomlp: v,
    roomdim: U,
    roomsize: k,
    ir: N2,
    irspeed: D3,
    irbegin: ee2,
    i: he3 = J("i"),
    analyze: Re2,
    // analyser wet
    fft: Oe2 = J("fft"),
    // fftSize 0 - 10
    FX: le2 = [],
    FXrelease: Xe
  } = e;
  H3 = H3 ?? Kt(T, o);
  const Ae3 = Pt(
    dn && C2 > 0 ? [C2 * 2 - 1, C2 * 2] : J("channels")
  ), Te3 = e.channels != null ? Pt(e.channels) : Ae3, ae3 = d.getOrbit(C2, Te3);
  p != null && d.duck(p, t, h, b, f2), m = re(m), G2 = re(G2), w2 = re(w2);
  const be3 = t + n, qe2 = Math.max(y2, Xe ?? 0), ie2 = be3 + qe2, _e = Math.round(Math.random() * 1e6);
  for (let K = 0; K <= Ne.size - cn; K++) {
    const Z2 = Ne.entries().next(), E = Z2.value[1].deref(), M = Z2.value[0], I2 = t + 0.25;
    (_b = (_a = E == null ? void 0 : E.node) == null ? void 0 : _a.gain) == null ? void 0 : _b.linearRampToValueAtTime(0, I2), (_c = E == null ? void 0 : E.stop) == null ? void 0 : _c.call(E, I2), Ne.delete(M);
  }
  if (["-", "~", "_"].includes(i))
    return;
  u && i && (i = `${u}_${i}`, e.s = i);
  const L2 = new Jo();
  let Ke2;
  if (r)
    Ke2 = r(t, e, n, o), s.main.source = [Ke2];
  else if (xe(i)) {
    const { onTrigger: K } = xe(i), E = await K(t, e, () => pe(
      c,
      () => {
        L2.releaseNodes(), Ne.delete(_e);
      },
      0,
      ie2
    ), o);
    E && (Ke2 = E.node, Ne.set(_e, new WeakRef(E)), s.main = { ...s.main, ...E.nodes });
  } else
    throw new Error(`sound ${i} not found! Is it loaded?`);
  if (!Ke2)
    return;
  if (c.currentTime > t) {
    Q("[webaudio] skip hap: still loading", c.currentTime - t);
    return;
  }
  L2.connect(Ke2), le2 = [...le2, e];
  for (let [K, Z2] of Object.entries(le2)) {
    const E = K == le2.length - 1 ? "main" : K;
    s[E] ?? (s[E] = {});
    const M = s[E];
    let {
      gain: I2 = J("gain"),
      velocity: te2 = J("velocity"),
      shapevol: $e2 = J("shapevol"),
      distorttype: mn = J("distorttype"),
      distortvol: et2 = J("distortvol"),
      tremolodepth: Ie2 = J("tremolodepth"),
      phaserdepth: gt2 = J("phaserdepth"),
      delay: Lt = J("delay"),
      delayfeedback: Je2 = J("delayfeedback"),
      delaysync: hn = J("delaysync"),
      delaytime: ve3,
      i: bn = J("i")
    } = Z2;
    I2 = re(ue(I2, 1)), $e2 = re($e2), et2 = re(et2), te2 = re(te2), Ie2 = re(Ie2), I2 *= te2, ve3 = ve3 ?? Kt(hn, o);
    for (let x2 in bt) {
      const Y = bt[x2];
      if (Z2[x2] !== void 0) {
        const j2 = Y({
          audioContext: c,
          fx: Z2,
          chainID: _e,
          value: e,
          start: t,
          gateEnd: be3,
          releaseEnd: ie2
        });
        j2 && L2.connect(j2);
      }
    }
    if (Z2.stretch !== void 0) {
      const x2 = A(c, "phase-vocoder-processor", { pitchFactor: Z2.stretch });
      L2.connect(x2), M.stretch = [x2];
    }
    if (Z2.transient !== void 0) {
      const x2 = A(
        c,
        "transient-processor",
        {},
        {
          processorOptions: {
            attack: Z2.transient,
            sustain: Z2.transsustain,
            begin: t,
            end: ie2
          }
        }
      );
      L2.connect(x2), M.transient = x2;
    }
    const Rt = F(I2);
    M.gain = [Rt], L2.connect(Rt);
    const Ue2 = ko(Z2.ftype ?? e.ftype), Ge2 = (x2) => Fn(c, t, be3, x2, o, a2);
    if (Z2.cutoff !== void 0) {
      const Y = st2(Z2, {
        frequency: "cutoff",
        q: "resonance",
        attack: "lpattack",
        decay: "lpdecay",
        sustain: "lpsustain",
        release: "lprelease",
        env: "lpenv",
        anchor: "fanchor",
        model: "ftype",
        drive: "drive",
        rate: "lprate",
        sync: "lpsync",
        depth: "lpdepth",
        depthfrequency: "lpdepthfrequency",
        shape: "lpshape",
        dcoffset: "lpdc",
        skew: "lpskew"
      });
      Y.type = "lowpass", Y.model = Ue2;
      const { filter: j2, lfo: B } = Ge2(Y);
      if (M.lpf = [j2], M.lpf_lfo = [B], L2.connect(j2), B && L2.audioNodes.push(B), Ue2 === "24db") {
        const { filter: q3, lfo: O2 } = Ge2(Y);
        M.lpf.push(q3), M.lpf_lfo.push(O2), L2.connect(q3), O2 && L2.audioNodes.push(O2);
      }
    }
    if (Z2.hcutoff !== void 0) {
      const Y = st2(Z2, {
        frequency: "hcutoff",
        q: "hresonance",
        attack: "hpattack",
        decay: "hpdecay",
        sustain: "hpsustain",
        release: "hprelease",
        env: "hpenv",
        anchor: "fanchor",
        model: "ftype",
        drive: "drive",
        rate: "hprate",
        sync: "hpsync",
        depth: "hpdepth",
        depthfrequency: "hpdepthfrequency",
        shape: "hpshape",
        dcoffset: "hpdc",
        skew: "hpskew"
      });
      Y.type = "highpass";
      const { filter: j2, lfo: B } = Ge2(Y);
      if (M.hpf = [j2], M.hpf_lfo = [B], B && L2.audioNodes.push(B), L2.connect(j2), Ue2 === "24db") {
        const { filter: q3, lfo: O2 } = Ge2(Y);
        M.hpf.push(q3), M.hpf_lfo.push(O2), L2.connect(q3), O2 && L2.audioNodes.push(O2);
      }
    }
    if (Z2.bandf !== void 0) {
      const Y = st2(Z2, {
        frequency: "bandf",
        q: "bandq",
        attack: "bpattack",
        decay: "bpdecay",
        sustain: "bpsustain",
        release: "bprelease",
        env: "bpenv",
        anchor: "fanchor",
        model: "ftype",
        drive: "drive",
        rate: "bprate",
        sync: "bpsync",
        depth: "bpdepth",
        depthfrequency: "bpdepthfrequency",
        shape: "bpshape",
        dcoffset: "bpdc",
        skew: "bpskew"
      });
      Y.type = "bandpass";
      const { filter: j2, lfo: B } = Ge2(Y);
      if (M.bpf = [j2], M.bpf_lfo = [B], L2.connect(j2), B && L2.audioNodes.push(B), Ue2 === "24db") {
        const { filter: q3, lfo: O2 } = Ge2(Y);
        M.bpf.push(q3), M.bpf_lfo.push(O2), L2.connect(q3), O2 && L2.audioNodes.push(O2);
      }
    }
    if (Z2.vowel !== void 0) {
      const x2 = c.createVowelFilter(Z2.vowel);
      M.vowel = x2.filters, L2.connect(x2);
    }
    if (Z2.coarse !== void 0) {
      const x2 = A(c, "coarse-processor", { coarse: Z2.coarse });
      M.coarse = [x2], L2.connect(x2);
    }
    if (Z2.crush !== void 0) {
      const x2 = A(c, "crush-processor", { crush: Z2.crush });
      M.crush = [x2], L2.connect(x2);
    }
    if (Z2.shape !== void 0) {
      const x2 = A(c, "shape-processor", { shape: Z2.shape, postgain: $e2 });
      M.shape = [x2], L2.connect(x2);
    }
    if (Z2.distort !== void 0) {
      const x2 = En(Z2.distort, et2, mn);
      M.distort = [x2], L2.connect(x2);
    }
    let tt = Z2.tremolo;
    if (Z2.tremolosync != null && (tt = o * Z2.tremolosync), tt !== void 0) {
      const x2 = Math.max(1 - Ie2, 0), Y = new GainNode(c, { gain: x2 }), j2 = a2 / o, B = Pe(c, {
        skew: Z2.tremoloskew ?? (Z2.tremoloshape != null ? 0.5 : 1),
        frequency: tt,
        depth: Ie2,
        time: j2,
        dcoffset: 0,
        shape: Z2.tremoloshape,
        phaseoffset: Z2.tremolophase,
        min: 0,
        max: 1,
        curve: 1.5,
        begin: t,
        end: ie2
      });
      M.tremolo = [B], M.tremolo_gain = [Y], B.connect(Y.gain), L2.audioNodes.push(B), L2.connect(Y);
    }
    if (Z2.compressor !== void 0) {
      const x2 = Yn(
        c,
        Z2.compressor,
        Z2.compressorRatio,
        Z2.compressorKnee,
        Z2.compressorAttack,
        Z2.compressorRelease
      );
      M.compressor = [x2], L2.connect(x2);
    }
    if (Z2.pan !== void 0) {
      const x2 = c.createStereoPanner();
      M.pan = [x2], x2.pan.value = 2 * Z2.pan - 1, L2.connect(x2);
    }
    if (Z2.phaserrate !== void 0 && gt2 > 0) {
      const { filterChain: x2, lfo: Y } = Po(
        t,
        ie2,
        Z2.phaserrate,
        gt2,
        Z2.phasercenter,
        Z2.phasersweep
      );
      M.phaser = [...x2], M.phaser_lfo = [Y], x2.forEach((j2) => L2.connect(j2)), L2.audioNodes.push(Y);
    }
    if (E !== "main" && Lt > 0 && ve3 > 0 && Je2 > 0) {
      const x2 = F(1);
      Je2 = de(Je2, 0, 0.98);
      const Y = c.createFeedbackDelay(1, ve3, Je2), j2 = F(Lt), B = F(Z2.dry ?? 1), q3 = new GainNode(c, { gain: 1, channelCount: 2, channelCountMode: "explicit" });
      L2.connect(x2).connect(B, Y).connectOne(1, j2).connect(q3), L2.audioNodes.push(Y.feedbackGain, Y.delayGain), M.delay = [Y], M.delay_mix = [j2];
    }
    if (E !== "main" && Z2.room > 0) {
      let x2;
      if (Z2.ir !== void 0) {
        let nt, Ve2 = xe(Z2.ir);
        Array.isArray(Ve2) ? nt = Ve2.data.samples[Z2.i % Ve2.data.samples.length] : typeof Ve2 == "object" && (nt = Object.values(Ve2.data.samples).flat()[bn % Object.values(Ve2.data.samples).length]), x2 = await ut(nt, c, Z2.ir, 0);
      }
      const Y = F(1), j2 = c.createReverb(
        Z2.roomsize,
        Z2.roomfade,
        Z2.roomlp,
        Z2.roomdim,
        x2,
        Z2.irspeed,
        Z2.irbegin
      ), B = F(Z2.room), q3 = F(Z2.dry ?? 1), O2 = new GainNode(c, { gain: 1, channelCount: 2, channelCountMode: "explicit" });
      L2.connect(Y).connect(q3, j2).connectOne(1, B).connect(O2), M.room = [j2], M.room_mix = [B];
    }
  }
  if (Xe !== void 0 && Xe > y2) {
    const K = F(1);
    K.gain.setValueAtTime(1, be3 + y2), K.gain.linearRampToValueAtTime(0, ie2), L2.connect(K);
  }
  const Ze2 = new GainNode(c, { gain: m });
  if (s.main.post = [Ze2], L2.connect(Ze2), G2 > 0 && H3 > 0 && V2 > 0) {
    const K = ae3.getDelay(H3, V2, t);
    s.main.delay = [K];
    const Z2 = ae3.sendDelay(Ze2, G2);
    s.main.delay_mix = [Z2], L2.audioNodes.push(Z2);
  }
  if (P > 0) {
    let K;
    if (N2 !== void 0) {
      let M, I2 = xe(N2);
      Array.isArray(I2) ? M = I2.data.samples[he3 % I2.data.samples.length] : typeof I2 == "object" && (M = Object.values(I2.data.samples).flat()[he3 % Object.values(I2.data.samples).length]), K = await ut(M, c, N2, 0);
    }
    const Z2 = ae3.getReverb(k, z2, v, U, K, D3, ee2);
    s.main.room = [Z2];
    const E = ae3.sendReverb(Ze2, P);
    s.main.room_mix = [E], L2.audioNodes.push(E);
  }
  if (S2 != null) {
    const K = d.getBus(S2), Z2 = Be(Ze2, K, w2);
    L2.audioNodes.push(Z2);
  }
  if (W3 != null) {
    const K = ae3.getDjf(W3, t);
    s.main.djf = [K];
  }
  if (Re2 && !(c instanceof OfflineAudioContext)) {
    const K = Io(Re2, 2 ** (Oe2 + 5)), Z2 = Be(Ze2, K, 1);
    L2.audioNodes.push(Z2);
  }
  if (X2 != null) {
    X2 = re(X2);
    const K = new GainNode(c, { gain: X2 });
    L2.connect(K), ae3.connectToOutput(K);
  } else
    ae3.connectToOutput(Ze2);
  le2.forEach((K, Z2) => {
    const E = Z2 === le2.length - 1 ? "main" : Z2;
    if (K.lfo)
      for (const M of K.lfo.__ids) {
        const I2 = K.lfo[M];
        I2.fxi ?? (I2.fxi = E);
        const te2 = so(
          M,
          {
            ...I2,
            cps: o,
            cycle: a2,
            begin: t,
            end: ie2
          },
          s
        );
        te2 && L2.audioNodes.push(te2);
      }
    if (K.env)
      for (const M of K.env.__ids) {
        const I2 = K.env[M];
        I2.fxi ?? (I2.fxi = E);
        const te2 = ao(
          M,
          {
            ...I2,
            begin: t,
            end: ie2
          },
          s
        );
        te2 && L2.audioNodes.push(te2);
      }
    if (K.bmod)
      for (const M of K.bmod.__ids) {
        const I2 = K.bmod[M];
        I2.fxi ?? (I2.fxi = E);
        const { toCleanup: te2 } = co({ ...I2, begin: t, end: ie2 }, s, ye);
        L2.audioNodes.push(...te2);
      }
  });
};
var vo = ["triangle", "square", "sawtooth", "sine", "user", "one"];
var Uo = [
  ["tri", "triangle"],
  ["sqr", "square"],
  ["saw", "sawtooth"],
  ["sin", "sine"]
];
function jo(e, t) {
  const n = e, o = new Float32Array(t);
  for (let a2 = 0; a2 < t; a2++) {
    const s = a2 * 2 / t - 1;
    o[a2] = Math.tanh(s * n);
  }
  return o;
}
function Ms() {
  [...vo].forEach((e) => {
    ne(
      e,
      (t, n, o) => {
        const [a2, s, c, d] = $2(
          [n.attack, n.decay, n.sustain, n.release],
          "linear",
          [1e-3, 0.05, 0.6, 0.01]
        ), l = F(0.3), i = Bo(e, t, n, () => {
          R(l), o();
        }), { node: u, nodes: r, stop: m, triggerRelease: p } = i, { duration: h } = n, b = F(1), f2 = u.connect(l).connect(b), W3 = t + h;
        _(f2.gain, a2, s, c, d, 0, 1, t, W3, "linear");
        const y2 = W3 + d + 0.01;
        return p == null ? void 0 : p(y2), m(y2), {
          node: f2,
          nodes: r,
          stop: (X2) => {
            m(X2);
          }
        };
      },
      { type: "synth", prebake: true }
    );
  }), ne(
    "sbd",
    (e, t, n) => {
      const { duration: o, decay: a2 = 0.5, pdecay: s = 0.5, penv: c = 36, clip: d } = t, l = g(), i = 0.02, u = 1.2, r = 0.025, m = 1, p = l.createOscillator();
      p.type = "triangle", p.frequency.value = fe(t, 29), p.detune.setValueAtTime(c * 100, 0), p.detune.setValueAtTime(c * 100, e), p.detune.exponentialRampToValueAtTime(1e-3, e + s);
      const h = F(1);
      h.gain.setValueAtTime(1, e + i), h.gain.exponentialRampToValueAtTime(1e-3, e + i + a2), p.start(e);
      const b = rt("brown", e, 2), f2 = F(1);
      f2.gain.setValueAtTime(u, e), f2.gain.exponentialRampToValueAtTime(1e-3, e + r);
      const W3 = new WaveShaperNode(l);
      W3.curve = jo(2, l.sampleRate);
      const y2 = F(m);
      ce(p, () => {
        R(p), R(h), R(W3), R(b.node), R(f2), R(y2), n();
      });
      const X2 = p.connect(W3).connect(h).connect(y2);
      b.node.connect(f2).connect(y2);
      let V2 = e + a2 + 0.01;
      return d != null && (V2 = Math.min(e + d * o, V2)), y2.gain.setValueAtTime(m, V2 - 0.01), y2.gain.linearRampToValueAtTime(0, V2), p.stop(V2), b.stop(V2), {
        node: X2,
        nodes: { source: [p] },
        stop: (T) => {
          p.stop(T);
        }
      };
    },
    { type: "synth", prebake: true }
  ), ne(
    "supersaw",
    (e, t, n) => {
      const o = g();
      let { duration: a2, n: s, unison: c = 5, spread: d = 0.6, detune: l } = t;
      l = l ?? s ?? 0.18;
      const i = fe(t), [u, r, m, p] = $2(
        [t.attack, t.decay, t.sustain, t.release],
        "linear",
        [1e-3, 0.05, 0.6, 0.01]
      ), h = e + a2, b = h + p + 0.01, f2 = de(c, 1, 100);
      let W3 = f2 > 1 ? de(d, 0, 1) : 0;
      const y2 = {
        frequency: i,
        begin: e,
        end: b,
        freqspread: l,
        voices: f2,
        panspread: W3
      }, G2 = Ce("supersaw", () => new AudioWorkletNode(o, "supersaw-oscillator", { outputChannelCount: [2] }));
      Object.entries(y2).forEach(([w2, P]) => {
        const z2 = G2.parameters.get(w2), v = P !== void 0 ? P : z2.defaultValue;
        z2.value = v;
      }), G2.port.postMessage({ type: "initialize" });
      const V2 = 1 / Math.sqrt(f2);
      Fe(G2.parameters.get("detune"), t, e, h);
      const T = He(G2.parameters.get("detune"), t, e), H3 = Ee(G2.parameters.get("frequency"), t, e);
      let C2 = F(1);
      C2 = G2.connect(C2), _(C2.gain, u, r, m, p, 0, 0.3 * V2, e, h, "linear");
      let S2 = pe(
        o,
        () => {
          yt(G2), n(), H3 == null ? void 0 : H3.stop(), T == null ? void 0 : T.stop();
        },
        e,
        b
      );
      return {
        node: C2,
        nodes: { source: [G2], ...H3 == null ? void 0 : H3.nodes, ...T == null ? void 0 : T.nodes },
        stop: (w2) => {
          S2.stop(w2);
        }
      };
    },
    { prebake: true, type: "synth" }
  ), ne(
    "bytebeat",
    (e, t, n) => {
      const o = [
        "(t%255 >= t/255%255)*255",
        "(t*(t*8%60 <= 300)|(-t)*(t*4%512 < 256))+t/400",
        "t",
        "t*(t >> 10^t)",
        "t&128",
        "t&t>>8",
        "((t%255+t%128+t%64+t%32+t%16+t%127.8+t%64.8+t%32.8+t%16.8)/3)",
        "((t%64+t%63.8+t%64.15+t%64.35+t%63.5)/1.25)",
        "(t&(t>>7)-t)",
        "(sin(t*PI/128)*127+127)",
        "((t^t/2+t+64*(sin((t*PI/64)+(t*PI/32768))+64))%128*2)",
        "((t^t/2+t+64*(cos >> 0))%127.85*2)",
        "((t^t/2+t+64)%128*2)",
        "(((t * .25)^(t * .25)/100+(t * .25))%128)*2",
        "((t^t/2+t+64)%7 * 24)"
      ], { n: a2 = 0 } = t, s = fe(t), { byteBeatExpression: c = o[a2 % o.length], byteBeatStartTime: d } = t, l = g();
      let { duration: i } = t;
      const [u, r, m, p] = $2(
        [t.attack, t.decay, t.sustain, t.release],
        "linear",
        [1e-3, 0.05, 0.6, 0.01]
      ), h = e + i, b = h + p + 0.01;
      let f2 = A(
        l,
        "byte-beat-processor",
        {
          frequency: s,
          begin: e,
          end: b
        },
        {
          outputChannelCount: [2]
        }
      );
      f2.port.postMessage({ codeText: c, byteBeatStartTime: d, frequency: s });
      let W3 = F(1);
      W3 = f2.connect(W3), _(W3.gain, u, r, m, p, 0, 1, e, h, "linear");
      let y2 = pe(
        l,
        () => {
          R(f2), n();
        },
        e,
        b
      );
      return {
        node: W3,
        source: f2,
        stop: (X2) => {
          y2.stop(X2);
        }
      };
    },
    { prebake: true, type: "synth" }
  ), ne(
    "pulse",
    (e, t, n) => {
      const o = g();
      let { pwrate: a2, pwsweep: s } = t;
      s == null && (a2 != null ? s = 0.3 : s = 0), a2 == null && s != null && (a2 = 1);
      let { duration: c, pw: d = 0.5 } = t;
      const l = fe(t), [i, u, r, m] = $2(
        [t.attack, t.decay, t.sustain, t.release],
        "linear",
        [1e-3, 0.05, 0.6, 0.01]
      ), p = e + c, h = p + m + 0.01;
      let b = A(
        o,
        "pulse-oscillator",
        {
          frequency: l,
          begin: e,
          end: h,
          pulsewidth: d
        },
        {
          outputChannelCount: [2]
        }
      );
      Fe(b.parameters.get("detune"), t, e, p);
      const f2 = He(b.parameters.get("detune"), t, e), W3 = Ee(b.parameters.get("frequency"), t, e);
      let y2 = F(1);
      y2 = b.connect(y2), _(y2.gain, i, u, r, m, 0, 1, e, p, "linear");
      let X2;
      s != 0 && (X2 = Pe(o, { frequency: a2, depth: s, begin: e, end: h }), X2.connect(b.parameters.get("pulsewidth")));
      let G2 = pe(
        o,
        () => {
          R(b), R(X2), n(), W3 == null ? void 0 : W3.stop(), f2 == null ? void 0 : f2.stop();
        },
        e,
        h
      );
      return {
        node: y2,
        nodes: { source: [b], pw_lfo: [X2], ...W3 == null ? void 0 : W3.nodes, ...f2 == null ? void 0 : f2.nodes },
        stop: (V2) => {
          G2.stop(V2);
        }
      };
    },
    { prebake: true, type: "synth" }
  ), ne(
    "bus",
    (e, t, n) => {
      const o = g(), [a2, s, c, d] = $2(
        [t.attack, t.decay, t.sustain, t.release],
        "linear",
        [1e-3, 0.05, 1, 0.01]
      ), l = e + t.duration, i = l + d + 0.01, u = Mt().getBus(t.n ?? 0), r = u.connect(F(0));
      _(r.gain, a2, s, c, d, 0, 1, e, l, "linear");
      const m = pe(
        o,
        () => {
          u.disconnect(r), n();
        },
        e,
        i
      );
      return {
        node: r,
        nodes: { source: [u] },
        stop: (p) => {
          m.stop(p);
        }
      };
    },
    { prebake: true, type: "input" }
  ), ne(
    "goabd",
    (e, t, n) => {
      const {
        duration: o,
        attack: a2 = 0,
        hold: s = 0.2,
        decay: c = 0.25,
        sustain: d = 0,
        release: l = 0,
        pdecay: i = 1,
        penv: u = 84,
        pcurve: r = 0.85,
        clip: m
      } = t, p = g(), h = 0.5, b = 1, f2 = fe(t, 24), W3 = A(p, "goabd-freq-env-processor", {
        begin: e,
        end: e + i,
        freq0: f2 * Math.pow(2, u / 12),
        freq1: f2,
        pcurve: r
      }), y2 = p.createOscillator();
      y2.type = "sine", y2.frequency.value = 0, W3.connect(y2.frequency);
      const X2 = F(h);
      let G2 = a2 + s + c;
      d > 0 && (G2 = Math.max(G2, o) + l), a2 > 0 ? (X2.gain.setValueAtTime(1e-4, e), X2.gain.exponentialRampToValueAtTime(h, e + a2)) : X2.gain.setValueAtTime(h, e), s > 0 && X2.gain.setValueAtTime(h, e + a2 + s), X2.gain.exponentialRampToValueAtTime(Math.max(1e-4, d), e + G2 - l), X2.gain.exponentialRampToValueAtTime(1e-4, e + G2), y2.start(e);
      const V2 = F(b);
      ce(y2, () => {
        R(W3), R(y2), R(X2), R(V2), n();
      });
      const T = y2.connect(X2).connect(V2);
      let H3 = G2;
      m != null && (H3 = Math.min(m * o, H3));
      const C2 = e + H3;
      return V2.gain.setValueAtTime(b, C2 - 0.01), V2.gain.linearRampToValueAtTime(0, C2), y2.stop(C2), {
        node: T,
        nodes: { source: [y2] },
        stop: (S2) => {
          y2.stop(S2);
        }
      };
    },
    { type: "synth", prebake: true }
  ), [...Et].forEach((e) => {
    ne(
      e,
      (t, n, o) => {
        const [a2, s, c, d] = $2(
          [n.attack, n.decay, n.sustain, n.release],
          "linear",
          [1e-3, 0.05, 0.6, 0.01]
        );
        let l, { density: i } = n;
        l = rt(e, t, i);
        let { node: u, stop: r, triggerRelease: m } = l;
        const p = F(0.3), { duration: h } = n;
        ce(u, () => {
          R(u), R(p), o();
        });
        const b = F(1);
        let f2 = u.connect(p).connect(b);
        const W3 = t + h;
        _(f2.gain, a2, s, c, d, 0, 1, t, W3, "linear");
        const y2 = W3 + d + 0.01;
        return m == null ? void 0 : m(y2), r(y2), {
          node: f2,
          nodes: { source: [u] },
          stop: (X2) => {
            r(X2);
          }
        };
      },
      { type: "synth", prebake: true }
    );
  }), Uo.forEach(([e, t]) => se.set({ ...se.get(), [e]: se.get()[t] }));
}
var kt = 2 * Math.PI;
function Qo(e, t, n) {
  e = typeof e == "object" ? e : new Float32Array(e).fill(1);
  const a2 = e.length, s = new Float32Array(a2 + 1), c = new Float32Array(a2 + 1), d = g(), l = d.createOscillator(), i = {
    sawtooth: (r) => [0, -1 / r],
    square: (r) => [0, r % 2 === 0 ? 0 : 1 / r],
    triangle: (r) => [r % 2 === 0 ? 0 : 1 / (r * r), 0],
    user: (r) => [0, 1]
  };
  if (!i[n])
    throw new Error(`unknown wave type ${n}`);
  for (let r = 0; r < a2; r++) {
    const m = e[r], [p, h] = i[n](r + 1), b = (t == null ? void 0 : t[r]) ?? 0;
    let f2 = p * m, W3 = h * m;
    if (b !== 0) {
      const y2 = Math.cos(kt * b), X2 = Math.sin(kt * b), G2 = f2, V2 = W3;
      f2 = y2 * G2 - X2 * V2, W3 = X2 * G2 + y2 * V2;
    }
    s[r + 1] = f2, c[r + 1] = W3;
  }
  const u = d.createPeriodicWave(s, c);
  return l.setPeriodicWave(u), l;
}
function Bo(e, t, n, o) {
  const { duration: a2, noise: s = 0 } = n, c = n.partials ?? n.n;
  let d;
  if (e === "user" && !c && (Q(
    "[superdough] Synth 'user' was selected, but partials not specified. Defaulting to triangle. Use pat.partials to setup custom waveform"
  ), e = "triangle"), e = e === "user" && !c ? "triangle" : e, e === "one")
    return d = new ConstantSourceNode(g(), { offset: 1 }), d.start(t), {
      node: d,
      nodes: { source: d },
      stop: (r) => d == null ? void 0 : d.stop(r)
    };
  !c || (c == null ? void 0 : c.length) === 0 || e === "sine" ? (d = g().createOscillator(), d.type = e || "triangle") : d = Qo(c, n.phases, e), d.frequency.value = fe(n);
  const l = He(d.detune, n, t);
  Fe(d.detune, n, t, t + a2);
  const i = Ee(d.frequency, n, t);
  let u;
  return s && (u = gn(d, s, t)), ce(d, () => {
    u == null ? void 0 : u.teardown(), R(d), R(u == null ? void 0 : u.node), o();
  }), d.start(t), {
    node: (u == null ? void 0 : u.node) || d,
    nodes: { source: [d], ...l == null ? void 0 : l.nodes, ...i == null ? void 0 : i.nodes },
    stop: (r) => {
      i.stop(r), l == null ? void 0 : l.stop(r), u == null ? void 0 : u.stop(r), d.stop(r);
    },
    triggerRelease: (r) => {
    }
  };
}
function Eo(e = 1, t = 0.05, n = 220, o = 0, a2 = 0, s = 0.1, c = 0, d = 1, l = 0, i = 0, u = 0, r = 0, m = 0, p = 0, h = 0, b = 0, f2 = 0, W3 = 1, y2 = 0, X2 = 0) {
  let G2 = Math.PI * 2, V2 = g().sampleRate, T = (he3) => he3 > 0 ? 1 : -1, H3 = l *= 500 * G2 / V2 / V2, C2 = n *= (1 + t * 2 * Math.random() - t) * G2 / V2, S2 = [], w2 = 0, P = 0, z2 = 0, v = 1, U = 0, k = 0, N2 = 0, D3, ee2;
  for (o = o * V2 + 9, y2 *= V2, a2 *= V2, s *= V2, f2 *= V2, i *= 500 * G2 / V2 ** 3, h *= G2 / V2, u *= G2 / V2, r *= V2, m = m * V2 | 0, ee2 = o + y2 + a2 + s + f2 | 0; z2 < ee2; S2[z2++] = N2)
    ++k % (b * 100 | 0) || (N2 = c ? c > 1 ? c > 2 ? c > 3 ? Math.sin((w2 % G2) ** 3) : Math.max(Math.min(Math.tan(w2), 1), -1) : 1 - (2 * w2 / G2 % 2 + 2) % 2 : 1 - 4 * Math.abs(Math.round(w2 / G2) - w2 / G2) : Math.sin(w2), N2 = (m ? 1 - X2 + X2 * Math.sin(G2 * z2 / m) : 1) * T(N2) * Math.abs(N2) ** d * // curve 0=square, 2=pointy
    e * 1 * // envelope
    (z2 < o ? z2 / o : z2 < o + y2 ? 1 - (z2 - o) / y2 * (1 - W3) : z2 < o + y2 + a2 ? W3 : z2 < ee2 - f2 ? (ee2 - z2 - f2) / s * // release falloff
    W3 : 0), N2 = f2 ? N2 / 2 + (f2 > z2 ? 0 : (z2 < ee2 - f2 ? 1 : (ee2 - z2) / f2) * // release delay
    S2[z2 - f2 | 0] / 2) : N2), D3 = (n += l += i) * // frequency
    Math.cos(h * P++), w2 += D3 - D3 * p * (1 - (Math.sin(z2) + 1) * 1e9 % 2), v && ++v > r && (n += u, C2 += u, v = 0), m && !(++U % m) && (n = C2, l = H3, v || (v = 1));
  return S2;
}
var Do = (e, t) => {
  let {
    s: n,
    note: o = 36,
    freq: a2,
    //
    zrand: s = 0,
    attack: c = 0,
    decay: d = 0,
    sustain: l = 0.8,
    release: i = 0.1,
    curve: u = 1,
    slide: r = 0,
    deltaSlide: m = 0,
    pitchJump: p = 0,
    pitchJumpTime: h = 0,
    lfo: b = 0,
    znoise: f2 = 0,
    zmod: W3 = 0,
    zcrush: y2 = 0,
    zdelay: X2 = 0,
    tremolo: G2 = 0,
    duration: V2 = 0.2,
    zzfx: T
  } = e;
  const H3 = Math.max(V2 - c - d, 0);
  typeof o == "string" && (o = De(o)), !a2 && typeof o == "number" && (a2 = Ut(o)), n = n.replace("z_", "");
  const C2 = ["sine", "triangle", "sawtooth", "tan", "noise"].indexOf(n) || 0;
  u = n === "square" ? 0 : u;
  const w2 = (
    /* ZZFX. */
    Eo(...T || [
      0.25,
      // volume
      s,
      a2,
      c,
      H3,
      i,
      C2,
      u,
      r,
      m,
      p,
      h,
      b,
      f2,
      W3,
      y2,
      X2,
      l,
      // sustain volume!
      d,
      G2
    ])
  ), P = g(), z2 = P.createBuffer(1, w2.length, P.sampleRate);
  z2.getChannelData(0).set(w2);
  const v = g().createBufferSource();
  return v.buffer = z2, v.start(t), {
    node: v
  };
};
function gs() {
  ["zzfx", "z_sine", "z_sawtooth", "z_triangle", "z_square", "z_tan", "z_noise"].forEach((e) => {
    ne(
      e,
      (t, n, o) => {
        const { node: a2 } = Do({ s: e, ...n }, t);
        return ce(a2, () => {
          R(a2), o();
        }), {
          node: a2,
          nodes: { source: [a2] },
          stop: () => {
          }
        };
      },
      { type: "synth", prebake: true }
    );
  });
}
var Le;
async function Oo(e, t) {
  const n = `dsp-worklet-${Date.now()}`, o = `${t}
let __q = []; // trigger queue
class MyProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.t = 0;
    this.stopped = false;
    this.port.onmessage = (e) => {
      if(e.data==='stop') {
        this.stopped = true;
      } else if(e.data?.dough) {
        __q.push(e.data)
      } else {
        msg?.(e.data)
      }
    };
  }
  process(inputs, outputs, parameters) {
    const output = outputs[0];
    if(__q.length) {
      for(let i=0;i<__q.length;++i) {
        const deadline = __q[i].time-currentTime;
        if(deadline<=0) {
          trigger(__q[i].dough)
          __q.splice(i,1)
        }
      }
    }
    for (let i = 0; i < output[0].length; i++) {
      const out = dsp(this.t / sampleRate);
      output.forEach((channel) => {
        channel[i] = out;
      });
      this.t++;
    }
  return !this.stopped;
  }
}
registerProcessor('${n}', MyProcessor);
`, s = `data:text/javascript;base64,${btoa(o)}`;
  await e.audioWorklet.addModule(s);
  const c = new AudioWorkletNode(e, n);
  return { node: c, stop: () => c.port.postMessage("stop") };
}
var pn = () => {
  var _a;
  Le && (Le == null ? void 0 : Le.stop(), (_a = Le == null ? void 0 : Le.node) == null ? void 0 : _a.disconnect());
};
typeof window < "u" && window.addEventListener("message", (e) => {
  var _a;
  e.data === "strudel-stop" ? pn() : ((_a = e.data) == null ? void 0 : _a.dough) && (Le == null ? void 0 : Le.node.port.postMessage(e.data));
});
var Ls = async (e) => {
  const t = g();
  pn(), Le = await Oo(t, e), Le.node.connect(t.destination);
};
function Rs(e, t, n) {
  const o = g().currentTime;
  window.postMessage({ time: t, dough: e.value, currentTime: o, duration: e.duration, cps: n });
}

// node_modules/@strudel/draw/dist/index.mjs
var Z = (t = "test-canvas", e) => {
  let { contextType: n = "2d", pixelated: a2 = false, pixelRatio: o = window.devicePixelRatio } = e || {}, r = document.querySelector("#" + t);
  if (!r) {
    r = document.createElement("canvas"), r.id = t, r.width = window.innerWidth * o, r.height = window.innerHeight * o, r.style = "pointer-events:none;width:100%;height:100%;position:fixed;top:0;left:0", a2 && (r.style.imageRendering = "pixelated"), document.body.prepend(r);
    let i;
    window.addEventListener("resize", () => {
      i && clearTimeout(i), i = setTimeout(() => {
        r.width = window.innerWidth * o, r.height = window.innerHeight * o;
      }, 200);
    });
  }
  return r.getContext(n, { willReadFrequently: true });
};
var D = {};
function Te(t) {
  D[t] !== void 0 && (cancelAnimationFrame(D[t]), delete D[t]);
}
var R2 = {};
f.prototype.draw = function(t, e) {
  if (typeof window > "u")
    return this;
  let { id: n = 1, lookbehind: a2 = 0, lookahead: o = 0 } = e, r = Math.max(Bp(), 0);
  Te(n), a2 = Math.abs(a2), R2[n] = (R2[n] || []).filter((m) => !m.isInFuture(r));
  let i = this.queryArc(r, r + o).filter((m) => m.hasOnset());
  R2[n] = R2[n].concat(i);
  let l;
  const f2 = () => {
    const m = Bp(), h = m + o;
    R2[n] = R2[n].filter((u) => u.isInNearPast(a2, m));
    let d = Math.max(l || h, h - 1 / 10);
    const y2 = this.queryArc(d, h).filter((u) => u.hasOnset());
    R2[n] = R2[n].concat(y2), l = h, t(R2[n], m, h, this), D[n] = requestAnimationFrame(f2);
  };
  return D[n] = requestAnimationFrame(f2), this;
};
f.prototype.onPaint = function(t) {
  return this.withState((e) => (e.controls.painters || (e.controls.painters = []), e.controls.painters.push(t), e));
};
f.prototype.getPainters = function() {
  let t = [];
  return this.queryArc(0, 0, { painters: t }), t;
};
var Pe2 = {
  background: "#222",
  foreground: "#75baff",
  caret: "#ffcc00",
  selection: "rgba(128, 203, 196, 0.5)",
  selectionMatch: "#036dd626",
  lineHighlight: "#00000050",
  gutterBackground: "transparent",
  gutterForeground: "#8a919966"
};
function W() {
  return Pe2;
}
var ue2 = "#22222210";
f.prototype.animate = function({ callback: t, sync: e = false, smear: n = 0.5 } = {}) {
  window.frame && cancelAnimationFrame(window.frame);
  const a2 = Z();
  let { clientWidth: o, clientHeight: r } = a2.canvas;
  o *= window.devicePixelRatio, r *= window.devicePixelRatio;
  let i = n === 0 ? "99" : Number((1 - n) * 100).toFixed(0);
  i = i.length === 1 ? `0${i}` : i, ue2 = `#200010${i}`;
  const l = (f2) => {
    let m;
    f2 = Math.round(f2), m = this.slow(1e3).queryArc(f2, f2), a2.fillStyle = ue2, a2.fillRect(0, 0, o, r), m.forEach((h) => {
      let { x: d, y: y2, w: u, h: k, s: v, r: P, angle: c = 0, fill: M = "darkseagreen" } = h.value;
      if (u *= o, k *= r, P !== void 0 && c !== void 0) {
        const T = c * 2 * Math.PI, [b, w2] = [(o - u) / 2, (r - k) / 2];
        d = b + Math.cos(T) * P * b, y2 = w2 + Math.sin(T) * P * w2;
      } else
        d *= o - u, y2 *= r - k;
      const A3 = { ...h.value, x: d, y: y2, w: u, h: k };
      a2.fillStyle = M, v === "rect" ? a2.fillRect(d, y2, u, k) : v === "ellipse" && (a2.beginPath(), a2.ellipse(d + u / 2, y2 + k / 2, u / 2, k / 2, 0, 0, 2 * Math.PI), a2.fill()), t && t(a2, A3, h);
    }), window.frame = requestAnimationFrame(l);
  };
  return window.frame = requestAnimationFrame(l), q;
};
var { x: Ae, y: lt2, w: st3, h: ft3, angle: ct2, r: dt2, fill: ut2, smear: ht2 } = al("x", "y", "w", "h", "angle", "r", "fill", "smear");
var gt = a("rescale", function(t, e) {
  return e.mul(Ae(t).w(t).y(t).h(t));
});
var mt2 = a("moveXY", function(t, e, n) {
  return n.add(Ae(t).y(e));
});
var bt2 = a("zoomIn", function(t, e) {
  const n = S(1).sub(t).div(2);
  return e.rescale(t).move(n, n);
});
var Q2 = (t, e, n) => t * (n - e) + e;
var me2 = (t) => {
  let { value: e } = t;
  typeof t.value != "object" && (e = { value: e });
  let { note: n, n: a2, freq: o, s: r } = e;
  if (o)
    return ae(o);
  if (n = n ?? a2, typeof n == "string")
    try {
      return $(n);
    } catch {
      return 0;
    }
  return typeof n == "number" ? n : r ? "_" + r : e;
};
f.prototype.pianoroll = function(t = {}) {
  let { cycles: e = 4, playhead: n = 0.5, overscan: a2 = 0, hideNegative: o = false, ctx: r = Z(), id: i = 1 } = t, l = -e * n, f2 = e * (1 - n);
  const m = (h, d) => (!o || h.whole.begin >= 0) && h.isWithinTime(d + l, d + f2);
  return this.draw(
    (h, d) => {
      ne2({
        ...t,
        time: d,
        ctx: r,
        haps: h.filter((y2) => m(y2, d))
      });
    },
    {
      lookbehind: l - a2,
      lookahead: f2 + a2,
      id: i
    }
  ), this;
};
function ne2({
  time: t,
  haps: e,
  cycles: n = 4,
  playhead: a2 = 0.5,
  flipTime: o = 0,
  flipValues: r = 0,
  hideNegative: i = false,
  inactive: l = W().foreground,
  active: f2 = W().foreground,
  background: m = "transparent",
  smear: h = 0,
  playheadColor: d = W().foreground,
  minMidi: y2 = 10,
  maxMidi: u = 90,
  autorange: k = 0,
  timeframe: v,
  fold: P = 1,
  vertical: c = 0,
  labels: M = false,
  fill: A3 = 1,
  fillActive: T = false,
  strokeActive: b = true,
  stroke: w2,
  hideInactive: H3 = 0,
  colorizeInactive: E = 1,
  fontFamily: q3,
  ctx: s,
  id: C2
} = {}) {
  const p = s.canvas.width, F3 = s.canvas.height;
  let $4 = -n * a2, j2 = n * (1 - a2);
  C2 && (e = e.filter((g2) => g2.hasTag(C2))), v && (console.warn("timeframe is deprecated! use from/to instead"), $4 = 0, j2 = v);
  const z2 = c ? F3 : p, L2 = c ? p : F3;
  let _2 = c ? [z2, 0] : [0, z2];
  const G2 = j2 - $4, re3 = c ? [0, L2] : [L2, 0];
  let J2 = u - y2 + 1, N2 = L2 / J2, K = [];
  o && _2.reverse(), r && re3.reverse();
  const { min: Fe2, max: Me3, values: Ce3 } = e.reduce(
    ({ min: g2, max: S2, values: V2 }, X2) => {
      const I2 = me2(X2);
      return {
        min: I2 < g2 ? I2 : g2,
        max: I2 > S2 ? I2 : S2,
        values: V2.includes(I2) ? V2 : [...V2, I2]
      };
    },
    { min: 1 / 0, max: -1 / 0, values: [] }
  );
  k && (y2 = Fe2, u = Me3, J2 = u - y2 + 1), K = Ce3.sort(
    (g2, S2) => typeof g2 == "number" && typeof S2 == "number" ? g2 - S2 : typeof g2 == "number" ? 1 : String(g2).localeCompare(String(S2))
  ), N2 = P ? L2 / K.length : L2 / J2, s.fillStyle = m, s.globalAlpha = 1, h || (s.clearRect(0, 0, p, F3), s.fillRect(0, 0, p, F3)), e.forEach((g2) => {
    var _a;
    const S2 = g2.whole.begin <= t && g2.endClipped > t;
    let V2 = w2 ?? (b && S2), X2 = !S2 && A3 || S2 && T;
    if (H3 && !S2)
      return;
    let I2 = (_a = g2.value) == null ? void 0 : _a.color;
    f2 = I2 || f2, l = E && I2 || l, I2 = S2 ? f2 : l, s.fillStyle = X2 ? I2 : "transparent", s.strokeStyle = I2;
    const { velocity: Se3 = 1, gain: Ie2 = 1 } = g2.value || {};
    s.globalAlpha = Se3 * Ie2;
    const Ee3 = (g2.whole.begin - (o ? j2 : $4)) / G2, ae3 = Q2(Ee3, ..._2);
    let Y = Q2(g2.duration / G2, 0, z2);
    const oe3 = me2(g2), He2 = P ? K.indexOf(oe3) / K.length : (Number(oe3) - y2) / J2, ie2 = Q2(He2, ...re3);
    let le2 = 0;
    const se3 = Q2(t / G2, ..._2);
    let B;
    if (c ? B = [
      ie2 + 1 - (r ? N2 : 0),
      // x
      z2 - se3 + ae3 + le2 + 1 - (o ? 0 : Y),
      // y
      N2 - 2,
      // width
      Y - 2
      // height
    ] : B = [
      ae3 - se3 + le2 + 1 - (o ? Y : 0),
      // x
      ie2 + 1 - (r ? 0 : N2),
      // y
      Y - 2,
      // widith
      N2 - 2
      // height
    ], V2 && s.strokeRect(...B), X2 && s.fillRect(...B), M) {
      const Oe2 = g2.value.note ?? g2.value.s + (g2.value.n ? `:${g2.value.n}` : ""), { label: fe3, activeLabel: Le2 } = g2.value, Re2 = (S2 && Le2 || fe3) ?? Oe2;
      let $e2 = c ? Y : N2 * 0.75;
      s.font = `${$e2}px ${q3 || "monospace"}`, s.fillStyle = /* isActive &&  */
      X2 ? "black" : I2, s.textBaseline = "top", s.fillText(Re2, ...B);
    }
  }), s.globalAlpha = 1;
  const U = Q2(-$4 / G2, ..._2);
  return s.strokeStyle = d, s.beginPath(), c ? (s.moveTo(0, U), s.lineTo(L2, U)) : (s.moveTo(U, 0), s.lineTo(U, L2)), s.stroke(), this;
}
function qe(t, e = {}) {
  let [n, a2] = t;
  n = Math.abs(n);
  const o = a2 + n, r = o !== 0 ? n / o : 0;
  return { fold: 1, ...e, cycles: o, playhead: r };
}
var Ge = (t = {}) => (e, n, a2, o) => ne2({ ctx: e, time: n, haps: a2, ...qe(o, t) });
f.prototype.punchcard = function(t) {
  return this.onPaint(Ge(t));
};
f.prototype.wordfall = function(t) {
  return this.punchcard({ vertical: 1, labels: 1, stroke: 0, fillActive: 1, active: "white", ...t });
};
function Je(t, e, n, a2) {
  const o = (t - 90) * Math.PI / 180;
  return [n + Math.cos(o) * e, a2 + Math.sin(o) * e];
}
var be = (t, e, n, a2, o = 0) => Je((t + o) * 360, e * t, n, a2);
function pe2(t) {
  let {
    ctx: e,
    from: n = 0,
    to: a2 = 3,
    margin: o = 50,
    cx: r = 100,
    cy: i = 100,
    rotate: l = 0,
    thickness: f2 = o / 2,
    color: m = W().foreground,
    cap: h = "round",
    stretch: d = 1,
    fromOpacity: y2 = 1,
    toOpacity: u = 1
  } = t;
  n *= d, a2 *= d, l *= d, e.lineWidth = f2, e.lineCap = h, e.strokeStyle = m, e.globalAlpha = y2, e.beginPath();
  let [k, v] = be(n, o, r, i, l);
  e.moveTo(k, v);
  const P = 1 / 60;
  let c = n;
  for (; c <= a2; ) {
    const [M, A3] = be(c, o, r, i, l);
    e.globalAlpha = (c - n) / (a2 - n) * u, e.lineTo(M, A3), c += P;
  }
  e.stroke();
}
function Ke(t) {
  let {
    stretch: e = 1,
    size: n = 80,
    thickness: a2 = n / 2,
    cap: o = "butt",
    // round butt squar,
    inset: r = 3,
    // start angl,
    playheadColor: i = "#ffffff",
    playheadLength: l = 0.02,
    playheadThickness: f2 = a2,
    padding: m = 0,
    steady: h = 1,
    activeColor: d = W().foreground,
    inactiveColor: y2 = W().gutterForeground,
    colorizeInactive: u = 0,
    fade: k = true,
    // logSpiral = true,
    ctx: v,
    time: P,
    haps: c,
    drawTime: M,
    id: A3
  } = t;
  A3 && (c = c.filter((p) => p.hasTag(A3)));
  const [T, b] = [v.canvas.width, v.canvas.height];
  v.clearRect(0, 0, T * 2, b * 2);
  const [w2, H3] = [T / 2, b / 2], E = {
    margin: n / e,
    cx: w2,
    cy: H3,
    stretch: e,
    cap: o,
    thickness: a2
  }, q3 = {
    ...E,
    thickness: f2,
    from: r - l,
    to: r,
    color: i
  }, [s] = M, C2 = h * P;
  c.forEach((p) => {
    var _a;
    const F3 = p.whole.begin <= P && p.endClipped > P, $4 = p.whole.begin - P + r, j2 = p.endClipped - P + r - m, z2 = ((_a = p.value) == null ? void 0 : _a.color) || d, L2 = u || F3 ? z2 : y2, _2 = k ? 1 - Math.abs((p.whole.begin - P) / s) : 1;
    pe2({
      ctx: v,
      ...E,
      from: $4,
      to: j2,
      rotate: C2,
      color: L2,
      fromOpacity: _2,
      toOpacity: _2
    });
  }), pe2({
    ctx: v,
    ...q3,
    rotate: C2
  });
}
f.prototype.spiral = function(t = {}) {
  return this.onPaint((e, n, a2, o) => Ke({ ctx: e, time: n, haps: a2, drawTime: o, ...t }));
};
var Ue = st(36);
var ye2 = (t, e, n, a2) => {
  a2 = a2 * Math.PI * 2;
  const o = Math.sin(a2) * n + t, r = Math.cos(a2) * n + e;
  return [o, r];
};
var we2 = (t, e) => 0.5 - Math.log2(t / e) % 1;
function Ze({
  haps: t,
  ctx: e,
  id: n,
  hapcircles: a2 = 1,
  circle: o = 0,
  edo: r = 12,
  root: i = Ue,
  thickness: l = 3,
  hapRadius: f2 = 6,
  mode: m = "flake",
  margin: h = 10
} = {}) {
  const d = m === "polygon", y2 = m === "flake", u = e.canvas.width, k = e.canvas.height;
  e.clearRect(0, 0, u, k);
  const v = W().foreground, c = Math.min(u, k) / 2 - l / 2 - f2 - h, M = u / 2, A3 = k / 2;
  if (n && (t = t.filter((b) => b.hasTag(n))), e.strokeStyle = v, e.fillStyle = v, e.globalAlpha = 1, e.lineWidth = l, o && (e.beginPath(), e.arc(M, A3, c, 0, 2 * Math.PI), e.stroke()), r) {
    r = t.length >= 1 && t[0].value && t[0].value.edo ? t[0].value.edo : r, i = t.length >= 1 && t[0].value && t[0].value.root ? t[0].value.root : i;
    const b = t.length >= 1 && t[0].value && t[0].value.degreeIndexes ? t[0].value.degreeIndexes : null, w2 = t.length >= 1 && t[0].value && t[0].value.intLabels ? t[0].value.intLabels : null;
    e.font = "20px sans-serif";
    const H3 = `${r} EDO`;
    e.fillText(H3, M + c - e.measureText(H3).width + 15, A3 + c), Array.from({ length: r }, (E, q3) => {
      const s = we2(i * Math.pow(2, q3 / r), i), [C2, p] = ye2(M, A3, c, s);
      if (e.beginPath(), b === null || b.includes(q3)) {
        if (e.globalAlpha = 1, e.arc(C2, p, f2, 0, 2 * Math.PI), w2 !== null) {
          const F3 = b.indexOf(q3);
          w2[F3] && (s < 0.32 && s > 0.125 ? e.fillText(w2[F3], C2 - 34, p) : s < 0.1 && s > -1.125 ? e.fillText(w2[F3], C2 - 7, p - 12) : e.fillText(w2[F3], C2 + 9, p));
        }
      } else
        e.globalAlpha = 0.15, e.arc(C2, p, f2, 0, 2 * Math.PI);
      e.fill();
    }), e.stroke();
  }
  let T = [];
  e.lineWidth = f2, t.forEach((b) => {
    let w2;
    try {
      w2 = he(b);
    } catch {
      return;
    }
    const H3 = we2(w2, i), [E, q3] = ye2(M, A3, c, H3), s = b.value.color || v;
    e.strokeStyle = s, e.fillStyle = s;
    const { velocity: C2 = 1, gain: p = 1 } = b.value || {}, F3 = C2 * p;
    e.globalAlpha = F3, T.push([E, q3, H3, s, F3]), e.beginPath(), a2 && (e.moveTo(E + f2, q3), e.arc(E, q3, f2, 0, 2 * Math.PI), e.fill()), y2 && (e.moveTo(M, A3), e.lineTo(E, q3)), e.stroke();
  }), e.strokeStyle = v, e.globalAlpha = 1, d && T.length && (T = T.sort((b, w2) => b[2] - w2[2]), e.beginPath(), e.moveTo(T[0][0], T[0][1]), T.forEach(([b, w2, H3, E, q3]) => {
    e.strokeStyle = E, e.globalAlpha = q3, e.lineTo(b, w2);
  }), e.lineTo(T[0][0], T[0][1]), e.stroke());
}
f.prototype.pitchwheel = function(t = {}) {
  let { ctx: e = Z(), id: n = 1 } = t;
  return this.tag(n).onPaint(
    (a2, o, r) => Ze({
      ...t,
      time: o,
      ctx: e,
      haps: r.filter((i) => i.isActive(o)),
      id: n
    })
  );
};
var x = {};
var ve = 0;
var ee = false;
function xe2() {
  const t = ve++;
  return ee || (ee = true, queueMicrotask(() => {
    ve = 0, ee = false;
  })), t;
}
function ke2(t, e, n) {
  const a2 = t.wholeOrPart().begin;
  if (e === 0)
    return String(a2.sam().valueOf()).padEnd(n);
  const o = 10 ** e, r = Math.round(a2.valueOf() * o) / o;
  return String(r).padEnd(n + e + 1);
}
function et(t, e, n) {
  const a2 = document.createElement("div");
  for (a2.textContent = e, t.appendChild(a2); t.childElementCount > n; )
    t.removeChild(t.firstChild);
  t.follow && (t.scrollTop = t.scrollHeight);
}
f.prototype.print = function(t = {}) {
  const { el: e, id: n = 1, maxLines: a2 = 500, round: o = 4, padding: r = 3 } = t;
  if (!e) {
    const i = `print(line:${xe2() + 1})`;
    return this.onTrigger((l) => {
      H(`[${i}] ${ke2(l, o, r)}: ${Nt(l.value, true)}`);
    }, false);
  }
  return x[n] = /* @__PURE__ */ new WeakSet(), this.draw(
    (i) => {
      i.filter((l) => !x[n].has(l)).forEach((l) => {
        x[n].add(l), et(e, `${ke2(l, o, r)}: ${Nt(l.value, true)}`, a2);
      });
    },
    { lookbehind: 0, lookahead: 0, id: n }
  );
};

// node_modules/@strudel/webaudio/dist/index.mjs
var j = /* @__PURE__ */ new Map();
var te = () => {
  for (const t of j)
    for (const e of t)
      e instanceof AudioNode && $3(e);
  j.clear();
};
var w;
var ne3 = () => oe2(new AudioContext());
var oe2 = (t) => (te(), w && w.state !== "closed" && w.close(), w = t, w);
var se2 = () => w || ne3();
var re2 = (t) => console.log(t);
function ae2(t, e = "superdough") {
  console.error(t), I(`[${e}] error: ${t.message}`);
}
var I = (...t) => re2(...t);
var D2 = (t, e, n) => Math.min(Math.max(t, e), n);
function q2(t, e = se2()) {
  const n = e.createGain();
  return n.gain.value = t, n;
}
function R3(t, e, n) {
  const o = q2(n);
  return t.connect(o), o.connect(e), o;
}
function ie(t, e, n, o) {
  const a2 = new AudioWorkletNode(t, e, o);
  return Object.entries(n).forEach(([s, i]) => {
    i !== void 0 && (a2.parameters.get(s).value = i);
  }), a2;
}
function ce2(t, e, n, o) {
  const a2 = new ConstantSourceNode(t), s = q2(0, t);
  return s.connect(t.destination), a2.connect(s), ye3(a2, () => {
    $3(s), $3(a2), e();
  }), a2.start(n), a2.stop(o), a2;
}
var G = (t) => t / (1 + t);
var ue3 = (t, e) => (t % e + e) % e;
var le = (t, e) => (1 + e) * t / (1 + e * Math.abs(t));
var A2 = (t, e) => Math.tanh(t * (1 + e));
var de2 = (t, e) => D2((1 + e) * t, -1, 1);
var W2 = (t, e) => {
  let n = (1 + 0.5 * e) * t;
  const o = ue3(n + 1, 4);
  return 1 - Math.abs(o - 2);
};
var he2 = (t, e) => Math.sin(Math.PI / 2 * W2(t, e));
var fe2 = (t, e) => {
  const n = G(Math.log1p(e)), o = (t - n / 3 * t * t * t) / (1 - n / 3);
  return A2(o, e);
};
var L = (t, e, n = false) => {
  const o = 1 + 2 * e, s = 0.07 * G(Math.log1p(e)), i = A2(t + s, 2 * e), r = A2(n ? s : -t + s, 2 * e), c = i - r, l = 1 / Math.cosh(o * s), u = l * l, d = Math.max(1e-8, (n ? 1 : 2) * o * u);
  return A2(c / d, e);
};
var ge3 = (t, e) => L(t, e, true);
var ve2 = (t, e) => {
  const n = 10 * Math.log1p(e);
  let o = 1, a2 = t, s, i = 0;
  for (let r = 1; r < 64; r++) {
    if (r < 2) {
      i += r == 0 ? o : a2;
      continue;
    }
    s = 2 * t * o - a2, a2 = o, o = s, r % 2 === 0 && (i += Math.min(1.3 * n / r, 2) * s);
  }
  return A2(i, n / 20);
};
var pe3 = {
  scurve: le,
  soft: A2,
  hard: de2,
  cubic: fe2,
  diode: L,
  asym: ge3,
  fold: W2,
  sinefold: he2,
  chebyshev: ve2
};
Object.freeze(Object.keys(pe3));
var ye3 = (t, e) => {
  const n = e;
  t.onended = function() {
    n(), this.onended = null;
  };
};
var $3 = (t) => {
  var _a;
  if (t != null) {
    if (!(t instanceof AudioNode))
      throw new Error("releaseAudioNode can only release an AudioNode");
    if (t.disconnect(), t instanceof AudioScheduledSourceNode) {
      t.onended && t.onended.name !== "cleanup" && I(
        "[superdough] Deprecation warning: it seems your code path is setting 'node.onended = callback' instead of using the onceEnded helper"
      );
      try {
        t.stop();
      } catch {
        t.start(t.context.currentTime + 5), t.stop();
      }
    }
    t instanceof AudioWorkletNode && ((_a = t.parameters.get("end")) == null ? void 0 : _a.setValueAtTime(0, 0));
  }
};
var N = (t, e) => t !== void 0 && t !== e;
var z = (t) => new GainNode(t, { gain: 1, channelCount: 2, channelCountMode: "explicit" });
var me3 = class {
  constructor(e) {
    __publicField(this, "reverbNode");
    __publicField(this, "delayNode");
    __publicField(this, "output");
    __publicField(this, "summingNode");
    __publicField(this, "djfNode");
    __publicField(this, "audioContext");
    this.audioContext = e, this.output = z(e), this.summingNode = z(e), this.summingNode.connect(this.output);
  }
  disconnect() {
    var _a, _b;
    this.output.disconnect(), this.summingNode.disconnect(), (_a = this.delayNode) == null ? void 0 : _a.disconnect(), (_b = this.reverbNode) == null ? void 0 : _b.disconnect();
  }
  getDjf(e, n = 0) {
    return this.djfNode == null && (this.djfNode = ie(this.audioContext, "djf-processor", { value: e }), this.summingNode.disconnect(), this.summingNode.connect(this.djfNode), this.djfNode.connect(this.output)), this.djfNode.parameters.get("value").setValueAtTime(e, n), this.djfNode;
  }
  getDelay(e = 0, n = 0.5, o) {
    var _a, _b;
    return n = D2(n, 0, 0.98), this.delayNode == null && (this.delayNode = this.audioContext.createFeedbackDelay(1, e, n), this.delayNode.connect(this.summingNode), (_b = (_a = this.delayNode).start) == null ? void 0 : _b.call(_a, o)), this.delayNode.delayTime.value !== e && this.delayNode.delayTime.setValueAtTime(e, o), this.delayNode.feedback.value !== n && this.delayNode.feedback.setValueAtTime(n, o), this.delayNode;
  }
  getReverb(e, n, o, a2, s, i, r) {
    return this.reverbNode == null && (this.reverbNode = this.audioContext.createReverb(e, n, o, a2, s, i, r), this.reverbNode.connect(this.summingNode)), (N(e, this.reverbNode.duration) || N(n, this.reverbNode.fade) || N(o, this.reverbNode.lp) || N(a2, this.reverbNode.dim) || N(i, this.reverbNode.irspeed) || N(r, this.reverbNode.irbegin) || this.reverbNode.ir !== s) && this.reverbNode.generate(e, n, o, a2, s, i, r), this.reverbNode;
  }
  sendReverb(e, n) {
    return R3(e, this.reverbNode, n);
  }
  sendDelay(e, n) {
    return R3(e, this.delayNode, n);
  }
  duck(e, n = 0, o = 0.1, a2 = 1) {
    const s = n, i = Math.max(o, 2e-3), r = this.output.gain;
    ce2(
      this.audioContext,
      () => {
        const c = this.audioContext.currentTime, l = r.value;
        r.cancelScheduledValues(c), r.setValueAtTime(l, c);
        const u = Math.max(e, c), d = D2(1 - Math.sqrt(a2), 0.01, l);
        r.exponentialRampToValueAtTime(d, u + s), r.exponentialRampToValueAtTime(1, u + s + i);
      },
      0,
      e - 0.01
    );
  }
  connectToOutput(e) {
    e.connect(this.summingNode);
  }
};
var we3 = class {
  constructor(e) {
    __publicField(this, "channelMerger");
    __publicField(this, "destinationGain");
    __publicField(this, "connectToDestination", (e, n = [0, 1]) => {
      const o = new StereoPannerNode(this.audioContext);
      e.connect(o);
      const a2 = new ChannelSplitterNode(this.audioContext, {
        numberOfOutputs: o.channelCount
      });
      o.connect(a2), n.forEach((s, i) => {
        a2.connect(this.channelMerger, i % o.channelCount, s % this.audioContext.destination.channelCount);
      });
    });
    this.audioContext = e, this.initializeAudio();
  }
  initializeAudio() {
    const e = this.audioContext, n = e.destination.maxChannelCount;
    this.audioContext.destination.channelCount = n, this.channelMerger = new ChannelMergerNode(e, { numberOfInputs: e.destination.channelCount }), this.destinationGain = new GainNode(e), this.channelMerger.connect(this.destinationGain), this.destinationGain.connect(e.destination);
  }
  reset() {
    this.disconnect(), this.initializeAudio();
  }
  disconnect() {
    this.channelMerger.disconnect(), this.destinationGain.disconnect(), this.destinationGain = null, this.channelMerger = null;
  }
};
var be2 = class {
  constructor(e) {
    __publicField(this, "audioContext");
    __publicField(this, "output");
    __publicField(this, "nodes", {});
    __publicField(this, "buses", {});
    this.audioContext = e, this.output = new we3(e);
  }
  reset() {
    Object.values(this.nodes).forEach((e) => {
      e.disconnect();
    }), Object.values(this.buses).forEach((e) => {
      e.disconnect();
    }), this.nodes = {}, this.buses = {}, this.output.reset();
  }
  duck(e, n, o = 0, a2 = 0.1, s = 1) {
    const i = [e].flat(), r = [o].flat(), c = [a2].flat(), l = [s].flat();
    i.forEach((u, d) => {
      const f2 = this.nodes[u];
      if (f2 == null) {
        ae2(new Error(`duck target orbit ${u} does not exist`), "superdough");
        return;
      }
      const p = r[d] ?? r[0], h = Math.max(c[d] ?? c[0], 2e-3), g2 = l[d] ?? l[0];
      f2.duck(n, p, h, g2);
    });
  }
  getOrbit(e, n) {
    return this.nodes[e] == null && (this.nodes[e] = new me3(this.audioContext), this.output.connectToDestination(this.nodes[e].output, n)), this.nodes[e];
  }
  getBus(e) {
    return this.buses[e] == null && (this.buses[e] = z(this.audioContext)), this.buses[e];
  }
};
function Ne2(t, e, n, o, a2 = Number.MAX_VALUE) {
  const s = t.queryArc(0, o, { _cps: e }).filter((l) => l.value.cps !== void 0).sort((l, u) => {
    const d = l.whole.begin.valueOf(), f2 = u.whole.begin.valueOf();
    return d === f2 ? l.value.cps - u.value.cps : d - f2;
  }).map((l) => ({
    cycle: l.whole.begin.valueOf(),
    cps: l.value.cps
  }));
  s.splice(0, 0, { cycle: 0, cps: e }), s.push({ cycle: o + 1, cps: e });
  const i = [];
  for (var r = 0; r < s.length - 1; r++) {
    const l = s[r], u = s[r + 1];
    if (l.cycle !== u.cycle && !(u.cycle < n)) {
      var c;
      if (l.cycle <= n && n < u.cycle ? (c = { cycle: n, cps: l.cps }, i.push(c)) : n <= l.cycle && (c = { cycle: l.cycle, cps: l.cps }, i.push(c)), c !== void 0)
        for (; a2 < Math.min(u.cycle, o) - c.cycle; )
          c = { cycle: c.cycle + a2, cps: c.cps }, i.push(c);
      o <= u.cycle && i.push({ cycle: o, cps: u.cps });
    }
  }
  return i;
}
function Ae2(t, e) {
  console.assert(t.length >= 2, "checkpoints must contain at least two entries");
  var n = 0;
  for (let o = 0; o < t.length - 1; o++) {
    const a2 = t[o], i = t[o + 1].cycle - a2.cycle;
    n += i / a2.cps;
  }
  return n * e;
}
var { Pattern: Ce2, logger: y, repl: Me2 } = dist_exports;
$o(y);
var F2 = (t) => (t.ensureObjectValue(), t.value);
var Se2 = (t, e, n) => {
  var _a;
  const o = t.duration / n;
  return xs(F2(t), e, o, n, (_a = t.whole) == null ? void 0 : _a.begin.valueOf());
};
async function xe3(t, e, n, o, a2, s, i, r = void 0) {
  let c = g();
  await c.close();
  const u = Ne2(t, e, n, o, 1), d = Ae2(u, a2);
  return c = new OfflineAudioContext(2, d, a2), Mn(c), Xs(new be2(c)), await Co({
    maxPolyphony: s,
    multiChannelOrbits: i
  }), (c.suspend === void 0 ? Oe(c, t, u) : Te2(c, t, u)).then((f2) => {
    const p = De2(f2), h = new Blob([p], { type: "audio/wav" }), g2 = URL.createObjectURL(h), v = document.createElement("a");
    v.href = g2, r = r ? `${r}.wav` : `${(/* @__PURE__ */ new Date()).toISOString()}.wav`, v.download = `${r}`, document.body.appendChild(v), v.click(), document.body.removeChild(v), URL.revokeObjectURL(g2);
  }).finally(async () => {
    Mn(null), Xs(null), Ws();
  });
}
async function Oe(t, e, n) {
  y("[webaudio] preloading");
  for (var o = 0, a2 = 0; a2 < n.length - 1; a2++) {
    const s = n[a2], i = n[a2 + 1];
    o += await H2(e, o, s, i);
  }
  return y("[webaudio] start rendering"), t.startRendering();
}
async function Te2(t, e, n) {
  let o;
  y("[webaudio] start rendering");
  for (var s = 0, i = 0, r = 0; r < n.length - 1; r++) {
    const l = n[r], u = n[r + 1];
    y(`[webaudio] preloading cycles ${l.cycle} - ${u.cycle}`), i += await H2(e, i, l, u);
    const d = r === n.length - 2;
    if (s < i - 1 || d) {
      y(d ? `[webaudio] rendering seconds ${s} - ${i}` : `[webaudio] rendering seconds ${s} - ${i - 1}`);
      var c;
      d || (c = t.suspend(i - 1), s = i - 1), o === void 0 ? o = t.startRendering() : await t.resume(), c !== void 0 && await c;
    }
  }
  return y("[webaudio] finish rendering"), o;
}
async function H2(t, e, n, o) {
  var _a;
  const a2 = t.queryArc(n.cycle, o.cycle, { _cps: n.cps }).filter((s) => s.hasOnset()).sort((s, i) => s.whole.begin.valueOf() - i.whole.begin.valueOf());
  for (const s of a2)
    try {
      await xs(
        F2(s),
        (s.whole.begin.valueOf() - n.cycle) / n.cps + e,
        s.duration / n.cps,
        n.cps,
        (((_a = s.whole) == null ? void 0 : _a.begin.valueOf()) - n.cycle) / n.cps + e
      );
    } catch (i) {
      it(i, "webaudio");
    }
  return (o.cycle - n.cycle) / n.cps;
}
function Ie(t = {}) {
  const e = t.audioContext ?? g();
  return Mn(e), t = {
    getTime: () => e.currentTime,
    onSchedule: Se2,
    ...t
  }, Me2(t);
}
Ce2.prototype.rawdsp = function() {
  return this.onSchedule(Rs, 1);
};
function De2(t, e) {
  e = e || {};
  var n = t.numberOfChannels, o = t.sampleRate, a2 = e.float32 ? 3 : 1, s = a2 === 3 ? 32 : 16, i;
  return n === 2 ? i = ze2(t.getChannelData(0), t.getChannelData(1)) : i = t.getChannelData(0), $e(i, a2, o, n, s);
}
function $e(t, e, n, o, a2) {
  var s = a2 / 8, i = o * s, r = new ArrayBuffer(44 + t.length * s), c = new DataView(r);
  return C(c, 0, "RIFF"), c.setUint32(4, 36 + t.length * s, true), C(c, 8, "WAVE"), C(c, 12, "fmt "), c.setUint32(16, 16, true), c.setUint16(20, e, true), c.setUint16(22, o, true), c.setUint32(24, n, true), c.setUint32(28, n * i, true), c.setUint16(32, i, true), c.setUint16(34, a2, true), C(c, 36, "data"), c.setUint32(40, t.length * s, true), e === 1 ? Ee2(c, 44, t) : Pe3(c, 44, t), r;
}
function ze2(t, e) {
  for (var n = t.length + e.length, o = new Float32Array(n), a2 = 0, s = 0; a2 < n; )
    o[a2++] = t[s], o[a2++] = e[s], s++;
  return o;
}
function Pe3(t, e, n) {
  for (var o = 0; o < n.length; o++, e += 4)
    t.setFloat32(e, n[o], true);
}
function Ee2(t, e, n) {
  for (var o = 0; o < n.length; o++, e += 2) {
    var a2 = Math.max(-1, Math.min(1, n[o]));
    t.setInt16(e, a2 < 0 ? a2 * 32768 : a2 * 32767, true);
  }
}
function C(t, e, n) {
  for (var o = 0; o < n.length; o++)
    t.setUint8(e + o, n.charCodeAt(o));
}
function je2(t, {
  align: e = true,
  color: n = "white",
  thickness: o = 3,
  scale: a2 = 0.25,
  pos: s = 0.75,
  trigger: i = 0,
  ctx: r = Z(),
  id: c = 1
} = {}) {
  r.lineWidth = o, r.strokeStyle = n;
  let l = r.canvas;
  if (!t) {
    r.beginPath();
    let g2 = s * l.height;
    r.moveTo(0, g2), r.lineTo(l.width, g2), r.stroke();
    return;
  }
  const u = Vs("time", c);
  r.beginPath();
  const d = t.frequencyBinCount;
  let f2 = e ? Array.from(u).findIndex((g2, v, m) => v && m[v - 1] > -i && g2 <= -i) : 0;
  f2 = Math.max(f2, 0);
  const p = l.width * 1 / d;
  let h = 0;
  for (let g2 = f2; g2 < d; g2++) {
    const v = u[g2] + 1, m = (s - a2 * (v - 1)) * l.height;
    g2 === 0 ? r.moveTo(h, m) : r.lineTo(h, m), h += p;
  }
  r.stroke();
}
function Re(t, { color: e = "white", scale: n = 0.25, pos: o = 0.75, lean: a2 = 0.5, min: s = -150, max: i = 0, ctx: r = Z(), id: c = 1 } = {}) {
  if (!t) {
    r.beginPath();
    let h = o * u.height;
    r.moveTo(0, h), r.lineTo(u.width, h), r.stroke();
    return;
  }
  const l = Vs("frequency", c), u = r.canvas;
  r.fillStyle = e;
  const d = t.frequencyBinCount, f2 = u.width * 1 / d;
  let p = 0;
  for (let h = 0; h < d; h++) {
    const v = ge((l[h] - s) / (i - s), 0, 1) * n, m = v * u.height, k = (o - v * a2) * u.height;
    r.fillRect(p, k, Math.max(f2, 1), m), p += f2;
  }
}
function X(t = 0, e = "0,0,0", n = Z()) {
  t ? (n.fillStyle = `rgba(${e},${1 - t})`, n.fillRect(0, 0, n.canvas.width, n.canvas.height)) : n.clearRect(0, 0, n.canvas.width, n.canvas.height);
}
f.prototype.fscope = function(t = {}) {
  let e = t.id ?? 1;
  return this.analyze(e).draw(
    () => {
      X(t.smear, "0,0,0", t.ctx), oe[e] && Re(oe[e], t);
    },
    { id: e }
  );
};
f.prototype.tscope = function(t = {}) {
  let e = t.id ?? 1;
  return this.analyze(e).draw(
    (n) => {
      var _a, _b;
      t.color = ((_b = (_a = n[0]) == null ? void 0 : _a.value) == null ? void 0 : _b.color) || W().foreground, t.color, X(t.smear, "0,0,0", t.ctx), je2(oe[e], t);
    },
    { id: e }
  );
};
f.prototype.scope = f.prototype.tscope;
var V = {};
f.prototype.spectrum = function(t = {}) {
  let e = t.id ?? 1;
  return this.analyze(e).draw(
    (n) => {
      var _a, _b;
      t.color = ((_b = (_a = n[0]) == null ? void 0 : _a.value) == null ? void 0 : _b.color) || V[e] || W().foreground, V[e] = t.color, Ve(oe[e], t);
    },
    { id: e }
  );
};
f.prototype.scope = f.prototype.tscope;
var O = /* @__PURE__ */ new Map();
function Ve(t, { thickness: e = 3, speed: n = 1, min: o = -80, max: a2 = 0, ctx: s = Z(), id: i = 1, color: r } = {}) {
  if (s.lineWidth = e, s.strokeStyle = r, !t)
    return;
  const c = n, l = Vs("frequency", i), u = s.canvas;
  s.fillStyle = r;
  const d = t.frequencyBinCount;
  let f2 = O.get(i) || s.getImageData(0, 0, u.width, u.height);
  O.set(i, f2), s.clearRect(0, 0, s.canvas.width, s.canvas.height), s.putImageData(f2, -c, 0);
  let p = u.width - n;
  for (let h = 0; h < d; h++) {
    const g2 = ge((l[h] - o) / (a2 - o), 0, 1);
    s.globalAlpha = g2;
    const v = Math.log(h + 1) / Math.log(d) * u.height;
    s.fillRect(p, u.height - v, c, 2);
  }
  O.set(i, s.getImageData(0, 0, u.width, u.height));
}

export {
  Vn,
  Wn,
  xn,
  Mn,
  g,
  qo,
  _o,
  it,
  Q,
  $o,
  Et,
  F,
  es,
  Be,
  A,
  _,
  Nn,
  Pe,
  Yn,
  $2 as $,
  Dt,
  St,
  Fn,
  Hn,
  Fe,
  He,
  ts,
  pe,
  Ee,
  _t,
  ns,
  En,
  fe,
  ce,
  R,
  Dn,
  so,
  ao,
  co,
  os,
  io,
  ss,
  ro,
  uo,
  $t,
  ut,
  po,
  as,
  mo,
  cs,
  bo,
  Zo,
  fo,
  Xo,
  Ht,
  xo,
  sn,
  ds,
  Ko,
  an,
  cn,
  zo,
  dn,
  So,
  se,
  ne,
  ls,
  re,
  is,
  rs,
  us,
  xe,
  No,
  ps,
  ms,
  rn,
  J,
  hs,
  Fo,
  bs,
  Zs,
  fs,
  Ho,
  Co,
  ys,
  Mt,
  Xs,
  Gs,
  oe,
  ge2 as ge,
  Io,
  Vs,
  Ws,
  xs,
  Ms,
  Qo,
  Bo,
  Do,
  gs,
  Oo,
  Ls,
  Rs,
  Se2 as Se,
  xe3 as xe2,
  Ie,
  je2 as je,
  Re
};
//# sourceMappingURL=chunk-DRNVTOGV.js.map
