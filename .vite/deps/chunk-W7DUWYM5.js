import {
  $,
  A,
  Bt,
  G,
  H,
  N,
  __commonJS,
  __esm,
  __export,
  __toCommonJS,
  __toESM,
  a,
  ce,
  ct,
  q
} from "./chunk-AU2CSTRE.js";

// node_modules/@tonaljs/pitch-distance/node_modules/@tonaljs/pitch/dist/index.mjs
function pitch(coord) {
  if (!Array.isArray(coord)) return {
    step: NaN,
    alt: NaN
  };
  const [f, o, dir] = coord;
  const step = FIFTHS_TO_STEPS[unaltered(f)];
  const alt = Math.floor((f + 1) / 7);
  if (o === void 0) return {
    step,
    alt,
    dir
  };
  return {
    step,
    alt,
    oct: o + 4 * alt + STEPS_TO_OCTS[step],
    dir
  };
}
function unaltered(f) {
  const i = (f + 1) % 7;
  return i < 0 ? 7 + i : i;
}
var FIFTHS, STEPS_TO_OCTS, FIFTHS_TO_STEPS;
var init_dist = __esm({
  "node_modules/@tonaljs/pitch-distance/node_modules/@tonaljs/pitch/dist/index.mjs"() {
    FIFTHS = [
      0,
      2,
      4,
      -1,
      1,
      3,
      5
    ];
    STEPS_TO_OCTS = FIFTHS.map((fifths) => Math.floor(fifths * 7 / 12));
    FIFTHS_TO_STEPS = [
      3,
      0,
      4,
      1,
      5,
      2,
      6
    ];
  }
});

// node_modules/@tonaljs/pitch-interval/node_modules/@tonaljs/pitch/dist/index.mjs
function isNamedPitch(src) {
  return src !== null && typeof src === "object" && "name" in src && typeof src.name === "string" ? true : false;
}
function isPitch(pitch9) {
  return pitch9 !== null && typeof pitch9 === "object" && "step" in pitch9 && typeof pitch9.step === "number" && "alt" in pitch9 && typeof pitch9.alt === "number" && !isNaN(pitch9.step) && !isNaN(pitch9.alt) ? true : false;
}
function coordinates(pitch9) {
  if (!isPitch(pitch9)) return [NaN];
  const { step, alt, oct, dir = 1 } = pitch9;
  const f = FIFTHS2[step] + 7 * alt;
  if (oct === void 0) return [dir * f];
  const o = oct - STEPS_TO_OCTS2[step] - 4 * alt;
  return [dir * f, dir * o];
}
function pitch2(coord) {
  if (!Array.isArray(coord)) return {
    step: NaN,
    alt: NaN
  };
  const [f, o, dir] = coord;
  const step = FIFTHS_TO_STEPS2[unaltered2(f)];
  const alt = Math.floor((f + 1) / 7);
  if (o === void 0) return {
    step,
    alt,
    dir
  };
  return {
    step,
    alt,
    oct: o + 4 * alt + STEPS_TO_OCTS2[step],
    dir
  };
}
function unaltered2(f) {
  const i = (f + 1) % 7;
  return i < 0 ? 7 + i : i;
}
var FIFTHS2, STEPS_TO_OCTS2, FIFTHS_TO_STEPS2;
var init_dist2 = __esm({
  "node_modules/@tonaljs/pitch-interval/node_modules/@tonaljs/pitch/dist/index.mjs"() {
    FIFTHS2 = [
      0,
      2,
      4,
      -1,
      1,
      3,
      5
    ];
    STEPS_TO_OCTS2 = FIFTHS2.map((fifths) => Math.floor(fifths * 7 / 12));
    FIFTHS_TO_STEPS2 = [
      3,
      0,
      4,
      1,
      5,
      2,
      6
    ];
  }
});

// node_modules/@tonaljs/pitch-interval/dist/index.mjs
function tokenizeInterval(str) {
  const m = REGEX.exec(`${str}`);
  if (m === null) return ["", ""];
  if (m[1]) return [m[1], m[2]];
  if (m[3]) return [m[4], m[3]];
  return [m[5] + m[7], m[6]];
}
function interval(src) {
  return typeof src === "string" ? cached(src) : isPitch(src) ? interval(pitchName(src)) : isNamedPitch(src) ? interval(src.name) : NoInterval;
}
function cached(src) {
  let value2 = cache.get(src);
  if (!value2) {
    value2 = parse(src);
    if (!value2.empty) cache.set(src, value2);
  }
  return value2;
}
function parse(str) {
  const tokens = tokenizeInterval(str);
  if (tokens[0] === "") return NoInterval;
  const num3 = +tokens[0];
  if (num3 === 0) return NoInterval;
  const q3 = tokens[1];
  const step = (Math.abs(num3) - 1) % 7;
  const t = TYPES[step];
  if (t === "M" ? q3 === "P" : q3 === "M" || q3 === "m") return NoInterval;
  const type = t === "M" ? "majorable" : "perfectable";
  const name3 = "" + num3 + q3;
  const dir = num3 < 0 ? -1 : 1;
  const simple = dir * (step === 0 && Math.abs(num3) > 1 ? 8 : step + 1);
  const alt = qToAlt(type, q3);
  const oct = Math.floor((Math.abs(num3) - 1) / 7);
  return {
    empty: false,
    name: name3,
    num: num3,
    q: q3,
    step,
    alt,
    dir,
    type,
    simple,
    semitones: dir * (SIZES[step] + alt + 12 * oct),
    chroma: (dir * (SIZES[step] + alt) % 12 + 12) % 12,
    coord: coordinates({
      step,
      alt,
      oct,
      dir
    }),
    oct
  };
}
function coordToInterval(coord, forceDescending) {
  if (!Array.isArray(coord)) return NoInterval;
  const [f, o = 0] = coord;
  const steps3 = f * 4 + o * 7;
  const isDescending = steps3 < 0 || steps3 === 0 && f * 7 + o * 12 < 0;
  const ivl = forceDescending || isDescending ? [
    -f,
    -o,
    -1
  ] : [
    f,
    o,
    1
  ];
  return interval(pitch2(ivl));
}
function qToAlt(type, q3) {
  return q3 === "M" && type === "majorable" || q3 === "P" && type === "perfectable" ? 0 : q3 === "m" && type === "majorable" ? -1 : /^A+$/.test(q3) ? q3.length : /^d+$/.test(q3) ? -1 * (type === "perfectable" ? q3.length : q3.length + 1) : 0;
}
function pitchName(props) {
  const { step, alt, oct = 0, dir } = props;
  if (!dir) return "";
  const calcNum = step + 1 + 7 * oct;
  const num3 = calcNum === 0 ? step + 1 : calcNum;
  const d = dir < 0 ? "-" : "";
  const type = TYPES[step] === "M" ? "majorable" : "perfectable";
  return d + num3 + altToQ(type, alt);
}
function altToQ(type, alt) {
  if (alt === 0) return type === "majorable" ? "M" : "P";
  else if (alt === -1 && type === "majorable") return "m";
  else if (alt > 0) return fillStr("A", alt);
  else return fillStr("d", type === "perfectable" ? alt : alt + 1);
}
var fillStr, NoInterval, REGEX, cache, SIZES, TYPES;
var init_dist3 = __esm({
  "node_modules/@tonaljs/pitch-interval/dist/index.mjs"() {
    init_dist2();
    fillStr = (s, n) => Array(Math.abs(n) + 1).join(s);
    NoInterval = Object.freeze({
      empty: true,
      name: "",
      num: NaN,
      q: "",
      type: "",
      step: NaN,
      alt: NaN,
      dir: NaN,
      simple: NaN,
      semitones: NaN,
      chroma: NaN,
      coord: [],
      oct: NaN
    });
    REGEX = new RegExp("^(?:([-+]?\\d+)(d+|m|M|P|A+)|(A+|P|M|m|d+)([-+]?\\d+)|([-+])(A+|P|M|m|d+)(\\d+))$");
    cache = /* @__PURE__ */ new Map();
    SIZES = [
      0,
      2,
      4,
      5,
      7,
      9,
      11
    ];
    TYPES = "PMMPPMM";
  }
});

// node_modules/@tonaljs/pitch-note/node_modules/@tonaljs/pitch/dist/index.mjs
function isNamedPitch2(src) {
  return src !== null && typeof src === "object" && "name" in src && typeof src.name === "string" ? true : false;
}
function isPitch2(pitch9) {
  return pitch9 !== null && typeof pitch9 === "object" && "step" in pitch9 && typeof pitch9.step === "number" && "alt" in pitch9 && typeof pitch9.alt === "number" && !isNaN(pitch9.step) && !isNaN(pitch9.alt) ? true : false;
}
function coordinates2(pitch9) {
  if (!isPitch2(pitch9)) return [NaN];
  const { step, alt, oct, dir = 1 } = pitch9;
  const f = FIFTHS3[step] + 7 * alt;
  if (oct === void 0) return [dir * f];
  const o = oct - STEPS_TO_OCTS3[step] - 4 * alt;
  return [dir * f, dir * o];
}
function pitch3(coord) {
  if (!Array.isArray(coord)) return {
    step: NaN,
    alt: NaN
  };
  const [f, o, dir] = coord;
  const step = FIFTHS_TO_STEPS3[unaltered3(f)];
  const alt = Math.floor((f + 1) / 7);
  if (o === void 0) return {
    step,
    alt,
    dir
  };
  return {
    step,
    alt,
    oct: o + 4 * alt + STEPS_TO_OCTS3[step],
    dir
  };
}
function unaltered3(f) {
  const i = (f + 1) % 7;
  return i < 0 ? 7 + i : i;
}
var FIFTHS3, STEPS_TO_OCTS3, FIFTHS_TO_STEPS3;
var init_dist4 = __esm({
  "node_modules/@tonaljs/pitch-note/node_modules/@tonaljs/pitch/dist/index.mjs"() {
    FIFTHS3 = [
      0,
      2,
      4,
      -1,
      1,
      3,
      5
    ];
    STEPS_TO_OCTS3 = FIFTHS3.map((fifths) => Math.floor(fifths * 7 / 12));
    FIFTHS_TO_STEPS3 = [
      3,
      0,
      4,
      1,
      5,
      2,
      6
    ];
  }
});

// node_modules/@tonaljs/pitch-note/dist/index.mjs
function note(src) {
  const stringSrc = JSON.stringify(src);
  const cached3 = cache2.get(stringSrc);
  if (cached3) return cached3;
  const value2 = typeof src === "string" ? parse2(src) : isPitch2(src) ? note(pitchName2(src)) : isNamedPitch2(src) ? note(src.name) : NoNote;
  if (!value2.empty) cache2.set(stringSrc, value2);
  return value2;
}
function tokenizeNote(str) {
  const m = REGEX2.exec(str);
  return m ? [
    m[1].toUpperCase(),
    m[2].replace(/x/g, "##"),
    m[3],
    m[4]
  ] : [
    "",
    "",
    "",
    ""
  ];
}
function coordToNote(noteCoord) {
  return note(pitch3(noteCoord));
}
function parse2(noteName) {
  const tokens = tokenizeNote(noteName);
  if (tokens[0] === "" || tokens[3] !== "") return NoNote;
  const letter = tokens[0];
  const acc = tokens[1];
  const octStr = tokens[2];
  const step = (letter.charCodeAt(0) + 3) % 7;
  const alt = accToAlt(acc);
  const oct = octStr.length ? Number(octStr) || 0 : void 0;
  const coord = coordinates2({
    step,
    alt,
    oct
  });
  const name3 = pitchName2({
    step,
    alt,
    oct
  });
  const pc = letter + acc;
  const chroma5 = (SEMI[step] + alt + 120) % 12;
  const height2 = oct === void 0 ? mod(SEMI[step] + alt, 12) - 1188 : SEMI[step] + alt + 12 * (oct + 1);
  const midi3 = height2 >= 0 && height2 <= 127 ? height2 : null;
  return {
    empty: false,
    acc,
    alt,
    chroma: chroma5,
    coord,
    freq: oct === void 0 ? null : Math.pow(2, (height2 - 69) / 12) * 440,
    height: height2,
    letter,
    midi: midi3,
    name: name3,
    oct,
    pc,
    step
  };
}
function pitchName2(props) {
  const { step, alt, oct } = props;
  const letter = stepToLetter(step);
  if (!letter) return "";
  const pc = letter + altToAcc(alt);
  return oct || oct === 0 ? pc + oct : pc;
}
var fillStr2, NoNote, cache2, stepToLetter, altToAcc, accToAlt, REGEX2, mod, SEMI;
var init_dist5 = __esm({
  "node_modules/@tonaljs/pitch-note/dist/index.mjs"() {
    init_dist4();
    fillStr2 = (s, n) => Array(Math.abs(n) + 1).join(s);
    NoNote = Object.freeze({
      empty: true,
      name: "",
      letter: "",
      acc: "",
      pc: "",
      step: NaN,
      alt: NaN,
      chroma: NaN,
      height: NaN,
      coord: [],
      midi: null,
      freq: null
    });
    cache2 = /* @__PURE__ */ new Map();
    stepToLetter = (step) => "CDEFGAB".charAt(step);
    altToAcc = (alt) => !Number.isInteger(alt) ? "" : alt < 0 ? fillStr2("b", -alt) : fillStr2("#", alt);
    accToAlt = (acc) => typeof acc !== "string" ? 0 : acc[0] === "b" ? -acc.length : acc.length;
    REGEX2 = /^([a-gA-G]?)(#{1,}|b{1,}|x{1,}|)(-?\d+|)\s*(.*)$/;
    mod = (n, m) => (n % m + m) % m;
    SEMI = [
      0,
      2,
      4,
      5,
      7,
      9,
      11
    ];
  }
});

// node_modules/@tonaljs/pitch-distance/dist/index.mjs
function transpose(noteName, intervalName) {
  const note$1 = note(noteName);
  const intervalCoord = Array.isArray(intervalName) ? intervalName : interval(intervalName).coord;
  if (note$1.empty || !intervalCoord || intervalCoord.length < 2) return "";
  const noteCoord = note$1.coord;
  const tr2 = noteCoord.length === 1 ? [noteCoord[0] + intervalCoord[0]] : [noteCoord[0] + intervalCoord[0], noteCoord[1] + intervalCoord[1]];
  return coordToNote(tr2).name;
}
function tonicIntervalsTransposer(intervals2, tonic) {
  if (!Array.isArray(intervals2)) return (_normalized) => "";
  const len = intervals2.length;
  return (normalized) => {
    if (!tonic) return "";
    const index8 = normalized < 0 ? (len - -normalized % len) % len : normalized % len;
    return transpose(transpose(tonic, [0, Math.floor(normalized / len)]), intervals2[index8]);
  };
}
function distance(fromNote, toNote) {
  const from = note(fromNote);
  const to = note(toNote);
  if (from.empty || to.empty) return "";
  const fcoord = from.coord;
  const tcoord = to.coord;
  const fifths = tcoord[0] - fcoord[0];
  if (fcoord.length === 2 && tcoord.length === 2) return coordToInterval([fifths, tcoord[1] - fcoord[1]]).name;
  const octs = -Math.floor(fifths * 4 / 7);
  return interval(pitch([
    fifths,
    octs,
    1
  ])).name;
}
var init_dist6 = __esm({
  "node_modules/@tonaljs/pitch-distance/dist/index.mjs"() {
    init_dist();
    init_dist3();
    init_dist5();
  }
});

// node_modules/@tonaljs/abc-notation/dist/index.mjs
function tokenize(str) {
  const m = REGEX3.exec(str);
  if (!m) return [
    "",
    "",
    ""
  ];
  return [
    m[1],
    m[2],
    m[3]
  ];
}
function abcToScientificNotation(str) {
  const [acc, letter, oct] = tokenize(str);
  if (letter === "") return "";
  let o = 4;
  for (let i = 0; i < oct.length; i++) o += oct.charAt(i) === "," ? -1 : 1;
  const a2 = acc[0] === "_" ? acc.replace(/_/g, "b") : acc[0] === "^" ? acc.replace(/\^/g, "#") : "";
  return letter.charCodeAt(0) > 96 ? letter.toUpperCase() + a2 + (o + 1) : letter + a2 + o;
}
function scientificToAbcNotation(str) {
  const n = note(str);
  if (n.empty || !n.oct && n.oct !== 0) return "";
  const { letter, acc, oct } = n;
  const a2 = acc[0] === "b" ? acc.replace(/b/g, "_") : acc.replace(/#/g, "^");
  const l = oct > 4 ? letter.toLowerCase() : letter;
  const o = oct === 5 ? "" : oct > 4 ? fillStr3("'", oct - 5) : fillStr3(",", 4 - oct);
  return a2 + l + o;
}
function transpose2(note3, interval4) {
  return scientificToAbcNotation(transpose(abcToScientificNotation(note3), interval4));
}
function distance2(from, to) {
  return distance(abcToScientificNotation(from), abcToScientificNotation(to));
}
var fillStr3, REGEX3, abc_notation_default;
var init_dist7 = __esm({
  "node_modules/@tonaljs/abc-notation/dist/index.mjs"() {
    init_dist6();
    init_dist5();
    fillStr3 = (character, times) => Array(times + 1).join(character);
    REGEX3 = /^(_{1,}|=|\^{1,}|)([abcdefgABCDEFG])([,']*)$/;
    abc_notation_default = {
      abcToScientificNotation,
      scientificToAbcNotation,
      tokenize,
      transpose: transpose2,
      distance: distance2
    };
  }
});

// node_modules/@tonaljs/array/dist/index.mjs
var dist_exports = {};
__export(dist_exports, {
  compact: () => compact,
  permutations: () => permutations,
  range: () => range,
  rotate: () => rotate,
  shuffle: () => shuffle,
  sortedNoteNames: () => sortedNoteNames,
  sortedUniqNoteNames: () => sortedUniqNoteNames
});
function ascR(b, n) {
  const a2 = [];
  for (; n--; a2[n] = n + b) ;
  return a2;
}
function descR(b, n) {
  const a2 = [];
  for (; n--; a2[n] = b - n) ;
  return a2;
}
function range(from, to) {
  if (!isFinite(from) || !isFinite(to)) return [];
  const n = Math.floor(Math.abs(to - from)) + 1;
  return from < to ? ascR(from, n) : descR(from, n);
}
function rotate(times, arr) {
  if (!Array.isArray(arr)) return [];
  const len = arr.length;
  const n = (times % len + len) % len;
  return arr.slice(n, len).concat(arr.slice(0, n));
}
function compact(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter((n) => n === 0 || n);
}
function sortedNoteNames(notes3) {
  if (!Array.isArray(notes3)) return [];
  return notes3.map((n) => note(n)).filter((n) => !n.empty).sort((a2, b) => a2.height - b.height).map((n) => n.name);
}
function sortedUniqNoteNames(arr) {
  return sortedNoteNames(arr).filter((n, i, a2) => i === 0 || n !== a2[i - 1]);
}
function shuffle(arr, rnd = Math.random) {
  if (!Array.isArray(arr)) return [];
  if (typeof rnd !== "function") rnd = Math.random;
  let i;
  let t;
  let m = arr.length;
  while (m) {
    i = Math.floor(rnd() * m--);
    t = arr[m];
    arr[m] = arr[i];
    arr[i] = t;
  }
  return arr;
}
function permutations(arr) {
  if (!Array.isArray(arr)) return [];
  if (arr.length === 0) return [[]];
  return permutations(arr.slice(1)).reduce((acc, perm) => {
    return acc.concat(arr.map((e, pos) => {
      const newPerm = perm.slice();
      newPerm.splice(pos, 0, arr[0]);
      return newPerm;
    }));
  }, []);
}
var init_dist8 = __esm({
  "node_modules/@tonaljs/array/dist/index.mjs"() {
    init_dist5();
  }
});

// node_modules/@tonaljs/collection/dist/index.mjs
function ascR2(b, n) {
  const a2 = [];
  for (; n--; a2[n] = n + b) ;
  return a2;
}
function descR2(b, n) {
  const a2 = [];
  for (; n--; a2[n] = b - n) ;
  return a2;
}
function range2(from, to) {
  if (!isFinite(from) || !isFinite(to)) return [];
  const n = Math.floor(Math.abs(to - from)) + 1;
  return from < to ? ascR2(from, n) : descR2(from, n);
}
function rotate2(times, arr) {
  if (!Array.isArray(arr)) return [];
  const len = arr.length;
  const n = (times % len + len) % len;
  return arr.slice(n, len).concat(arr.slice(0, n));
}
function compact2(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter((n) => n === 0 || n);
}
function shuffle2(arr, rnd = Math.random) {
  if (!Array.isArray(arr)) return [];
  if (typeof rnd !== "function") rnd = Math.random;
  let i;
  let t;
  let m = arr.length;
  while (m) {
    i = Math.floor(rnd() * m--);
    t = arr[m];
    arr[m] = arr[i];
    arr[i] = t;
  }
  return arr;
}
function permutations2(arr) {
  if (!Array.isArray(arr)) return [];
  if (arr.length === 0) return [[]];
  return permutations2(arr.slice(1)).reduce((acc, perm) => {
    return acc.concat(arr.map((e, pos) => {
      const newPerm = perm.slice();
      newPerm.splice(pos, 0, arr[0]);
      return newPerm;
    }));
  }, []);
}
var collection_default;
var init_dist9 = __esm({
  "node_modules/@tonaljs/collection/dist/index.mjs"() {
    collection_default = {
      compact: compact2,
      permutations: permutations2,
      range: range2,
      rotate: rotate2,
      shuffle: shuffle2
    };
  }
});

// node_modules/@tonaljs/pcset/dist/index.mjs
function isChroma(set) {
  return REGEX4.test(set);
}
function get(src) {
  const chroma5 = isChroma(src) ? src : isPcsetNum(src) ? setNumToChroma(src) : Array.isArray(src) ? listToChroma(src) : isPcset(src) ? src.chroma : EmptyPcset.chroma;
  return cache3[chroma5] = cache3[chroma5] || chromaToPcset(chroma5);
}
function chromaToIntervals(chroma5) {
  const intervals2 = [];
  for (let i = 0; i < 12; i++) if (chroma5.charAt(i) === "1") intervals2.push(IVLS[i]);
  return intervals2;
}
function notes(set) {
  return get(set).intervals.map((ivl) => transpose("C", ivl));
}
function chromas() {
  return range2(2048, 4095).map(setNumToChroma);
}
function modes(set, normalize = true) {
  const binary = get(set).chroma.split("");
  return compact2(binary.map((_2, i) => {
    const r = rotate2(i, binary);
    return normalize && r[0] === "0" ? null : r.join("");
  }));
}
function isEqual(s12, s2) {
  return get(s12).setNum === get(s2).setNum;
}
function isSubsetOf(set) {
  const s = get(set).setNum;
  return (notes3) => {
    const o = get(notes3).setNum;
    return s !== 0 && s !== o && (o & s) === o;
  };
}
function isSupersetOf(set) {
  const s = get(set).setNum;
  return (notes3) => {
    const o = get(notes3).setNum;
    return s !== 0 && s !== o && (o | s) === o;
  };
}
function isNoteIncludedIn(set) {
  const s = get(set);
  return (noteName) => {
    const n = note(noteName);
    return s && !n.empty && s.chroma.charAt(n.chroma) === "1";
  };
}
function filter(set) {
  const isIncluded = isNoteIncludedIn(set);
  return (notes3) => {
    return Array.isArray(notes3) ? notes3.filter(isIncluded) : [];
  };
}
function rotateChroma(v) {
  return (v << 1 | v >>> 11) & 4095;
}
function chromaToPcset(chroma5) {
  const setNum = chromaToNumber(chroma5);
  if (setNum === 0) return EmptyPcset;
  let normalizedNum = Infinity;
  let r = setNum;
  for (let i = 0; i < 12; i++) {
    if (r >= 2048 && r < normalizedNum) normalizedNum = r;
    r = rotateChroma(r);
  }
  return {
    empty: false,
    name: "",
    setNum,
    chroma: chroma5,
    normalized: setNumToChroma(normalizedNum),
    intervals: chromaToIntervals(chroma5)
  };
}
function listToChroma(set) {
  if (set.length === 0) return EmptyPcset.chroma;
  let pitch9;
  const binary = [
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0
  ];
  for (let i = 0; i < set.length; i++) {
    pitch9 = note(set[i]);
    if (pitch9.empty) pitch9 = interval(set[i]);
    if (!pitch9.empty) binary[pitch9.chroma] = 1;
  }
  return binary.join("");
}
var EmptyPcset, setNumToChroma, chromaToNumber, REGEX4, isPcsetNum, isPcset, cache3, pcset, chroma, intervals, num, IVLS, pcset_default;
var init_dist10 = __esm({
  "node_modules/@tonaljs/pcset/dist/index.mjs"() {
    init_dist9();
    init_dist6();
    init_dist3();
    init_dist5();
    EmptyPcset = {
      empty: true,
      name: "",
      setNum: 0,
      chroma: "000000000000",
      normalized: "000000000000",
      intervals: []
    };
    setNumToChroma = (num3) => Number(num3).toString(2).padStart(12, "0");
    chromaToNumber = (chroma5) => parseInt(chroma5, 2);
    REGEX4 = /^[01]{12}$/;
    isPcsetNum = (set) => Number.isInteger(set) && set >= 0 && set <= 4095;
    isPcset = (set) => set && isChroma(set.chroma);
    cache3 = { [EmptyPcset.chroma]: EmptyPcset };
    pcset = get;
    chroma = (set) => get(set).chroma;
    intervals = (set) => get(set).intervals;
    num = (set) => get(set).setNum;
    IVLS = [
      "1P",
      "2m",
      "2M",
      "3m",
      "3M",
      "4P",
      "5d",
      "5P",
      "6m",
      "6M",
      "7m",
      "7M"
    ];
    pcset_default = {
      get,
      chroma,
      num,
      intervals,
      chromas,
      isSupersetOf,
      isSubsetOf,
      isNoteIncludedIn,
      isEqual,
      filter,
      modes,
      notes,
      pcset
    };
  }
});

// node_modules/@tonaljs/chord-detect/node_modules/@tonaljs/chord-type/dist/index.mjs
function get2(type) {
  return index[type] || NoChordType;
}
function all() {
  return dictionary.slice();
}
function add(intervals2, aliases, fullName) {
  const quality2 = getQuality(intervals2);
  const chord2 = {
    ...get(intervals2),
    name: fullName || "",
    quality: quality2,
    family: family(intervals2),
    complexity: complexity(intervals2),
    intervals: intervals2,
    aliases
  };
  dictionary.push(chord2);
  if (chord2.name) index[chord2.name] = chord2;
  index[chord2.setNum] = chord2;
  index[chord2.chroma] = chord2;
  chord2.aliases.forEach((alias) => addAlias(chord2, alias));
}
function addAlias(chord2, alias) {
  index[alias] = chord2;
}
function getQuality(intervals2) {
  const has2 = (interval4) => intervals2.indexOf(interval4) !== -1;
  return has2("5A") ? "Augmented" : has2("3M") ? "Major" : has2("5d") ? "Diminished" : has2("3m") ? "Minor" : "Unknown";
}
function family(intervals2) {
  var _a, _b, _c;
  if (!Array.isArray(intervals2) || !intervals2.length) return "";
  const find = (...nums) => intervals2.find((ivl) => nums.includes(parseInt(ivl, 10)));
  const third = (_a = find(3, 10)) == null ? void 0 : _a.slice(-1);
  const fifth = (_b = find(5)) == null ? void 0 : _b.slice(-1);
  const seventh = (_c = find(7)) == null ? void 0 : _c.slice(-1);
  if (third === "M") return seventh === "m" ? "dominant" : fifth === "A" ? "augmented" : "major";
  if (third === "m") return fifth !== "d" ? "minor" : seventh === "m" ? "half-diminished" : "diminished";
  if (find(2, 4, 11)) return "suspended";
  if (seventh === "m") return "dominant";
  if (seventh === "M") return "major";
  if (fifth === "d") return "diminished";
  if (fifth === "A") return "augmented";
  return "power";
}
function complexity(intervals2) {
  if (!Array.isArray(intervals2)) return 0;
  const ivls = intervals2.map((name3) => interval(name3)).filter((i) => !i.empty);
  return Math.max(0, new Set(ivls.map((i) => i.chroma)).size - 3) + 2 * outsideMajorScale([...new Set(ivls.map((i) => i.coord[0]))]);
}
function outsideMajorScale(fifths) {
  const inside = fifths.map((low) => fifths.filter((f) => f >= low && f <= low + 6).length);
  return fifths.length - Math.max(0, ...inside);
}
var CHORDS, NoChordType, dictionary, index;
var init_dist11 = __esm({
  "node_modules/@tonaljs/chord-detect/node_modules/@tonaljs/chord-type/dist/index.mjs"() {
    init_dist10();
    init_dist3();
    CHORDS = [
      [
        "1P 3M 5P",
        "major",
        "M ^  maj"
      ],
      [
        "1P 3M 5P 7M",
        "major seventh",
        "maj7 Δ ma7 M7 Maj7 ^7"
      ],
      [
        "1P 3M 5P 7M 9M",
        "major ninth",
        "maj9 Δ9 ^9"
      ],
      [
        "1P 3M 5P 7M 9M 11P",
        "major eleventh",
        "maj11 Maj11 M11 Δ11 ^11"
      ],
      [
        "1P 3M 5P 7M 9M 13M",
        "major thirteenth",
        "maj13 Maj13 ^13"
      ],
      [
        "1P 3M 5P 6M",
        "sixth",
        "6 add6 add13 M6"
      ],
      [
        "1P 3M 5P 6M 9M",
        "sixth added ninth",
        "6add9 6/9 69 M69"
      ],
      [
        "1P 3M 6m 7M",
        "major seventh flat sixth",
        "M7b6 ^7b6"
      ],
      [
        "1P 3M 5P 7M 11A",
        "major seventh sharp eleventh",
        "maj#4 Δ#4 Δ#11 M7#11 ^7#11 maj7#11 maj#11"
      ],
      [
        "1P 3M 5P 7M 9A",
        "major seventh sharp ninth",
        "maj7#9 M7#9 Δ#9 ^7#9"
      ],
      [
        "1P 3m 5P",
        "minor",
        "m min -"
      ],
      [
        "1P 3m 5P 7m",
        "minor seventh",
        "m7 min7 mi7 -7"
      ],
      [
        "1P 3m 5P 7M",
        "minor/major seventh",
        "mMaj7 m/ma7 m/maj7 mM7 m/M7 -Δ7 mΔ -^7 -maj7"
      ],
      [
        "1P 3m 5P 6M",
        "minor sixth",
        "m6 -6"
      ],
      [
        "1P 3m 5P 7m 9M",
        "minor ninth",
        "m9 -9"
      ],
      [
        "1P 3m 5P 7M 9M",
        "minor/major ninth",
        "mM9 mMaj9 -^9"
      ],
      [
        "1P 3m 5P 7m 9M 11P",
        "minor eleventh",
        "m11 -11"
      ],
      [
        "1P 3m 5P 7m 9M 13M",
        "minor thirteenth",
        "m13 -13"
      ],
      [
        "1P 3m 5P 7M 9M 11P",
        "minor/major eleventh",
        "mMaj11 mM11 -^11"
      ],
      [
        "1P 3m 5P 7M 9M 13M",
        "minor/major thirteenth",
        "mMaj13 mM13 -^13"
      ],
      [
        "1P 3m 5P 6m",
        "minor flat sixth",
        "mb6 -b6"
      ],
      [
        "1P 3m 5P 6m 7m",
        "minor seventh flat sixth",
        "m7b6 -7b6"
      ],
      [
        "1P 3m 5P 6m 7m 9M",
        "minor ninth flat sixth",
        "m9b6 -9b6"
      ],
      [
        "1P 3m 5d",
        "diminished",
        "dim ° o"
      ],
      [
        "1P 3m 5d 7d",
        "diminished seventh",
        "dim7 °7 o7"
      ],
      [
        "1P 3m 5d 7m",
        "half-diminished",
        "m7b5 ø -7b5 h7 h"
      ],
      [
        "1P 3M 5P 7m",
        "dominant seventh",
        "7 dom"
      ],
      [
        "1P 3M 5P 7m 9M",
        "dominant ninth",
        "9"
      ],
      [
        "1P 3M 5P 7m 9M 13M",
        "dominant thirteenth",
        "13"
      ],
      [
        "1P 3M 5P 7m 11A",
        "lydian dominant seventh",
        "7#11 7#4"
      ],
      [
        "1P 3M 5P 7m 9m",
        "dominant flat ninth",
        "7b9"
      ],
      [
        "1P 3M 5P 7m 9A",
        "dominant sharp ninth",
        "7#9"
      ],
      [
        "1P 3M 7m 9m",
        "altered",
        "alt7"
      ],
      [
        "1P 4P 5P",
        "suspended fourth",
        "sus4 sus"
      ],
      [
        "1P 2M 5P",
        "suspended second",
        "sus2"
      ],
      [
        "1P 4P 5P 7m",
        "suspended fourth seventh",
        "7sus4 7sus"
      ],
      [
        "1P 5P 7m 9M 11P",
        "eleventh",
        "11"
      ],
      [
        "1P 4P 5P 7m 9m",
        "suspended fourth flat ninth",
        "7b9sus4 b9sus phryg 7b9sus 7susb9"
      ],
      [
        "1P 5P",
        "fifth",
        "5"
      ],
      [
        "1P 3M 5A",
        "augmented",
        "aug + +5 ^#5"
      ],
      [
        "1P 3m 5A",
        "minor augmented",
        "m#5 -#5 m+"
      ],
      [
        "1P 3M 5A 7M",
        "augmented seventh",
        "maj7#5 maj7+5 +maj7 ^7#5"
      ],
      [
        "1P 3M 5P 7M 9M 11A",
        "major sharp eleventh (lydian)",
        "maj9#11 Δ9#11 ^9#11"
      ],
      [
        "1P 2M 4P 5P",
        "",
        "sus24 sus4add9"
      ],
      [
        "1P 3M 5A 7M 9M",
        "",
        "maj9#5 Maj9#5"
      ],
      [
        "1P 3M 5A 7m",
        "seventh augmented fifth",
        "7#5 +7 7+ 7aug aug7"
      ],
      [
        "1P 3M 5A 7m 9A",
        "",
        "7#5#9 7#9#5 7alt"
      ],
      [
        "1P 3M 5A 7m 9M",
        "",
        "9#5 9+"
      ],
      [
        "1P 3M 5A 7m 9M 11A",
        "",
        "9#5#11"
      ],
      [
        "1P 3M 5A 7m 9m",
        "",
        "7#5b9 7b9#5"
      ],
      [
        "1P 3M 5A 7m 9m 11A",
        "",
        "7#5b9#11"
      ],
      [
        "1P 3M 5A 9A",
        "",
        "+add#9"
      ],
      [
        "1P 3M 5A 9M",
        "",
        "M#5add9 +add9"
      ],
      [
        "1P 3M 5P 6M 11A",
        "",
        "M6#11 6#11"
      ],
      [
        "1P 3M 5P 6M 7M 9M",
        "",
        "M7add13"
      ],
      [
        "1P 3M 5P 6M 9M 11A",
        "",
        "69#11"
      ],
      [
        "1P 3m 5P 6M 9M",
        "",
        "m69 -69"
      ],
      [
        "1P 3M 5P 6m 7m",
        "",
        "7b6"
      ],
      [
        "1P 3M 5P 7M 9A 11A",
        "",
        "maj7#9#11"
      ],
      [
        "1P 3M 5P 7M 9M 11A 13M",
        "",
        "M13#11 maj13#11 M13+4 M13#4 ^13#11"
      ],
      [
        "1P 3M 5P 7M 9m",
        "",
        "M7b9"
      ],
      [
        "1P 3M 5P 7m 11A 13m",
        "",
        "7#11b13"
      ],
      [
        "1P 3M 5P 7m 13M",
        "",
        "7add6 67 7add13"
      ],
      [
        "1P 3M 5P 7m 9A 11A",
        "",
        "7#9#11"
      ],
      [
        "1P 3M 5P 7m 9A 11A 13M",
        "",
        "13#9#11"
      ],
      [
        "1P 3M 5P 7m 9A 11A 13m",
        "",
        "7#9#11b13"
      ],
      [
        "1P 3M 5P 7m 9A 13M",
        "",
        "13#9"
      ],
      [
        "1P 3M 5P 7m 9A 13m",
        "",
        "7#9b13"
      ],
      [
        "1P 3M 5P 7m 9M 11A",
        "",
        "9#11 9+4 9#4"
      ],
      [
        "1P 3M 5P 7m 9M 11A 13M",
        "",
        "13#11 13+4 13#4"
      ],
      [
        "1P 3M 5P 7m 9M 11A 13m",
        "",
        "9#11b13"
      ],
      [
        "1P 3M 5P 7m 9m 11A",
        "",
        "7b9#11"
      ],
      [
        "1P 3M 5P 7m 9m 11A 13M",
        "",
        "13b9#11"
      ],
      [
        "1P 3M 5P 7m 9m 11A 13m",
        "",
        "7b9b13#11 7b9#11b13"
      ],
      [
        "1P 3M 5P 7m 9m 13M",
        "",
        "13b9"
      ],
      [
        "1P 3M 5P 7m 9m 13m",
        "",
        "7b9b13"
      ],
      [
        "1P 3M 5P 7m 9m 9A",
        "",
        "7b9#9"
      ],
      [
        "1P 3M 5P 9M",
        "",
        "Madd9 2 add9 add2"
      ],
      [
        "1P 3M 4P 5P",
        "",
        "Madd4 add4"
      ],
      [
        "1P 3M 4P 5P 7m",
        "",
        "7susadd3 7sus4add3"
      ],
      [
        "1P 3M 5P 9m",
        "",
        "Maddb9"
      ],
      [
        "1P 3M 5d",
        "",
        "Mb5"
      ],
      [
        "1P 3M 5d 6M 7m 9M",
        "",
        "13b5"
      ],
      [
        "1P 3M 5d 7M",
        "",
        "M7b5 maj7b5 ^7b5"
      ],
      [
        "1P 3M 5d 7M 9M",
        "",
        "M9b5"
      ],
      [
        "1P 3M 5d 7m",
        "",
        "7b5"
      ],
      [
        "1P 3M 5d 7m 9M",
        "",
        "9b5"
      ],
      [
        "1P 3M 7m",
        "",
        "7no5"
      ],
      [
        "1P 3M 7m 13m",
        "",
        "7b13"
      ],
      [
        "1P 3M 7m 9M",
        "",
        "9no5"
      ],
      [
        "1P 3M 7m 9M 13M",
        "",
        "13no5"
      ],
      [
        "1P 3M 7m 9M 13m",
        "",
        "9b13"
      ],
      [
        "1P 3m 4P 5P",
        "",
        "madd4 -add4"
      ],
      [
        "1P 3m 5P 6m 7M",
        "",
        "mMaj7b6"
      ],
      [
        "1P 3m 5P 6m 7M 9M",
        "",
        "mMaj9b6"
      ],
      [
        "1P 3m 5P 7m 11P",
        "",
        "m7add11 m7add4"
      ],
      [
        "1P 3m 5P 9M",
        "",
        "madd9 madd2 -add9 -add2"
      ],
      [
        "1P 3m 5d 6M 7M",
        "",
        "o7M7"
      ],
      [
        "1P 3m 5d 7M",
        "",
        "oM7 o^7"
      ],
      [
        "1P 3m 6m 7M",
        "",
        "mb6M7"
      ],
      [
        "1P 3m 6m 7m",
        "",
        "m7#5"
      ],
      [
        "1P 3m 6m 7m 9M",
        "",
        "m9#5"
      ],
      [
        "1P 3m 5A 7m 9M 11P",
        "",
        "m11A"
      ],
      [
        "1P 3m 6m 9m",
        "",
        "mb6b9"
      ],
      [
        "1P 3m 5d 7m 9M",
        "",
        "m9b5 h9 ø9"
      ],
      [
        "1P 4P 5A 7M",
        "",
        "M7#5sus4"
      ],
      [
        "1P 4P 5A 7M 9M",
        "",
        "M9#5sus4"
      ],
      [
        "1P 4P 5A 7m",
        "",
        "7#5sus4"
      ],
      [
        "1P 4P 5P 7M",
        "",
        "M7sus4"
      ],
      [
        "1P 4P 5P 7M 9M",
        "",
        "M9sus4"
      ],
      [
        "1P 4P 5P 7m 9M",
        "",
        "9sus4 9sus"
      ],
      [
        "1P 4P 5P 7m 9M 13M",
        "",
        "13sus4 13sus"
      ],
      [
        "1P 4P 5P 7m 9m 13m",
        "",
        "7sus4b9b13 7b9b13sus4 7susb9b13"
      ],
      [
        "1P 4P 7m 10m",
        "",
        "quartal 4"
      ],
      [
        "1P 5P 7m 9m 11P",
        "",
        "11b9"
      ]
    ];
    NoChordType = {
      ...EmptyPcset,
      name: "",
      quality: "Unknown",
      family: "",
      complexity: 0,
      intervals: [],
      aliases: []
    };
    dictionary = [];
    index = /* @__PURE__ */ Object.create(null);
    CHORDS.forEach(([ivls, fullName, names10]) => add(ivls.split(" "), names10.split(" "), fullName));
    dictionary.sort((a2, b) => a2.setNum - b.setNum);
  }
});

// node_modules/@tonaljs/chord-detect/dist/index.mjs
function detect(source, options = {}) {
  if (!Array.isArray(source)) return [];
  const valid = source.map((n) => note(n)).filter((n) => !n.empty);
  if (valid.length === 0) return [];
  const lowest = valid.every((n) => n.oct !== void 0) ? valid.reduce((low, n, i) => n.height < valid[low].height ? i : low, 0) : 0;
  return findMatches([valid[lowest], ...valid.filter((_2, i) => i !== lowest)].map((n) => n.pc), 1, options).filter((chord2) => chord2.weight).sort((a2, b) => b.weight - a2.weight).map((chord2) => chord2.name);
}
function hasAnyThirdAndPerfectFifthAndAnySeventh(chordType3) {
  const chromaNumber = parseInt(chordType3.chroma, 2);
  return hasAnyThird(chromaNumber) && hasPerfectFifth(chromaNumber) && hasAnySeventh(chromaNumber);
}
function withPerfectFifth(chroma5) {
  const chromaNumber = parseInt(chroma5, 2);
  return hasNonPerfectFifth(chromaNumber) ? chroma5 : (chromaNumber | 16).toString(2);
}
function addPerfectFifth(chroma5) {
  return (parseInt(chroma5, 2) | 16).toString(2);
}
function isRootless(chordType3) {
  const ivls = simpleIntervals(chordType3);
  const has2 = (ivl) => ivls.includes(ivl);
  const seventh = has2("7M") || has2("7m");
  return has2("7d") || has2("5A") || has2("6M") && !seventh;
}
function isComposable(chordType3) {
  if (chordType3.aliases.some((alias) => alias.includes("add"))) return false;
  const ivls = simpleIntervals(chordType3);
  const has2 = (ivl) => ivls.includes(ivl);
  const third = has2("3M") || has2("3m") || has2("4P") || has2("2M");
  const seventh = has2("7M") || has2("7m") || has2("7d") || has2("6M");
  return third && seventh && !isUnusual(chordType3);
}
function composedName(mode2, isExcluded) {
  const notes3 = parseInt(mode2, 2);
  const size = (chordType3) => chordType3.chroma.split("1").length - 1;
  let best;
  for (const chordType3 of all()) {
    if (isExcluded(chordType3) || !isComposable(chordType3)) continue;
    const chroma5 = parseInt(chordType3.chroma, 2);
    if ((chroma5 & notes3) !== chroma5 || chroma5 === notes3) continue;
    const tensions = tensionsOver(notes3, chordType3);
    if (tensions === void 0) continue;
    const candidate = {
      name: written(chordType3.aliases[0], tensions),
      size: size(chordType3),
      natural: tensions.natural.length,
      tensions: tensions.all.length,
      rootless: isRootless(chordType3)
    };
    if (!best || candidate.size > best.size || candidate.size === best.size && candidate.natural < best.natural) best = candidate;
  }
  return best && {
    name: best.name,
    tensions: best.tensions,
    rootless: best.rootless
  };
}
function written(alias, tensions) {
  const runOn = alias + tensions.altered.join("");
  if (Array.from({ length: runOn.length - alias.length }, (_2, i) => runOn.slice(0, alias.length + i + 1)).some((prefix) => !get2(prefix).empty)) return `${alias}(${tensions.all.join(",")})`;
  return runOn + (tensions.natural.length ? `(${tensions.natural.join(",")})` : "");
}
function tensionsOver(notes3, base) {
  const chroma5 = parseInt(base.chroma, 2);
  const altered4 = [];
  const natural = [];
  const tensions = [];
  const degrees3 = base.intervals.map((ivl) => interval(ivl)).filter((ivl) => ivl.num >= 9).map((ivl) => DEGREE[ivl.chroma]).filter((degree) => degree !== void 0);
  for (let semitones5 = 1; semitones5 < 12; semitones5++) {
    const bit = 1 << 11 - semitones5;
    if (!(notes3 & bit) || chroma5 & bit) continue;
    const tension = TENSIONS.find(([st]) => st === semitones5);
    if (!tension) return void 0;
    degrees3.push(DEGREE[semitones5]);
    (NATURAL.includes(tension[1]) ? natural : altered4).push(tension[1]);
    tensions.push(tension[1]);
  }
  if (degrees3.some(([degree, isNatural]) => isNatural && degrees3.some(([d, n]) => d === degree && !n))) return void 0;
  return {
    altered: altered4,
    natural,
    all: tensions
  };
}
function findMatches(notes3, weight, options) {
  const tonic = notes3[0];
  const tonicChroma = note(tonic).chroma;
  const noteName = namedSet(notes3);
  const allModes = modes(notes3, false);
  const exclude = options.exclude ?? [];
  const isExcluded = (chordType3) => exclude.some((t) => t === chordType3.name || chordType3.aliases.includes(t));
  const found = [];
  const add13 = (chordTypes, index8, readingWeight, suffix = "") => {
    const baseNote = noteName(index8);
    const spelled = (chordType3) => chordType3.intervals.filter((ivl) => notes3.includes(transpose(baseNote, ivl))).length;
    chordTypes.sort((a2, b) => spelled(b) - spelled(a2));
    const rarity = chordTypes.every(isUnusual) ? 0.1 : 1;
    chordTypes.forEach((chordType3) => {
      const chordName = chordType3.aliases[0] + suffix;
      if (index8 !== tonicChroma) found.push({
        weight: 0.5 * rarity * readingWeight,
        name: `${baseNote}${chordName}/${tonic}`
      });
      else found.push({
        weight: rarity * readingWeight,
        name: `${baseNote}${chordName}`
      });
    });
  };
  allModes.forEach((mode2, index8) => {
    const modeWithPerfectFifth = options.assumePerfectFifth && withPerfectFifth(mode2);
    const chordTypes = all().filter((chordType3) => {
      if (isExcluded(chordType3)) return false;
      if (options.assumePerfectFifth && hasAnyThirdAndPerfectFifthAndAnySeventh(chordType3)) return chordType3.chroma === modeWithPerfectFifth;
      return chordType3.chroma === mode2;
    });
    add13(chordTypes, index8, weight);
    let withoutFifthCount = 0;
    if (options.missingFifth !== false && !options.assumePerfectFifth && chordTypes.length === 0) {
      const fifth = addPerfectFifth(mode2);
      const withoutFifth = all().filter((chordType3) => !isExcluded(chordType3) && hasAnyThirdAndPerfectFifthAndAnySeventh(chordType3) && chordType3.chroma === fifth);
      add13(withoutFifth, index8, NO_FIFTH * weight, "no5");
      withoutFifthCount = withoutFifth.length;
    }
    if (options.compose !== false && index8 === tonicChroma && chordTypes.length === 0 && withoutFifthCount === 0) {
      const composed = composedName(mode2, isExcluded);
      if (composed) {
        const reading = composed.tensions === 1 && !composed.rootless ? COMPOSED_ONE : COMPOSED_MORE;
        found.push({
          weight: reading * weight,
          name: `${tonic}${composed.name}`
        });
      }
    }
  });
  return found;
}
var namedSet, simpleIntervals, isUnusual, BITMASK, testChromaNumber, hasAnyThird, hasPerfectFifth, hasAnySeventh, hasNonPerfectFifth, NO_FIFTH, COMPOSED_ONE, COMPOSED_MORE, TENSIONS, NATURAL, DEGREE;
var init_dist12 = __esm({
  "node_modules/@tonaljs/chord-detect/dist/index.mjs"() {
    init_dist11();
    init_dist10();
    init_dist6();
    init_dist3();
    init_dist5();
    namedSet = (notes3) => {
      const pcToName = notes3.reduce((record, n) => {
        const chroma5 = note(n).chroma;
        if (chroma5 !== void 0) record[chroma5] = record[chroma5] || note(n).name;
        return record;
      }, {});
      return (chroma5) => pcToName[chroma5];
    };
    simpleIntervals = (chordType3) => chordType3.intervals.map((name3) => {
      const ivl = interval(name3);
      return `${(ivl.simple - 1) % 7 + 1}${ivl.q}`;
    });
    isUnusual = (chordType3) => {
      const ivls = simpleIntervals(chordType3);
      const has2 = (ivl) => ivls.includes(ivl);
      const third = has2("3M") || has2("3m");
      const seventh = has2("7M") || has2("7m");
      const alteredFifth = has2("5d") && (has2("3m") || seventh) || has2("5A") && !has2("3m");
      const dominant = has2("3M") && has2("7m");
      return !has2("5P") && !alteredFifth && !dominant || (has2("5P") || has2("5d")) && has2("3m") && has2("6m") || third && !seventh && has2("6M") && has2("4P") || has2("5d") && has2("6M") && has2("7M");
    };
    BITMASK = {
      anyThirds: 384,
      perfectFifth: 16,
      nonPerfectFifths: 40,
      anySeventh: 3
    };
    testChromaNumber = (bitmask) => (chromaNumber) => Boolean(chromaNumber & bitmask);
    hasAnyThird = testChromaNumber(BITMASK.anyThirds);
    hasPerfectFifth = testChromaNumber(BITMASK.perfectFifth);
    hasAnySeventh = testChromaNumber(BITMASK.anySeventh);
    hasNonPerfectFifth = testChromaNumber(BITMASK.nonPerfectFifths);
    NO_FIFTH = 0.4;
    COMPOSED_ONE = 0.6;
    COMPOSED_MORE = 0.45;
    TENSIONS = [
      [1, "b9"],
      [2, "9"],
      [3, "#9"],
      [5, "11"],
      [6, "#11"],
      [8, "b13"],
      [9, "13"]
    ];
    NATURAL = [
      "9",
      "11",
      "13"
    ];
    DEGREE = {
      1: [9, false],
      2: [9, true],
      3: [9, false],
      5: [11, true],
      6: [11, false],
      8: [13, false],
      9: [13, true]
    };
  }
});

// node_modules/@tonaljs/pitch/dist/index.mjs
function isNamedPitch3(src) {
  return src !== null && typeof src === "object" && "name" in src && typeof src.name === "string" ? true : false;
}
function isPitch3(pitch22) {
  return pitch22 !== null && typeof pitch22 === "object" && "step" in pitch22 && typeof pitch22.step === "number" && "alt" in pitch22 && typeof pitch22.alt === "number" ? true : false;
}
function coordinates3(pitch22) {
  const { step, alt, oct, dir = 1 } = pitch22;
  const f = FIFTHS4[step] + 7 * alt;
  if (oct === void 0) {
    return [dir * f];
  }
  const o = oct - STEPS_TO_OCTS4[step] - 4 * alt;
  return [dir * f, dir * o];
}
function pitch4(coord) {
  const [f, o, dir] = coord;
  const step = FIFTHS_TO_STEPS4[unaltered4(f)];
  const alt = Math.floor((f + 1) / 7);
  if (o === void 0) {
    return { step, alt, dir };
  }
  const oct = o + 4 * alt + STEPS_TO_OCTS4[step];
  return { step, alt, oct, dir };
}
function unaltered4(f) {
  const i = (f + 1) % 7;
  return i < 0 ? 7 + i : i;
}
var SIZES2, chroma2, height, midi, FIFTHS4, STEPS_TO_OCTS4, FIFTHS_TO_STEPS4;
var init_dist13 = __esm({
  "node_modules/@tonaljs/pitch/dist/index.mjs"() {
    SIZES2 = [0, 2, 4, 5, 7, 9, 11];
    chroma2 = ({ step, alt }) => (SIZES2[step] + alt + 120) % 12;
    height = ({ step, alt, oct, dir = 1 }) => dir * (SIZES2[step] + alt + 12 * (oct === void 0 ? -100 : oct));
    midi = (pitch22) => {
      const h = height(pitch22);
      return pitch22.oct !== void 0 && h >= -12 && h <= 115 ? h + 12 : null;
    };
    FIFTHS4 = [0, 2, 4, -1, 1, 3, 5];
    STEPS_TO_OCTS4 = FIFTHS4.map(
      (fifths) => Math.floor(fifths * 7 / 12)
    );
    FIFTHS_TO_STEPS4 = [3, 0, 4, 1, 5, 2, 6];
  }
});

// node_modules/@tonaljs/core/node_modules/@tonaljs/pitch-interval/dist/index.mjs
function tokenizeInterval2(str) {
  const m = REGEX5.exec(`${str}`);
  if (m === null) {
    return ["", ""];
  }
  return m[1] ? [m[1], m[2]] : [m[4], m[3]];
}
function interval2(src) {
  return typeof src === "string" ? cache4[src] || (cache4[src] = parse3(src)) : isPitch3(src) ? interval2(pitchName3(src)) : isNamedPitch3(src) ? interval2(src.name) : NoInterval2;
}
function parse3(str) {
  const tokens = tokenizeInterval2(str);
  if (tokens[0] === "") {
    return NoInterval2;
  }
  const num3 = +tokens[0];
  const q3 = tokens[1];
  const step = (Math.abs(num3) - 1) % 7;
  const t = TYPES2[step];
  if (t === "M" && q3 === "P") {
    return NoInterval2;
  }
  const type = t === "M" ? "majorable" : "perfectable";
  const name3 = "" + num3 + q3;
  const dir = num3 < 0 ? -1 : 1;
  const simple = num3 === 8 || num3 === -8 ? num3 : dir * (step + 1);
  const alt = qToAlt2(type, q3);
  const oct = Math.floor((Math.abs(num3) - 1) / 7);
  const semitones5 = dir * (SIZES3[step] + alt + 12 * oct);
  const chroma5 = (dir * (SIZES3[step] + alt) % 12 + 12) % 12;
  const coord = coordinates3({ step, alt, oct, dir });
  return {
    empty: false,
    name: name3,
    num: num3,
    q: q3,
    step,
    alt,
    dir,
    type,
    simple,
    semitones: semitones5,
    chroma: chroma5,
    coord,
    oct
  };
}
function coordToInterval2(coord, forceDescending) {
  const [f, o = 0] = coord;
  const isDescending = f * 7 + o * 12 < 0;
  const ivl = forceDescending || isDescending ? [-f, -o, -1] : [f, o, 1];
  return interval2(pitch4(ivl));
}
function qToAlt2(type, q3) {
  return q3 === "M" && type === "majorable" || q3 === "P" && type === "perfectable" ? 0 : q3 === "m" && type === "majorable" ? -1 : /^A+$/.test(q3) ? q3.length : /^d+$/.test(q3) ? -1 * (type === "perfectable" ? q3.length : q3.length + 1) : 0;
}
function pitchName3(props) {
  const { step, alt, oct = 0, dir } = props;
  if (!dir) {
    return "";
  }
  const calcNum = step + 1 + 7 * oct;
  const num3 = calcNum === 0 ? step + 1 : calcNum;
  const d = dir < 0 ? "-" : "";
  const type = TYPES2[step] === "M" ? "majorable" : "perfectable";
  const name3 = d + num3 + altToQ2(type, alt);
  return name3;
}
function altToQ2(type, alt) {
  if (alt === 0) {
    return type === "majorable" ? "M" : "P";
  } else if (alt === -1 && type === "majorable") {
    return "m";
  } else if (alt > 0) {
    return fillStr4("A", alt);
  } else {
    return fillStr4("d", type === "perfectable" ? alt : alt + 1);
  }
}
var fillStr4, NoInterval2, INTERVAL_TONAL_REGEX, INTERVAL_SHORTHAND_REGEX, REGEX5, cache4, SIZES3, TYPES2;
var init_dist14 = __esm({
  "node_modules/@tonaljs/core/node_modules/@tonaljs/pitch-interval/dist/index.mjs"() {
    init_dist13();
    fillStr4 = (s, n) => Array(Math.abs(n) + 1).join(s);
    NoInterval2 = { empty: true, name: "", acc: "" };
    INTERVAL_TONAL_REGEX = "([-+]?\\d+)(d{1,4}|m|M|P|A{1,4})";
    INTERVAL_SHORTHAND_REGEX = "(AA|A|P|M|m|d|dd)([-+]?\\d+)";
    REGEX5 = new RegExp(
      "^" + INTERVAL_TONAL_REGEX + "|" + INTERVAL_SHORTHAND_REGEX + "$"
    );
    cache4 = {};
    SIZES3 = [0, 2, 4, 5, 7, 9, 11];
    TYPES2 = "PMMPPMM";
  }
});

// node_modules/@tonaljs/core/node_modules/@tonaljs/pitch-note/dist/index.mjs
function note2(src) {
  const stringSrc = JSON.stringify(src);
  const cached3 = cache5.get(stringSrc);
  if (cached3) {
    return cached3;
  }
  const value2 = typeof src === "string" ? parse4(src) : isPitch3(src) ? note2(pitchName4(src)) : isNamedPitch3(src) ? note2(src.name) : NoNote2;
  cache5.set(stringSrc, value2);
  return value2;
}
function tokenizeNote2(str) {
  const m = REGEX6.exec(str);
  return m ? [m[1].toUpperCase(), m[2].replace(/x/g, "##"), m[3], m[4]] : ["", "", "", ""];
}
function coordToNote2(noteCoord) {
  return note2(pitch4(noteCoord));
}
function parse4(noteName) {
  const tokens = tokenizeNote2(noteName);
  if (tokens[0] === "" || tokens[3] !== "") {
    return NoNote2;
  }
  const letter = tokens[0];
  const acc = tokens[1];
  const octStr = tokens[2];
  const step = (letter.charCodeAt(0) + 3) % 7;
  const alt = accToAlt2(acc);
  const oct = octStr.length ? +octStr : void 0;
  const coord = coordinates3({ step, alt, oct });
  const name3 = letter + acc + octStr;
  const pc = letter + acc;
  const chroma5 = (SEMI2[step] + alt + 120) % 12;
  const height2 = oct === void 0 ? mod2(SEMI2[step] + alt, 12) - 12 * 99 : SEMI2[step] + alt + 12 * (oct + 1);
  const midi3 = height2 >= 0 && height2 <= 127 ? height2 : null;
  const freq2 = oct === void 0 ? null : Math.pow(2, (height2 - 69) / 12) * 440;
  return {
    empty: false,
    acc,
    alt,
    chroma: chroma5,
    coord,
    freq: freq2,
    height: height2,
    letter,
    midi: midi3,
    name: name3,
    oct,
    pc,
    step
  };
}
function pitchName4(props) {
  const { step, alt, oct } = props;
  const letter = stepToLetter2(step);
  if (!letter) {
    return "";
  }
  const pc = letter + altToAcc2(alt);
  return oct || oct === 0 ? pc + oct : pc;
}
var fillStr5, NoNote2, cache5, stepToLetter2, altToAcc2, accToAlt2, REGEX6, mod2, SEMI2;
var init_dist15 = __esm({
  "node_modules/@tonaljs/core/node_modules/@tonaljs/pitch-note/dist/index.mjs"() {
    init_dist13();
    fillStr5 = (s, n) => Array(Math.abs(n) + 1).join(s);
    NoNote2 = { empty: true, name: "", pc: "", acc: "" };
    cache5 = /* @__PURE__ */ new Map();
    stepToLetter2 = (step) => "CDEFGAB".charAt(step);
    altToAcc2 = (alt) => alt < 0 ? fillStr5("b", -alt) : fillStr5("#", alt);
    accToAlt2 = (acc) => acc[0] === "b" ? -acc.length : acc.length;
    REGEX6 = /^([a-gA-G]?)(#{1,}|b{1,}|x{1,}|)(-?\d*)\s*(.*)$/;
    mod2 = (n, m) => (n % m + m) % m;
    SEMI2 = [0, 2, 4, 5, 7, 9, 11];
  }
});

// node_modules/@tonaljs/core/node_modules/@tonaljs/pitch-distance/dist/index.mjs
function transpose3(noteName, intervalName) {
  const note3 = note2(noteName);
  const intervalCoord = Array.isArray(intervalName) ? intervalName : interval2(intervalName).coord;
  if (note3.empty || !intervalCoord || intervalCoord.length < 2) {
    return "";
  }
  const noteCoord = note3.coord;
  const tr2 = noteCoord.length === 1 ? [noteCoord[0] + intervalCoord[0]] : [noteCoord[0] + intervalCoord[0], noteCoord[1] + intervalCoord[1]];
  return coordToNote2(tr2).name;
}
function tonicIntervalsTransposer2(intervals2, tonic) {
  const len = intervals2.length;
  return (normalized) => {
    if (!tonic)
      return "";
    const index8 = normalized < 0 ? (len - -normalized % len) % len : normalized % len;
    const octaves = Math.floor(normalized / len);
    const root = transpose3(tonic, [0, octaves]);
    return transpose3(root, intervals2[index8]);
  };
}
function distance3(fromNote, toNote) {
  const from = note2(fromNote);
  const to = note2(toNote);
  if (from.empty || to.empty) {
    return "";
  }
  const fcoord = from.coord;
  const tcoord = to.coord;
  const fifths = tcoord[0] - fcoord[0];
  const octs = fcoord.length === 2 && tcoord.length === 2 ? tcoord[1] - fcoord[1] : -Math.floor(fifths * 7 / 12);
  const forceDescending = to.height === from.height && to.midi !== null && from.midi !== null && from.step > to.step;
  return coordToInterval2([fifths, octs], forceDescending).name;
}
var init_dist16 = __esm({
  "node_modules/@tonaljs/core/node_modules/@tonaljs/pitch-distance/dist/index.mjs"() {
    init_dist14();
    init_dist15();
  }
});

// node_modules/@tonaljs/core/dist/index.mjs
var dist_exports2 = {};
__export(dist_exports2, {
  accToAlt: () => accToAlt2,
  altToAcc: () => altToAcc2,
  chroma: () => chroma2,
  coordToInterval: () => coordToInterval2,
  coordToNote: () => coordToNote2,
  coordinates: () => coordinates3,
  deprecate: () => deprecate,
  distance: () => distance3,
  fillStr: () => fillStr6,
  height: () => height,
  interval: () => interval2,
  isNamed: () => isNamed,
  isNamedPitch: () => isNamedPitch3,
  isPitch: () => isPitch3,
  midi: () => midi,
  note: () => note2,
  pitch: () => pitch4,
  stepToLetter: () => stepToLetter2,
  tokenizeInterval: () => tokenizeInterval2,
  tokenizeNote: () => tokenizeNote2,
  tonicIntervalsTransposer: () => tonicIntervalsTransposer2,
  transpose: () => transpose3
});
function deprecate(original, alternative, fn) {
  return function(...args) {
    console.warn(`${original} is deprecated. Use ${alternative}.`);
    return fn.apply(this, args);
  };
}
var fillStr6, isNamed;
var init_dist17 = __esm({
  "node_modules/@tonaljs/core/dist/index.mjs"() {
    init_dist13();
    init_dist13();
    init_dist16();
    init_dist14();
    init_dist15();
    fillStr6 = (s, n) => Array(Math.abs(n) + 1).join(s);
    isNamed = deprecate("isNamed", "isNamedPitch", isNamedPitch3);
  }
});

// node_modules/@tonaljs/chord-type/dist/index.mjs
function get3(type) {
  return index2[type] || NoChordType2;
}
function names() {
  return dictionary2.map((chord2) => chord2.name).filter((x) => x);
}
function symbols() {
  return dictionary2.map((chord2) => chord2.aliases[0]).filter((x) => x);
}
function keys() {
  return Object.keys(index2);
}
function all2() {
  return dictionary2.slice();
}
function removeAll() {
  dictionary2 = [];
  index2 = {};
}
function add2(intervals2, aliases, fullName) {
  const quality2 = getQuality2(intervals2);
  const chord2 = {
    ...get(intervals2),
    name: fullName || "",
    quality: quality2,
    intervals: intervals2,
    aliases
  };
  dictionary2.push(chord2);
  if (chord2.name) {
    index2[chord2.name] = chord2;
  }
  index2[chord2.setNum] = chord2;
  index2[chord2.chroma] = chord2;
  chord2.aliases.forEach((alias) => addAlias2(chord2, alias));
}
function addAlias2(chord2, alias) {
  index2[alias] = chord2;
}
function getQuality2(intervals2) {
  const has2 = (interval4) => intervals2.indexOf(interval4) !== -1;
  return has2("5A") ? "Augmented" : has2("3M") ? "Major" : has2("5d") ? "Diminished" : has2("3m") ? "Minor" : "Unknown";
}
var CHORDS2, data_default, NoChordType2, dictionary2, index2, chordType, entries, chord_type_default;
var init_dist18 = __esm({
  "node_modules/@tonaljs/chord-type/dist/index.mjs"() {
    init_dist17();
    init_dist10();
    CHORDS2 = [
      ["1P 3M 5P", "major", "M ^  maj"],
      ["1P 3M 5P 7M", "major seventh", "maj7 Δ ma7 M7 Maj7 ^7"],
      ["1P 3M 5P 7M 9M", "major ninth", "maj9 Δ9 ^9"],
      ["1P 3M 5P 7M 9M 13M", "major thirteenth", "maj13 Maj13 ^13"],
      ["1P 3M 5P 6M", "sixth", "6 add6 add13 M6"],
      ["1P 3M 5P 6M 9M", "sixth added ninth", "6add9 6/9 69 M69"],
      ["1P 3M 6m 7M", "major seventh flat sixth", "M7b6 ^7b6"],
      [
        "1P 3M 5P 7M 11A",
        "major seventh sharp eleventh",
        "maj#4 Δ#4 Δ#11 M7#11 ^7#11 maj7#11"
      ],
      ["1P 3m 5P", "minor", "m min -"],
      ["1P 3m 5P 7m", "minor seventh", "m7 min7 mi7 -7"],
      [
        "1P 3m 5P 7M",
        "minor/major seventh",
        "m/ma7 m/maj7 mM7 mMaj7 m/M7 -Δ7 mΔ -^7"
      ],
      ["1P 3m 5P 6M", "minor sixth", "m6 -6"],
      ["1P 3m 5P 7m 9M", "minor ninth", "m9 -9"],
      ["1P 3m 5P 7M 9M", "minor/major ninth", "mM9 mMaj9 -^9"],
      ["1P 3m 5P 7m 9M 11P", "minor eleventh", "m11 -11"],
      ["1P 3m 5P 7m 9M 13M", "minor thirteenth", "m13 -13"],
      ["1P 3m 5d", "diminished", "dim ° o"],
      ["1P 3m 5d 7d", "diminished seventh", "dim7 °7 o7"],
      ["1P 3m 5d 7m", "half-diminished", "m7b5 ø -7b5 h7 h"],
      ["1P 3M 5P 7m", "dominant seventh", "7 dom"],
      ["1P 3M 5P 7m 9M", "dominant ninth", "9"],
      ["1P 3M 5P 7m 9M 13M", "dominant thirteenth", "13"],
      ["1P 3M 5P 7m 11A", "lydian dominant seventh", "7#11 7#4"],
      ["1P 3M 5P 7m 9m", "dominant flat ninth", "7b9"],
      ["1P 3M 5P 7m 9A", "dominant sharp ninth", "7#9"],
      ["1P 3M 7m 9m", "altered", "alt7"],
      ["1P 4P 5P", "suspended fourth", "sus4 sus"],
      ["1P 2M 5P", "suspended second", "sus2"],
      ["1P 4P 5P 7m", "suspended fourth seventh", "7sus4 7sus"],
      ["1P 5P 7m 9M 11P", "eleventh", "11"],
      [
        "1P 4P 5P 7m 9m",
        "suspended fourth flat ninth",
        "b9sus phryg 7b9sus 7b9sus4"
      ],
      ["1P 5P", "fifth", "5"],
      ["1P 3M 5A", "augmented", "aug + +5 ^#5"],
      ["1P 3m 5A", "minor augmented", "m#5 -#5 m+"],
      ["1P 3M 5A 7M", "augmented seventh", "maj7#5 maj7+5 +maj7 ^7#5"],
      [
        "1P 3M 5P 7M 9M 11A",
        "major sharp eleventh (lydian)",
        "maj9#11 Δ9#11 ^9#11"
      ],
      ["1P 2M 4P 5P", "", "sus24 sus4add9"],
      ["1P 3M 5A 7M 9M", "", "maj9#5 Maj9#5"],
      ["1P 3M 5A 7m", "", "7#5 +7 7+ 7aug aug7"],
      ["1P 3M 5A 7m 9A", "", "7#5#9 7#9#5 7alt"],
      ["1P 3M 5A 7m 9M", "", "9#5 9+"],
      ["1P 3M 5A 7m 9M 11A", "", "9#5#11"],
      ["1P 3M 5A 7m 9m", "", "7#5b9 7b9#5"],
      ["1P 3M 5A 7m 9m 11A", "", "7#5b9#11"],
      ["1P 3M 5A 9A", "", "+add#9"],
      ["1P 3M 5A 9M", "", "M#5add9 +add9"],
      ["1P 3M 5P 6M 11A", "", "M6#11 M6b5 6#11 6b5"],
      ["1P 3M 5P 6M 7M 9M", "", "M7add13"],
      ["1P 3M 5P 6M 9M 11A", "", "69#11"],
      ["1P 3m 5P 6M 9M", "", "m69 -69"],
      ["1P 3M 5P 6m 7m", "", "7b6"],
      ["1P 3M 5P 7M 9A 11A", "", "maj7#9#11"],
      ["1P 3M 5P 7M 9M 11A 13M", "", "M13#11 maj13#11 M13+4 M13#4"],
      ["1P 3M 5P 7M 9m", "", "M7b9"],
      ["1P 3M 5P 7m 11A 13m", "", "7#11b13 7b5b13"],
      ["1P 3M 5P 7m 13M", "", "7add6 67 7add13"],
      ["1P 3M 5P 7m 9A 11A", "", "7#9#11 7b5#9 7#9b5"],
      ["1P 3M 5P 7m 9A 11A 13M", "", "13#9#11"],
      ["1P 3M 5P 7m 9A 11A 13m", "", "7#9#11b13"],
      ["1P 3M 5P 7m 9A 13M", "", "13#9"],
      ["1P 3M 5P 7m 9A 13m", "", "7#9b13"],
      ["1P 3M 5P 7m 9M 11A", "", "9#11 9+4 9#4"],
      ["1P 3M 5P 7m 9M 11A 13M", "", "13#11 13+4 13#4"],
      ["1P 3M 5P 7m 9M 11A 13m", "", "9#11b13 9b5b13"],
      ["1P 3M 5P 7m 9m 11A", "", "7b9#11 7b5b9 7b9b5"],
      ["1P 3M 5P 7m 9m 11A 13M", "", "13b9#11"],
      ["1P 3M 5P 7m 9m 11A 13m", "", "7b9b13#11 7b9#11b13 7b5b9b13"],
      ["1P 3M 5P 7m 9m 13M", "", "13b9"],
      ["1P 3M 5P 7m 9m 13m", "", "7b9b13"],
      ["1P 3M 5P 7m 9m 9A", "", "7b9#9"],
      ["1P 3M 5P 9M", "", "Madd9 2 add9 add2"],
      ["1P 3M 5P 9m", "", "Maddb9"],
      ["1P 3M 5d", "", "Mb5"],
      ["1P 3M 5d 6M 7m 9M", "", "13b5"],
      ["1P 3M 5d 7M", "", "M7b5"],
      ["1P 3M 5d 7M 9M", "", "M9b5"],
      ["1P 3M 5d 7m", "", "7b5"],
      ["1P 3M 5d 7m 9M", "", "9b5"],
      ["1P 3M 7m", "", "7no5"],
      ["1P 3M 7m 13m", "", "7b13"],
      ["1P 3M 7m 9M", "", "9no5"],
      ["1P 3M 7m 9M 13M", "", "13no5"],
      ["1P 3M 7m 9M 13m", "", "9b13"],
      ["1P 3m 4P 5P", "", "madd4"],
      ["1P 3m 5P 6m 7M", "", "mMaj7b6"],
      ["1P 3m 5P 6m 7M 9M", "", "mMaj9b6"],
      ["1P 3m 5P 7m 11P", "", "m7add11 m7add4"],
      ["1P 3m 5P 9M", "", "madd9"],
      ["1P 3m 5d 6M 7M", "", "o7M7"],
      ["1P 3m 5d 7M", "", "oM7"],
      ["1P 3m 6m 7M", "", "mb6M7"],
      ["1P 3m 6m 7m", "", "m7#5"],
      ["1P 3m 6m 7m 9M", "", "m9#5"],
      ["1P 3m 5A 7m 9M 11P", "", "m11A"],
      ["1P 3m 6m 9m", "", "mb6b9"],
      ["1P 2M 3m 5d 7m", "", "m9b5"],
      ["1P 4P 5A 7M", "", "M7#5sus4"],
      ["1P 4P 5A 7M 9M", "", "M9#5sus4"],
      ["1P 4P 5A 7m", "", "7#5sus4"],
      ["1P 4P 5P 7M", "", "M7sus4"],
      ["1P 4P 5P 7M 9M", "", "M9sus4"],
      ["1P 4P 5P 7m 9M", "", "9sus4 9sus"],
      ["1P 4P 5P 7m 9M 13M", "", "13sus4 13sus"],
      ["1P 4P 5P 7m 9m 13m", "", "7sus4b9b13 7b9b13sus4"],
      ["1P 4P 7m 10m", "", "4 quartal"],
      ["1P 5P 7m 9m 11P", "", "11b9"]
    ];
    data_default = CHORDS2;
    NoChordType2 = {
      ...EmptyPcset,
      name: "",
      quality: "Unknown",
      intervals: [],
      aliases: []
    };
    dictionary2 = [];
    index2 = {};
    chordType = deprecate("ChordType.chordType", "ChordType.get", get3);
    entries = deprecate("ChordType.entries", "ChordType.all", all2);
    data_default.forEach(
      ([ivls, fullName, names22]) => add2(ivls.split(" "), names22.split(" "), fullName)
    );
    dictionary2.sort((a2, b) => a2.setNum - b.setNum);
    chord_type_default = {
      names,
      symbols,
      get: get3,
      all: all2,
      add: add2,
      removeAll,
      keys,
      entries,
      chordType
    };
  }
});

// node_modules/@tonaljs/scale-type/dist/index.mjs
function names2() {
  return dictionary3.map((scale2) => scale2.name);
}
function get4(type) {
  return index3[type] || NoScaleType;
}
function all3() {
  return dictionary3.slice();
}
function keys2() {
  return Object.keys(index3);
}
function removeAll2() {
  dictionary3 = [];
  index3 = /* @__PURE__ */ Object.create(null);
}
function add3(intervals2, name3, aliases = []) {
  const set = get(intervals2);
  const family5 = families[set.chroma] || NoFamily;
  const scale2 = {
    ...set,
    name: name3,
    intervals: intervals2,
    aliases,
    ...family5
  };
  dictionary3.push(scale2);
  index3[scale2.name] = scale2;
  index3[scale2.setNum] = scale2;
  index3[scale2.chroma] = scale2;
  scale2.aliases.forEach((alias) => addAlias3(scale2, alias));
  return scale2;
}
function addAlias3(scale2, alias) {
  index3[alias] = scale2;
}
var SCALES, FAMILIES, NoScaleType, NoFamily, families, dictionary3, index3, scaleType, entries2, scale_type_default;
var init_dist19 = __esm({
  "node_modules/@tonaljs/scale-type/dist/index.mjs"() {
    init_dist10();
    SCALES = [
      [
        "1P 2M 3M 5P 6M",
        "major pentatonic",
        "pentatonic"
      ],
      [
        "1P 2M 3M 4P 5P 6M 7M",
        "major",
        "ionian"
      ],
      [
        "1P 2M 3m 4P 5P 6m 7m",
        "minor",
        "aeolian"
      ],
      ["1P 2M 3m 3M 5P 6M", "major blues"],
      [
        "1P 3m 4P 5d 5P 7m",
        "minor blues",
        "blues"
      ],
      ["1P 2M 3m 4P 5P 6M 7M", "melodic minor"],
      ["1P 2M 3m 4P 5P 6m 7M", "harmonic minor"],
      ["1P 2M 3M 4P 5P 6M 7m 7M", "bebop"],
      [
        "1P 2M 3m 4P 5d 6m 6M 7M",
        "diminished",
        "whole-half diminished"
      ],
      ["1P 2M 3m 4P 5P 6M 7m", "dorian"],
      ["1P 2M 3M 4A 5P 6M 7M", "lydian"],
      [
        "1P 2M 3M 4P 5P 6M 7m",
        "mixolydian",
        "dominant"
      ],
      ["1P 2m 3m 4P 5P 6m 7m", "phrygian"],
      ["1P 2m 3m 4P 5d 6m 7m", "locrian"],
      ["1P 3M 4P 5P 7M", "ionian pentatonic"],
      [
        "1P 3M 4P 5P 7m",
        "mixolydian pentatonic",
        "indian"
      ],
      ["1P 2M 4P 5P 6M", "ritusen"],
      ["1P 2M 4P 5P 7m", "egyptian"],
      ["1P 3M 4P 5d 7m", "neapolitan major pentatonic"],
      ["1P 3m 4P 5P 6m", "vietnamese 1"],
      ["1P 2m 3m 5P 6m", "pelog"],
      ["1P 2m 4P 5P 6m", "kumoijoshi"],
      ["1P 2M 3m 5P 6m", "hirajoshi"],
      ["1P 2m 4P 5d 7m", "iwato"],
      ["1P 2m 4P 5P 7m", "in-sen"],
      [
        "1P 3M 4A 5P 7M",
        "lydian pentatonic",
        "chinese"
      ],
      ["1P 3m 4P 6m 7m", "malkos raga"],
      [
        "1P 3m 4P 5d 7m",
        "locrian pentatonic",
        "minor seven flat five pentatonic"
      ],
      [
        "1P 3m 4P 5P 7m",
        "minor pentatonic",
        "vietnamese 2"
      ],
      ["1P 3m 4P 5P 6M", "minor six pentatonic"],
      [
        "1P 2M 3m 5P 6M",
        "flat three pentatonic",
        "kumoi"
      ],
      ["1P 2M 3M 5P 6m", "flat six pentatonic"],
      ["1P 2m 3M 5P 6M", "scriabin"],
      ["1P 3M 5d 6m 7m", "whole tone pentatonic"],
      ["1P 3M 4A 5A 7M", "lydian #5p pentatonic"],
      ["1P 3M 4A 5P 7m", "lydian dominant pentatonic"],
      ["1P 3m 4P 5P 7M", "minor #7m pentatonic"],
      ["1P 3m 4d 5d 7m", "super locrian pentatonic"],
      ["1P 2M 3m 4P 5P 7M", "minor hexatonic"],
      ["1P 2A 3M 5P 5A 7M", "augmented"],
      ["1P 2M 4P 5P 6M 7m", "piongio"],
      ["1P 2m 3M 4A 6M 7m", "prometheus neapolitan"],
      ["1P 2M 3M 4A 6M 7m", "prometheus"],
      ["1P 2m 3M 5d 6m 7m", "mystery #1"],
      ["1P 2m 3M 4P 5A 6M", "six tone symmetric"],
      [
        "1P 2M 3M 4A 5A 6A",
        "whole tone",
        "messiaen's mode #1"
      ],
      ["1P 2m 4P 4A 5P 7M", "messiaen's mode #5"],
      [
        "1P 2M 3M 4P 5d 6m 7m",
        "locrian major",
        "arabian"
      ],
      ["1P 2m 3M 4A 5P 6m 7M", "double harmonic lydian"],
      [
        "1P 2m 2A 3M 4A 6m 7m",
        "altered",
        "super locrian",
        "diminished whole tone",
        "pomeroy"
      ],
      [
        "1P 2M 3m 4P 5d 6m 7m",
        "locrian #2",
        "half-diminished",
        "aeolian b5"
      ],
      [
        "1P 2M 3M 4P 5P 6m 7m",
        "mixolydian b6",
        "melodic minor fifth mode",
        "hindu"
      ],
      [
        "1P 2M 3M 4A 5P 6M 7m",
        "lydian dominant",
        "lydian b7",
        "overtone"
      ],
      ["1P 2M 3M 4A 5A 6M 7M", "lydian augmented"],
      [
        "1P 2m 3m 4P 5P 6M 7m",
        "dorian b2",
        "phrygian #6",
        "melodic minor second mode"
      ],
      [
        "1P 2m 3m 4d 5d 6m 7d",
        "ultralocrian",
        "superlocrian bb7",
        "superlocrian diminished"
      ],
      [
        "1P 2m 3m 4P 5d 6M 7m",
        "locrian 6",
        "locrian natural 6",
        "locrian sharp 6"
      ],
      ["1P 2A 3M 4P 5P 5A 7M", "augmented heptatonic"],
      [
        "1P 2M 3m 4A 5P 6M 7m",
        "dorian #4",
        "ukrainian dorian",
        "romanian minor",
        "altered dorian"
      ],
      [
        "1P 2M 3m 4A 5P 6M 7M",
        "lydian diminished",
        "lydian b3"
      ],
      [
        "1P 2M 3M 4A 5A 7m 7M",
        "leading whole tone",
        "lydian augmented #6"
      ],
      ["1P 2M 3M 4A 5P 6m 7m", "lydian minor"],
      [
        "1P 2m 3M 4P 5P 6m 7m",
        "phrygian dominant",
        "spanish",
        "phrygian major",
        "freygish",
        "spanish gypsy"
      ],
      [
        "1P 2m 3m 4P 5P 6m 7M",
        "neapolitan minor",
        "balinese"
      ],
      ["1P 2m 3m 4P 5P 6M 7M", "neapolitan major"],
      ["1P 2M 3M 4P 5P 6m 7M", "harmonic major"],
      [
        "1P 2m 3M 4P 5P 6m 7M",
        "double harmonic major",
        "gypsy",
        "byzantine",
        "gypsy major"
      ],
      ["1P 2M 3m 4A 5P 6m 7M", "hungarian minor"],
      ["1P 2A 3M 4A 5P 6M 7m", "hungarian major"],
      ["1P 2m 3M 4P 5d 6M 7m", "oriental"],
      ["1P 2m 3m 3M 4A 5P 7m", "flamenco"],
      ["1P 2m 3m 4A 5P 6m 7M", "todi raga"],
      ["1P 2m 3M 4P 5d 6m 7M", "persian"],
      ["1P 2m 3M 5d 6m 7m 7M", "enigmatic"],
      [
        "1P 2M 3M 4P 5A 6M 7M",
        "major augmented",
        "major #5",
        "ionian augmented",
        "ionian #5"
      ],
      ["1P 2A 3M 4A 5P 6M 7M", "lydian #9"],
      ["1P 2M 3m 4P 5d 6M 7m", "dorian b5"],
      ["1P 2m 3m 4d 5P 6m 7m", "phrygian b4"],
      [
        "1P 2m 3M 4P 5P 6M 7m",
        "mixolydian b2",
        "mixolydian b9"
      ],
      [
        "1P 2A 3M 4A 5A 6M 7M",
        "lydian augmented #2",
        "lydian #2 #5"
      ],
      ["1P 2m 3m 4P 5d 6m 7d", "locrian bb7"],
      [
        "1P 2M 3M 4A 5A 6M 7m",
        "lydian augmented dominant",
        "lydian #5 b7",
        "mixolydian #4 #5"
      ],
      [
        "1P 2M 3m 4d 5d 6m 7m",
        "locrian #2 b4",
        "half-diminished b4",
        "semilocrian b4"
      ],
      [
        "1P 2m 3d 4d 5d 6m 7m",
        "altered bb3",
        "superlocrian bb3"
      ],
      ["1P 2M 3M 4A 5P 6A 7M", "lydian #6"],
      [
        "1P 2M 3M 4P 5A 6M 7m",
        "mixolydian augmented",
        "mixolydian #5"
      ],
      ["1P 2M 3m 4A 5P 6m 7m", "aeolian #4"],
      [
        "1P 2m 3M 4P 5d 6m 7m",
        "locrian dominant",
        "locrian natural 3"
      ],
      [
        "1P 2A 3M 4P 5P 6M 7M",
        "ionian #2",
        "major #2"
      ],
      [
        "1P 2m 3d 4d 5d 6m 7d",
        "ultralocrian bb3",
        "superlocrian bb3 bb7"
      ],
      ["1P 2A 3M 4A 5P 6A 7M", "lydian #2 #6"],
      [
        "1P 2m 3m 4d 5P 6m 7d",
        "ultraphrygian",
        "phrygian b4 bb7"
      ],
      [
        "1P 2A 3M 4P 5A 6M 7M",
        "ionian augmented #2",
        "ionian #2 #5"
      ],
      ["1P 2m 3d 4P 5d 6m 7d", "locrian bb3 bb7"],
      ["1P 2m 2M 4P 4A 5P 6m 7M", "messiaen's mode #4"],
      ["1P 2m 3M 4P 4A 5P 6m 7M", "purvi raga"],
      ["1P 2m 3m 3M 4P 5P 6m 7m", "spanish heptatonic"],
      ["1P 2M 3m 3M 4P 5P 6M 7m", "bebop minor"],
      ["1P 2M 3M 4P 5P 5A 6M 7M", "bebop major"],
      ["1P 2m 3m 4P 5d 5P 6m 7m", "bebop locrian"],
      ["1P 2M 3m 4P 5P 6m 7m 7M", "minor bebop"],
      ["1P 2M 3M 4P 5d 5P 6M 7M", "ichikosucho"],
      ["1P 2M 3m 4P 5P 6m 6M 7M", "minor six diminished"],
      [
        "1P 2m 3m 3M 4A 5P 6M 7m",
        "half-whole diminished",
        "dominant diminished",
        "messiaen's mode #2"
      ],
      ["1P 3m 3M 4P 5P 6M 7m 7M", "kafi raga"],
      ["1P 2M 3M 4P 4A 5A 6A 7M", "messiaen's mode #6"],
      ["1P 2M 3m 3M 4P 5d 5P 6M 7m", "composite blues"],
      ["1P 2M 3m 3M 4A 5P 6m 7m 7M", "messiaen's mode #3"],
      ["1P 2m 2M 3m 4P 4A 5P 6m 6M 7M", "messiaen's mode #7"],
      ["1P 2m 2M 3m 3M 4P 5d 5P 6m 6M 7m 7M", "chromatic"]
    ];
    FAMILIES = [
      ["1P 2M 3M 4P 5P 6M 7M", "major"],
      ["1P 2M 3m 4P 5P 6M 7M", "melodic minor"],
      ["1P 2M 3m 4P 5P 6m 7M", "harmonic minor"],
      ["1P 2M 3M 4P 5P 6m 7M", "harmonic major"],
      ["1P 2m 3m 4P 5P 6M 7M", "neapolitan major"],
      ["1P 2m 3m 4P 5P 6m 7M", "neapolitan minor"],
      ["1P 2m 3M 4P 5P 6m 7M", "double harmonic major"],
      ["1P 2M 3M 5P 6M", "major pentatonic"]
    ];
    NoScaleType = {
      ...EmptyPcset,
      intervals: [],
      aliases: [],
      family: "",
      degree: 0
    };
    NoFamily = {
      family: "",
      degree: 0
    };
    families = /* @__PURE__ */ Object.create(null);
    FAMILIES.forEach(([ivls, family5]) => {
      modes(ivls.split(" ")).forEach((chroma5, i) => {
        families[chroma5] = {
          family: family5,
          degree: i + 1
        };
      });
    });
    dictionary3 = [];
    index3 = /* @__PURE__ */ Object.create(null);
    scaleType = get4;
    entries2 = all3;
    SCALES.forEach(([ivls, name3, ...aliases]) => add3(ivls.split(" "), name3, aliases));
    scale_type_default = {
      names: names2,
      get: get4,
      all: all3,
      add: add3,
      removeAll: removeAll2,
      keys: keys2,
      entries: entries2,
      scaleType
    };
  }
});

// node_modules/@tonaljs/chord/dist/index.mjs
function tokenize2(name3) {
  const [letter, acc, oct, type] = tokenizeNote2(name3);
  if (letter === "") {
    return ["", name3];
  }
  if (letter === "A" && type === "ug") {
    return ["", "aug"];
  }
  return [letter + acc, oct + type];
}
function get5(src) {
  if (src === "") {
    return NoChord;
  }
  if (Array.isArray(src) && src.length === 2) {
    return getChord(src[1], src[0]);
  } else {
    const [tonic, type] = tokenize2(src);
    const chord2 = getChord(type, tonic);
    return chord2.empty ? getChord(src) : chord2;
  }
}
function getChord(typeName, optionalTonic, optionalRoot) {
  const type = get3(typeName);
  const tonic = note2(optionalTonic || "");
  const root = note2(optionalRoot || "");
  if (type.empty || optionalTonic && tonic.empty || optionalRoot && root.empty) {
    return NoChord;
  }
  const rootInterval = distance3(tonic.pc, root.pc);
  const rootDegree = type.intervals.indexOf(rootInterval) + 1;
  if (!root.empty && !rootDegree) {
    return NoChord;
  }
  const intervals2 = Array.from(type.intervals);
  for (let i = 1; i < rootDegree; i++) {
    const num3 = intervals2[0][0];
    const quality2 = intervals2[0][1];
    const newNum = parseInt(num3, 10) + 7;
    intervals2.push(`${newNum}${quality2}`);
    intervals2.shift();
  }
  const notes3 = tonic.empty ? [] : intervals2.map((i) => transpose3(tonic, i));
  typeName = type.aliases.indexOf(typeName) !== -1 ? typeName : type.aliases[0];
  const symbol = `${tonic.empty ? "" : tonic.pc}${typeName}${root.empty || rootDegree <= 1 ? "" : "/" + root.pc}`;
  const name3 = `${optionalTonic ? tonic.pc + " " : ""}${type.name}${rootDegree > 1 && optionalRoot ? " over " + root.pc : ""}`;
  return {
    ...type,
    name: name3,
    symbol,
    type: type.name,
    root: root.name,
    intervals: intervals2,
    rootDegree,
    tonic: tonic.name,
    notes: notes3
  };
}
function transpose4(chordName, interval4) {
  const [tonic, type] = tokenize2(chordName);
  if (!tonic) {
    return chordName;
  }
  return transpose3(tonic, interval4) + type;
}
function chordScales(name3) {
  const s = get5(name3);
  const isChordIncluded = isSupersetOf(s.chroma);
  return all3().filter((scale2) => isChordIncluded(scale2.chroma)).map((scale2) => scale2.name);
}
function extended(chordName) {
  const s = get5(chordName);
  const isSuperset = isSupersetOf(s.chroma);
  return all2().filter((chord2) => isSuperset(chord2.chroma)).map((chord2) => s.tonic + chord2.aliases[0]);
}
function reduced(chordName) {
  const s = get5(chordName);
  const isSubset = isSubsetOf(s.chroma);
  return all2().filter((chord2) => isSubset(chord2.chroma)).map((chord2) => s.tonic + chord2.aliases[0]);
}
function degrees(chordName) {
  const { intervals: intervals2, tonic } = get5(chordName);
  const transpose22 = tonicIntervalsTransposer2(intervals2, tonic);
  return (degree) => degree ? transpose22(degree > 0 ? degree - 1 : degree) : "";
}
function steps(chordName) {
  const { intervals: intervals2, tonic } = get5(chordName);
  return tonicIntervalsTransposer2(intervals2, tonic);
}
var NoChord, chord, chord_default;
var init_dist20 = __esm({
  "node_modules/@tonaljs/chord/dist/index.mjs"() {
    init_dist12();
    init_dist18();
    init_dist17();
    init_dist17();
    init_dist10();
    init_dist19();
    init_dist12();
    NoChord = {
      empty: true,
      name: "",
      symbol: "",
      root: "",
      rootDegree: 0,
      type: "",
      tonic: null,
      setNum: NaN,
      quality: "Unknown",
      chroma: "",
      normalized: "",
      aliases: [],
      notes: [],
      intervals: []
    };
    chord = deprecate("Chord.chord", "Chord.get", get5);
    chord_default = {
      getChord,
      get: get5,
      detect,
      chordScales,
      extended,
      reduced,
      tokenize: tokenize2,
      transpose: transpose4,
      degrees,
      steps,
      chord
    };
  }
});

// node_modules/@tonaljs/duration-value/dist/index.mjs
function names3() {
  return VALUES.reduce((names10, duration) => {
    duration.names.forEach((name3) => names10.push(name3));
    return names10;
  }, []);
}
function shorthands() {
  return VALUES.map((dur) => dur.shorthand);
}
function get6(name3) {
  const [_2, simple, dots] = REGEX7.exec(name3) || [];
  const base = VALUES.find((dur) => dur.shorthand === simple || dur.names.includes(simple));
  if (!base) return NoDuration;
  const fraction2 = calcDots(base.fraction, dots.length);
  const value2 = fraction2[0] / fraction2[1];
  return {
    ...base,
    name: name3,
    dots,
    value: value2,
    fraction: fraction2
  };
}
function add4(denominator, shorthand, names10) {
  VALUES.push({
    empty: false,
    dots: "",
    name: "",
    value: 1 / denominator,
    fraction: denominator < 1 ? [1 / denominator, 1] : [1, denominator],
    shorthand,
    names: names10
  });
}
function calcDots(fraction2, dots) {
  const pow = Math.pow(2, dots);
  let numerator = fraction2[0] * pow;
  let denominator = fraction2[1] * pow;
  const base = numerator;
  for (let i = 0; i < dots; i++) numerator += base / Math.pow(2, i + 1);
  while (numerator % 2 === 0 && denominator % 2 === 0) {
    numerator /= 2;
    denominator /= 2;
  }
  return [numerator, denominator];
}
var DATA, VALUES, NoDuration, REGEX7, value, fraction, duration_value_default;
var init_dist21 = __esm({
  "node_modules/@tonaljs/duration-value/dist/index.mjs"() {
    DATA = [
      [
        0.125,
        "dl",
        [
          "large",
          "duplex longa",
          "maxima",
          "octuple",
          "octuple whole"
        ]
      ],
      [
        0.25,
        "l",
        ["long", "longa"]
      ],
      [
        0.5,
        "d",
        [
          "double whole",
          "double",
          "breve"
        ]
      ],
      [
        1,
        "w",
        ["whole", "semibreve"]
      ],
      [
        2,
        "h",
        ["half", "minim"]
      ],
      [
        4,
        "q",
        ["quarter", "crotchet"]
      ],
      [
        8,
        "e",
        ["eighth", "quaver"]
      ],
      [
        16,
        "s",
        ["sixteenth", "semiquaver"]
      ],
      [
        32,
        "t",
        ["thirty-second", "demisemiquaver"]
      ],
      [
        64,
        "sf",
        ["sixty-fourth", "hemidemisemiquaver"]
      ],
      [
        128,
        "ht",
        ["hundred twenty-eighth"]
      ],
      [
        256,
        "th",
        ["two hundred fifty-sixth"]
      ]
    ];
    VALUES = [];
    DATA.forEach(([denominator, shorthand, names10]) => add4(denominator, shorthand, names10));
    NoDuration = {
      empty: true,
      name: "",
      value: 0,
      fraction: [0, 0],
      shorthand: "",
      dots: "",
      names: []
    };
    REGEX7 = /^([^.]+)(\.*)$/;
    value = (name3) => get6(name3).value;
    fraction = (name3) => get6(name3).fraction;
    duration_value_default = {
      names: names3,
      shorthands,
      get: get6,
      value,
      fraction
    };
  }
});

// node_modules/@tonaljs/interval/node_modules/@tonaljs/pitch-interval/dist/index.mjs
function tokenizeInterval3(str) {
  const m = REGEX8.exec(`${str}`);
  if (m === null) {
    return ["", ""];
  }
  return m[1] ? [m[1], m[2]] : [m[4], m[3]];
}
function interval3(src) {
  return typeof src === "string" ? cache6[src] || (cache6[src] = parse5(src)) : isPitch3(src) ? interval3(pitchName5(src)) : isNamedPitch3(src) ? interval3(src.name) : NoInterval3;
}
function parse5(str) {
  const tokens = tokenizeInterval3(str);
  if (tokens[0] === "") {
    return NoInterval3;
  }
  const num3 = +tokens[0];
  const q3 = tokens[1];
  const step = (Math.abs(num3) - 1) % 7;
  const t = TYPES3[step];
  if (t === "M" && q3 === "P") {
    return NoInterval3;
  }
  const type = t === "M" ? "majorable" : "perfectable";
  const name3 = "" + num3 + q3;
  const dir = num3 < 0 ? -1 : 1;
  const simple = num3 === 8 || num3 === -8 ? num3 : dir * (step + 1);
  const alt = qToAlt3(type, q3);
  const oct = Math.floor((Math.abs(num3) - 1) / 7);
  const semitones5 = dir * (SIZES4[step] + alt + 12 * oct);
  const chroma5 = (dir * (SIZES4[step] + alt) % 12 + 12) % 12;
  const coord = coordinates3({ step, alt, oct, dir });
  return {
    empty: false,
    name: name3,
    num: num3,
    q: q3,
    step,
    alt,
    dir,
    type,
    simple,
    semitones: semitones5,
    chroma: chroma5,
    coord,
    oct
  };
}
function coordToInterval3(coord, forceDescending) {
  const [f, o = 0] = coord;
  const isDescending = f * 7 + o * 12 < 0;
  const ivl = forceDescending || isDescending ? [-f, -o, -1] : [f, o, 1];
  return interval3(pitch4(ivl));
}
function qToAlt3(type, q3) {
  return q3 === "M" && type === "majorable" || q3 === "P" && type === "perfectable" ? 0 : q3 === "m" && type === "majorable" ? -1 : /^A+$/.test(q3) ? q3.length : /^d+$/.test(q3) ? -1 * (type === "perfectable" ? q3.length : q3.length + 1) : 0;
}
function pitchName5(props) {
  const { step, alt, oct = 0, dir } = props;
  if (!dir) {
    return "";
  }
  const calcNum = step + 1 + 7 * oct;
  const num3 = calcNum === 0 ? step + 1 : calcNum;
  const d = dir < 0 ? "-" : "";
  const type = TYPES3[step] === "M" ? "majorable" : "perfectable";
  const name3 = d + num3 + altToQ3(type, alt);
  return name3;
}
function altToQ3(type, alt) {
  if (alt === 0) {
    return type === "majorable" ? "M" : "P";
  } else if (alt === -1 && type === "majorable") {
    return "m";
  } else if (alt > 0) {
    return fillStr7("A", alt);
  } else {
    return fillStr7("d", type === "perfectable" ? alt : alt + 1);
  }
}
var fillStr7, NoInterval3, INTERVAL_TONAL_REGEX2, INTERVAL_SHORTHAND_REGEX2, REGEX8, cache6, SIZES4, TYPES3;
var init_dist22 = __esm({
  "node_modules/@tonaljs/interval/node_modules/@tonaljs/pitch-interval/dist/index.mjs"() {
    init_dist13();
    fillStr7 = (s, n) => Array(Math.abs(n) + 1).join(s);
    NoInterval3 = { empty: true, name: "", acc: "" };
    INTERVAL_TONAL_REGEX2 = "([-+]?\\d+)(d{1,4}|m|M|P|A{1,4})";
    INTERVAL_SHORTHAND_REGEX2 = "(AA|A|P|M|m|d|dd)([-+]?\\d+)";
    REGEX8 = new RegExp(
      "^" + INTERVAL_TONAL_REGEX2 + "|" + INTERVAL_SHORTHAND_REGEX2 + "$"
    );
    cache6 = {};
    SIZES4 = [0, 2, 4, 5, 7, 9, 11];
    TYPES3 = "PMMPPMM";
  }
});

// node_modules/@tonaljs/interval/dist/index.mjs
function names4() {
  return "1P 2M 3M 4P 5P 6m 7m".split(" ");
}
function simplify(name22) {
  const i = interval3(name22);
  return i.empty ? "" : i.simple + i.q;
}
function invert(name22) {
  const i = interval3(name22);
  if (i.empty) {
    return "";
  }
  const step = (7 - i.step) % 7;
  const alt = i.type === "perfectable" ? -i.alt : -(i.alt + 1);
  return interval3({ step, alt, oct: i.oct, dir: i.dir }).name;
}
function fromSemitones(semitones22) {
  const d = semitones22 < 0 ? -1 : 1;
  const n = Math.abs(semitones22);
  const c = n % 12;
  const o = Math.floor(n / 12);
  return d * (IN[c] + 7 * o) + IQ[c];
}
function transposeFifths(interval4, fifths) {
  const ivl = get7(interval4);
  if (ivl.empty)
    return "";
  const [nFifths, nOcts, dir] = ivl.coord;
  return coordToInterval3([nFifths + fifths, nOcts, dir]).name;
}
function combinator(fn) {
  return (a2, b) => {
    const coordA = interval3(a2).coord;
    const coordB = interval3(b).coord;
    if (coordA && coordB) {
      const coord = fn(coordA, coordB);
      return coordToInterval3(coord).name;
    }
  };
}
var get7, name, semitones, quality, num2, IN, IQ, distance4, add5, addTo, substract, interval_default;
var init_dist23 = __esm({
  "node_modules/@tonaljs/interval/dist/index.mjs"() {
    init_dist6();
    init_dist22();
    get7 = interval3;
    name = (name22) => interval3(name22).name;
    semitones = (name22) => interval3(name22).semitones;
    quality = (name22) => interval3(name22).q;
    num2 = (name22) => interval3(name22).num;
    IN = [1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 7];
    IQ = "P m M m M P d P m M m M".split(" ");
    distance4 = distance;
    add5 = combinator((a2, b) => [a2[0] + b[0], a2[1] + b[1]]);
    addTo = (interval4) => (other) => add5(interval4, other);
    substract = combinator((a2, b) => [a2[0] - b[0], a2[1] - b[1]]);
    interval_default = {
      names: names4,
      get: get7,
      name,
      num: num2,
      semitones,
      quality,
      fromSemitones,
      distance: distance4,
      invert,
      simplify,
      add: add5,
      addTo,
      substract,
      transposeFifths
    };
  }
});

// node_modules/@tonaljs/key/node_modules/@tonaljs/chord-type/dist/index.mjs
function get8(type) {
  return index4[type] || NoChordType3;
}
function all4() {
  return dictionary4.slice();
}
function add6(intervals2, aliases, fullName) {
  const quality2 = getQuality3(intervals2);
  const chord2 = {
    ...get(intervals2),
    name: fullName || "",
    quality: quality2,
    family: family2(intervals2),
    complexity: complexity2(intervals2),
    intervals: intervals2,
    aliases
  };
  dictionary4.push(chord2);
  if (chord2.name) index4[chord2.name] = chord2;
  index4[chord2.setNum] = chord2;
  index4[chord2.chroma] = chord2;
  chord2.aliases.forEach((alias) => addAlias4(chord2, alias));
}
function addAlias4(chord2, alias) {
  index4[alias] = chord2;
}
function getQuality3(intervals2) {
  const has2 = (interval4) => intervals2.indexOf(interval4) !== -1;
  return has2("5A") ? "Augmented" : has2("3M") ? "Major" : has2("5d") ? "Diminished" : has2("3m") ? "Minor" : "Unknown";
}
function family2(intervals2) {
  var _a, _b, _c;
  if (!Array.isArray(intervals2) || !intervals2.length) return "";
  const find = (...nums) => intervals2.find((ivl) => nums.includes(parseInt(ivl, 10)));
  const third = (_a = find(3, 10)) == null ? void 0 : _a.slice(-1);
  const fifth = (_b = find(5)) == null ? void 0 : _b.slice(-1);
  const seventh = (_c = find(7)) == null ? void 0 : _c.slice(-1);
  if (third === "M") return seventh === "m" ? "dominant" : fifth === "A" ? "augmented" : "major";
  if (third === "m") return fifth !== "d" ? "minor" : seventh === "m" ? "half-diminished" : "diminished";
  if (find(2, 4, 11)) return "suspended";
  if (seventh === "m") return "dominant";
  if (seventh === "M") return "major";
  if (fifth === "d") return "diminished";
  if (fifth === "A") return "augmented";
  return "power";
}
function complexity2(intervals2) {
  if (!Array.isArray(intervals2)) return 0;
  const ivls = intervals2.map((name3) => interval(name3)).filter((i) => !i.empty);
  return Math.max(0, new Set(ivls.map((i) => i.chroma)).size - 3) + 2 * outsideMajorScale2([...new Set(ivls.map((i) => i.coord[0]))]);
}
function outsideMajorScale2(fifths) {
  const inside = fifths.map((low) => fifths.filter((f) => f >= low && f <= low + 6).length);
  return fifths.length - Math.max(0, ...inside);
}
var CHORDS3, NoChordType3, dictionary4, index4;
var init_dist24 = __esm({
  "node_modules/@tonaljs/key/node_modules/@tonaljs/chord-type/dist/index.mjs"() {
    init_dist10();
    init_dist3();
    CHORDS3 = [
      [
        "1P 3M 5P",
        "major",
        "M ^  maj"
      ],
      [
        "1P 3M 5P 7M",
        "major seventh",
        "maj7 Δ ma7 M7 Maj7 ^7"
      ],
      [
        "1P 3M 5P 7M 9M",
        "major ninth",
        "maj9 Δ9 ^9"
      ],
      [
        "1P 3M 5P 7M 9M 11P",
        "major eleventh",
        "maj11 Maj11 M11 Δ11 ^11"
      ],
      [
        "1P 3M 5P 7M 9M 13M",
        "major thirteenth",
        "maj13 Maj13 ^13"
      ],
      [
        "1P 3M 5P 6M",
        "sixth",
        "6 add6 add13 M6"
      ],
      [
        "1P 3M 5P 6M 9M",
        "sixth added ninth",
        "6add9 6/9 69 M69"
      ],
      [
        "1P 3M 6m 7M",
        "major seventh flat sixth",
        "M7b6 ^7b6"
      ],
      [
        "1P 3M 5P 7M 11A",
        "major seventh sharp eleventh",
        "maj#4 Δ#4 Δ#11 M7#11 ^7#11 maj7#11 maj#11"
      ],
      [
        "1P 3M 5P 7M 9A",
        "major seventh sharp ninth",
        "maj7#9 M7#9 Δ#9 ^7#9"
      ],
      [
        "1P 3m 5P",
        "minor",
        "m min -"
      ],
      [
        "1P 3m 5P 7m",
        "minor seventh",
        "m7 min7 mi7 -7"
      ],
      [
        "1P 3m 5P 7M",
        "minor/major seventh",
        "mMaj7 m/ma7 m/maj7 mM7 m/M7 -Δ7 mΔ -^7 -maj7"
      ],
      [
        "1P 3m 5P 6M",
        "minor sixth",
        "m6 -6"
      ],
      [
        "1P 3m 5P 7m 9M",
        "minor ninth",
        "m9 -9"
      ],
      [
        "1P 3m 5P 7M 9M",
        "minor/major ninth",
        "mM9 mMaj9 -^9"
      ],
      [
        "1P 3m 5P 7m 9M 11P",
        "minor eleventh",
        "m11 -11"
      ],
      [
        "1P 3m 5P 7m 9M 13M",
        "minor thirteenth",
        "m13 -13"
      ],
      [
        "1P 3m 5P 7M 9M 11P",
        "minor/major eleventh",
        "mMaj11 mM11 -^11"
      ],
      [
        "1P 3m 5P 7M 9M 13M",
        "minor/major thirteenth",
        "mMaj13 mM13 -^13"
      ],
      [
        "1P 3m 5P 6m",
        "minor flat sixth",
        "mb6 -b6"
      ],
      [
        "1P 3m 5P 6m 7m",
        "minor seventh flat sixth",
        "m7b6 -7b6"
      ],
      [
        "1P 3m 5P 6m 7m 9M",
        "minor ninth flat sixth",
        "m9b6 -9b6"
      ],
      [
        "1P 3m 5d",
        "diminished",
        "dim ° o"
      ],
      [
        "1P 3m 5d 7d",
        "diminished seventh",
        "dim7 °7 o7"
      ],
      [
        "1P 3m 5d 7m",
        "half-diminished",
        "m7b5 ø -7b5 h7 h"
      ],
      [
        "1P 3M 5P 7m",
        "dominant seventh",
        "7 dom"
      ],
      [
        "1P 3M 5P 7m 9M",
        "dominant ninth",
        "9"
      ],
      [
        "1P 3M 5P 7m 9M 13M",
        "dominant thirteenth",
        "13"
      ],
      [
        "1P 3M 5P 7m 11A",
        "lydian dominant seventh",
        "7#11 7#4"
      ],
      [
        "1P 3M 5P 7m 9m",
        "dominant flat ninth",
        "7b9"
      ],
      [
        "1P 3M 5P 7m 9A",
        "dominant sharp ninth",
        "7#9"
      ],
      [
        "1P 3M 7m 9m",
        "altered",
        "alt7"
      ],
      [
        "1P 4P 5P",
        "suspended fourth",
        "sus4 sus"
      ],
      [
        "1P 2M 5P",
        "suspended second",
        "sus2"
      ],
      [
        "1P 4P 5P 7m",
        "suspended fourth seventh",
        "7sus4 7sus"
      ],
      [
        "1P 5P 7m 9M 11P",
        "eleventh",
        "11"
      ],
      [
        "1P 4P 5P 7m 9m",
        "suspended fourth flat ninth",
        "7b9sus4 b9sus phryg 7b9sus 7susb9"
      ],
      [
        "1P 5P",
        "fifth",
        "5"
      ],
      [
        "1P 3M 5A",
        "augmented",
        "aug + +5 ^#5"
      ],
      [
        "1P 3m 5A",
        "minor augmented",
        "m#5 -#5 m+"
      ],
      [
        "1P 3M 5A 7M",
        "augmented seventh",
        "maj7#5 maj7+5 +maj7 ^7#5"
      ],
      [
        "1P 3M 5P 7M 9M 11A",
        "major sharp eleventh (lydian)",
        "maj9#11 Δ9#11 ^9#11"
      ],
      [
        "1P 2M 4P 5P",
        "",
        "sus24 sus4add9"
      ],
      [
        "1P 3M 5A 7M 9M",
        "",
        "maj9#5 Maj9#5"
      ],
      [
        "1P 3M 5A 7m",
        "seventh augmented fifth",
        "7#5 +7 7+ 7aug aug7"
      ],
      [
        "1P 3M 5A 7m 9A",
        "",
        "7#5#9 7#9#5 7alt"
      ],
      [
        "1P 3M 5A 7m 9M",
        "",
        "9#5 9+"
      ],
      [
        "1P 3M 5A 7m 9M 11A",
        "",
        "9#5#11"
      ],
      [
        "1P 3M 5A 7m 9m",
        "",
        "7#5b9 7b9#5"
      ],
      [
        "1P 3M 5A 7m 9m 11A",
        "",
        "7#5b9#11"
      ],
      [
        "1P 3M 5A 9A",
        "",
        "+add#9"
      ],
      [
        "1P 3M 5A 9M",
        "",
        "M#5add9 +add9"
      ],
      [
        "1P 3M 5P 6M 11A",
        "",
        "M6#11 6#11"
      ],
      [
        "1P 3M 5P 6M 7M 9M",
        "",
        "M7add13"
      ],
      [
        "1P 3M 5P 6M 9M 11A",
        "",
        "69#11"
      ],
      [
        "1P 3m 5P 6M 9M",
        "",
        "m69 -69"
      ],
      [
        "1P 3M 5P 6m 7m",
        "",
        "7b6"
      ],
      [
        "1P 3M 5P 7M 9A 11A",
        "",
        "maj7#9#11"
      ],
      [
        "1P 3M 5P 7M 9M 11A 13M",
        "",
        "M13#11 maj13#11 M13+4 M13#4 ^13#11"
      ],
      [
        "1P 3M 5P 7M 9m",
        "",
        "M7b9"
      ],
      [
        "1P 3M 5P 7m 11A 13m",
        "",
        "7#11b13"
      ],
      [
        "1P 3M 5P 7m 13M",
        "",
        "7add6 67 7add13"
      ],
      [
        "1P 3M 5P 7m 9A 11A",
        "",
        "7#9#11"
      ],
      [
        "1P 3M 5P 7m 9A 11A 13M",
        "",
        "13#9#11"
      ],
      [
        "1P 3M 5P 7m 9A 11A 13m",
        "",
        "7#9#11b13"
      ],
      [
        "1P 3M 5P 7m 9A 13M",
        "",
        "13#9"
      ],
      [
        "1P 3M 5P 7m 9A 13m",
        "",
        "7#9b13"
      ],
      [
        "1P 3M 5P 7m 9M 11A",
        "",
        "9#11 9+4 9#4"
      ],
      [
        "1P 3M 5P 7m 9M 11A 13M",
        "",
        "13#11 13+4 13#4"
      ],
      [
        "1P 3M 5P 7m 9M 11A 13m",
        "",
        "9#11b13"
      ],
      [
        "1P 3M 5P 7m 9m 11A",
        "",
        "7b9#11"
      ],
      [
        "1P 3M 5P 7m 9m 11A 13M",
        "",
        "13b9#11"
      ],
      [
        "1P 3M 5P 7m 9m 11A 13m",
        "",
        "7b9b13#11 7b9#11b13"
      ],
      [
        "1P 3M 5P 7m 9m 13M",
        "",
        "13b9"
      ],
      [
        "1P 3M 5P 7m 9m 13m",
        "",
        "7b9b13"
      ],
      [
        "1P 3M 5P 7m 9m 9A",
        "",
        "7b9#9"
      ],
      [
        "1P 3M 5P 9M",
        "",
        "Madd9 2 add9 add2"
      ],
      [
        "1P 3M 4P 5P",
        "",
        "Madd4 add4"
      ],
      [
        "1P 3M 4P 5P 7m",
        "",
        "7susadd3 7sus4add3"
      ],
      [
        "1P 3M 5P 9m",
        "",
        "Maddb9"
      ],
      [
        "1P 3M 5d",
        "",
        "Mb5"
      ],
      [
        "1P 3M 5d 6M 7m 9M",
        "",
        "13b5"
      ],
      [
        "1P 3M 5d 7M",
        "",
        "M7b5 maj7b5 ^7b5"
      ],
      [
        "1P 3M 5d 7M 9M",
        "",
        "M9b5"
      ],
      [
        "1P 3M 5d 7m",
        "",
        "7b5"
      ],
      [
        "1P 3M 5d 7m 9M",
        "",
        "9b5"
      ],
      [
        "1P 3M 7m",
        "",
        "7no5"
      ],
      [
        "1P 3M 7m 13m",
        "",
        "7b13"
      ],
      [
        "1P 3M 7m 9M",
        "",
        "9no5"
      ],
      [
        "1P 3M 7m 9M 13M",
        "",
        "13no5"
      ],
      [
        "1P 3M 7m 9M 13m",
        "",
        "9b13"
      ],
      [
        "1P 3m 4P 5P",
        "",
        "madd4 -add4"
      ],
      [
        "1P 3m 5P 6m 7M",
        "",
        "mMaj7b6"
      ],
      [
        "1P 3m 5P 6m 7M 9M",
        "",
        "mMaj9b6"
      ],
      [
        "1P 3m 5P 7m 11P",
        "",
        "m7add11 m7add4"
      ],
      [
        "1P 3m 5P 9M",
        "",
        "madd9 madd2 -add9 -add2"
      ],
      [
        "1P 3m 5d 6M 7M",
        "",
        "o7M7"
      ],
      [
        "1P 3m 5d 7M",
        "",
        "oM7 o^7"
      ],
      [
        "1P 3m 6m 7M",
        "",
        "mb6M7"
      ],
      [
        "1P 3m 6m 7m",
        "",
        "m7#5"
      ],
      [
        "1P 3m 6m 7m 9M",
        "",
        "m9#5"
      ],
      [
        "1P 3m 5A 7m 9M 11P",
        "",
        "m11A"
      ],
      [
        "1P 3m 6m 9m",
        "",
        "mb6b9"
      ],
      [
        "1P 3m 5d 7m 9M",
        "",
        "m9b5 h9 ø9"
      ],
      [
        "1P 4P 5A 7M",
        "",
        "M7#5sus4"
      ],
      [
        "1P 4P 5A 7M 9M",
        "",
        "M9#5sus4"
      ],
      [
        "1P 4P 5A 7m",
        "",
        "7#5sus4"
      ],
      [
        "1P 4P 5P 7M",
        "",
        "M7sus4"
      ],
      [
        "1P 4P 5P 7M 9M",
        "",
        "M9sus4"
      ],
      [
        "1P 4P 5P 7m 9M",
        "",
        "9sus4 9sus"
      ],
      [
        "1P 4P 5P 7m 9M 13M",
        "",
        "13sus4 13sus"
      ],
      [
        "1P 4P 5P 7m 9m 13m",
        "",
        "7sus4b9b13 7b9b13sus4 7susb9b13"
      ],
      [
        "1P 4P 7m 10m",
        "",
        "quartal 4"
      ],
      [
        "1P 5P 7m 9m 11P",
        "",
        "11b9"
      ]
    ];
    NoChordType3 = {
      ...EmptyPcset,
      name: "",
      quality: "Unknown",
      family: "",
      complexity: 0,
      intervals: [],
      aliases: []
    };
    dictionary4 = [];
    index4 = /* @__PURE__ */ Object.create(null);
    CHORDS3.forEach(([ivls, fullName, names10]) => add6(ivls.split(" "), names10.split(" "), fullName));
    dictionary4.sort((a2, b) => a2.setNum - b.setNum);
  }
});

// node_modules/@tonaljs/key/node_modules/@tonaljs/pitch/dist/index.mjs
var FIFTHS5, STEPS_TO_OCTS5;
var init_dist25 = __esm({
  "node_modules/@tonaljs/key/node_modules/@tonaljs/pitch/dist/index.mjs"() {
    FIFTHS5 = [
      0,
      2,
      4,
      -1,
      1,
      3,
      5
    ];
    STEPS_TO_OCTS5 = FIFTHS5.map((fifths) => Math.floor(fifths * 7 / 12));
  }
});

// node_modules/@tonaljs/key/node_modules/@tonaljs/interval/dist/index.mjs
function combinator2(fn) {
  return (a2, b) => {
    const coordA = interval(a2).coord;
    const coordB = interval(b).coord;
    if (coordA && coordB) {
      const coord = fn(coordA, coordB);
      return coordToInterval(coord).name;
    }
  };
}
var get9, semitones2, IQ2, add7, subtract;
var init_dist26 = __esm({
  "node_modules/@tonaljs/key/node_modules/@tonaljs/interval/dist/index.mjs"() {
    init_dist25();
    init_dist6();
    init_dist3();
    get9 = interval;
    semitones2 = (name3) => interval(name3).semitones;
    IQ2 = "P m M m M P d P m M m M".split(" ");
    add7 = combinator2((a2, b) => [a2[0] + b[0], a2[1] + b[1]]);
    subtract = combinator2((a2, b) => [a2[0] - b[0], a2[1] - b[1]]);
  }
});

// node_modules/@tonaljs/key/node_modules/@tonaljs/chord/dist/index.mjs
function composeChordType(symbol) {
  const dim = DIMINISHED_EXTENSION.exec(symbol);
  if (dim) {
    const rest = symbol.slice(dim[0].length);
    const changes = rest ? parseChanges(rest) : [];
    const dim7 = get8("dim7").intervals;
    return changes && compose([...dim7, ...EXTENSIONS[dim[2]]], changes);
  }
  for (let cut = symbol.length - 1; cut >= 0; cut--) {
    const rest = symbol.slice(cut);
    if (cut === 0 && !/^(\(|add|no)/.test(rest)) continue;
    const base = get8(symbol.slice(0, cut));
    if (base.empty) continue;
    const changes = parseChanges(rest);
    const composed = changes && compose(base.intervals, changes);
    if (composed) return composed;
  }
}
function compose(base, changes) {
  let intervals2 = base;
  for (const change of changes) {
    intervals2 = change(intervals2);
    if (!intervals2) return void 0;
  }
  return new Set(intervals2).size === intervals2.length ? chordTypeOf(sortIntervals(intervals2)) : void 0;
}
function parseChanges(src) {
  const changes = [];
  let rest = src;
  let inParens = false;
  while (rest.length) if (inParens && /^[,\s]/.test(rest)) rest = rest.slice(1);
  else if (!inParens && /^\s*\(/.test(rest)) {
    rest = rest.replace(/^\s*\(/, "");
    inParens = true;
    if (rest[0] === ")") return void 0;
  } else if (inParens && rest[0] === ")") {
    rest = rest.slice(1);
    inParens = false;
  } else {
    const m = TOKEN.exec(rest);
    const change = m && changeOf(m[1] === "add", m[2], inParens);
    if (!m || !change) return void 0;
    changes.push(change);
    rest = rest.slice(m[0].length);
  }
  return inParens || !changes.length ? void 0 : changes;
}
function changeOf(add13, token, inParens) {
  if (token === "no3") return without(["3m", "3M"]);
  if (token === "no5") return without([
    "5P",
    "5d",
    "5A"
  ]);
  if (token.startsWith("sus")) {
    const sus = token === "sus2" ? "2M" : "4P";
    return add13 ? void 0 : (ivls) => [...without(["3m", "3M"])(ivls), sus];
  }
  if (MAJOR_SEVENTH.includes(token)) {
    if (add13) return void 0;
    return (ivls) => !inParens && ivls.some((ivl) => SEVENTHS.includes(ivl)) ? void 0 : [...without(["7m", "7d"])(ivls), "7M"];
  }
  const interval4 = TONES[token];
  if (!interval4) return void 0;
  const natural = /^\d/.test(token);
  if (add13 ? FIFTHS6.includes(interval4) : natural && !BARE.includes(token)) return;
  if (!add13 && natural && !inParens) return void 0;
  return natural ? withInterval(interval4) : altered(interval4);
}
function without(remove) {
  return (ivls) => ivls.filter((ivl) => !remove.includes(ivl));
}
function withInterval(interval4) {
  return (ivls) => ivls.includes(interval4) ? ivls : [...ivls, interval4];
}
function altered(interval4) {
  const num3 = interval4.slice(0, -1);
  const natural = num3 + ([
    "4",
    "5",
    "11"
  ].includes(num3) ? "P" : "M");
  return (ivls) => withInterval(interval4)(without([natural])(ivls));
}
function sortIntervals(intervals2) {
  return intervals2.map((ivl, i) => [
    semitones2(ivl),
    i,
    ivl
  ]).sort((a2, b) => a2[0] - b[0] || a2[1] - b[1]).map(([, , ivl]) => ivl);
}
function chordTypeOf(intervals2) {
  const same = (other) => other.length === intervals2.length && other.every((ivl) => intervals2.includes(ivl));
  const listed = all4().find((type) => same(type.intervals));
  if (listed) return listed;
  return {
    ...get(intervals2),
    name: "",
    quality: qualityOf(intervals2),
    family: family2(intervals2),
    complexity: complexity2(intervals2),
    intervals: intervals2,
    aliases: []
  };
}
function qualityOf(intervals2) {
  return intervals2.includes("5A") ? "Augmented" : intervals2.includes("3M") ? "Major" : intervals2.includes("5d") ? "Diminished" : intervals2.includes("3m") ? "Minor" : "Unknown";
}
function degreeNumber(num3) {
  return num3 === 9 || num3 === 11 || num3 === 13 ? num3 : (num3 - 1) % 7 + 1;
}
function intervalToDegree(ivl) {
  const i = get9(ivl);
  if (i.empty || i.dir < 0) return "";
  return (i.alt < 0 ? "b".repeat(-i.alt) : "#".repeat(i.alt)) + degreeNumber(i.num);
}
function rooted(chordName) {
  const chord2 = get10(chordName);
  return chord2.empty || !chord2.tonic ? void 0 : chord2;
}
function tritoneSubstitute(chordName) {
  const chord2 = rooted(chordName);
  if (!chord2 || !isDominant(chordName)) return "";
  const flat = transpose(chord2.tonic, "5d");
  const sharp = transpose(chord2.tonic, "4A");
  return transpose5(chordName, accidentals(sharp) < accidentals(flat) ? "4A" : "5d");
}
function tokenize3(name3) {
  if (typeof name3 !== "string") return [
    "",
    "",
    ""
  ];
  const [letter, acc, oct, type] = tokenizeNote(name3);
  if (letter === "") return tokenizeBass("", name3);
  else if (letter === "A" && type === "ug") return tokenizeBass("", "aug");
  else return tokenizeBass(letter + acc, oct + type);
}
function tokenizeBass(note3, chord2) {
  const split = chord2.split("/");
  if (split.length === 1) return [
    note3,
    split[0],
    ""
  ];
  const [letter, acc, oct, type] = tokenizeNote(split[1]);
  if (letter !== "" && oct === "" && type === "") return [
    note3,
    split[0],
    letter + acc
  ];
  else return [
    note3,
    chord2,
    ""
  ];
}
function get10(src) {
  if (Array.isArray(src)) return getChord2(src[1] || "", src[0], src[2]);
  else if (typeof src !== "string" || src === "") return NoChord2;
  else {
    const [tonic, type, bass] = tokenize3(src);
    const chord2 = getChord2(type, tonic, bass);
    return chord2.empty ? getChord2(src) : chord2;
  }
}
function getChord2(typeName, optionalTonic, optionalBass) {
  if (typeof typeName !== "string") return NoChord2;
  if (!optionalTonic && !optionalBass && isNoChord(typeName)) return NoChordSymbol;
  let listed = get8(typeName);
  let composed = listed.empty ? composeChordType(typeName) : void 0;
  const compact3 = typeName.replace(/\s+/g, "");
  if (listed.empty && !composed && compact3 !== typeName) {
    typeName = compact3;
    listed = get8(typeName);
    composed = listed.empty ? composeChordType(typeName) : void 0;
  }
  const type = composed || listed;
  const tonic = note(optionalTonic || "");
  const bass = note(optionalBass || "");
  if (type.empty || optionalTonic && tonic.empty || optionalBass && bass.empty) return NoChord2;
  const bassInterval = distance(tonic.pc, bass.pc);
  const bassIndex = type.intervals.indexOf(bassInterval);
  const hasRoot = bassIndex >= 0;
  const root = hasRoot ? bass : note("");
  const rootDegree = bassIndex === -1 ? NaN : bassIndex + 1;
  const hasBass = bass.pc && bass.pc !== tonic.pc;
  const intervals2 = Array.from(type.intervals);
  if (hasRoot) for (let i = 1; i < rootDegree; i++) {
    const num3 = intervals2[0][0];
    const quality2 = intervals2[0][1];
    const newNum = parseInt(num3, 10) + 7;
    intervals2.push(`${newNum}${quality2}`);
    intervals2.shift();
  }
  else if (hasBass) {
    const ivl = subtract(distance(tonic.pc, bass.pc), "8P");
    if (ivl) intervals2.unshift(ivl);
  }
  const notes3 = tonic.empty ? [] : intervals2.map((i) => transpose(tonic.pc, i));
  typeName = composed || type.aliases.indexOf(typeName) !== -1 ? typeName : type.aliases[0];
  const symbol = `${tonic.empty ? "" : tonic.pc}${typeName}${hasRoot && rootDegree > 1 ? "/" + root.pc : hasBass ? "/" + bass.pc : ""}`;
  const tonicName = optionalTonic ? tonic.pc : "";
  const name3 = `${type.name ? `${tonicName ? tonicName + " " : ""}${type.name}` : tonicName + typeName}${hasRoot && rootDegree > 1 ? " over " + root.pc : hasBass ? " over " + bass.pc : ""}`;
  return {
    ...type,
    name: name3,
    symbol,
    tonic: tonic.pc,
    type: type.name,
    root: root.pc,
    bass: hasBass ? bass.pc : "",
    intervals: intervals2,
    rootDegree,
    notes: notes3
  };
}
function transpose5(chordName, interval4) {
  const [tonic, type, bass] = tokenize3(chordName);
  if (!tonic) return chordName;
  const tr2 = transpose(bass, interval4);
  const slash = tr2 ? "/" + tr2 : "";
  return transpose(tonic, interval4) + type + slash;
}
function typeIntervals(chord2) {
  const ivls = chord2.intervals;
  if (chord2.rootDegree > 1) {
    const moved = ivls.length - (chord2.rootDegree - 1);
    return [...ivls.slice(moved).map((ivl) => {
      const [, num3, quality2] = /^(\d+)(.*)$/.exec(ivl) || [];
      return `${+num3 - 7}${quality2}`;
    }), ...ivls.slice(0, moved)];
  }
  return chord2.bass ? ivls.slice(1) : ivls;
}
function formula(chordName) {
  const chord2 = get10(chordName);
  return chord2.empty ? [] : typeIntervals(chord2).map(intervalToDegree);
}
var SEVENTHS, TONES, FIFTHS6, BARE, MAJOR_SEVENTH, DIMINISHED_EXTENSION, EXTENSIONS, TOKEN, CONTAINED_TYPES, accidentals, has, isDominant, NoChord2, NoChordSymbol, isNoChord;
var init_dist27 = __esm({
  "node_modules/@tonaljs/key/node_modules/@tonaljs/chord/dist/index.mjs"() {
    init_dist12();
    init_dist24();
    init_dist26();
    init_dist10();
    init_dist6();
    init_dist5();
    init_dist19();
    SEVENTHS = [
      "7m",
      "7M",
      "7d"
    ];
    TONES = {
      "2": "9M",
      "4": "4P",
      "6": "6M",
      b6: "6m",
      "9": "9M",
      b9: "9m",
      "#9": "9A",
      "+9": "9A",
      "11": "11P",
      "#11": "11A",
      "+11": "11A",
      "#4": "11A",
      "+4": "11A",
      "13": "13M",
      b13: "13m",
      b5: "5d",
      "#5": "5A",
      "+5": "5A"
    };
    FIFTHS6 = ["5d", "5A"];
    BARE = [
      "6",
      "9",
      "11",
      "13"
    ];
    MAJOR_SEVENTH = [
      "maj7",
      "Maj7",
      "ma7",
      "M7",
      "Δ7",
      "^7"
    ];
    DIMINISHED_EXTENSION = /^(dim|o|°)(9|11)(?!\d)/;
    EXTENSIONS = {
      "9": ["9M"],
      "11": ["9M", "11P"]
    };
    TOKEN = /^(add)?([b#+]?\d+|no[35]|sus[24]?|maj7|Maj7|ma7|M7|Δ7|\^7)/;
    CONTAINED_TYPES = [
      "M",
      "m",
      "dim",
      "aug",
      "maj7",
      "7",
      "m7",
      "m7b5",
      "dim7",
      "mMaj7",
      "6",
      "m6"
    ].map((name3) => ({
      name: name3,
      symbol: name3 === "M" ? "" : name3,
      intervals: get8(name3).intervals
    }));
    accidentals = (pc) => pc.length - 1;
    has = (chordName, ...degrees3) => {
      const f = formula(chordName);
      return degrees3.every((d) => f.includes(d));
    };
    isDominant = (chordName) => has(chordName, "3", "b7");
    NoChord2 = {
      empty: true,
      name: "",
      symbol: "",
      root: "",
      bass: "",
      rootDegree: 0,
      type: "",
      tonic: null,
      setNum: NaN,
      quality: "Unknown",
      family: "",
      complexity: 0,
      chroma: "",
      normalized: "",
      aliases: [],
      notes: [],
      intervals: []
    };
    NoChordSymbol = {
      ...NoChord2,
      empty: false,
      name: "no chord",
      symbol: "N.C.",
      type: "no chord",
      aliases: ["N.C.", "NC"]
    };
    isNoChord = (name3) => /^N\.?C\.?$/i.test(name3);
  }
});

// node_modules/@tonaljs/midi/dist/index.mjs
function isMidi(arg) {
  const n = typeof arg === "string" && arg.trim() !== "" ? +arg : typeof arg === "number" ? arg : NaN;
  return n >= 0 && n <= 127;
}
function toMidi(note$1) {
  if (isMidi(note$1)) return +note$1;
  const n = note(note$1);
  return n.empty ? null : n.midi;
}
function midiToFreq(midi3, tuning = 440) {
  return Math.pow(2, (midi3 - 69) / 12) * tuning;
}
function freqToMidi(freq2) {
  const v = 12 * (Math.log(freq2) - L440) / L2 + 69;
  return Math.round(v * 100) / 100;
}
function midiToNoteName(midi3, options = {}) {
  if (isNaN(midi3) || midi3 === -Infinity || midi3 === Infinity) return "";
  midi3 = Math.round(midi3);
  const pc = (options.sharps === true ? SHARPS : FLATS)[(midi3 % 12 + 12) % 12];
  if (options.pitchClass) return pc;
  return pc + (Math.floor(midi3 / 12) - 1);
}
function chroma3(midi3) {
  return (midi3 % 12 + 12) % 12;
}
function pcsetFromChroma(chroma5) {
  return chroma5.split("").reduce((pcset3, val, index8) => {
    if (index8 < 12 && val === "1") pcset3.push(index8);
    return pcset3;
  }, []);
}
function pcsetFromMidi(midi3) {
  return midi3.filter((n) => Number.isFinite(n)).map((n) => chroma3(Math.round(n))).sort((a2, b) => a2 - b).filter((n, i, a2) => i === 0 || n !== a2[i - 1]);
}
function pcset2(notes3) {
  return Array.isArray(notes3) ? pcsetFromMidi(notes3) : typeof notes3 === "string" ? pcsetFromChroma(notes3) : [];
}
function pcsetNearest(notes3) {
  const set = pcset2(notes3);
  return (midi3) => {
    if (!isFinite(midi3)) return void 0;
    let nearest3;
    for (const pc of set) {
      const note3 = pc + 12 * Math.round((midi3 - pc) / 12);
      if (nearest3 === void 0 || Math.abs(note3 - midi3) < Math.abs(nearest3 - midi3) || Math.abs(note3 - midi3) === Math.abs(nearest3 - midi3) && note3 > nearest3) nearest3 = note3;
    }
    return nearest3;
  };
}
function pcsetSteps(notes3, tonic) {
  const set = pcset2(notes3);
  const len = set.length;
  return (step) => {
    const index8 = step < 0 ? (len - -step % len) % len : step % len;
    const octaves = Math.floor(step / len);
    return set[index8] + octaves * 12 + tonic;
  };
}
function pcsetDegrees(notes3, tonic) {
  const steps3 = pcsetSteps(notes3, tonic);
  return (degree) => {
    if (degree === 0) return void 0;
    return steps3(degree > 0 ? degree - 1 : degree);
  };
}
var L2, L440, SHARPS, FLATS, midi_default;
var init_dist28 = __esm({
  "node_modules/@tonaljs/midi/dist/index.mjs"() {
    init_dist5();
    L2 = Math.log(2);
    L440 = Math.log(440);
    SHARPS = "C C# D D# E F F# G G# A A# B".split(" ");
    FLATS = "C Db D Eb E F Gb G Ab A Bb B".split(" ");
    midi_default = {
      chroma: chroma3,
      freqToMidi,
      isMidi,
      midiToFreq,
      midiToNoteName,
      pcsetNearest,
      pcset: pcset2,
      pcsetDegrees,
      pcsetSteps,
      toMidi
    };
  }
});

// node_modules/@tonaljs/note/dist/index.mjs
function names5(array) {
  if (array === void 0) return NAMES.slice();
  else if (!Array.isArray(array)) return [];
  else return onlyNotes(array).map(toName);
}
function fromMidi(midi3) {
  return midiToNoteName(midi3);
}
function fromFreq(freq2) {
  return midiToNoteName(freqToMidi(freq2));
}
function fromFreqSharps(freq2) {
  return midiToNoteName(freqToMidi(freq2), { sharps: true });
}
function fromMidiSharps(midi3) {
  return midiToNoteName(midi3, { sharps: true });
}
function transposeFifths2(noteName, fifths) {
  return transpose6(noteName, [fifths, 0]);
}
function transposeOctaves(noteName, octaves) {
  return transpose6(noteName, [0, octaves]);
}
function fold(notes3, range3, options) {
  if (!Array.isArray(notes3) || notes3.length === 0) return [];
  if (!Array.isArray(range3) || range3.length !== 2) return [];
  const [low, high] = range3.map(note);
  const list = notes3.map(note);
  const hasOctave = (n) => !n.empty && n.oct !== void 0;
  if (!hasOctave(low) || !hasOctave(high) || low.height > high.height) return [];
  if (list.some((n) => n.empty)) return [];
  const move = (n, octaves2) => octaves2 === 0 ? n.name : transposeOctaves(n.name, octaves2);
  const foldNote = (n) => {
    const [from2, to2] = octavesInto(low.height, high.height, n.height, n.height);
    if (from2 <= to2) return move(n, fewest(from2, to2));
    const below = low.height - (n.height + 12 * (from2 - 1));
    const above = n.height + 12 * from2 - high.height;
    return move(n, above <= below ? from2 : from2 - 1);
  };
  const foldPitchClass = (n) => foldNote(note(n.pc + low.oct));
  if ((options == null ? void 0 : options.each) === true) return list.map((n) => hasOctave(n) ? foldNote(n) : foldPitchClass(n));
  const heights = list.filter(hasOctave).map((n) => n.height);
  const [from, to] = heights.length ? octavesInto(low.height, high.height, Math.min(...heights), Math.max(...heights)) : [0, 0];
  const octaves = from <= to ? fewest(from, to) : from;
  return list.map((n) => hasOctave(n) ? move(n, octaves) : foldPitchClass(n));
}
function nearest(noteName, reference, options = {}) {
  const n = note(noteName);
  const ref = note(reference);
  const direction = options.direction ?? "nearest";
  if (n.empty || ref.empty || ref.oct === void 0) return "";
  if (![
    "nearest",
    "up",
    "down"
  ].includes(direction)) return "";
  let low = -Infinity;
  let high = Infinity;
  let octaves = [ref.oct - 2, ref.oct + 2];
  if (options.range !== void 0) {
    const range3 = options.range;
    if (!Array.isArray(range3) || range3.length !== 2) return "";
    const [l, h] = range3.map(note);
    if (l.empty || h.empty || l.oct === void 0 || h.oct === void 0) return "";
    if (l.height > h.height) return "";
    low = l.height;
    high = h.height;
    octaves = [Math.min(ref.oct, l.oct) - 2, Math.max(ref.oct, h.oct) + 2];
  }
  const candidates = [];
  for (let oct = octaves[0]; oct <= octaves[1]; oct++) {
    const c = note(n.pc + oct);
    if (c.height >= low && c.height <= high) candidates.push(c);
  }
  const dist = (c) => c.height - ref.height;
  const above = candidates.filter((c) => dist(c) > 0);
  const below = candidates.filter((c) => dist(c) < 0);
  const chosen = direction === "up" && above.length ? above[0] : direction === "down" && below.length ? below[below.length - 1] : candidates.reduce((best, c) => {
    if (!best) return c;
    const d = Math.abs(dist(c));
    const b = Math.abs(dist(best));
    return d < b || d === b && dist(c) > 0 ? c : best;
  }, void 0);
  return chosen ? chosen.name : "";
}
function sortedNames(notes3, comparator) {
  comparator = typeof comparator === "function" ? comparator : ascending;
  return onlyNotes(notes3).sort(comparator).map(toName);
}
function sortedUniqNames(notes3) {
  return Array.from(new Set(sortedNames(notes3, ascending)));
}
function enharmonic(noteName, destName) {
  const src = get11(noteName);
  if (src.empty) return "";
  const dest = get11(destName || midiToNoteName(src.midi || src.chroma, {
    sharps: src.alt < 0,
    pitchClass: true
  }));
  if (dest.empty || dest.chroma !== src.chroma) return "";
  if (src.oct === void 0) return dest.pc;
  const srcChroma = src.chroma - src.alt;
  const destChroma = dest.chroma - dest.alt;
  const destOctOffset = srcChroma > 11 || destChroma < 0 ? -1 : srcChroma < 0 || destChroma > 11 ? 1 : 0;
  const destOct = src.oct + destOctOffset;
  return dest.pc + destOct;
}
var NAMES, toName, onlyNotes, get11, name2, pitchClass, accidentals2, octave, midi2, freq, chroma4, distance5, transpose6, tr, transposeBy, trBy, transposeFrom, trFrom, trFifths, octavesInto, fewest, heightOf, ascending, descending, simplify2, note_default;
var init_dist29 = __esm({
  "node_modules/@tonaljs/note/dist/index.mjs"() {
    init_dist28();
    init_dist6();
    init_dist5();
    NAMES = [
      "C",
      "D",
      "E",
      "F",
      "G",
      "A",
      "B"
    ];
    toName = (n) => n.name;
    onlyNotes = (array) => (Array.isArray(array) ? array : []).map(note).filter((n) => !n.empty);
    get11 = note;
    name2 = (note3) => get11(note3).name;
    pitchClass = (note3) => get11(note3).pc;
    accidentals2 = (note3) => get11(note3).acc;
    octave = (note3) => get11(note3).oct;
    midi2 = (note3) => get11(note3).midi;
    freq = (note3) => get11(note3).freq;
    chroma4 = (note3) => get11(note3).chroma;
    distance5 = distance;
    transpose6 = transpose;
    tr = transpose;
    transposeBy = (interval4) => (note3) => transpose6(note3, interval4);
    trBy = transposeBy;
    transposeFrom = (note3) => (interval4) => transpose6(note3, interval4);
    trFrom = transposeFrom;
    trFifths = transposeFifths2;
    octavesInto = (low, high, lowest, highest) => [Math.ceil((low - lowest) / 12), Math.floor((high - highest) / 12)];
    fewest = (from, to) => from > 0 ? from : to < 0 ? to : 0;
    heightOf = (n) => n && typeof n.height === "number" ? n.height : NaN;
    ascending = (a2, b) => heightOf(a2) - heightOf(b) || 0;
    descending = (a2, b) => heightOf(b) - heightOf(a2) || 0;
    simplify2 = (noteName) => {
      const note3 = get11(noteName);
      if (note3.empty) return "";
      const hasOctave = note3.oct !== void 0;
      return midiToNoteName(hasOctave ? note3.height : note3.chroma, {
        sharps: note3.alt > 0,
        pitchClass: !hasOctave
      });
    };
    note_default = {
      names: names5,
      get: get11,
      name: name2,
      pitchClass,
      accidentals: accidentals2,
      octave,
      midi: midi2,
      ascending,
      descending,
      distance: distance5,
      sortedNames,
      sortedUniqNames,
      fromMidi,
      fromMidiSharps,
      freq,
      fromFreq,
      fromFreqSharps,
      chroma: chroma4,
      transpose: transpose6,
      tr,
      transposeBy,
      trBy,
      transposeFrom,
      trFrom,
      transposeFifths: transposeFifths2,
      transposeOctaves,
      trFifths,
      simplify: simplify2,
      enharmonic,
      fold,
      nearest
    };
  }
});

// node_modules/@tonaljs/roman-numeral/node_modules/@tonaljs/pitch/dist/index.mjs
function isNamedPitch4(src) {
  return src !== null && typeof src === "object" && "name" in src && typeof src.name === "string" ? true : false;
}
function isPitch4(pitch9) {
  return pitch9 !== null && typeof pitch9 === "object" && "step" in pitch9 && typeof pitch9.step === "number" && "alt" in pitch9 && typeof pitch9.alt === "number" && !isNaN(pitch9.step) && !isNaN(pitch9.alt) ? true : false;
}
var FIFTHS7, STEPS_TO_OCTS6;
var init_dist30 = __esm({
  "node_modules/@tonaljs/roman-numeral/node_modules/@tonaljs/pitch/dist/index.mjs"() {
    FIFTHS7 = [
      0,
      2,
      4,
      -1,
      1,
      3,
      5
    ];
    STEPS_TO_OCTS6 = FIFTHS7.map((fifths) => Math.floor(fifths * 7 / 12));
  }
});

// node_modules/@tonaljs/roman-numeral/dist/index.mjs
function get12(src) {
  return typeof src === "string" ? cached2(src) : typeof src === "number" ? get12(NAMES2[src] || "") : isPitch4(src) ? fromPitch(src) : isNamedPitch4(src) ? get12(src.name) : NO_ROMAN_NUMERAL;
}
function cached2(src) {
  let value2 = cache7.get(src);
  if (!value2) {
    value2 = parse6(src);
    if (!value2.empty) cache7.set(src, value2);
  }
  return value2;
}
function names6(major = true) {
  return (major ? NAMES2 : NAMES_MINOR).slice();
}
function fromPitch(pitch9) {
  return get12(altToAcc(pitch9.alt) + NAMES2[pitch9.step]);
}
function tokenize4(str) {
  const m = REGEX9.exec(str);
  return m ? [
    m[0],
    m[1],
    m[2],
    m[3],
    m[4].slice(1)
  ] : [
    "",
    "",
    "",
    "",
    ""
  ];
}
function parse6(src) {
  const [name3, acc, roman, chordType3, of] = tokenize4(src);
  if (!roman || of && chordType3.includes("/")) return NO_ROMAN_NUMERAL;
  const upperRoman = roman.toUpperCase();
  const dir = 1;
  const degree = {
    step: NAMES2.indexOf(upperRoman),
    alt: accToAlt(acc)
  };
  const { step, alt } = of ? applied(degree, get12(of)) : degree;
  return {
    empty: false,
    name: name3,
    roman,
    interval: interval({
      step,
      alt,
      dir
    }).name,
    acc,
    chordType: chordType3,
    of,
    alt,
    step,
    major: roman === upperRoman,
    oct: 0,
    dir
  };
}
function applied(degree, target) {
  const step = (degree.step + target.step) % 7;
  return {
    step,
    alt: ((SIZES5[degree.step] + degree.alt + SIZES5[target.step] + target.alt - SIZES5[step]) % 12 + 18) % 12 - 6
  };
}
var NO_ROMAN_NUMERAL, cache7, romanNumeral, ACC, ROMAN, REGEX9, ROMANS, NAMES2, NAMES_MINOR, SIZES5, roman_numeral_default;
var init_dist31 = __esm({
  "node_modules/@tonaljs/roman-numeral/dist/index.mjs"() {
    init_dist30();
    init_dist3();
    init_dist5();
    NO_ROMAN_NUMERAL = {
      empty: true,
      name: "",
      chordType: ""
    };
    cache7 = /* @__PURE__ */ new Map();
    romanNumeral = get12;
    ACC = "#{1,}|b{1,}|x{1,}|";
    ROMAN = "IV|I{1,3}|VI{0,2}|iv|i{1,3}|vi{0,2}";
    REGEX9 = new RegExp(`^(${ACC})(${ROMAN})((?:[^IViv/][iv]?|/)*?)((?:/(?:${ACC})(?:${ROMAN}))*)$`);
    ROMANS = "I II III IV V VI VII";
    NAMES2 = ROMANS.split(" ");
    NAMES_MINOR = ROMANS.toLowerCase().split(" ");
    SIZES5 = [
      0,
      2,
      4,
      5,
      7,
      9,
      11
    ];
    roman_numeral_default = {
      names: names6,
      get: get12,
      romanNumeral
    };
  }
});

// node_modules/@tonaljs/progression/node_modules/@tonaljs/chord-type/dist/index.mjs
function get13(type) {
  return index5[type] || NoChordType4;
}
function all5() {
  return dictionary5.slice();
}
function add8(intervals2, aliases, fullName) {
  const quality2 = getQuality4(intervals2);
  const chord2 = {
    ...get(intervals2),
    name: fullName || "",
    quality: quality2,
    family: family3(intervals2),
    complexity: complexity3(intervals2),
    intervals: intervals2,
    aliases
  };
  dictionary5.push(chord2);
  if (chord2.name) index5[chord2.name] = chord2;
  index5[chord2.setNum] = chord2;
  index5[chord2.chroma] = chord2;
  chord2.aliases.forEach((alias) => addAlias5(chord2, alias));
}
function addAlias5(chord2, alias) {
  index5[alias] = chord2;
}
function getQuality4(intervals2) {
  const has2 = (interval4) => intervals2.indexOf(interval4) !== -1;
  return has2("5A") ? "Augmented" : has2("3M") ? "Major" : has2("5d") ? "Diminished" : has2("3m") ? "Minor" : "Unknown";
}
function family3(intervals2) {
  var _a, _b, _c;
  if (!Array.isArray(intervals2) || !intervals2.length) return "";
  const find = (...nums) => intervals2.find((ivl) => nums.includes(parseInt(ivl, 10)));
  const third = (_a = find(3, 10)) == null ? void 0 : _a.slice(-1);
  const fifth = (_b = find(5)) == null ? void 0 : _b.slice(-1);
  const seventh = (_c = find(7)) == null ? void 0 : _c.slice(-1);
  if (third === "M") return seventh === "m" ? "dominant" : fifth === "A" ? "augmented" : "major";
  if (third === "m") return fifth !== "d" ? "minor" : seventh === "m" ? "half-diminished" : "diminished";
  if (find(2, 4, 11)) return "suspended";
  if (seventh === "m") return "dominant";
  if (seventh === "M") return "major";
  if (fifth === "d") return "diminished";
  if (fifth === "A") return "augmented";
  return "power";
}
function complexity3(intervals2) {
  if (!Array.isArray(intervals2)) return 0;
  const ivls = intervals2.map((name3) => interval(name3)).filter((i) => !i.empty);
  return Math.max(0, new Set(ivls.map((i) => i.chroma)).size - 3) + 2 * outsideMajorScale3([...new Set(ivls.map((i) => i.coord[0]))]);
}
function outsideMajorScale3(fifths) {
  const inside = fifths.map((low) => fifths.filter((f) => f >= low && f <= low + 6).length);
  return fifths.length - Math.max(0, ...inside);
}
var CHORDS4, NoChordType4, dictionary5, index5;
var init_dist32 = __esm({
  "node_modules/@tonaljs/progression/node_modules/@tonaljs/chord-type/dist/index.mjs"() {
    init_dist10();
    init_dist3();
    CHORDS4 = [
      [
        "1P 3M 5P",
        "major",
        "M ^  maj"
      ],
      [
        "1P 3M 5P 7M",
        "major seventh",
        "maj7 Δ ma7 M7 Maj7 ^7"
      ],
      [
        "1P 3M 5P 7M 9M",
        "major ninth",
        "maj9 Δ9 ^9"
      ],
      [
        "1P 3M 5P 7M 9M 11P",
        "major eleventh",
        "maj11 Maj11 M11 Δ11 ^11"
      ],
      [
        "1P 3M 5P 7M 9M 13M",
        "major thirteenth",
        "maj13 Maj13 ^13"
      ],
      [
        "1P 3M 5P 6M",
        "sixth",
        "6 add6 add13 M6"
      ],
      [
        "1P 3M 5P 6M 9M",
        "sixth added ninth",
        "6add9 6/9 69 M69"
      ],
      [
        "1P 3M 6m 7M",
        "major seventh flat sixth",
        "M7b6 ^7b6"
      ],
      [
        "1P 3M 5P 7M 11A",
        "major seventh sharp eleventh",
        "maj#4 Δ#4 Δ#11 M7#11 ^7#11 maj7#11 maj#11"
      ],
      [
        "1P 3M 5P 7M 9A",
        "major seventh sharp ninth",
        "maj7#9 M7#9 Δ#9 ^7#9"
      ],
      [
        "1P 3m 5P",
        "minor",
        "m min -"
      ],
      [
        "1P 3m 5P 7m",
        "minor seventh",
        "m7 min7 mi7 -7"
      ],
      [
        "1P 3m 5P 7M",
        "minor/major seventh",
        "mMaj7 m/ma7 m/maj7 mM7 m/M7 -Δ7 mΔ -^7 -maj7"
      ],
      [
        "1P 3m 5P 6M",
        "minor sixth",
        "m6 -6"
      ],
      [
        "1P 3m 5P 7m 9M",
        "minor ninth",
        "m9 -9"
      ],
      [
        "1P 3m 5P 7M 9M",
        "minor/major ninth",
        "mM9 mMaj9 -^9"
      ],
      [
        "1P 3m 5P 7m 9M 11P",
        "minor eleventh",
        "m11 -11"
      ],
      [
        "1P 3m 5P 7m 9M 13M",
        "minor thirteenth",
        "m13 -13"
      ],
      [
        "1P 3m 5P 7M 9M 11P",
        "minor/major eleventh",
        "mMaj11 mM11 -^11"
      ],
      [
        "1P 3m 5P 7M 9M 13M",
        "minor/major thirteenth",
        "mMaj13 mM13 -^13"
      ],
      [
        "1P 3m 5P 6m",
        "minor flat sixth",
        "mb6 -b6"
      ],
      [
        "1P 3m 5P 6m 7m",
        "minor seventh flat sixth",
        "m7b6 -7b6"
      ],
      [
        "1P 3m 5P 6m 7m 9M",
        "minor ninth flat sixth",
        "m9b6 -9b6"
      ],
      [
        "1P 3m 5d",
        "diminished",
        "dim ° o"
      ],
      [
        "1P 3m 5d 7d",
        "diminished seventh",
        "dim7 °7 o7"
      ],
      [
        "1P 3m 5d 7m",
        "half-diminished",
        "m7b5 ø -7b5 h7 h"
      ],
      [
        "1P 3M 5P 7m",
        "dominant seventh",
        "7 dom"
      ],
      [
        "1P 3M 5P 7m 9M",
        "dominant ninth",
        "9"
      ],
      [
        "1P 3M 5P 7m 9M 13M",
        "dominant thirteenth",
        "13"
      ],
      [
        "1P 3M 5P 7m 11A",
        "lydian dominant seventh",
        "7#11 7#4"
      ],
      [
        "1P 3M 5P 7m 9m",
        "dominant flat ninth",
        "7b9"
      ],
      [
        "1P 3M 5P 7m 9A",
        "dominant sharp ninth",
        "7#9"
      ],
      [
        "1P 3M 7m 9m",
        "altered",
        "alt7"
      ],
      [
        "1P 4P 5P",
        "suspended fourth",
        "sus4 sus"
      ],
      [
        "1P 2M 5P",
        "suspended second",
        "sus2"
      ],
      [
        "1P 4P 5P 7m",
        "suspended fourth seventh",
        "7sus4 7sus"
      ],
      [
        "1P 5P 7m 9M 11P",
        "eleventh",
        "11"
      ],
      [
        "1P 4P 5P 7m 9m",
        "suspended fourth flat ninth",
        "7b9sus4 b9sus phryg 7b9sus 7susb9"
      ],
      [
        "1P 5P",
        "fifth",
        "5"
      ],
      [
        "1P 3M 5A",
        "augmented",
        "aug + +5 ^#5"
      ],
      [
        "1P 3m 5A",
        "minor augmented",
        "m#5 -#5 m+"
      ],
      [
        "1P 3M 5A 7M",
        "augmented seventh",
        "maj7#5 maj7+5 +maj7 ^7#5"
      ],
      [
        "1P 3M 5P 7M 9M 11A",
        "major sharp eleventh (lydian)",
        "maj9#11 Δ9#11 ^9#11"
      ],
      [
        "1P 2M 4P 5P",
        "",
        "sus24 sus4add9"
      ],
      [
        "1P 3M 5A 7M 9M",
        "",
        "maj9#5 Maj9#5"
      ],
      [
        "1P 3M 5A 7m",
        "seventh augmented fifth",
        "7#5 +7 7+ 7aug aug7"
      ],
      [
        "1P 3M 5A 7m 9A",
        "",
        "7#5#9 7#9#5 7alt"
      ],
      [
        "1P 3M 5A 7m 9M",
        "",
        "9#5 9+"
      ],
      [
        "1P 3M 5A 7m 9M 11A",
        "",
        "9#5#11"
      ],
      [
        "1P 3M 5A 7m 9m",
        "",
        "7#5b9 7b9#5"
      ],
      [
        "1P 3M 5A 7m 9m 11A",
        "",
        "7#5b9#11"
      ],
      [
        "1P 3M 5A 9A",
        "",
        "+add#9"
      ],
      [
        "1P 3M 5A 9M",
        "",
        "M#5add9 +add9"
      ],
      [
        "1P 3M 5P 6M 11A",
        "",
        "M6#11 6#11"
      ],
      [
        "1P 3M 5P 6M 7M 9M",
        "",
        "M7add13"
      ],
      [
        "1P 3M 5P 6M 9M 11A",
        "",
        "69#11"
      ],
      [
        "1P 3m 5P 6M 9M",
        "",
        "m69 -69"
      ],
      [
        "1P 3M 5P 6m 7m",
        "",
        "7b6"
      ],
      [
        "1P 3M 5P 7M 9A 11A",
        "",
        "maj7#9#11"
      ],
      [
        "1P 3M 5P 7M 9M 11A 13M",
        "",
        "M13#11 maj13#11 M13+4 M13#4 ^13#11"
      ],
      [
        "1P 3M 5P 7M 9m",
        "",
        "M7b9"
      ],
      [
        "1P 3M 5P 7m 11A 13m",
        "",
        "7#11b13"
      ],
      [
        "1P 3M 5P 7m 13M",
        "",
        "7add6 67 7add13"
      ],
      [
        "1P 3M 5P 7m 9A 11A",
        "",
        "7#9#11"
      ],
      [
        "1P 3M 5P 7m 9A 11A 13M",
        "",
        "13#9#11"
      ],
      [
        "1P 3M 5P 7m 9A 11A 13m",
        "",
        "7#9#11b13"
      ],
      [
        "1P 3M 5P 7m 9A 13M",
        "",
        "13#9"
      ],
      [
        "1P 3M 5P 7m 9A 13m",
        "",
        "7#9b13"
      ],
      [
        "1P 3M 5P 7m 9M 11A",
        "",
        "9#11 9+4 9#4"
      ],
      [
        "1P 3M 5P 7m 9M 11A 13M",
        "",
        "13#11 13+4 13#4"
      ],
      [
        "1P 3M 5P 7m 9M 11A 13m",
        "",
        "9#11b13"
      ],
      [
        "1P 3M 5P 7m 9m 11A",
        "",
        "7b9#11"
      ],
      [
        "1P 3M 5P 7m 9m 11A 13M",
        "",
        "13b9#11"
      ],
      [
        "1P 3M 5P 7m 9m 11A 13m",
        "",
        "7b9b13#11 7b9#11b13"
      ],
      [
        "1P 3M 5P 7m 9m 13M",
        "",
        "13b9"
      ],
      [
        "1P 3M 5P 7m 9m 13m",
        "",
        "7b9b13"
      ],
      [
        "1P 3M 5P 7m 9m 9A",
        "",
        "7b9#9"
      ],
      [
        "1P 3M 5P 9M",
        "",
        "Madd9 2 add9 add2"
      ],
      [
        "1P 3M 4P 5P",
        "",
        "Madd4 add4"
      ],
      [
        "1P 3M 4P 5P 7m",
        "",
        "7susadd3 7sus4add3"
      ],
      [
        "1P 3M 5P 9m",
        "",
        "Maddb9"
      ],
      [
        "1P 3M 5d",
        "",
        "Mb5"
      ],
      [
        "1P 3M 5d 6M 7m 9M",
        "",
        "13b5"
      ],
      [
        "1P 3M 5d 7M",
        "",
        "M7b5 maj7b5 ^7b5"
      ],
      [
        "1P 3M 5d 7M 9M",
        "",
        "M9b5"
      ],
      [
        "1P 3M 5d 7m",
        "",
        "7b5"
      ],
      [
        "1P 3M 5d 7m 9M",
        "",
        "9b5"
      ],
      [
        "1P 3M 7m",
        "",
        "7no5"
      ],
      [
        "1P 3M 7m 13m",
        "",
        "7b13"
      ],
      [
        "1P 3M 7m 9M",
        "",
        "9no5"
      ],
      [
        "1P 3M 7m 9M 13M",
        "",
        "13no5"
      ],
      [
        "1P 3M 7m 9M 13m",
        "",
        "9b13"
      ],
      [
        "1P 3m 4P 5P",
        "",
        "madd4 -add4"
      ],
      [
        "1P 3m 5P 6m 7M",
        "",
        "mMaj7b6"
      ],
      [
        "1P 3m 5P 6m 7M 9M",
        "",
        "mMaj9b6"
      ],
      [
        "1P 3m 5P 7m 11P",
        "",
        "m7add11 m7add4"
      ],
      [
        "1P 3m 5P 9M",
        "",
        "madd9 madd2 -add9 -add2"
      ],
      [
        "1P 3m 5d 6M 7M",
        "",
        "o7M7"
      ],
      [
        "1P 3m 5d 7M",
        "",
        "oM7 o^7"
      ],
      [
        "1P 3m 6m 7M",
        "",
        "mb6M7"
      ],
      [
        "1P 3m 6m 7m",
        "",
        "m7#5"
      ],
      [
        "1P 3m 6m 7m 9M",
        "",
        "m9#5"
      ],
      [
        "1P 3m 5A 7m 9M 11P",
        "",
        "m11A"
      ],
      [
        "1P 3m 6m 9m",
        "",
        "mb6b9"
      ],
      [
        "1P 3m 5d 7m 9M",
        "",
        "m9b5 h9 ø9"
      ],
      [
        "1P 4P 5A 7M",
        "",
        "M7#5sus4"
      ],
      [
        "1P 4P 5A 7M 9M",
        "",
        "M9#5sus4"
      ],
      [
        "1P 4P 5A 7m",
        "",
        "7#5sus4"
      ],
      [
        "1P 4P 5P 7M",
        "",
        "M7sus4"
      ],
      [
        "1P 4P 5P 7M 9M",
        "",
        "M9sus4"
      ],
      [
        "1P 4P 5P 7m 9M",
        "",
        "9sus4 9sus"
      ],
      [
        "1P 4P 5P 7m 9M 13M",
        "",
        "13sus4 13sus"
      ],
      [
        "1P 4P 5P 7m 9m 13m",
        "",
        "7sus4b9b13 7b9b13sus4 7susb9b13"
      ],
      [
        "1P 4P 7m 10m",
        "",
        "quartal 4"
      ],
      [
        "1P 5P 7m 9m 11P",
        "",
        "11b9"
      ]
    ];
    NoChordType4 = {
      ...EmptyPcset,
      name: "",
      quality: "Unknown",
      family: "",
      complexity: 0,
      intervals: [],
      aliases: []
    };
    dictionary5 = [];
    index5 = /* @__PURE__ */ Object.create(null);
    CHORDS4.forEach(([ivls, fullName, names10]) => add8(ivls.split(" "), names10.split(" "), fullName));
    dictionary5.sort((a2, b) => a2.setNum - b.setNum);
  }
});

// node_modules/@tonaljs/progression/node_modules/@tonaljs/pitch/dist/index.mjs
var FIFTHS8, STEPS_TO_OCTS7;
var init_dist33 = __esm({
  "node_modules/@tonaljs/progression/node_modules/@tonaljs/pitch/dist/index.mjs"() {
    FIFTHS8 = [
      0,
      2,
      4,
      -1,
      1,
      3,
      5
    ];
    STEPS_TO_OCTS7 = FIFTHS8.map((fifths) => Math.floor(fifths * 7 / 12));
  }
});

// node_modules/@tonaljs/progression/node_modules/@tonaljs/interval/dist/index.mjs
function combinator3(fn) {
  return (a2, b) => {
    const coordA = interval(a2).coord;
    const coordB = interval(b).coord;
    if (coordA && coordB) {
      const coord = fn(coordA, coordB);
      return coordToInterval(coord).name;
    }
  };
}
var semitones3, IQ3, add9, subtract2;
var init_dist34 = __esm({
  "node_modules/@tonaljs/progression/node_modules/@tonaljs/interval/dist/index.mjs"() {
    init_dist33();
    init_dist6();
    init_dist3();
    semitones3 = (name3) => interval(name3).semitones;
    IQ3 = "P m M m M P d P m M m M".split(" ");
    add9 = combinator3((a2, b) => [a2[0] + b[0], a2[1] + b[1]]);
    subtract2 = combinator3((a2, b) => [a2[0] - b[0], a2[1] - b[1]]);
  }
});

// node_modules/@tonaljs/progression/node_modules/@tonaljs/chord/dist/index.mjs
function composeChordType2(symbol) {
  const dim = DIMINISHED_EXTENSION2.exec(symbol);
  if (dim) {
    const rest = symbol.slice(dim[0].length);
    const changes = rest ? parseChanges2(rest) : [];
    const dim7 = get13("dim7").intervals;
    return changes && compose2([...dim7, ...EXTENSIONS2[dim[2]]], changes);
  }
  for (let cut = symbol.length - 1; cut >= 0; cut--) {
    const rest = symbol.slice(cut);
    if (cut === 0 && !/^(\(|add|no)/.test(rest)) continue;
    const base = get13(symbol.slice(0, cut));
    if (base.empty) continue;
    const changes = parseChanges2(rest);
    const composed = changes && compose2(base.intervals, changes);
    if (composed) return composed;
  }
}
function compose2(base, changes) {
  let intervals2 = base;
  for (const change of changes) {
    intervals2 = change(intervals2);
    if (!intervals2) return void 0;
  }
  return new Set(intervals2).size === intervals2.length ? chordTypeOf2(sortIntervals2(intervals2)) : void 0;
}
function parseChanges2(src) {
  const changes = [];
  let rest = src;
  let inParens = false;
  while (rest.length) if (inParens && /^[,\s]/.test(rest)) rest = rest.slice(1);
  else if (!inParens && /^\s*\(/.test(rest)) {
    rest = rest.replace(/^\s*\(/, "");
    inParens = true;
    if (rest[0] === ")") return void 0;
  } else if (inParens && rest[0] === ")") {
    rest = rest.slice(1);
    inParens = false;
  } else {
    const m = TOKEN2.exec(rest);
    const change = m && changeOf2(m[1] === "add", m[2], inParens);
    if (!m || !change) return void 0;
    changes.push(change);
    rest = rest.slice(m[0].length);
  }
  return inParens || !changes.length ? void 0 : changes;
}
function changeOf2(add13, token, inParens) {
  if (token === "no3") return without2(["3m", "3M"]);
  if (token === "no5") return without2([
    "5P",
    "5d",
    "5A"
  ]);
  if (token.startsWith("sus")) {
    const sus = token === "sus2" ? "2M" : "4P";
    return add13 ? void 0 : (ivls) => [...without2(["3m", "3M"])(ivls), sus];
  }
  if (MAJOR_SEVENTH2.includes(token)) {
    if (add13) return void 0;
    return (ivls) => !inParens && ivls.some((ivl) => SEVENTHS2.includes(ivl)) ? void 0 : [...without2(["7m", "7d"])(ivls), "7M"];
  }
  const interval4 = TONES2[token];
  if (!interval4) return void 0;
  const natural = /^\d/.test(token);
  if (add13 ? FIFTHS9.includes(interval4) : natural && !BARE2.includes(token)) return;
  if (!add13 && natural && !inParens) return void 0;
  return natural ? withInterval2(interval4) : altered2(interval4);
}
function without2(remove) {
  return (ivls) => ivls.filter((ivl) => !remove.includes(ivl));
}
function withInterval2(interval4) {
  return (ivls) => ivls.includes(interval4) ? ivls : [...ivls, interval4];
}
function altered2(interval4) {
  const num3 = interval4.slice(0, -1);
  const natural = num3 + ([
    "4",
    "5",
    "11"
  ].includes(num3) ? "P" : "M");
  return (ivls) => withInterval2(interval4)(without2([natural])(ivls));
}
function sortIntervals2(intervals2) {
  return intervals2.map((ivl, i) => [
    semitones3(ivl),
    i,
    ivl
  ]).sort((a2, b) => a2[0] - b[0] || a2[1] - b[1]).map(([, , ivl]) => ivl);
}
function chordTypeOf2(intervals2) {
  const same = (other) => other.length === intervals2.length && other.every((ivl) => intervals2.includes(ivl));
  const listed = all5().find((type) => same(type.intervals));
  if (listed) return listed;
  return {
    ...get(intervals2),
    name: "",
    quality: qualityOf2(intervals2),
    family: family3(intervals2),
    complexity: complexity3(intervals2),
    intervals: intervals2,
    aliases: []
  };
}
function qualityOf2(intervals2) {
  return intervals2.includes("5A") ? "Augmented" : intervals2.includes("3M") ? "Major" : intervals2.includes("5d") ? "Diminished" : intervals2.includes("3m") ? "Minor" : "Unknown";
}
function tokenize5(name3) {
  if (typeof name3 !== "string") return [
    "",
    "",
    ""
  ];
  const [letter, acc, oct, type] = tokenizeNote(name3);
  if (letter === "") return tokenizeBass2("", name3);
  else if (letter === "A" && type === "ug") return tokenizeBass2("", "aug");
  else return tokenizeBass2(letter + acc, oct + type);
}
function tokenizeBass2(note3, chord2) {
  const split = chord2.split("/");
  if (split.length === 1) return [
    note3,
    split[0],
    ""
  ];
  const [letter, acc, oct, type] = tokenizeNote(split[1]);
  if (letter !== "" && oct === "" && type === "") return [
    note3,
    split[0],
    letter + acc
  ];
  else return [
    note3,
    chord2,
    ""
  ];
}
function getChord3(typeName, optionalTonic, optionalBass) {
  if (typeof typeName !== "string") return NoChord3;
  if (!optionalTonic && !optionalBass && isNoChord2(typeName)) return NoChordSymbol2;
  let listed = get13(typeName);
  let composed = listed.empty ? composeChordType2(typeName) : void 0;
  const compact3 = typeName.replace(/\s+/g, "");
  if (listed.empty && !composed && compact3 !== typeName) {
    typeName = compact3;
    listed = get13(typeName);
    composed = listed.empty ? composeChordType2(typeName) : void 0;
  }
  const type = composed || listed;
  const tonic = note(optionalTonic || "");
  const bass = note(optionalBass || "");
  if (type.empty || optionalTonic && tonic.empty || optionalBass && bass.empty) return NoChord3;
  const bassInterval = distance(tonic.pc, bass.pc);
  const bassIndex = type.intervals.indexOf(bassInterval);
  const hasRoot = bassIndex >= 0;
  const root = hasRoot ? bass : note("");
  const rootDegree = bassIndex === -1 ? NaN : bassIndex + 1;
  const hasBass = bass.pc && bass.pc !== tonic.pc;
  const intervals2 = Array.from(type.intervals);
  if (hasRoot) for (let i = 1; i < rootDegree; i++) {
    const num3 = intervals2[0][0];
    const quality2 = intervals2[0][1];
    const newNum = parseInt(num3, 10) + 7;
    intervals2.push(`${newNum}${quality2}`);
    intervals2.shift();
  }
  else if (hasBass) {
    const ivl = subtract2(distance(tonic.pc, bass.pc), "8P");
    if (ivl) intervals2.unshift(ivl);
  }
  const notes3 = tonic.empty ? [] : intervals2.map((i) => transpose(tonic.pc, i));
  typeName = composed || type.aliases.indexOf(typeName) !== -1 ? typeName : type.aliases[0];
  const symbol = `${tonic.empty ? "" : tonic.pc}${typeName}${hasRoot && rootDegree > 1 ? "/" + root.pc : hasBass ? "/" + bass.pc : ""}`;
  const tonicName = optionalTonic ? tonic.pc : "";
  const name3 = `${type.name ? `${tonicName ? tonicName + " " : ""}${type.name}` : tonicName + typeName}${hasRoot && rootDegree > 1 ? " over " + root.pc : hasBass ? " over " + bass.pc : ""}`;
  return {
    ...type,
    name: name3,
    symbol,
    tonic: tonic.pc,
    type: type.name,
    root: root.pc,
    bass: hasBass ? bass.pc : "",
    intervals: intervals2,
    rootDegree,
    notes: notes3
  };
}
var SEVENTHS2, TONES2, FIFTHS9, BARE2, MAJOR_SEVENTH2, DIMINISHED_EXTENSION2, EXTENSIONS2, TOKEN2, CONTAINED_TYPES2, NoChord3, NoChordSymbol2, isNoChord2;
var init_dist35 = __esm({
  "node_modules/@tonaljs/progression/node_modules/@tonaljs/chord/dist/index.mjs"() {
    init_dist12();
    init_dist32();
    init_dist34();
    init_dist10();
    init_dist6();
    init_dist5();
    init_dist19();
    SEVENTHS2 = [
      "7m",
      "7M",
      "7d"
    ];
    TONES2 = {
      "2": "9M",
      "4": "4P",
      "6": "6M",
      b6: "6m",
      "9": "9M",
      b9: "9m",
      "#9": "9A",
      "+9": "9A",
      "11": "11P",
      "#11": "11A",
      "+11": "11A",
      "#4": "11A",
      "+4": "11A",
      "13": "13M",
      b13: "13m",
      b5: "5d",
      "#5": "5A",
      "+5": "5A"
    };
    FIFTHS9 = ["5d", "5A"];
    BARE2 = [
      "6",
      "9",
      "11",
      "13"
    ];
    MAJOR_SEVENTH2 = [
      "maj7",
      "Maj7",
      "ma7",
      "M7",
      "Δ7",
      "^7"
    ];
    DIMINISHED_EXTENSION2 = /^(dim|o|°)(9|11)(?!\d)/;
    EXTENSIONS2 = {
      "9": ["9M"],
      "11": ["9M", "11P"]
    };
    TOKEN2 = /^(add)?([b#+]?\d+|no[35]|sus[24]?|maj7|Maj7|ma7|M7|Δ7|\^7)/;
    CONTAINED_TYPES2 = [
      "M",
      "m",
      "dim",
      "aug",
      "maj7",
      "7",
      "m7",
      "m7b5",
      "dim7",
      "mMaj7",
      "6",
      "m6"
    ].map((name3) => ({
      name: name3,
      symbol: name3 === "M" ? "" : name3,
      intervals: get13(name3).intervals
    }));
    NoChord3 = {
      empty: true,
      name: "",
      symbol: "",
      root: "",
      bass: "",
      rootDegree: 0,
      type: "",
      tonic: null,
      setNum: NaN,
      quality: "Unknown",
      family: "",
      complexity: 0,
      chroma: "",
      normalized: "",
      aliases: [],
      notes: [],
      intervals: []
    };
    NoChordSymbol2 = {
      ...NoChord3,
      empty: false,
      name: "no chord",
      symbol: "N.C.",
      type: "no chord",
      aliases: ["N.C.", "NC"]
    };
    isNoChord2 = (name3) => /^N\.?C\.?$/i.test(name3);
  }
});

// node_modules/@tonaljs/progression/dist/index.mjs
function lookupOf(list) {
  const exact = /* @__PURE__ */ new Map();
  const anyCase = /* @__PURE__ */ new Map();
  for (const p2 of list) {
    if (!p2 || typeof p2.name !== "string" || !Array.isArray(p2.numerals)) continue;
    const aliases = Array.isArray(p2.aliases) ? p2.aliases : [];
    for (const name3 of [p2.name, ...aliases]) {
      if (typeof name3 !== "string" || !name3) continue;
      if (!exact.has(dashes(name3))) exact.set(dashes(name3), p2);
      const lower = dashes(name3).toLowerCase();
      if (!anyCase.has(lower)) anyCase.set(lower, p2);
    }
  }
  return (name3) => exact.get(dashes(name3)) ?? anyCase.get(dashes(name3).toLowerCase());
}
function fromRomanNumerals(tonic, chords3) {
  if (!Array.isArray(chords3)) return [];
  return chords3.map((chord2) => {
    const rn = get12(chord2);
    if (rn.empty) return "";
    const root = transpose(tonic, interval(rn));
    const type = leadsheetType(rn);
    return root && type !== void 0 ? root + type : "";
  });
}
function leadsheetType(rn) {
  const written2 = rn.chordType;
  if (isChordType(written2)) return chordTypeOf3(rn.major, written2);
  const slash = written2.lastIndexOf("/");
  if (slash === -1) return void 0;
  const type = written2.slice(0, slash);
  const bass = note(written2.slice(slash + 1));
  if (!isChordType(type) || bass.empty || bass.name !== bass.pc) return;
  return chordTypeOf3(rn.major, type) + "/" + bass.pc;
}
function chordType2(name3) {
  const listed = get13(name3);
  if (!listed.empty) return listed;
  const chord2 = getChord3(name3);
  return chord2.type === "no chord" ? listed : chord2;
}
function chordTypeOf3(major, name3) {
  if (major) return name3;
  const type = chordType2(name3);
  if (type.quality === "Augmented") return name3;
  const intervals2 = minorIntervals(type.intervals);
  if (!intervals2) return name3;
  if (type.quality === "Major") {
    const minor = all5().find((t) => sameIntervals(t.intervals, intervals2));
    if (minor) {
      const spelled = "m" + name3;
      return minor.aliases.includes(spelled) || get13(name3).empty && sameIntervals(chordType2(spelled).intervals, intervals2) ? spelled : minor.aliases[0];
    }
  }
  return [name3, ...type.aliases].map((spelling) => "m" + spelling).find((spelling) => sameIntervals(chordType2(spelling).intervals, intervals2)) ?? name3;
}
function minorIntervals(intervals2) {
  if (intervals2.includes("3m")) return void 0;
  const minor = intervals2.includes("3M") ? intervals2.map((ivl) => ivl === "3M" ? "3m" : ivl) : [...intervals2, "3m"];
  return new Set(minor.map((ivl) => interval(ivl).chroma)).size === minor.length ? minor : void 0;
}
function toRomanNumerals(tonic, chords3) {
  if (!Array.isArray(chords3)) return [];
  return chords3.map((chord2) => {
    const [note3, chordType3] = tokenize5(chord2);
    const intervalName = distance(tonic, note3);
    return get12(interval(intervalName)).name + chordType3;
  });
}
var II, V, I, PATTERNS, dashes, CATALOGUE, isChordType, sameIntervals, progression_default;
var init_dist36 = __esm({
  "node_modules/@tonaljs/progression/dist/index.mjs"() {
    init_dist35();
    init_dist32();
    init_dist6();
    init_dist3();
    init_dist5();
    init_dist31();
    II = "IIm7|IIm7b5";
    V = "V7|V7sus4";
    I = "Imaj7|Im7";
    PATTERNS = [
      {
        name: "V–I",
        aliases: ["perfect cadence", "authentic cadence"],
        numerals: [V, I],
        family: "cadence"
      },
      {
        name: "ii–V",
        aliases: ["two-five", "launcher"],
        numerals: [II, V],
        family: "launcher"
      },
      {
        name: "ii–V–I",
        aliases: [
          "two-five-one",
          "regular cadence",
          "cadence"
        ],
        numerals: [
          II,
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "VI7–ii–V",
        aliases: ["dropback launch"],
        numerals: [
          "VI7",
          II,
          V
        ],
        family: "launcher"
      },
      {
        name: "II7–V7",
        aliases: ["slow launcher"],
        numerals: ["II7", "V7"],
        family: "launcher"
      },
      {
        name: "iii–VI7–ii–V",
        aliases: ["SPOT"],
        numerals: [
          "IIIm7|IIIm7b5",
          "VI7",
          II,
          V
        ],
        family: "turnaround"
      },
      {
        name: "VI7–ii–V–I",
        aliases: ["dropback"],
        numerals: [
          "VI7",
          II,
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "II7–ii–V",
        aliases: ["dogleg launch"],
        numerals: [
          "II7",
          II,
          V
        ],
        family: "launcher"
      },
      {
        name: "iii–VI7–ii–V–I",
        aliases: ["long cadence"],
        numerals: [
          "IIIm7|IIIm7b5",
          "VI7",
          II,
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "II7–ii–V–I",
        aliases: ["dogleg"],
        numerals: [
          "II7",
          II,
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "ii–V–I7",
        aliases: ["tension ending"],
        numerals: [
          II,
          V,
          "I7"
        ],
        family: "cadence"
      },
      {
        name: "bII7–I",
        aliases: ["tritone substitution"],
        numerals: ["bII7", I],
        family: "cadence"
      },
      {
        name: "I–vi–ii–V",
        aliases: ["turnaround"],
        numerals: [
          I,
          "VIm7",
          II,
          V
        ],
        family: "turnaround"
      },
      {
        name: "vi–ii–V–I",
        aliases: ["extended cadence"],
        numerals: [
          "VIm7",
          II,
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "bVII7–I",
        aliases: ["backdoor dominant"],
        numerals: ["bVII7", I],
        family: "cadence"
      },
      {
        name: "vi–II7–ii–V–I",
        aliases: ["dogleg cadence"],
        numerals: [
          "VIm7",
          "II7",
          II,
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "I–VI7–ii–V",
        aliases: ["POT", "plain old turnaround"],
        numerals: [
          I,
          "VI7",
          II,
          V
        ],
        family: "turnaround"
      },
      {
        name: "ii–V–ii–V–I",
        aliases: ["two-goes cadence"],
        numerals: [
          II,
          V,
          II,
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "iv–I",
        aliases: ["minor plagal cadence"],
        numerals: ["IVm7", "Imaj7"],
        family: "cadence"
      },
      {
        name: "I–I7–IV",
        aliases: ["to the IV"],
        numerals: [
          "Imaj7",
          "I7",
          "IVmaj7"
        ],
        family: "turnaround"
      },
      {
        name: "IV–I",
        aliases: ["plagal cadence", "amen cadence"],
        numerals: ["IVmaj7", "Imaj7"],
        family: "cadence"
      },
      {
        name: "I–#io–ii",
        aliases: ["passing diminished"],
        numerals: [
          "Imaj7",
          "#Io7",
          II
        ],
        family: "turnaround"
      },
      {
        name: "backdoor cadence",
        aliases: ["iv–bVII7–I", "Yardbird cadence"],
        numerals: [
          "IVm7",
          "bVII7",
          I
        ],
        family: "cadence"
      },
      {
        name: "ii–V–I–IV",
        aliases: ["overrun"],
        numerals: [
          II,
          V,
          "Imaj7",
          "IVmaj7"
        ],
        family: "cadence"
      },
      {
        name: "bVI–V–I",
        aliases: ["Night and Day cadence"],
        numerals: [
          "bVImaj7",
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "ii–bII7–I",
        aliases: ["tritone substitute cadence"],
        numerals: [
          II,
          "bII7",
          I
        ],
        family: "cadence"
      },
      {
        name: "iii–biiio–ii–V–I",
        aliases: ["rainy cadence"],
        numerals: [
          "IIIm7|IIIm7b5",
          "bIIIo7",
          II,
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "#ivø–VII7–iii–VI7–ii–V–I",
        aliases: ["starlight cadence"],
        numerals: [
          "#IVm7b5",
          "VII7",
          "IIIm7|IIIm7b5",
          "VI7",
          II,
          V,
          I
        ],
        family: "cadence"
      },
      {
        name: "I–I7–IV–iv",
        aliases: ["to IV and back"],
        numerals: [
          I,
          "I7",
          "IVmaj7",
          "IVm7"
        ],
        family: "turnaround"
      },
      {
        name: "I–#io–ii–#iio",
        aliases: ["Rhythm turnaround"],
        numerals: [
          "Imaj7",
          "#Io7",
          II,
          "#IIo7"
        ],
        family: "turnaround"
      },
      {
        name: "I–bIII7–ii–V",
        aliases: ["Foggy turnaround"],
        numerals: [
          I,
          "bIII7",
          II,
          V
        ],
        family: "turnaround"
      },
      {
        name: "I–bIII7–bVI–bII7",
        aliases: ["Ladybird turnaround", "Tadd Dameron turnaround"],
        numerals: [
          I,
          "bIII7",
          "bVImaj7",
          "bII7"
        ],
        family: "turnaround"
      },
      {
        name: "i–bVI–iiø–V",
        aliases: ["minor turnaround"],
        numerals: [
          "Im7",
          "bVImaj7",
          "IIm7b5",
          "V7"
        ],
        family: "turnaround"
      },
      {
        name: "I–IV–V",
        aliases: ["three-chord"],
        numerals: [
          "I",
          "IV",
          "V|V7"
        ],
        family: "pop"
      },
      {
        name: "I7–IV7–I7",
        aliases: ["blues"],
        numerals: [
          "I7",
          "IV7",
          "I7"
        ],
        family: "blues"
      },
      {
        name: "I–vi–IV–V",
        aliases: ["fifties", "doo-wop"],
        numerals: [
          "I",
          "VIm",
          "IV",
          "V|V7"
        ],
        family: "pop"
      },
      {
        name: "I–V–vi–IV",
        aliases: ["axis", "pop axis"],
        numerals: [
          "I",
          "V",
          "VIm",
          "IV"
        ],
        family: "pop"
      },
      {
        name: "i–bVII–bVI–V",
        aliases: ["andalusian cadence"],
        numerals: [
          "Im",
          "bVII",
          "bVI",
          "V|V7"
        ],
        family: "pop"
      }
    ];
    dashes = (name3) => name3.replace(/[\s–—-]+/g, "-");
    CATALOGUE = lookupOf(PATTERNS);
    isChordType = (name3) => name3 === "" || !chordType2(name3).empty;
    sameIntervals = (a2, b) => a2.length === b.length && a2.every((ivl) => b.includes(ivl));
    progression_default = {
      fromRomanNumerals,
      toRomanNumerals
    };
  }
});

// node_modules/@tonaljs/key/dist/index.mjs
function keyScale(grades, triads2, chordTypes, harmonicFunctions, chordScales3) {
  return (tonic) => {
    const intervals2 = grades.map((gr) => get12(gr).interval || "");
    const scale2 = intervals2.map((interval4) => transpose6(tonic, interval4));
    const chords3 = mapScaleToType(scale2, chordTypes);
    const secondaryDominants = scale2.map((note3) => transpose6(note3, "5P")).map((note3) => scale2.includes(note3) && !chords3.includes(note3 + "7") ? note3 + "7" : "");
    const secondaryDominantSupertonics = supertonics(secondaryDominants, triads2);
    const substituteDominants = secondaryDominants.map((chord2) => chord2 ? tritoneSubstitute(chord2) : "");
    const substituteDominantSupertonics = substituteSupertonics(substituteDominants);
    return {
      tonic,
      grades,
      intervals: intervals2,
      scale: scale2,
      triads: mapScaleToType(scale2, triads2),
      chords: chords3,
      chordsHarmonicFunction: harmonicFunctions.slice(),
      chordScales: mapScaleToType(scale2, chordScales3, " "),
      secondaryDominants,
      secondaryDominantSupertonics,
      substituteDominants,
      substituteDominantSupertonics,
      secondaryDominantsMinorRelative: secondaryDominantSupertonics,
      substituteDominantsMinorRelative: substituteDominantSupertonics
    };
  };
}
function majorKey(tonic) {
  const pc = note(tonic).pc;
  if (!pc) return NoMajorKey;
  const keyScale2 = MajorScale(pc);
  const alteration = distInFifths("C", pc);
  return {
    ...keyScale2,
    type: "major",
    minorRelative: transpose6(pc, "-3m"),
    alteration,
    keySignature: altToAcc(alteration)
  };
}
function minorKey(tnc) {
  const pc = note(tnc).pc;
  if (!pc) return NoMinorKey;
  const alteration = distInFifths("C", pc) - 3;
  return {
    type: "minor",
    tonic: pc,
    relativeMajor: transpose6(pc, "3m"),
    alteration,
    keySignature: altToAcc(alteration),
    natural: NaturalScale(pc),
    harmonic: HarmonicScale(pc),
    melodic: MelodicScale(pc)
  };
}
function majorTonicFromKeySignature(sig) {
  if (typeof sig === "number") return transposeFifths2("C", sig);
  else if (typeof sig === "string" && /^(b*|#*)$/.test(sig)) return transposeFifths2("C", accToAlt(sig));
  return null;
}
var Empty, NoKey, NoKeyScale, NoMajorKey, NoMinorKey, mapScaleToType, supertonicRoot, supertonics, substituteSupertonics, distInFifths, MajorScale, NaturalScale, HarmonicScale, MelodicScale, key_default;
var init_dist37 = __esm({
  "node_modules/@tonaljs/key/dist/index.mjs"() {
    init_dist27();
    init_dist29();
    init_dist5();
    init_dist31();
    init_dist6();
    init_dist3();
    init_dist36();
    init_dist19();
    Empty = Object.freeze([]);
    NoKey = {
      type: "major",
      tonic: "",
      alteration: 0,
      keySignature: ""
    };
    NoKeyScale = {
      tonic: "",
      grades: Empty,
      intervals: Empty,
      scale: Empty,
      triads: Empty,
      chords: Empty,
      chordsHarmonicFunction: Empty,
      chordScales: Empty,
      secondaryDominants: Empty,
      secondaryDominantSupertonics: Empty,
      substituteDominantsMinorRelative: Empty,
      substituteDominants: Empty,
      substituteDominantSupertonics: Empty,
      secondaryDominantsMinorRelative: Empty
    };
    NoMajorKey = {
      ...NoKey,
      ...NoKeyScale,
      type: "major",
      minorRelative: "",
      scale: Empty,
      substituteDominants: Empty,
      secondaryDominantSupertonics: Empty,
      substituteDominantsMinorRelative: Empty
    };
    NoMinorKey = {
      ...NoKey,
      type: "minor",
      relativeMajor: "",
      natural: NoKeyScale,
      harmonic: NoKeyScale,
      melodic: NoKeyScale
    };
    mapScaleToType = (scale2, list, sep = "") => list.map((type, i) => `${scale2[i]}${sep}${type}`);
    supertonicRoot = (dominant) => transpose6(dominant.slice(0, -1), "5P");
    supertonics = (dominants, targetTriads) => dominants.map((chord2, index8) => {
      if (!chord2) return "";
      const target = targetTriads[index8];
      const isMinor = target === "m" || target === "dim";
      return supertonicRoot(chord2) + (isMinor ? "m7b5" : "m7");
    });
    substituteSupertonics = (dominants) => dominants.map((chord2) => chord2 ? supertonicRoot(chord2) + "m7" : "");
    distInFifths = (from, to) => {
      const f = note(from);
      const t = note(to);
      return f.empty || t.empty ? 0 : t.coord[0] - f.coord[0];
    };
    MajorScale = keyScale("I II III IV V VI VII".split(" "), " m m   m dim".split(" "), "maj7 m7 m7 maj7 7 m7 m7b5".split(" "), "T SD T SD D T D".split(" "), "major,dorian,phrygian,lydian,mixolydian,minor,locrian".split(","));
    NaturalScale = keyScale("I II bIII IV V bVI bVII".split(" "), "m dim  m m  ".split(" "), "m7 m7b5 maj7 m7 m7 maj7 7".split(" "), "T SD T SD D SD SD".split(" "), "minor,locrian,major,dorian,phrygian,lydian,mixolydian".split(","));
    HarmonicScale = keyScale("I II bIII IV V bVI VII".split(" "), "m dim aug m   dim".split(" "), "mMaj7 m7b5 +maj7 m7 7 maj7 o7".split(" "), "T SD T SD D SD D".split(" "), "harmonic minor,locrian 6,major augmented,dorian #4,phrygian dominant,lydian #9,ultralocrian".split(","));
    MelodicScale = keyScale("I II bIII IV V VI VII".split(" "), "m m aug   dim dim".split(" "), "m6 m7 +maj7 7 7 m7b5 m7b5".split(" "), "T SD T SD D  ".split(" "), "melodic minor,dorian b2,lydian augmented,lydian dominant,mixolydian b6,locrian #2,altered".split(","));
    key_default = {
      majorKey,
      majorTonicFromKeySignature,
      minorKey
    };
  }
});

// node_modules/@tonaljs/mode/node_modules/@tonaljs/pitch/dist/index.mjs
var FIFTHS10, STEPS_TO_OCTS8;
var init_dist38 = __esm({
  "node_modules/@tonaljs/mode/node_modules/@tonaljs/pitch/dist/index.mjs"() {
    FIFTHS10 = [
      0,
      2,
      4,
      -1,
      1,
      3,
      5
    ];
    STEPS_TO_OCTS8 = FIFTHS10.map((fifths) => Math.floor(fifths * 7 / 12));
  }
});

// node_modules/@tonaljs/mode/node_modules/@tonaljs/interval/dist/index.mjs
function simplify3(name3) {
  const i = interval(name3);
  return i.empty ? "" : i.simple + i.q;
}
function transposeFifths3(interval4, fifths) {
  const ivl = get16(interval4);
  if (ivl.empty) return "";
  const [nFifths, nOcts, dir] = ivl.coord;
  return coordToInterval([
    nFifths + fifths,
    nOcts,
    dir
  ]).name;
}
function combinator4(fn) {
  return (a2, b) => {
    const coordA = interval(a2).coord;
    const coordB = interval(b).coord;
    if (coordA && coordB) {
      const coord = fn(coordA, coordB);
      return coordToInterval(coord).name;
    }
  };
}
var get16, IQ4, add10, subtract3;
var init_dist39 = __esm({
  "node_modules/@tonaljs/mode/node_modules/@tonaljs/interval/dist/index.mjs"() {
    init_dist38();
    init_dist6();
    init_dist3();
    get16 = interval;
    IQ4 = "P m M m M P d P m M m M".split(" ");
    add10 = combinator4((a2, b) => [a2[0] + b[0], a2[1] + b[1]]);
    subtract3 = combinator4((a2, b) => [a2[0] - b[0], a2[1] - b[1]]);
  }
});

// node_modules/@tonaljs/mode/dist/index.mjs
function get17(name3) {
  return typeof name3 === "string" ? index6[name3.toLowerCase()] || NoMode : name3 && name3.name ? get17(name3.name) : NoMode;
}
function all6() {
  return modes2.slice();
}
function names7() {
  return modes2.map((mode2) => mode2.name);
}
function toMode(mode2) {
  const [modeNum, setNum, alt, name3, triad, seventh, alias] = mode2;
  const aliases = alias ? [alias] : [];
  const chroma5 = Number(setNum).toString(2);
  return {
    empty: false,
    intervals: get4(name3).intervals,
    modeNum,
    chroma: chroma5,
    normalized: chroma5,
    name: name3,
    setNum,
    alt,
    triad,
    seventh,
    aliases
  };
}
function notes2(modeName, tonic) {
  return get17(modeName).intervals.map((ivl) => transpose(tonic, ivl));
}
function chords(chords3) {
  return (modeName, tonic) => {
    const mode2 = get17(modeName);
    if (mode2.empty) return [];
    const triads2 = rotate2(mode2.modeNum, chords3);
    const tonics = mode2.intervals.map((i) => transpose(tonic, i));
    return triads2.map((triad, i) => tonics[i] + triad);
  };
}
function distance6(destination, source) {
  const from = get17(source);
  const to = get17(destination);
  if (from.empty || to.empty) return "";
  return simplify3(transposeFifths3("1P", to.alt - from.alt));
}
function relativeTonic(destination, source, tonic) {
  return transpose(tonic, distance6(destination, source));
}
var MODES, NoMode, modes2, index6, mode, entries3, triads, seventhChords, mode_default;
var init_dist40 = __esm({
  "node_modules/@tonaljs/mode/dist/index.mjs"() {
    init_dist9();
    init_dist39();
    init_dist10();
    init_dist6();
    init_dist19();
    MODES = [
      [
        0,
        2773,
        0,
        "ionian",
        "",
        "Maj7",
        "major"
      ],
      [
        1,
        2902,
        2,
        "dorian",
        "m",
        "m7"
      ],
      [
        2,
        3418,
        4,
        "phrygian",
        "m",
        "m7"
      ],
      [
        3,
        2741,
        -1,
        "lydian",
        "",
        "Maj7"
      ],
      [
        4,
        2774,
        1,
        "mixolydian",
        "",
        "7"
      ],
      [
        5,
        2906,
        3,
        "aeolian",
        "m",
        "m7",
        "minor"
      ],
      [
        6,
        3434,
        5,
        "locrian",
        "dim",
        "m7b5"
      ]
    ];
    NoMode = {
      ...EmptyPcset,
      name: "",
      alt: 0,
      modeNum: NaN,
      triad: "",
      seventh: "",
      aliases: []
    };
    modes2 = MODES.map(toMode);
    index6 = /* @__PURE__ */ Object.create(null);
    modes2.forEach((mode2) => {
      index6[mode2.name] = mode2;
      mode2.aliases.forEach((alias) => {
        index6[alias] = mode2;
      });
    });
    mode = get17;
    entries3 = all6;
    triads = chords(MODES.map((x) => x[4]));
    seventhChords = chords(MODES.map((x) => x[5]));
    mode_default = {
      get: get17,
      names: names7,
      all: all6,
      distance: distance6,
      relativeTonic,
      notes: notes2,
      triads,
      seventhChords,
      entries: entries3,
      mode
    };
  }
});

// node_modules/@tonaljs/range/dist/index.mjs
function numeric(notes3) {
  if (!Array.isArray(notes3)) return [];
  const midi3 = compact2(notes3.map((note3) => typeof note3 === "number" ? isFinite(note3) ? note3 : null : toMidi(note3)));
  if (!notes3.length || midi3.length !== notes3.length) return [];
  return midi3.reduce((result, note3) => {
    const last = result[result.length - 1];
    return result.concat(range2(last, note3).slice(1));
  }, [midi3[0]]);
}
function chromatic(notes3, options) {
  return numeric(notes3).map((midi3) => midiToNoteName(midi3, options));
}
var range_default;
var init_dist41 = __esm({
  "node_modules/@tonaljs/range/dist/index.mjs"() {
    init_dist9();
    init_dist28();
    range_default = {
      numeric,
      chromatic
    };
  }
});

// node_modules/@tonaljs/scale/node_modules/@tonaljs/chord-type/dist/index.mjs
function get18(type) {
  return index7[type] || NoChordType5;
}
function all7() {
  return dictionary6.slice();
}
function add11(intervals2, aliases, fullName) {
  const quality2 = getQuality5(intervals2);
  const chord2 = {
    ...get(intervals2),
    name: fullName || "",
    quality: quality2,
    family: family4(intervals2),
    complexity: complexity4(intervals2),
    intervals: intervals2,
    aliases
  };
  dictionary6.push(chord2);
  if (chord2.name) index7[chord2.name] = chord2;
  index7[chord2.setNum] = chord2;
  index7[chord2.chroma] = chord2;
  chord2.aliases.forEach((alias) => addAlias6(chord2, alias));
}
function addAlias6(chord2, alias) {
  index7[alias] = chord2;
}
function getQuality5(intervals2) {
  const has2 = (interval4) => intervals2.indexOf(interval4) !== -1;
  return has2("5A") ? "Augmented" : has2("3M") ? "Major" : has2("5d") ? "Diminished" : has2("3m") ? "Minor" : "Unknown";
}
function family4(intervals2) {
  var _a, _b, _c;
  if (!Array.isArray(intervals2) || !intervals2.length) return "";
  const find = (...nums) => intervals2.find((ivl) => nums.includes(parseInt(ivl, 10)));
  const third = (_a = find(3, 10)) == null ? void 0 : _a.slice(-1);
  const fifth = (_b = find(5)) == null ? void 0 : _b.slice(-1);
  const seventh = (_c = find(7)) == null ? void 0 : _c.slice(-1);
  if (third === "M") return seventh === "m" ? "dominant" : fifth === "A" ? "augmented" : "major";
  if (third === "m") return fifth !== "d" ? "minor" : seventh === "m" ? "half-diminished" : "diminished";
  if (find(2, 4, 11)) return "suspended";
  if (seventh === "m") return "dominant";
  if (seventh === "M") return "major";
  if (fifth === "d") return "diminished";
  if (fifth === "A") return "augmented";
  return "power";
}
function complexity4(intervals2) {
  if (!Array.isArray(intervals2)) return 0;
  const ivls = intervals2.map((name3) => interval(name3)).filter((i) => !i.empty);
  return Math.max(0, new Set(ivls.map((i) => i.chroma)).size - 3) + 2 * outsideMajorScale4([...new Set(ivls.map((i) => i.coord[0]))]);
}
function outsideMajorScale4(fifths) {
  const inside = fifths.map((low) => fifths.filter((f) => f >= low && f <= low + 6).length);
  return fifths.length - Math.max(0, ...inside);
}
var CHORDS5, NoChordType5, dictionary6, index7;
var init_dist42 = __esm({
  "node_modules/@tonaljs/scale/node_modules/@tonaljs/chord-type/dist/index.mjs"() {
    init_dist10();
    init_dist3();
    CHORDS5 = [
      [
        "1P 3M 5P",
        "major",
        "M ^  maj"
      ],
      [
        "1P 3M 5P 7M",
        "major seventh",
        "maj7 Δ ma7 M7 Maj7 ^7"
      ],
      [
        "1P 3M 5P 7M 9M",
        "major ninth",
        "maj9 Δ9 ^9"
      ],
      [
        "1P 3M 5P 7M 9M 11P",
        "major eleventh",
        "maj11 Maj11 M11 Δ11 ^11"
      ],
      [
        "1P 3M 5P 7M 9M 13M",
        "major thirteenth",
        "maj13 Maj13 ^13"
      ],
      [
        "1P 3M 5P 6M",
        "sixth",
        "6 add6 add13 M6"
      ],
      [
        "1P 3M 5P 6M 9M",
        "sixth added ninth",
        "6add9 6/9 69 M69"
      ],
      [
        "1P 3M 6m 7M",
        "major seventh flat sixth",
        "M7b6 ^7b6"
      ],
      [
        "1P 3M 5P 7M 11A",
        "major seventh sharp eleventh",
        "maj#4 Δ#4 Δ#11 M7#11 ^7#11 maj7#11 maj#11"
      ],
      [
        "1P 3M 5P 7M 9A",
        "major seventh sharp ninth",
        "maj7#9 M7#9 Δ#9 ^7#9"
      ],
      [
        "1P 3m 5P",
        "minor",
        "m min -"
      ],
      [
        "1P 3m 5P 7m",
        "minor seventh",
        "m7 min7 mi7 -7"
      ],
      [
        "1P 3m 5P 7M",
        "minor/major seventh",
        "mMaj7 m/ma7 m/maj7 mM7 m/M7 -Δ7 mΔ -^7 -maj7"
      ],
      [
        "1P 3m 5P 6M",
        "minor sixth",
        "m6 -6"
      ],
      [
        "1P 3m 5P 7m 9M",
        "minor ninth",
        "m9 -9"
      ],
      [
        "1P 3m 5P 7M 9M",
        "minor/major ninth",
        "mM9 mMaj9 -^9"
      ],
      [
        "1P 3m 5P 7m 9M 11P",
        "minor eleventh",
        "m11 -11"
      ],
      [
        "1P 3m 5P 7m 9M 13M",
        "minor thirteenth",
        "m13 -13"
      ],
      [
        "1P 3m 5P 7M 9M 11P",
        "minor/major eleventh",
        "mMaj11 mM11 -^11"
      ],
      [
        "1P 3m 5P 7M 9M 13M",
        "minor/major thirteenth",
        "mMaj13 mM13 -^13"
      ],
      [
        "1P 3m 5P 6m",
        "minor flat sixth",
        "mb6 -b6"
      ],
      [
        "1P 3m 5P 6m 7m",
        "minor seventh flat sixth",
        "m7b6 -7b6"
      ],
      [
        "1P 3m 5P 6m 7m 9M",
        "minor ninth flat sixth",
        "m9b6 -9b6"
      ],
      [
        "1P 3m 5d",
        "diminished",
        "dim ° o"
      ],
      [
        "1P 3m 5d 7d",
        "diminished seventh",
        "dim7 °7 o7"
      ],
      [
        "1P 3m 5d 7m",
        "half-diminished",
        "m7b5 ø -7b5 h7 h"
      ],
      [
        "1P 3M 5P 7m",
        "dominant seventh",
        "7 dom"
      ],
      [
        "1P 3M 5P 7m 9M",
        "dominant ninth",
        "9"
      ],
      [
        "1P 3M 5P 7m 9M 13M",
        "dominant thirteenth",
        "13"
      ],
      [
        "1P 3M 5P 7m 11A",
        "lydian dominant seventh",
        "7#11 7#4"
      ],
      [
        "1P 3M 5P 7m 9m",
        "dominant flat ninth",
        "7b9"
      ],
      [
        "1P 3M 5P 7m 9A",
        "dominant sharp ninth",
        "7#9"
      ],
      [
        "1P 3M 7m 9m",
        "altered",
        "alt7"
      ],
      [
        "1P 4P 5P",
        "suspended fourth",
        "sus4 sus"
      ],
      [
        "1P 2M 5P",
        "suspended second",
        "sus2"
      ],
      [
        "1P 4P 5P 7m",
        "suspended fourth seventh",
        "7sus4 7sus"
      ],
      [
        "1P 5P 7m 9M 11P",
        "eleventh",
        "11"
      ],
      [
        "1P 4P 5P 7m 9m",
        "suspended fourth flat ninth",
        "7b9sus4 b9sus phryg 7b9sus 7susb9"
      ],
      [
        "1P 5P",
        "fifth",
        "5"
      ],
      [
        "1P 3M 5A",
        "augmented",
        "aug + +5 ^#5"
      ],
      [
        "1P 3m 5A",
        "minor augmented",
        "m#5 -#5 m+"
      ],
      [
        "1P 3M 5A 7M",
        "augmented seventh",
        "maj7#5 maj7+5 +maj7 ^7#5"
      ],
      [
        "1P 3M 5P 7M 9M 11A",
        "major sharp eleventh (lydian)",
        "maj9#11 Δ9#11 ^9#11"
      ],
      [
        "1P 2M 4P 5P",
        "",
        "sus24 sus4add9"
      ],
      [
        "1P 3M 5A 7M 9M",
        "",
        "maj9#5 Maj9#5"
      ],
      [
        "1P 3M 5A 7m",
        "seventh augmented fifth",
        "7#5 +7 7+ 7aug aug7"
      ],
      [
        "1P 3M 5A 7m 9A",
        "",
        "7#5#9 7#9#5 7alt"
      ],
      [
        "1P 3M 5A 7m 9M",
        "",
        "9#5 9+"
      ],
      [
        "1P 3M 5A 7m 9M 11A",
        "",
        "9#5#11"
      ],
      [
        "1P 3M 5A 7m 9m",
        "",
        "7#5b9 7b9#5"
      ],
      [
        "1P 3M 5A 7m 9m 11A",
        "",
        "7#5b9#11"
      ],
      [
        "1P 3M 5A 9A",
        "",
        "+add#9"
      ],
      [
        "1P 3M 5A 9M",
        "",
        "M#5add9 +add9"
      ],
      [
        "1P 3M 5P 6M 11A",
        "",
        "M6#11 6#11"
      ],
      [
        "1P 3M 5P 6M 7M 9M",
        "",
        "M7add13"
      ],
      [
        "1P 3M 5P 6M 9M 11A",
        "",
        "69#11"
      ],
      [
        "1P 3m 5P 6M 9M",
        "",
        "m69 -69"
      ],
      [
        "1P 3M 5P 6m 7m",
        "",
        "7b6"
      ],
      [
        "1P 3M 5P 7M 9A 11A",
        "",
        "maj7#9#11"
      ],
      [
        "1P 3M 5P 7M 9M 11A 13M",
        "",
        "M13#11 maj13#11 M13+4 M13#4 ^13#11"
      ],
      [
        "1P 3M 5P 7M 9m",
        "",
        "M7b9"
      ],
      [
        "1P 3M 5P 7m 11A 13m",
        "",
        "7#11b13"
      ],
      [
        "1P 3M 5P 7m 13M",
        "",
        "7add6 67 7add13"
      ],
      [
        "1P 3M 5P 7m 9A 11A",
        "",
        "7#9#11"
      ],
      [
        "1P 3M 5P 7m 9A 11A 13M",
        "",
        "13#9#11"
      ],
      [
        "1P 3M 5P 7m 9A 11A 13m",
        "",
        "7#9#11b13"
      ],
      [
        "1P 3M 5P 7m 9A 13M",
        "",
        "13#9"
      ],
      [
        "1P 3M 5P 7m 9A 13m",
        "",
        "7#9b13"
      ],
      [
        "1P 3M 5P 7m 9M 11A",
        "",
        "9#11 9+4 9#4"
      ],
      [
        "1P 3M 5P 7m 9M 11A 13M",
        "",
        "13#11 13+4 13#4"
      ],
      [
        "1P 3M 5P 7m 9M 11A 13m",
        "",
        "9#11b13"
      ],
      [
        "1P 3M 5P 7m 9m 11A",
        "",
        "7b9#11"
      ],
      [
        "1P 3M 5P 7m 9m 11A 13M",
        "",
        "13b9#11"
      ],
      [
        "1P 3M 5P 7m 9m 11A 13m",
        "",
        "7b9b13#11 7b9#11b13"
      ],
      [
        "1P 3M 5P 7m 9m 13M",
        "",
        "13b9"
      ],
      [
        "1P 3M 5P 7m 9m 13m",
        "",
        "7b9b13"
      ],
      [
        "1P 3M 5P 7m 9m 9A",
        "",
        "7b9#9"
      ],
      [
        "1P 3M 5P 9M",
        "",
        "Madd9 2 add9 add2"
      ],
      [
        "1P 3M 4P 5P",
        "",
        "Madd4 add4"
      ],
      [
        "1P 3M 4P 5P 7m",
        "",
        "7susadd3 7sus4add3"
      ],
      [
        "1P 3M 5P 9m",
        "",
        "Maddb9"
      ],
      [
        "1P 3M 5d",
        "",
        "Mb5"
      ],
      [
        "1P 3M 5d 6M 7m 9M",
        "",
        "13b5"
      ],
      [
        "1P 3M 5d 7M",
        "",
        "M7b5 maj7b5 ^7b5"
      ],
      [
        "1P 3M 5d 7M 9M",
        "",
        "M9b5"
      ],
      [
        "1P 3M 5d 7m",
        "",
        "7b5"
      ],
      [
        "1P 3M 5d 7m 9M",
        "",
        "9b5"
      ],
      [
        "1P 3M 7m",
        "",
        "7no5"
      ],
      [
        "1P 3M 7m 13m",
        "",
        "7b13"
      ],
      [
        "1P 3M 7m 9M",
        "",
        "9no5"
      ],
      [
        "1P 3M 7m 9M 13M",
        "",
        "13no5"
      ],
      [
        "1P 3M 7m 9M 13m",
        "",
        "9b13"
      ],
      [
        "1P 3m 4P 5P",
        "",
        "madd4 -add4"
      ],
      [
        "1P 3m 5P 6m 7M",
        "",
        "mMaj7b6"
      ],
      [
        "1P 3m 5P 6m 7M 9M",
        "",
        "mMaj9b6"
      ],
      [
        "1P 3m 5P 7m 11P",
        "",
        "m7add11 m7add4"
      ],
      [
        "1P 3m 5P 9M",
        "",
        "madd9 madd2 -add9 -add2"
      ],
      [
        "1P 3m 5d 6M 7M",
        "",
        "o7M7"
      ],
      [
        "1P 3m 5d 7M",
        "",
        "oM7 o^7"
      ],
      [
        "1P 3m 6m 7M",
        "",
        "mb6M7"
      ],
      [
        "1P 3m 6m 7m",
        "",
        "m7#5"
      ],
      [
        "1P 3m 6m 7m 9M",
        "",
        "m9#5"
      ],
      [
        "1P 3m 5A 7m 9M 11P",
        "",
        "m11A"
      ],
      [
        "1P 3m 6m 9m",
        "",
        "mb6b9"
      ],
      [
        "1P 3m 5d 7m 9M",
        "",
        "m9b5 h9 ø9"
      ],
      [
        "1P 4P 5A 7M",
        "",
        "M7#5sus4"
      ],
      [
        "1P 4P 5A 7M 9M",
        "",
        "M9#5sus4"
      ],
      [
        "1P 4P 5A 7m",
        "",
        "7#5sus4"
      ],
      [
        "1P 4P 5P 7M",
        "",
        "M7sus4"
      ],
      [
        "1P 4P 5P 7M 9M",
        "",
        "M9sus4"
      ],
      [
        "1P 4P 5P 7m 9M",
        "",
        "9sus4 9sus"
      ],
      [
        "1P 4P 5P 7m 9M 13M",
        "",
        "13sus4 13sus"
      ],
      [
        "1P 4P 5P 7m 9m 13m",
        "",
        "7sus4b9b13 7b9b13sus4 7susb9b13"
      ],
      [
        "1P 4P 7m 10m",
        "",
        "quartal 4"
      ],
      [
        "1P 5P 7m 9m 11P",
        "",
        "11b9"
      ]
    ];
    NoChordType5 = {
      ...EmptyPcset,
      name: "",
      quality: "Unknown",
      family: "",
      complexity: 0,
      intervals: [],
      aliases: []
    };
    dictionary6 = [];
    index7 = /* @__PURE__ */ Object.create(null);
    CHORDS5.forEach(([ivls, fullName, names10]) => add11(ivls.split(" "), names10.split(" "), fullName));
    dictionary6.sort((a2, b) => a2.setNum - b.setNum);
  }
});

// node_modules/@tonaljs/scale/node_modules/@tonaljs/pitch/dist/index.mjs
var FIFTHS11, STEPS_TO_OCTS9;
var init_dist43 = __esm({
  "node_modules/@tonaljs/scale/node_modules/@tonaljs/pitch/dist/index.mjs"() {
    FIFTHS11 = [
      0,
      2,
      4,
      -1,
      1,
      3,
      5
    ];
    STEPS_TO_OCTS9 = FIFTHS11.map((fifths) => Math.floor(fifths * 7 / 12));
  }
});

// node_modules/@tonaljs/scale/node_modules/@tonaljs/interval/dist/index.mjs
function combinator5(fn) {
  return (a2, b) => {
    const coordA = interval(a2).coord;
    const coordB = interval(b).coord;
    if (coordA && coordB) {
      const coord = fn(coordA, coordB);
      return coordToInterval(coord).name;
    }
  };
}
var semitones4, IQ5, add12, subtract4;
var init_dist44 = __esm({
  "node_modules/@tonaljs/scale/node_modules/@tonaljs/interval/dist/index.mjs"() {
    init_dist43();
    init_dist6();
    init_dist3();
    semitones4 = (name3) => interval(name3).semitones;
    IQ5 = "P m M m M P d P m M m M".split(" ");
    add12 = combinator5((a2, b) => [a2[0] + b[0], a2[1] + b[1]]);
    subtract4 = combinator5((a2, b) => [a2[0] - b[0], a2[1] - b[1]]);
  }
});

// node_modules/@tonaljs/scale/node_modules/@tonaljs/chord/dist/index.mjs
function composeChordType3(symbol) {
  const dim = DIMINISHED_EXTENSION3.exec(symbol);
  if (dim) {
    const rest = symbol.slice(dim[0].length);
    const changes = rest ? parseChanges3(rest) : [];
    const dim7 = get18("dim7").intervals;
    return changes && compose3([...dim7, ...EXTENSIONS3[dim[2]]], changes);
  }
  for (let cut = symbol.length - 1; cut >= 0; cut--) {
    const rest = symbol.slice(cut);
    if (cut === 0 && !/^(\(|add|no)/.test(rest)) continue;
    const base = get18(symbol.slice(0, cut));
    if (base.empty) continue;
    const changes = parseChanges3(rest);
    const composed = changes && compose3(base.intervals, changes);
    if (composed) return composed;
  }
}
function compose3(base, changes) {
  let intervals2 = base;
  for (const change of changes) {
    intervals2 = change(intervals2);
    if (!intervals2) return void 0;
  }
  return new Set(intervals2).size === intervals2.length ? chordTypeOf4(sortIntervals3(intervals2)) : void 0;
}
function parseChanges3(src) {
  const changes = [];
  let rest = src;
  let inParens = false;
  while (rest.length) if (inParens && /^[,\s]/.test(rest)) rest = rest.slice(1);
  else if (!inParens && /^\s*\(/.test(rest)) {
    rest = rest.replace(/^\s*\(/, "");
    inParens = true;
    if (rest[0] === ")") return void 0;
  } else if (inParens && rest[0] === ")") {
    rest = rest.slice(1);
    inParens = false;
  } else {
    const m = TOKEN3.exec(rest);
    const change = m && changeOf3(m[1] === "add", m[2], inParens);
    if (!m || !change) return void 0;
    changes.push(change);
    rest = rest.slice(m[0].length);
  }
  return inParens || !changes.length ? void 0 : changes;
}
function changeOf3(add13, token, inParens) {
  if (token === "no3") return without3(["3m", "3M"]);
  if (token === "no5") return without3([
    "5P",
    "5d",
    "5A"
  ]);
  if (token.startsWith("sus")) {
    const sus = token === "sus2" ? "2M" : "4P";
    return add13 ? void 0 : (ivls) => [...without3(["3m", "3M"])(ivls), sus];
  }
  if (MAJOR_SEVENTH3.includes(token)) {
    if (add13) return void 0;
    return (ivls) => !inParens && ivls.some((ivl) => SEVENTHS3.includes(ivl)) ? void 0 : [...without3(["7m", "7d"])(ivls), "7M"];
  }
  const interval4 = TONES3[token];
  if (!interval4) return void 0;
  const natural = /^\d/.test(token);
  if (add13 ? FIFTHS12.includes(interval4) : natural && !BARE3.includes(token)) return;
  if (!add13 && natural && !inParens) return void 0;
  return natural ? withInterval3(interval4) : altered3(interval4);
}
function without3(remove) {
  return (ivls) => ivls.filter((ivl) => !remove.includes(ivl));
}
function withInterval3(interval4) {
  return (ivls) => ivls.includes(interval4) ? ivls : [...ivls, interval4];
}
function altered3(interval4) {
  const num3 = interval4.slice(0, -1);
  const natural = num3 + ([
    "4",
    "5",
    "11"
  ].includes(num3) ? "P" : "M");
  return (ivls) => withInterval3(interval4)(without3([natural])(ivls));
}
function sortIntervals3(intervals2) {
  return intervals2.map((ivl, i) => [
    semitones4(ivl),
    i,
    ivl
  ]).sort((a2, b) => a2[0] - b[0] || a2[1] - b[1]).map(([, , ivl]) => ivl);
}
function chordTypeOf4(intervals2) {
  const same = (other) => other.length === intervals2.length && other.every((ivl) => intervals2.includes(ivl));
  const listed = all7().find((type) => same(type.intervals));
  if (listed) return listed;
  return {
    ...get(intervals2),
    name: "",
    quality: qualityOf3(intervals2),
    family: family4(intervals2),
    complexity: complexity4(intervals2),
    intervals: intervals2,
    aliases: []
  };
}
function qualityOf3(intervals2) {
  return intervals2.includes("5A") ? "Augmented" : intervals2.includes("3M") ? "Major" : intervals2.includes("5d") ? "Diminished" : intervals2.includes("3m") ? "Minor" : "Unknown";
}
function tokenize6(name3) {
  if (typeof name3 !== "string") return [
    "",
    "",
    ""
  ];
  const [letter, acc, oct, type] = tokenizeNote(name3);
  if (letter === "") return tokenizeBass3("", name3);
  else if (letter === "A" && type === "ug") return tokenizeBass3("", "aug");
  else return tokenizeBass3(letter + acc, oct + type);
}
function tokenizeBass3(note3, chord2) {
  const split = chord2.split("/");
  if (split.length === 1) return [
    note3,
    split[0],
    ""
  ];
  const [letter, acc, oct, type] = tokenizeNote(split[1]);
  if (letter !== "" && oct === "" && type === "") return [
    note3,
    split[0],
    letter + acc
  ];
  else return [
    note3,
    chord2,
    ""
  ];
}
function get20(src) {
  if (Array.isArray(src)) return getChord4(src[1] || "", src[0], src[2]);
  else if (typeof src !== "string" || src === "") return NoChord4;
  else {
    const [tonic, type, bass] = tokenize6(src);
    const chord2 = getChord4(type, tonic, bass);
    return chord2.empty ? getChord4(src) : chord2;
  }
}
function getChord4(typeName, optionalTonic, optionalBass) {
  if (typeof typeName !== "string") return NoChord4;
  if (!optionalTonic && !optionalBass && isNoChord3(typeName)) return NoChordSymbol3;
  let listed = get18(typeName);
  let composed = listed.empty ? composeChordType3(typeName) : void 0;
  const compact3 = typeName.replace(/\s+/g, "");
  if (listed.empty && !composed && compact3 !== typeName) {
    typeName = compact3;
    listed = get18(typeName);
    composed = listed.empty ? composeChordType3(typeName) : void 0;
  }
  const type = composed || listed;
  const tonic = note(optionalTonic || "");
  const bass = note(optionalBass || "");
  if (type.empty || optionalTonic && tonic.empty || optionalBass && bass.empty) return NoChord4;
  const bassInterval = distance(tonic.pc, bass.pc);
  const bassIndex = type.intervals.indexOf(bassInterval);
  const hasRoot = bassIndex >= 0;
  const root = hasRoot ? bass : note("");
  const rootDegree = bassIndex === -1 ? NaN : bassIndex + 1;
  const hasBass = bass.pc && bass.pc !== tonic.pc;
  const intervals2 = Array.from(type.intervals);
  if (hasRoot) for (let i = 1; i < rootDegree; i++) {
    const num3 = intervals2[0][0];
    const quality2 = intervals2[0][1];
    const newNum = parseInt(num3, 10) + 7;
    intervals2.push(`${newNum}${quality2}`);
    intervals2.shift();
  }
  else if (hasBass) {
    const ivl = subtract4(distance(tonic.pc, bass.pc), "8P");
    if (ivl) intervals2.unshift(ivl);
  }
  const notes3 = tonic.empty ? [] : intervals2.map((i) => transpose(tonic.pc, i));
  typeName = composed || type.aliases.indexOf(typeName) !== -1 ? typeName : type.aliases[0];
  const symbol = `${tonic.empty ? "" : tonic.pc}${typeName}${hasRoot && rootDegree > 1 ? "/" + root.pc : hasBass ? "/" + bass.pc : ""}`;
  const tonicName = optionalTonic ? tonic.pc : "";
  const name3 = `${type.name ? `${tonicName ? tonicName + " " : ""}${type.name}` : tonicName + typeName}${hasRoot && rootDegree > 1 ? " over " + root.pc : hasBass ? " over " + bass.pc : ""}`;
  return {
    ...type,
    name: name3,
    symbol,
    tonic: tonic.pc,
    type: type.name,
    root: root.pc,
    bass: hasBass ? bass.pc : "",
    intervals: intervals2,
    rootDegree,
    notes: notes3
  };
}
var SEVENTHS3, TONES3, FIFTHS12, BARE3, MAJOR_SEVENTH3, DIMINISHED_EXTENSION3, EXTENSIONS3, TOKEN3, CONTAINED_TYPES3, NoChord4, NoChordSymbol3, isNoChord3;
var init_dist45 = __esm({
  "node_modules/@tonaljs/scale/node_modules/@tonaljs/chord/dist/index.mjs"() {
    init_dist12();
    init_dist42();
    init_dist44();
    init_dist10();
    init_dist6();
    init_dist5();
    init_dist19();
    SEVENTHS3 = [
      "7m",
      "7M",
      "7d"
    ];
    TONES3 = {
      "2": "9M",
      "4": "4P",
      "6": "6M",
      b6: "6m",
      "9": "9M",
      b9: "9m",
      "#9": "9A",
      "+9": "9A",
      "11": "11P",
      "#11": "11A",
      "+11": "11A",
      "#4": "11A",
      "+4": "11A",
      "13": "13M",
      b13: "13m",
      b5: "5d",
      "#5": "5A",
      "+5": "5A"
    };
    FIFTHS12 = ["5d", "5A"];
    BARE3 = [
      "6",
      "9",
      "11",
      "13"
    ];
    MAJOR_SEVENTH3 = [
      "maj7",
      "Maj7",
      "ma7",
      "M7",
      "Δ7",
      "^7"
    ];
    DIMINISHED_EXTENSION3 = /^(dim|o|°)(9|11)(?!\d)/;
    EXTENSIONS3 = {
      "9": ["9M"],
      "11": ["9M", "11P"]
    };
    TOKEN3 = /^(add)?([b#+]?\d+|no[35]|sus[24]?|maj7|Maj7|ma7|M7|Δ7|\^7)/;
    CONTAINED_TYPES3 = [
      "M",
      "m",
      "dim",
      "aug",
      "maj7",
      "7",
      "m7",
      "m7b5",
      "dim7",
      "mMaj7",
      "6",
      "m6"
    ].map((name3) => ({
      name: name3,
      symbol: name3 === "M" ? "" : name3,
      intervals: get18(name3).intervals
    }));
    NoChord4 = {
      empty: true,
      name: "",
      symbol: "",
      root: "",
      bass: "",
      rootDegree: 0,
      type: "",
      tonic: null,
      setNum: NaN,
      quality: "Unknown",
      family: "",
      complexity: 0,
      chroma: "",
      normalized: "",
      aliases: [],
      notes: [],
      intervals: []
    };
    NoChordSymbol3 = {
      ...NoChord4,
      empty: false,
      name: "no chord",
      symbol: "N.C.",
      type: "no chord",
      aliases: ["N.C.", "NC"]
    };
    isNoChord3 = (name3) => /^N\.?C\.?$/i.test(name3);
  }
});

// node_modules/@tonaljs/scale/dist/index.mjs
function rank(notes3, options = {}) {
  const input = (Array.isArray(notes3) ? notes3 : []).map((n) => note(n)).filter((n) => !n.empty).map((n) => ({
    name: n.pc,
    chroma: n.chroma
  }));
  const chords3 = (options.chords ?? []).map((name3) => ({
    name: name3,
    chord: get20(name3)
  })).filter(({ chord: chord2 }) => !chord2.empty && chord2.tonic).map(({ name: name3, chord: chord2 }) => ({
    name: name3,
    root: note(chord2.tonic).chroma,
    chromas: chord2.notes.map((n) => note(n).chroma)
  }));
  if (!input.length && !chords3.length) return [];
  const pool = [...input, ...(options.chords ?? []).flatMap((name3) => get20(name3).notes.map((n) => ({
    name: note(n).pc,
    chroma: note(n).chroma
  })))];
  const pcs = new Set(pool.map((n) => n.chroma));
  const written2 = /* @__PURE__ */ new Map();
  for (const n of input) if (!written2.has(n.chroma)) written2.set(n.chroma, n.name);
  for (const c of options.chords ?? []) {
    const tonic = get20(c).tonic;
    if (tonic) {
      const pc = note(tonic);
      if (!written2.has(pc.chroma)) written2.set(pc.chroma, pc.pc);
    }
  }
  const inputNames = new Set(pool.map((n) => n.name));
  const types = (options.types ?? DEFAULT_TYPES).map((name3) => get4(name3)).filter((t) => !t.empty);
  const candidates = [];
  types.forEach((type, typeIndex) => {
    for (let chroma5 = 0; chroma5 < 12; chroma5++) {
      const tonic = spell(chroma5, type.intervals);
      const scale2 = type.intervals.map((ivl) => note(transpose(tonic, ivl)).pc);
      const scalePcs = new Set(scale2.map((n) => note(n).chroma));
      const matched = [...pcs].filter((pc) => scalePcs.has(pc)).length;
      const fits = chords3.filter((c) => c.chromas.every((pc) => scalePcs.has(pc)));
      if (!matched && !fits.length) continue;
      const fifth = (chroma5 + 7) % 12;
      const first = (list, pc) => list.length ? +(at(list[0]) === pc) + +(at(list[list.length - 1]) === pc) : 0;
      const missing = scale2.filter((n) => !pcs.has(note(n).chroma));
      candidates.push({
        name: `${tonic} ${type.name}`,
        tonic,
        type: type.name,
        matched,
        missing,
        outside: unique(pool.filter((n) => !scalePcs.has(n.chroma)).map((n) => n.name)),
        chordsOutside: chords3.filter((c) => !fits.includes(c)).map((c) => c.name),
        key: [
          -matched,
          -fits.length,
          missing.length ? 1 : 0,
          tierOf(type.name),
          -first(chords3, chroma5),
          -chords3.filter((c) => c.root === chroma5).length,
          -first(input, chroma5),
          -input.filter((n) => n.chroma === chroma5).length,
          -chords3.filter((c) => c.root === fifth).length,
          -input.filter((n) => n.chroma === fifth).length,
          typeIndex
        ]
      });
    }
  });
  function spell(chroma5, intervals2) {
    const given = written2.get(chroma5);
    if (given) return given;
    const options2 = [SHARPS2[chroma5], FLATS2[chroma5]].map((tonic) => {
      const scale2 = intervals2.map((ivl) => note(transpose(tonic, ivl)).pc);
      return {
        tonic,
        same: scale2.filter((n) => inputNames.has(n)).length,
        acc: accidentals3(scale2)
      };
    });
    options2.sort((a2, b) => b.same - a2.same || a2.acc - b.acc);
    return options2[0].tonic;
  }
  candidates.sort((a2, b) => {
    for (let i = 0; i < a2.key.length; i++) if (a2.key[i] !== b.key[i]) return a2.key[i] - b.key[i];
    return a2.tonic < b.tonic ? -1 : a2.tonic > b.tonic ? 1 : 0;
  });
  const limit = options.limit ?? candidates.length;
  return candidates.slice(0, Math.max(0, limit)).map(({ key: _key, ...rest }) => rest);
}
function tokenize7(name3) {
  if (typeof name3 !== "string") return ["", ""];
  const i = name3.indexOf(" ");
  const tonic = note(name3.substring(0, i));
  if (tonic.empty) {
    const n = note(name3);
    return n.empty ? ["", name3.toLowerCase()] : [n.name, ""];
  }
  const type = name3.substring(i + 1).toLowerCase();
  return [tonic.name, type.length ? type : ""];
}
function get21(src) {
  const tokens = Array.isArray(src) ? src : tokenize7(src);
  const tonic = note(tokens[0]).name;
  const st = get4(tokens[1]);
  if (st.empty) return NoScale;
  const type = st.name;
  const notes3 = tonic ? st.intervals.map((i) => transpose(tonic, i)) : [];
  const name3 = tonic ? tonic + " " + type : type;
  return {
    ...st,
    name: name3,
    type,
    tonic,
    notes: notes3
  };
}
function detect2(notes3, options = {}) {
  if (!Array.isArray(notes3)) return [];
  const notesChroma = chroma(notes3);
  const tonic = note(options.tonic ?? notes3[0] ?? "");
  const tonicChroma = tonic.chroma;
  if (tonicChroma === void 0) return [];
  const pitchClasses = notesChroma.split("");
  pitchClasses[tonicChroma] = "1";
  const scaleChroma = rotate2(tonicChroma, pitchClasses).join("");
  const match = all3().find((scaleType2) => scaleType2.chroma === scaleChroma);
  const results = [];
  if (match) results.push(tonic.name + " " + match.name);
  if (options.match === "exact") return results;
  extended2(scaleChroma).forEach((scaleName) => {
    results.push(tonic.name + " " + scaleName);
  });
  return results;
}
function scaleChords(name3) {
  const s = get21(name3);
  const inScale = isSubsetOf(s.chroma);
  return all7().filter((chord2) => inScale(chord2.chroma)).map((chord2) => chord2.aliases[0]);
}
function outside(scale2, chord2) {
  const scaleNotes2 = Array.isArray(scale2) ? scale2 : get21(scale2).notes;
  const chordNotes = Array.isArray(chord2) ? chord2 : get20(chord2).notes;
  const inScale = chroma(scaleNotes2);
  if (!inScale.includes("1")) return [];
  const seen = /* @__PURE__ */ new Set();
  return chordNotes.map((name3) => note(name3)).filter(({ empty, chroma: chroma5 }) => {
    if (empty || seen.has(chroma5)) return false;
    seen.add(chroma5);
    return inScale[chroma5] === "0";
  }).map(({ pc }) => pc);
}
function extended2(name3) {
  const chroma5 = isChroma(name3) ? name3 : get21(name3).chroma;
  const isSuperset = isSupersetOf(chroma5);
  return all3().filter((scale2) => isSuperset(scale2.chroma)).map((scale2) => scale2.name);
}
function reduced2(name3) {
  const isSubset = isSubsetOf(get21(name3).chroma);
  return all3().filter((scale2) => isSubset(scale2.chroma)).map((scale2) => scale2.name);
}
function scaleNotes(notes3) {
  if (!Array.isArray(notes3)) return [];
  const pcset3 = notes3.map((n) => note(n).pc).filter((x) => x);
  const tonic = pcset3[0];
  const scale2 = sortedUniqNames(pcset3);
  return rotate2(scale2.indexOf(tonic), scale2);
}
function modeNames(name3) {
  const s = get21(name3);
  if (s.empty) return [];
  const tonics = s.tonic ? s.notes : s.intervals;
  return modes(s.chroma).map((chroma5, i) => {
    const modeName = get21(chroma5).name;
    return modeName ? [tonics[i], modeName] : ["", ""];
  }).filter((x) => x[0]);
}
function getNoteNameOf(scale2) {
  const names10 = Array.isArray(scale2) ? scaleNotes(scale2) : get21(scale2).notes;
  const chromas2 = names10.map((name3) => note(name3).chroma);
  return (noteOrMidi) => {
    const currNote = typeof noteOrMidi === "number" ? note(fromMidi(noteOrMidi)) : note(noteOrMidi);
    const height2 = currNote.height;
    if (height2 === void 0) return void 0;
    const chroma5 = height2 % 12;
    const position = chromas2.indexOf(chroma5);
    if (position === -1) return void 0;
    return enharmonic(currNote.name, names10[position]);
  };
}
function rangeOf(scale2) {
  const getName = getNoteNameOf(scale2);
  return (fromNote, toNote) => {
    const from = note(fromNote).height;
    const to = note(toNote).height;
    if (from === void 0 || to === void 0) return [];
    return range2(from, to).map(getName).filter((x) => x);
  };
}
function parseStep(step) {
  if (typeof step === "number") return Number.isInteger(step) ? [step, 0] : void 0;
  const m = typeof step === "string" ? STEP_REGEX.exec(step) : null;
  if (!m) return void 0;
  const alt = m[2][0] === "b" ? -m[2].length : m[2].length;
  return [Number(m[1]), alt];
}
function alter(noteName, alt) {
  return alt === 0 ? noteName : transpose(noteName, [7 * alt, -4 * alt]);
}
function degrees2(scaleName) {
  const { intervals: intervals2, tonic } = get21(scaleName);
  const transpose7 = tonicIntervalsTransposer(intervals2, tonic);
  return (degree) => {
    const step = parseStep(degree);
    if (!step || step[0] === 0) return "";
    const [num3, alt] = step;
    return alter(transpose7(num3 > 0 ? num3 - 1 : num3), alt);
  };
}
function steps2(scaleName) {
  const { intervals: intervals2, tonic } = get21(scaleName);
  const transpose7 = tonicIntervalsTransposer(intervals2, tonic);
  return (step) => {
    const parsed = parseStep(step);
    return parsed ? alter(transpose7(parsed[0]), parsed[1]) : "";
  };
}
function scaleStepper(scaleName) {
  const { intervals: intervals2, tonic } = get21(scaleName);
  const pc = note(tonic ?? "").pc;
  if (!pc || !intervals2.length) return void 0;
  const ref = pc + "4";
  const refHeight = note(ref).height;
  const len = intervals2.length;
  const stepName = tonicIntervalsTransposer(intervals2, ref);
  const closest = (height2) => {
    const base = Math.floor((height2 - refHeight) / 12) * len;
    let best = base;
    let dist = Infinity;
    for (let step = base - 1; step <= base + len; step++) {
      const d = note(stepName(step)).height - height2;
      if (Math.abs(d) < Math.abs(dist) || d === -dist && d > 0) {
        best = step;
        dist = d;
      }
    }
    return [best, dist];
  };
  return {
    stepName,
    closest
  };
}
function heightOf2(n) {
  return n.oct === void 0 ? note(n.pc + "4").height : n.height;
}
function transposeBySteps(scaleName, noteName, steps3) {
  const n = note(noteName);
  const stepper = scaleStepper(scaleName);
  if (n.empty || !stepper || !Number.isInteger(steps3)) return "";
  const [step, dist] = stepper.closest(heightOf2(n));
  if (dist !== 0) return "";
  const name3 = stepper.stepName(step + steps3);
  return n.oct === void 0 ? note(name3).pc : name3;
}
function nearest2(scaleName, noteName) {
  const n = note(noteName);
  const stepper = scaleStepper(scaleName);
  if (n.empty || !stepper) return "";
  const [step] = stepper.closest(heightOf2(n));
  const name3 = stepper.stepName(step);
  return n.oct === void 0 ? note(name3).pc : name3;
}
function chords2(scaleName, options = {}) {
  const { size = 3, step = 2 } = options;
  const { intervals: intervals2, tonic, empty } = get21(scaleName);
  if (empty || !tonic) return [];
  if (options.all) return allChords(scaleName, options);
  if (!isCount(size) || !isCount(step)) return [];
  const stepName = steps2(scaleName);
  return intervals2.map((_2, index8) => {
    const notes3 = range2(0, size - 1).map((i) => stepName(index8 + i * step));
    return {
      degree: index8 + 1,
      notes: notes3,
      symbol: chordSymbol(notes3)
    };
  });
}
function allChords(scaleName, options) {
  const scale2 = get21(scaleName);
  const types = options.types ? options.types.map((t) => get18(t)).filter((t) => !t.empty) : all7();
  const common = options.order !== "dictionary";
  const pcs = scale2.notes.map((n) => note(n));
  const chromas2 = new Set(pcs.map((p2) => p2.chroma));
  const result = [];
  pcs.forEach((root, index8) => {
    const found = [];
    types.forEach((type, at2) => {
      const notes3 = type.intervals.map((ivl) => transpose(root.name, ivl));
      if (!notes3.every((n) => chromas2.has(note(n).chroma))) return;
      const alias = type.aliases[0] ?? "";
      const symbol = type.name === "major" ? root.pc : root.pc + alias;
      const has2 = (num3) => type.intervals.some((ivl) => ivl.startsWith(num3));
      found.push({
        chord: {
          degree: index8 + 1,
          notes: notes3,
          symbol
        },
        complexity: type.complexity,
        shape: has2("3") ? has2("5") ? 0 : 1 : 2,
        at: at2
      });
    });
    if (common) found.sort((a2, b) => a2.complexity - b.complexity || a2.shape - b.shape || a2.at - b.at);
    result.push(...found.map((f) => f.chord));
  });
  return result;
}
function chordSymbol(notes3) {
  const root = note(notes3[0]).pc;
  const symbol = detect(notes3, {
    missingFifth: false,
    compose: false
  }).find((name3) => !name3.includes("/"));
  if (!symbol) return "";
  const type = symbol.slice(root.length);
  return get18(type).name === "major" ? root : symbol;
}
function approachNote(target, interval4, simpler = false) {
  const name3 = transpose(target, interval4);
  if (simpler) return simplify2(name3);
  return /bb|##/.test(name3) ? enharmonic(name3) : name3;
}
function approaches(scaleName, target) {
  const n = note(target);
  if (n.empty || n.oct === void 0) return { ...NoApproachNotes };
  const name3 = n.name;
  const below = approachNote(name3, "-2m");
  const above = approachNote(name3, "2m", true);
  const stepper = scaleStepper(scaleName);
  let scaleBelow = "";
  let scaleAbove = "";
  if (stepper) {
    const [step, dist] = stepper.closest(n.height);
    scaleBelow = stepper.stepName(dist < 0 ? step : step - 1);
    scaleAbove = stepper.stepName(dist > 0 ? step : step + 1);
  }
  return {
    below,
    above,
    scaleBelow,
    scaleAbove,
    dominantBelow: approachNote(name3, "-4P"),
    dominantAbove: approachNote(name3, "5P"),
    enclosure: scaleAbove ? [scaleAbove, below] : [],
    chromaticEnclosure: [above, below],
    doubleBelow: [approachNote(name3, "-2M"), below],
    doubleAbove: [approachNote(name3, "2M", true), above]
  };
}
var TIERS, DEFAULT_TYPES, tierOf, SHARPS2, FLATS2, accidentals3, at, unique, NoScale, names8, scale, STEP_REGEX, isCount, NoApproachNotes, scale_default;
var init_dist46 = __esm({
  "node_modules/@tonaljs/scale/dist/index.mjs"() {
    init_dist45();
    init_dist12();
    init_dist42();
    init_dist9();
    init_dist29();
    init_dist10();
    init_dist6();
    init_dist5();
    init_dist19();
    TIERS = [
      ["major", "minor"],
      ["harmonic minor", "melodic minor"],
      [
        "dorian",
        "phrygian",
        "lydian",
        "mixolydian",
        "locrian",
        "major pentatonic",
        "minor pentatonic"
      ],
      ["major blues", "minor blues"]
    ];
    DEFAULT_TYPES = TIERS.flat();
    tierOf = (type) => {
      const i = TIERS.findIndex((tier) => tier.includes(type));
      return i === -1 ? TIERS.length : i;
    };
    SHARPS2 = "C C# D D# E F F# G G# A A# B".split(" ");
    FLATS2 = "C Db D Eb E F Gb G Ab A Bb B".split(" ");
    accidentals3 = (names10) => names10.reduce((sum, n) => sum + Math.abs(note(n).alt), 0);
    at = (item) => item.root ?? item.chroma;
    unique = (list) => [...new Set(list)];
    NoScale = {
      empty: true,
      name: "",
      type: "",
      tonic: null,
      setNum: NaN,
      chroma: "",
      normalized: "",
      aliases: [],
      notes: [],
      intervals: [],
      family: "",
      degree: 0
    };
    names8 = names2;
    scale = get21;
    STEP_REGEX = /^(-?\d+)(#+|b+|)$/;
    isCount = (n) => Number.isInteger(n) && n > 0;
    NoApproachNotes = {
      below: "",
      above: "",
      scaleBelow: "",
      scaleAbove: "",
      dominantBelow: "",
      dominantAbove: "",
      enclosure: [],
      chromaticEnclosure: [],
      doubleBelow: [],
      doubleAbove: []
    };
    scale_default = {
      approaches,
      chords: chords2,
      degrees: degrees2,
      detect: detect2,
      extended: extended2,
      get: get21,
      modeNames,
      names: names8,
      nearest: nearest2,
      outside,
      rangeOf,
      rank,
      reduced: reduced2,
      scaleChords,
      scaleNotes,
      steps: steps2,
      tokenize: tokenize7,
      transposeBySteps,
      scale
    };
  }
});

// node_modules/@tonaljs/time-signature/dist/index.mjs
function names9() {
  return NAMES3.slice();
}
function get22(literal) {
  const stringifiedLiteral = JSON.stringify(literal);
  const cached3 = CACHE.get(stringifiedLiteral);
  if (cached3) return cached3;
  const ts = build(parse7(literal));
  if (!ts.empty) CACHE.set(stringifiedLiteral, ts);
  return ts;
}
function parse7(literal) {
  if (typeof literal === "string") {
    const [_2, up2, low] = REGEX10.exec(ALIASES.get(literal) ?? literal) || [];
    return parse7([up2, low]);
  }
  if (!Array.isArray(literal)) return [0, 0];
  const [up, down] = literal;
  const denominator = +down;
  if (typeof up === "number") return [up, denominator];
  if (typeof up !== "string") return [0, 0];
  const list = up.split("+").map((n) => +n);
  return list.length === 1 ? [list[0], denominator] : [list, denominator];
}
function build([up, down]) {
  const parts = Array.isArray(up) ? up : [up];
  if (!parts.every(isPositiveInteger) || !isPositiveInteger(down)) return NONE;
  const upper = parts.reduce((a2, b) => a2 + b, 0);
  const lower = down;
  const name3 = Array.isArray(up) ? `${up.join("+")}/${down}` : `${up}/${down}`;
  const additive = Array.isArray(up) ? up : [];
  return {
    empty: false,
    name: name3,
    type: lower === 4 || lower === 2 ? "simple" : lower >= 8 && isPowerOfTwo(lower) && upper % 3 === 0 ? "compound" : isPowerOfTwo(lower) ? "irregular" : "irrational",
    upper,
    lower,
    additive
  };
}
var NONE, NAMES3, REGEX10, ALIASES, CACHE, time_signature_default, isPowerOfTwo, isPositiveInteger;
var init_dist47 = __esm({
  "node_modules/@tonaljs/time-signature/dist/index.mjs"() {
    NONE = {
      empty: true,
      name: "",
      upper: void 0,
      lower: void 0,
      type: void 0,
      additive: []
    };
    NAMES3 = [
      "4/4",
      "3/4",
      "2/4",
      "2/2",
      "12/8",
      "9/8",
      "6/8",
      "3/8"
    ];
    REGEX10 = /^(\d*\d(?:\+\d)*)\/(\d+)$/;
    ALIASES = /* @__PURE__ */ new Map([
      ["C", "4/4"],
      ["c", "4/4"],
      ["C|", "2/2"],
      ["¢", "2/2"]
    ]);
    CACHE = /* @__PURE__ */ new Map();
    time_signature_default = {
      names: names9,
      parse: parse7,
      get: get22
    };
    isPowerOfTwo = (x) => Math.log(x) / Math.log(2) % 1 === 0;
    isPositiveInteger = (x) => Number.isInteger(x) && x > 0;
  }
});

// node_modules/@tonaljs/tonal/dist/index.mjs
var dist_exports3 = {};
__export(dist_exports3, {
  AbcNotation: () => abc_notation_default,
  Array: () => dist_exports,
  Chord: () => chord_default,
  ChordDictionary: () => ChordDictionary,
  ChordType: () => chord_type_default,
  Collection: () => collection_default,
  Core: () => dist_exports2,
  DurationValue: () => duration_value_default,
  Interval: () => interval_default,
  Key: () => key_default,
  Midi: () => midi_default,
  Mode: () => mode_default,
  Note: () => note_default,
  PcSet: () => PcSet,
  Pcset: () => pcset_default,
  Progression: () => progression_default,
  Range: () => range_default,
  RomanNumeral: () => roman_numeral_default,
  Scale: () => scale_default,
  ScaleDictionary: () => ScaleDictionary,
  ScaleType: () => scale_type_default,
  TimeSignature: () => time_signature_default,
  Tonal: () => Tonal,
  accToAlt: () => accToAlt2,
  altToAcc: () => altToAcc2,
  chroma: () => chroma2,
  coordToInterval: () => coordToInterval2,
  coordToNote: () => coordToNote2,
  coordinates: () => coordinates3,
  deprecate: () => deprecate,
  distance: () => distance3,
  fillStr: () => fillStr6,
  height: () => height,
  interval: () => interval2,
  isNamed: () => isNamed,
  isNamedPitch: () => isNamedPitch3,
  isPitch: () => isPitch3,
  midi: () => midi,
  note: () => note2,
  pitch: () => pitch4,
  stepToLetter: () => stepToLetter2,
  tokenizeInterval: () => tokenizeInterval2,
  tokenizeNote: () => tokenizeNote2,
  tonicIntervalsTransposer: () => tonicIntervalsTransposer2,
  transpose: () => transpose3
});
var Tonal, PcSet, ChordDictionary, ScaleDictionary;
var init_dist48 = __esm({
  "node_modules/@tonaljs/tonal/dist/index.mjs"() {
    init_dist7();
    init_dist8();
    init_dist20();
    init_dist18();
    init_dist9();
    init_dist17();
    init_dist21();
    init_dist23();
    init_dist37();
    init_dist28();
    init_dist40();
    init_dist29();
    init_dist10();
    init_dist36();
    init_dist41();
    init_dist31();
    init_dist46();
    init_dist19();
    init_dist47();
    init_dist17();
    Tonal = dist_exports2;
    PcSet = pcset_default;
    ChordDictionary = chord_type_default;
    ScaleDictionary = scale_type_default;
  }
});

// node_modules/chord-voicings/dist/getBestVoicing.js
var require_getBestVoicing = __commonJS({
  "node_modules/chord-voicings/dist/getBestVoicing.js"(exports) {
    "use strict";
    exports.__esModule = true;
    exports.getBestVoicing = void 0;
    function getBestVoicing(voicingOptions) {
      var chord2 = voicingOptions.chord, range3 = voicingOptions.range, finder = voicingOptions.finder, picker = voicingOptions.picker, lastVoicing = voicingOptions.lastVoicing;
      var voicings = finder(chord2, range3);
      if (!voicings.length) {
        return [];
      }
      return picker(voicings, lastVoicing);
    }
    exports.getBestVoicing = getBestVoicing;
  }
});

// node_modules/chord-voicings/dist/tokenizeChord.js
var require_tokenizeChord = __commonJS({
  "node_modules/chord-voicings/dist/tokenizeChord.js"(exports) {
    "use strict";
    exports.__esModule = true;
    exports.tokenizeChord = void 0;
    function tokenizeChord(chord2) {
      var match = (chord2 || "").match(/^([A-G][b#]*)([^\/]*)[\/]?([A-G][b#]*)?$/);
      if (!match) {
        return [];
      }
      return match.slice(1);
    }
    exports.tokenizeChord = tokenizeChord;
  }
});

// node_modules/chord-voicings/dist/voicingsInRange.js
var require_voicingsInRange = __commonJS({
  "node_modules/chord-voicings/dist/voicingsInRange.js"(exports) {
    "use strict";
    exports.__esModule = true;
    exports.voicingsInRange = void 0;
    var tonal_1 = (init_dist48(), __toCommonJS(dist_exports3));
    var dictionaryVoicing_1 = require_dictionaryVoicing();
    var tokenizeChord_1 = require_tokenizeChord();
    function voicingsInRange(chord2, dictionary7, range3) {
      if (dictionary7 === void 0) {
        dictionary7 = dictionaryVoicing_1.lefthand;
      }
      if (range3 === void 0) {
        range3 = ["D3", "A4"];
      }
      var _a = (0, tokenizeChord_1.tokenizeChord)(chord2), tonic = _a[0], symbol = _a[1];
      if (!dictionary7[symbol]) {
        return [];
      }
      var voicings = dictionary7[symbol].map(function(intervals2) {
        return intervals2.split(" ");
      });
      var notesInRange = tonal_1.Range.chromatic(range3);
      return voicings.reduce(function(voiced, voicing) {
        var relativeIntervals = voicing.map(function(interval4) {
          return tonal_1.Interval.substract(interval4, voicing[0]);
        });
        var bottomPitchClass = tonal_1.Note.transpose(tonic, voicing[0]);
        var starts = notesInRange.filter(function(note3) {
          return tonal_1.Note.chroma(note3) === tonal_1.Note.chroma(bottomPitchClass);
        }).filter(function(note3) {
          return tonal_1.Note.midi(tonal_1.Note.transpose(note3, relativeIntervals[relativeIntervals.length - 1])) <= tonal_1.Note.midi(range3[1]);
        }).map(function(note3) {
          return tonal_1.Note.enharmonic(note3, bottomPitchClass);
        });
        var notes3 = starts.map(function(start) {
          return relativeIntervals.map(function(interval4) {
            return tonal_1.Note.transpose(start, interval4);
          });
        });
        return voiced.concat(notes3);
      }, []);
    }
    exports.voicingsInRange = voicingsInRange;
  }
});

// node_modules/chord-voicings/dist/dictionaryVoicing.js
var require_dictionaryVoicing = __commonJS({
  "node_modules/chord-voicings/dist/dictionaryVoicing.js"(exports) {
    "use strict";
    var __assign = exports && exports.__assign || function() {
      __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
          s = arguments[i];
          for (var p2 in s) if (Object.prototype.hasOwnProperty.call(s, p2))
            t[p2] = s[p2];
        }
        return t;
      };
      return __assign.apply(this, arguments);
    };
    var __rest = exports && exports.__rest || function(s, e) {
      var t = {};
      for (var p2 in s) if (Object.prototype.hasOwnProperty.call(s, p2) && e.indexOf(p2) < 0)
        t[p2] = s[p2];
      if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p2 = Object.getOwnPropertySymbols(s); i < p2.length; i++) {
          if (e.indexOf(p2[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p2[i]))
            t[p2[i]] = s[p2[i]];
        }
      return t;
    };
    exports.__esModule = true;
    exports.dictionaryVoicing = exports.dictionaryVoicingFinder = exports.triads = exports.guidetones = exports.lefthand = void 0;
    var getBestVoicing_1 = require_getBestVoicing();
    var voicingsInRange_1 = require_voicingsInRange();
    exports.lefthand = {
      m7: ["3m 5P 7m 9M", "7m 9M 10m 12P"],
      "7": ["3M 6M 7m 9M", "7m 9M 10M 13M"],
      "^7": ["3M 5P 7M 9M", "7M 9M 10M 12P"],
      "69": ["3M 5P 6A 9M"],
      m7b5: ["3m 5d 7m 8P", "7m 8P 10m 12d"],
      "7b9": ["3M 6m 7m 9m", "7m 9m 10M 13m"],
      "7b13": ["3M 6m 7m 9m", "7m 9m 10M 13m"],
      o7: ["1P 3m 5d 6M", "5d 6M 8P 10m"],
      "7#11": ["7m 9M 11A 13A"],
      "7#9": ["3M 7m 9A"],
      mM7: ["3m 5P 7M 9M", "7M 9M 10m 12P"],
      m6: ["3m 5P 6M 9M", "6M 9M 10m 12P"]
    };
    exports.guidetones = {
      m7: ["3m 7m", "7m 10m"],
      m9: ["3m 7m", "7m 10m"],
      "7": ["3M 7m", "7m 10M"],
      "^7": ["3M 7M", "7M 10M"],
      "^9": ["3M 7M", "7M 10M"],
      "69": ["3M 6M"],
      "6": ["3M 6M", "6M 10M"],
      m7b5: ["3m 7m", "7m 10m"],
      "7b9": ["3M 7m", "7m 10M"],
      "7b13": ["3M 7m", "7m 10M"],
      o7: ["3m 6M", "6M 10m"],
      "7#11": ["3M 7m", "7m 10M"],
      "7#9": ["3M 7m", "7m 10M"],
      mM7: ["3m 7M", "7M 10m"],
      m6: ["3m 6M", "6M 10m"]
    };
    exports.triads = {
      M: ["1P 3M 5P", "3M 5P 8P", "5P 8P 10M"],
      m: ["1P 3m 5P", "3m 5P 8P", "5P 8P 10m"],
      o: ["1P 3m 5d", "3m 5d 8P", "5d 8P 10m"],
      aug: ["1P 3m 5A", "3m 5A 8P", "5A 8P 10m"]
    };
    var dictionaryVoicingFinder = function(dictionary7) {
      return function(chordSymbol2, range3) {
        return (0, voicingsInRange_1.voicingsInRange)(chordSymbol2, dictionary7, range3);
      };
    };
    exports.dictionaryVoicingFinder = dictionaryVoicingFinder;
    var dictionaryVoicing = function(props) {
      var dictionary7 = props.dictionary, range3 = props.range, rest = __rest(props, ["dictionary", "range"]);
      return (0, getBestVoicing_1.getBestVoicing)(__assign(__assign({}, rest), { range: range3, finder: (0, exports.dictionaryVoicingFinder)(dictionary7) }));
    };
    exports.dictionaryVoicing = dictionaryVoicing;
  }
});

// node_modules/chord-voicings/dist/minTopNoteDiff.js
var require_minTopNoteDiff = __commonJS({
  "node_modules/chord-voicings/dist/minTopNoteDiff.js"(exports) {
    "use strict";
    exports.__esModule = true;
    exports.minTopNoteDiff = void 0;
    var tonal_1 = (init_dist48(), __toCommonJS(dist_exports3));
    function minTopNoteDiff(voicings, lastVoicing) {
      if (!lastVoicing) {
        return voicings[0];
      }
      var diff = function(voicing) {
        return Math.abs(tonal_1.Note.midi(lastVoicing[lastVoicing.length - 1]) - tonal_1.Note.midi(voicing[voicing.length - 1]));
      };
      return voicings.reduce(function(best, current) {
        return diff(current) < diff(best) ? current : best;
      }, voicings[0]);
    }
    exports.minTopNoteDiff = minTopNoteDiff;
  }
});

// node_modules/chord-voicings/dist/index.js
var require_dist = __commonJS({
  "node_modules/chord-voicings/dist/index.js"(exports) {
    "use strict";
    exports.__esModule = true;
    var dictionaryVoicing_1 = require_dictionaryVoicing();
    var minTopNoteDiff_1 = require_minTopNoteDiff();
    var getBestVoicing_1 = require_getBestVoicing();
    var tokenizeChord_1 = require_tokenizeChord();
    exports["default"] = {
      tokenizeChord: tokenizeChord_1.tokenizeChord,
      getBestVoicing: getBestVoicing_1.getBestVoicing,
      dictionaryVoicing: dictionaryVoicing_1.dictionaryVoicing,
      dictionaryVoicingFinder: dictionaryVoicing_1.dictionaryVoicingFinder,
      lefthand: dictionaryVoicing_1.lefthand,
      guidetones: dictionaryVoicing_1.guidetones,
      triads: dictionaryVoicing_1.triads,
      minTopNoteDiff: minTopNoteDiff_1.minTopNoteDiff
    };
  }
});

// node_modules/@strudel/tonal/dist/index.mjs
init_dist48();
var import_chord_voicings = __toESM(require_dist(), 1);
var t1 = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
var e1 = ["c", "db", "d", "eb", "e", "f", "gb", "g", "ab", "a", "bb", "b"];
var n1 = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
var o1 = { b: -1, "#": 1 };
var d1 = (m) => {
  const [M, ...P] = m.split("");
  return e1.indexOf(M.toLowerCase()) + P.reduce((t, e) => t + o1[e], 0);
};
function r1(m) {
  const M = (m || "").match(/^([A-G][b#]*)([^/]*)[/]?([A-G][b#]*)?$/);
  return M ? M.slice(1) : [];
}
var S = (m) => m % 12;
var U = (m) => {
  let M = Number(m);
  return isNaN(M) ? interval_default.semitones(m) : M;
};
var G2 = (m, M) => {
  if (typeof m == "number")
    return m;
  if (typeof m == "string")
    return $(m, M);
};
var s1 = (m, M = false) => {
  const P = Math.floor(m / 12) - 1;
  return (M ? n1 : t1)[m % 12] + P;
};
function c1(m, M, P = 1) {
  m = m.map((e) => typeof e == "string" ? $(e) : e);
  const t = Math.floor(M / m.length) * P * 12;
  return M = N(M, m.length), m[M] + t;
}
function W(m, M, P) {
  let t = 0, e = 1 / 0;
  return M.forEach((n, d) => {
    const r = Math.abs(n - m);
    (!P && r < e || P && r <= e) && (t = d, e = r);
  }), t;
}
var E = {};
function i1(m, M, P, t) {
  const [e, n] = scale_default.tokenize(M), d = G2(e), r = S(d);
  if (!E[n]) {
    const { intervals: a2 } = scale_default.get(`C ${n}`);
    E[n] = a2.map(U);
  }
  const o = E[n];
  if (!o)
    return null;
  let c = d;
  if (P) {
    P = G2(P, 3);
    const a2 = S(P), u = N(a2 - r, 12), g = W(u, o, t);
    m = m + g, c = P - u;
  }
  const i = Math.floor(m / o.length) * 12;
  return m = N(m, o.length), o[m] + c + i;
}
var J = {
  below: (m) => m.slice(-1)[0],
  duck: (m) => m.slice(-1)[0],
  above: (m) => m[0],
  root: (m) => m[0],
  oldabove: (m) => m[0],
  oldroot: (m) => m[0]
};
var a1 = {
  below: 1,
  duck: 1,
  above: -1,
  root: -1,
  oldabove: 1,
  oldroot: 1
};
function l1({ chord: m, dictionary: M, offset: P = 0, n: t, mode: e = "below", anchor: n = "c5", octaves: d = 1 }) {
  const [r, o] = r1(m), c = d1(r);
  n = G2((n == null ? void 0 : n.note) || n, 4);
  const i = S(n), s = M[o].map(
    (f) => (typeof f == "string" ? f.split(" ") : f).map(U)
  ), a2 = a1[e];
  let u, g, A2 = s.map((f, $2) => {
    const Y = J[e](f), k = N((i - Y - c) * a2, 12);
    return (u === void 0 || k < u) && (u = k, g = $2), k * a2;
  });
  (e === "root" || e === "oldroot") && (g = 0);
  const I2 = Math.ceil(P / s.length) * 12, N2 = N(g + P, s.length), z = s[N2], Q = J[e](z), X = n - A2[N2] + I2, B = z.map((f) => X - Q + f);
  let x = B.map((f) => s1(f));
  return e === "duck" && (x = x.filter((f, $2) => B[$2] !== n)), t !== void 0 ? [c1(x, t, d)] : x;
}
var u1 = (m) => (m <= 0 ? -1 : 1) + m * 7 + "P";
function _(m) {
  m = m.replaceAll(":", " ");
  const M = scale_default.get(m), { tonic: P, empty: t } = M;
  if (t && ct(m) || t && !P)
    throw new Error(
      `Scale name ${m} is incomplete. Make sure to use ":" instead of spaces, example: .scale("C:major")`
    );
  if (t)
    throw new Error(`Invalid scale name "${m}"`);
  return M;
}
function f1(m, M) {
  m = Math.ceil(m);
  let { intervals: P, tonic: t } = _(M);
  t = t || "C";
  const { pc: e, oct: n = 3 } = note_default.get(t), d = Math.floor(m / P.length), r = N(m, P.length), o = interval_default.add(P[r], u1(d));
  return note_default.transpose(e + n, o);
}
function L(m, M, P) {
  let { notes: t } = _(m);
  if (t = t.map((s) => note_default.get(s).pc), M = Number(M), isNaN(M))
    throw new Error(`scale offset "${M}" not a number`);
  const { pc: e, oct: n = 3 } = note_default.get(P), d = t.indexOf(e);
  if (d === -1)
    throw new Error(`note "${P}" is not in scale "${m}"`);
  let r = d, o = n, c = e;
  const i = Math.sign(M);
  for (; Math.abs(r - d) < Math.abs(M); ) {
    r += i;
    const s = N(r, t.length);
    i < 0 && c[0] === "C" && (o += i), c = t[s], i > 0 && c[0] === "C" && (o += i);
  }
  return c + o;
}
var { transpose: $1, trans: k1 } = a(["transpose", "trans"], function(M, P) {
  return P.withHap((t) => {
    const e = t.value.note ?? t.value;
    if (typeof e == "number") {
      let o;
      typeof M == "number" ? o = M : typeof M == "string" && (o = interval_default.semitones(M) || 0);
      const c = e + o;
      return typeof t.value == "object" ? t.withValue(() => ({ ...t.value, note: c })) : t.withValue(() => c);
    }
    if (typeof e != "string" || !ct(e))
      return H(`[tonal] transpose: not a note "${e}"`, "warning"), t;
    const n = isNaN(Number(M)) ? String(M) : interval_default.fromSemitones(M);
    let d = note_default.get(e);
    if (d.oct == null) {
      d.oct = 3;
      let o = note_default.get(note_default.transpose(d, n));
      d.oct = o.oct == 3 ? void 0 : 3;
    }
    const r = note_default.transpose(d, n);
    return typeof t.value == "object" ? t.withValue(() => ({ ...t.value, note: r })) : t.withValue(() => r);
  });
});
var { scaleTranspose: E1, scaleTrans: j1, strans: T1 } = a(
  ["scaleTranspose", "scaleTrans", "strans"],
  function(m, M) {
    return M.withHap((P) => {
      if (!P.context.scale)
        throw new Error("can only use scaleTranspose after .scale");
      if (typeof P.value == "object")
        return P.withValue(() => ({
          ...P.value,
          note: L(P.context.scale, Number(m), P.value.note)
        }));
      if (typeof P.value != "string")
        throw new Error("can only use scaleTranspose with notes");
      return P.withValue(() => L(P.context.scale, Number(m), P.value));
    });
  }
);
function b1(m) {
  let M = Number(m), P = 0;
  if (isNaN(M)) {
    m = String(m);
    const t = /^(-?\d+)([#bsf]*)$/.exec(m);
    if (!t)
      throw new Error(`invalid scale step "${m}", expected number or integer with optional # b suffixes`);
    M = Number(t[1]);
    const e = t[2] || "";
    P = ce(e);
  }
  return [M, P];
}
var j = {};
function g1(m, M, P = true) {
  let t = typeof M == "string" ? $(M) : M;
  if (j[m] === void 0) {
    const { intervals: s, tonic: a2 } = _(m), { pc: u } = note_default.get(a2), A2 = s.concat("8P").map((N2) => note_default.transpose(u + "0", N2)), I2 = A2.map($);
    j[m] = [I2, A2];
  }
  const [e, n] = j[m], d = e[0], r = Math.floor((t - d) / 12), o = e.map((s) => s + 12 * r), c = W(t, o, P), i = n[c];
  return note_default.transpose(i, interval_default.fromSemitones(12 * r));
}
var S1 = a(
  "scale",
  function(m, M) {
    return Array.isArray(m) && (m = m.flat().join(" ")), M.withHaps((P) => (P = P.map((t) => {
      let e = t.value;
      const n = typeof e == "object";
      e = n ? e : { n: e };
      const { note: d, n: r, value: o, ...c } = e, i = d ?? r ?? o;
      if (i === void 0)
        return H(
          `[tonal] Invalid value format for 'scale'. Value must contain n, note, or value but received keys [${Object.keys(e).join(", ")}]`,
          "error"
        ), t;
      let s;
      if (ct(i))
        s = g1(m, i), t.value = { ...c, note: s };
      else
        try {
          const [a2, u] = b1(i);
          c.anchor ? s = i1(a2, m, c.anchor) : s = f1(a2, m), u != 0 && (s = note_default.transpose(s, interval_default.fromSemitones(u)));
        } catch (a2) {
          Bt(a2, "tonal");
          return;
        }
      return t.value = n ? { ...c, note: s } : s, t.setContext({ ...t.context, scale: m });
    }), G(P)));
  },
  true,
  true
  // preserve step count
);
var p = {
  2: ["1P 5P 8P 9M", "1P 5P 8P 9M 12P", "5P 8P 9M 12P"],
  5: ["1P 5P 8P 12P", "5P 8P 12P 15P"],
  6: ["1P 5P 6M 8P 10M", "1P 5P 8P 10M 13M", "3M 5P 8P 10M 13M", "5P 8P 10M 12P 13M"],
  7: [
    "1P 5P 7m 8P 10M",
    "1P 7m 8P 10M 12P",
    "3M 7m 8P 10M 12P",
    "3M 7m 8P 10M 14m",
    "3M 7m 10M 12P 15P",
    "7m 10M 12P 14m 15P",
    "7m 10M 12P 15P 17M"
  ],
  9: [
    "1P 5P 7m 9M 10M",
    "1P 7m 9M 10M 12P",
    "3M 7m 8P 9M 12P",
    "7m 9M 10M 14m 15P",
    "3M 7m 8P 12P 16M",
    "7m 10M 12P 15P 16M"
  ],
  11: ["1P 5P 7m 9M 11P", "5P 7m 8P 9M 11P", "7m 8P 9M 11P 12P", "7m 8P 11P 12P 16M"],
  13: ["1P 6M 7m 9M 10M", "1P 7m 9M 10M 13M", "3M 7m 8P 9M 13M", "7m 8P 9M 10M 13M", "7m 9M 10M 13M 15P"],
  69: ["1P 5P 6M 9M 10M", "1P 5P 9M 10M 13M", "3M 5P 8P 9M 13M", "5P 8P 9M 10M 13M"],
  add9: ["1P 5P 8P 9M 10M", "1P 5P 9M 10M 12P", "3M 8P 9M 10M 12P", "3M 8P 9M 12P 15P", "5P 8P 9M 12P 17M"],
  "+": [
    "1P 3M 6m 8P 10M",
    "1P 6m 8P 10M 13m",
    "3M 6m 8P 10M 13m",
    "3M 8P 10M 13m 15P",
    "6m 8P 10M 13m 15P",
    "6m 10M 13m 15P 17M"
  ],
  o: ["1P 5d 8P 10m 12d", "3m 8P 10m 12d 15P", "5d 8P 10m 12d 15P"],
  h: [
    "3m 5d 7m 8P 10m",
    "1P 5d 7m 10m 12d",
    "3m 7m 8P 10m 12d",
    "3m 7m 8P 12d 14m",
    "5d 7m 8P 10m 14m",
    "5d 8P 10m 12d 14m",
    "7m 10m 12d 14m 15P",
    "5d 8P 10m 14m 17m"
  ],
  sus: ["1P 4P 5P 8P", "1P 4P 5P 8P 11P", "5P 8P 11P 12P", "5P 8P 11P 12P 15P"],
  "^": ["1P 5P 8P 10M", "1P 5P 8P 10M 12P", "3M 5P 8P 10M 12P", "3M 8P 10M 12P 15P", "5P 8P 10M 12P 15P"],
  "-": ["1P 3m 5P 8P 10m", "1P 5P 8P 10m 12P", "3m 5P 8P 10m 12P", "5P 8P 10m 12P 15P"],
  "^7": ["1P 5P 7M 10M 12P", "1P 10M 12P 14M", "3M 8P 10M 12P 14M", "5P 8P 10M 12P 14M", "5P 8P 10M 14M 17M"],
  "-7": [
    "1P 3m 5P 7m 10m",
    "1P 5P 7m 10m 12P",
    "3m 7m 8P 10m 12P",
    "3m 7m 8P 10m 14m",
    "5P 7m 8P 10m 14m",
    "7m 10m 12P 14m 15P",
    "5P 8P 10m 14m 17m",
    "7m 10m 12P 15P 17m"
  ],
  "7sus": ["1P 5P 7m 8P 11P", "5P 8P 11P 12P 14m", "7m 8P 11P 12P 14m", "7m 11P 12P 14m 18P"],
  h7: [
    "3m 5d 7m 8P 10m",
    "1P 5d 7m 10m 12d",
    "1P 7m 10m 12d",
    "3m 7m 8P 10m 12d",
    "3m 7m 8P 12d 14m",
    "5d 7m 8P 10m 14m",
    "5d 8P 10m 12d 14m",
    "7m 10m 12d 14m 15P",
    "5d 8P 10m 14m 17m"
  ],
  o7: [
    "1P 6M 8P 10m 12d",
    "1P 6M 10m 12d 13M",
    "3m 8P 10m 12d 13M",
    "3m 8P 12d 13M 15P",
    "5d 10m 12d 13M 15P",
    "5d 10m 13M 15P 17m",
    "6M 12d 13M 15P 17m",
    "6M 12d 15P 17m 19d"
  ],
  "^9": [
    "1P 5P 7M 9M 10M",
    "1P 7M 9M 10M 12P",
    "3M 7M 8P 9M 12P",
    "3M 7M 8P 12P 16M",
    "5P 8P 10M 14M 16M",
    "7M 8P 10M 12P 16M"
  ],
  "^13": ["1P 6M 7M 9M 10M", "1P 7M 9M 10M 13M", "3M 7M 8P 9M 13M", "3M 7M 8P 13M 16M", "7M 8P 10M 13M 16M"],
  "^7#11": ["1P 5P 7M 10M 12d", "3M 7M 8P 10M 12d", "1P 7M 10M 12d 14M", "3M 7M 8P 12d 14M", "5P 8P 10M 12d 14M"],
  "^9#11": ["1P 3M 5d 7M 9M", "1P 7M 9M 10M 12d", "3M 7M 8P 9M 12d", "3M 8P 9M 12d 14M"],
  "^7#5": ["1P 6m 7M 10M 13m", "3M 7M 8P 10M 13m", "6m 7M 8P 10M 13m"],
  "-6": [
    "1P 3m 5P 6M 8P",
    "1P 5P 6M 8P 10m",
    "3m 5P 6M 8P 10m",
    "1P 5P 8P 10m 13M",
    "3m 5P 8P 10m 13M",
    "5P 8P 10m 12P 13M",
    "5P 8P 10m 13M 15P"
  ],
  "-69": [
    "1P 3m 5P 6M 9M",
    "3m 5P 6M 8P 9M",
    "3m 6M 9M 10m 12P",
    "1P 5P 9M 10m 13M",
    "3m 5P 8P 9M 13M",
    "5P 8P 9M 10m 13M",
    "5P 8P 10m 13M 16M"
  ],
  "-^7": ["1P 3m 5P 7M 10m", "1P 5P 7M 10m 12P", "3m 7M 8P 10m 12P", "5P 7M 8P 10m 14M", "5P 8P 10m 14M 17m"],
  "-^9": ["1P 3m 5P 7M 9M", "1P 7M 9M 10m 12P", "3m 7M 8P 9M 12P", "5P 8P 9M 10m 14M"],
  "-9": [
    "1P 3m 5P 7m 9M",
    "3m 5P 7m 8P 9M",
    "3m 7m 8P 9M 12P",
    "5P 8P 9M 10m 14m",
    "3m 7m 9M 12P 15P",
    "7m 10m 12P 15P 16M"
  ],
  "-add9": ["1P 2M 3m 5P 8P", "1P 3m 5P 9M", "3m 5P 8P 9M 12P", "5P 8P 9M 10m 12P"],
  "-11": [
    "1P 3m 7m 9M 11P",
    "3m 7m 8P 9M 11P",
    "1P 4P 7m 10m 12P",
    "5P 8P 11P 14m",
    "3m 7m 9M 11P 15P",
    "5P 8P 11P 14m 16M",
    "7m 10m 12P 15P 18P"
  ],
  "-7b5": [
    "3m 5d 7m 8P 10m",
    "1P 7m 10m 12d",
    "1P 5d 7m 10m 12d",
    "3m 7m 8P 10m 12d",
    "3m 7m 8P 12d 14m",
    "5d 7m 8P 10m 14m",
    "5d 8P 10m 12d 14m",
    "7m 10m 12d 14m 15P",
    "5d 8P 10m 14m 17m"
  ],
  h9: ["1P 7m 9M 10m 12d", "3m 7m 8P 9M 12d", "5d 8P 9M 10m 14m", "7m 10m 12d 15P 16M"],
  "-b6": ["1P 5P 6m 8P 10m", "1P 5P 8P 10m 13m", "3m 5P 8P 10m 13m", "5P 8P 10m 13m", "5P 8P 10m 13m 15P"],
  "-#5": ["1P 6m 8P 10m 13m", "3m 6m 8P 10m 13m", "6m 8P 10m 13m 15P"],
  "7b9": ["1P 3M 7m 9m 10M", "3M 7m 8P 9m 10M", "3M 7m 8P 9m 14m", "7m 9m 10M 14m 15P"],
  "7#9": ["1P 3M 7m 10m", "3M 7m 8P 10m 14m", "7m 10m 10M 14m 15P"],
  "7#11": ["1P 3M 7m 10M 12d", "3M 7m 8P 10M 12d", "7m 10M 12d 14m 15P"],
  "7b5": ["1P 3M 7m 10M 12d", "3M 7m 8P 10M 12d", "7m 10M 12d 14m 15P"],
  "7#5": ["1P 3M 7m 10M 13m", "3M 7m 8P 10M 13m", "3M 7m 8P 13m 14m", "7m 10M 13m 14m 15P"],
  "9#11": ["1P 7m 9M 10M 12d", "3M 7m 8P 9M 12d", "7m 10M 12d 15P 16M"],
  "9b5": ["1P 7m 9M 10M 12d", "3M 7m 8P 9M 12d", "7m 10M 12d 15P 16M"],
  "9#5": ["1P 7m 9M 10M 13m", "3M 7m 9M 10M 13m", "3M 7m 9M 13m 14m", "7m 10M 13m 14m 16M", "7m 10M 13m 16M 17M"],
  "7b13": ["1P 3M 7m 10M 13m", "3M 7m 8P 10M 13m", "3M 7m 8P 13m 14m", "7m 10M 13m 14m 15P"],
  "7#9#5": ["1P 3M 7m 10m 13m", "3M 7m 10m 13m 15P", "7m 10M 13m 15P 17m"],
  "7#9b5": ["1P 3M 7m 10m 12d", "3M 7m 10m 12d 15P", "7m 10M 12d 15P 17m"],
  "7#9#11": ["1P 3M 7m 10m 12d", "3M 7m 10m 12d 15P", "7m 10M 12d 15P 17m"],
  "7b9#11": ["1P 7m 9m 10M 12d", "3M 7m 8P 9m 12d", "7m 8P 10M 12d 16m"],
  "7b9b5": ["1P 7m 9m 10M 12d", "3M 7m 8P 9m 12d", "7m 8P 10M 12d 16m"],
  "7b9#5": ["1P 7m 9m 10M 13m", "3M 7m 8P 9m 13m", "7m 9m 10M 13m 15P"],
  "7b9#9": ["1P 3M 7m 9m 10m", "3M 7m 8P 9m 10m", "7m 8P 10M 16m 17m"],
  "7b9b13": ["1P 7m 9m 10M 13m", "3M 7m 8P 9m 13m", "7m 9m 10M 13m 15P"],
  "7alt": [
    "3M 7m 8P 9m 12d",
    "1P 7m 10m 10M 13m",
    "3M 7m 8P 10m 13m",
    "3M 7m 9m 12d 15P",
    "3M 7m 10m 13m 15P",
    "7m 10M 12d 15P 17m",
    "7m 10M 13m 15P 17m"
  ],
  "13#11": ["1P 6M 7m 10M 12d", "3M 7m 9M 12d 13M", "7m 10M 12d 13M 16M"],
  "13b9": ["1P 3M 6M 7m 9m", "1P 6M 7m 9m 10M", "3M 7m 9m 10M 13M", "3M 7m 10M 13M 16m", "7m 10M 13M 16m 17M"],
  "13#9": ["1P 3M 6M 7m 10m", "3M 7m 8P 10m 13M", "7m 10M 13M 14m 17m"],
  "7b9sus": ["1P 5P 7m 9m 11P", "5P 7m 8P 9m 11P", "7m 8P 11P 14m 16m"],
  "7susadd3": ["1P 4P 5P 7m 10M", "5P 8P 10M 11P 14m", "7m 11P 12P 15P 17M"],
  "9sus": ["1P 5P 7m 9M 11P", "5P 7m 8P 9M 11P", "7m 8P 9M 11P 12P", "7m 8P 11P 12P 16M"],
  "13sus": ["1P 4P 6M 7m 9M", "1P 7m 9M 11P 13M", "5P 7m 9M 11P 13M", "7m 9M 11P 13M 15P"],
  "7b13sus": ["1P 5P 7m 11P 13m", "5P 7m 8P 11P 13m", "7m 11P 13m 14m 15P"]
};
var w = {
  2: ["1P 5P 6M 8P 9M", "1P 5P 8P 9M 12P", "5P 8P 9M 12P 13M", "5P 8P 9M 12P 15P"],
  5: ["1P 5P 8P 12P", "1P 5P 8P 9M 12P", "5P 8P 12P 15P", "5P 8P 12P 15P 16M"],
  6: ["1P 5P 6M 9M 10M", "1P 5P 9M 10M 13M", "3M 5P 9M 10M 13M", "5P 8P 9M 10M 13M", "3M 6M 9M 12P 15P"],
  7: [
    "1P 5P 7m 8P 10M",
    "1P 7m 8P 10M 12P",
    "3M 7m 8P 10M 12P",
    "3M 7m 8P 10M 14m",
    "3M 7m 10M 12P 15P",
    "7m 10M 12P 14m 15P",
    "7m 10M 12P 15P 17M",
    "7m 10M 14m 17M 19P"
  ],
  9: [
    "1P 6M 7m 9M 10M",
    "3M 7m 9M 10M 12P",
    "1P 7m 9M 10M 13M",
    "3M 7m 9M 10M 13M",
    "3M 7m 9M 12P 15P",
    "7m 10M 12P 13M 16M",
    "7m 10M 13M 16M 17M",
    "7m 10M 13M 16M 19P"
  ],
  11: [
    "1P 4P 6M 7m 9M",
    "1P 5P 7m 9M 11P",
    "4P 6M 7m 9M 11P",
    "5P 8P 9M 11P 14m",
    "7m 9M 11P 13M 15P",
    "7m 11P 12P 14m 18P"
  ],
  13: [
    "3M 7m 9M 10M 13M",
    "3M 7m 9M 13M 15P",
    "3M 7m 10M 13M 16M",
    "7m 10M 12P 13M 16M",
    "7m 10M 13M 16M 17M",
    "7m 10M 13M 16M 19P"
  ],
  69: ["1P 5P 6M 9M 10M", "1P 5P 9M 10M 13M", "3M 5P 9M 10M 13M", "5P 8P 9M 10M 13M", "3M 6M 9M 12P 15P"],
  add9: [
    "1P 5P 8P 9M 10M",
    "1P 5P 9M 10M 12P",
    "3M 8P 9M 10M 12P",
    "3M 8P 9M 12P 15P",
    "5P 8P 9M 10M 15P",
    "5P 8P 9M 12P 17M"
  ],
  "+": [
    "1P 6m 8P 9M 10M",
    "1P 6m 8P 10M 13m",
    "3M 8P 9M 10M 13m",
    "3M 8P 10M 13m 15P",
    "6m 10M 13m 15P 16M",
    "6m 10M 13m 15P 17M"
  ],
  o: [
    "1P 6M 8P 10m 12d",
    "1P 6M 10m 12d 13M",
    "3m 8P 10m 12d 13M",
    "3m 8P 12d 13M 15P",
    "5d 10m 12d 13M 15P",
    "5d 10m 13M 15P 17m",
    "6M 12d 13M 15P 17m",
    "6M 12d 15P 17m 19d"
  ],
  h: [
    "1P 5d 7m 10m 11P",
    "3m 5d 7m 8P 11P",
    "5d 7m 8P 10m 11P",
    "1P 7m 10m 12d",
    "3m 7m 8P 12d 14m",
    "5d 8P 10m 11P 14m",
    "7m 10m 11P 12d 14m",
    "7m 10m 12d 14m 15P",
    "5d 8P 10m 14m 17m"
  ],
  sus: [
    "1P 4P 5P 8P 9M",
    "1P 4P 5P 8P 11P",
    "1P 5P 8P 9M 11P",
    "5P 8P 9M 11P 12P",
    "5P 8P 11P 12P 13M",
    "5P 8P 11P 13M 15P"
  ],
  "^": [
    "1P 3M 5P 6M 9M",
    "1P 5P 8P 10M 12P",
    "3M 5P 9M 10M 12P",
    "1P 5P 8P 10M 13M",
    "3M 8P 10M 13M 15P",
    "5P 9M 10M 12P 15P"
  ],
  "-": [
    "1P 3m 5P 8P 10m",
    "1P 3m 5P 9M 11P",
    "3m 5P 8P 9M 11P",
    "5P 8P 9M 10m 11P",
    "1P 5P 9M 10m 12P",
    "3m 5P 8P 10m 12P",
    "5P 8P 10m 12P 15P"
  ],
  "^7": [
    "1P 6M 7M 9M 10M",
    "3M 7M 9M 10M 12P",
    "1P 7M 9M 10M 13M",
    "3M 7M 9M 10M 13M",
    "3M 7M 9M 12P 13M",
    "3M 7M 9M 13M 14M",
    "3M 7M 10M 13M 16M",
    "7M 10M 13M 14M 16M",
    "7M 10M 13M 16M 17M",
    "7M 10M 13M 16M 19P"
  ],
  "-7": [
    "1P 3m 5P 7m 9M",
    "1P 3m 5P 7m 10m",
    "1P 5P 7m 10m 11P",
    "3m 7m 8P 10m 11P",
    "1P 5P 7m 10m 12P",
    "3m 7m 9M 10m 12P",
    "3m 7m 8P 10m 14m",
    "5P 7m 9M 10m 14m",
    "7m 10m 11P 14m 15P",
    "7m 10m 12P 15P 16M",
    "5P 8P 11P 14m 17m",
    "7m 10m 12P 15P 17m"
  ],
  "7sus": [
    "1P 4P 6M 7m 9M",
    "1P 5P 7m 9M 11P",
    "4P 6M 7m 9M 11P",
    "5P 8P 9M 11P 14m",
    "7m 9M 11P 13M 15P",
    "7m 11P 12P 14m 18P"
  ],
  h7: [
    "1P 5d 7m 10m 11P",
    "3m 5d 7m 8P 11P",
    "5d 7m 8P 10m 11P",
    "1P 7m 10m 12d",
    "3m 7m 8P 10m 12d",
    "3m 7m 8P 12d 14m",
    "5d 8P 10m 11P 14m",
    "7m 10m 11P 12d 14m",
    "7m 10m 12d 14m 15P",
    "5d 8P 10m 14m 17m"
  ],
  o7: [
    "1P 6M 8P 10m 12d",
    "1P 6M 10m 12d 13M",
    "3m 8P 10m 12d 13M",
    "3m 8P 12d 13M 15P",
    "5d 10m 12d 13M 15P",
    "5d 10m 13M 15P 17m",
    "6M 12d 13M 15P 17m",
    "6M 12d 15P 17m 19d"
  ],
  "^9": [
    "1P 6M 7M 9M 10M",
    "1P 7M 9M 10M 13M",
    "3M 7M 9M 10M 13M",
    "3M 7M 9M 12P 13M",
    "3M 7M 8P 9M 13M",
    "3M 7M 9M 13M 14M",
    "3M 7M 10M 13M 16M",
    "7M 10M 13M 14M 16M",
    "7M 10M 13M 16M 17M",
    "7M 10M 13M 16M 19P"
  ],
  "^13": [
    "1P 6M 7M 9M 10M",
    "1P 7M 9M 10M 13M",
    "3M 7M 9M 12P 13M",
    "3M 7M 9M 10M 13M",
    "3M 7M 8P 9M 13M",
    "3M 7M 9M 13M 14M",
    "3M 7M 10M 13M 16M",
    "7M 10M 13M 14M 16M",
    "7M 10M 13M 16M 17M",
    "7M 10M 13M 16M 19P"
  ],
  "^7#11": [
    "1P 3M 5d 7M 9M",
    "1P 7M 9M 10M 12d",
    "3M 7M 9M 10M 12d",
    "3M 7M 9M 12d 13M",
    "3M 7M 10M 12d 14M",
    "7M 10M 12d 13M 14M",
    "7M 10M 12d 13M 16M",
    "7M 10M 12d 14M 17M"
  ],
  "^9#11": [
    "1P 3M 5d 7M 9M",
    "1P 7M 9M 10M 12d",
    "3M 7M 9M 10M 12d",
    "3M 7M 9M 12d 13M",
    "3M 7M 9M 12d 14M",
    "7M 10M 12d 14M 16M",
    "7M 10M 12d 13M 16M"
  ],
  "^7#5": ["1P 6m 7M 10M 13m", "3M 7M 9M 10M 13m", "3M 7M 10M 13m 14M", "7M 10M 13m 14M 16M", "7M 10M 13m 14M 17M"],
  "-6": [
    "1P 3m 5P 6M 9M",
    "3m 5P 6M 8P 9M",
    "1P 5P 6M 10m 11P",
    "3m 5P 6M 8P 11P",
    "1P 5P 9M 10m 13M",
    "3m 5P 8P 9M 13M",
    "5P 8P 10m 11P 13M",
    "5P 8P 10m 13M 16M"
  ],
  "-69": [
    "1P 3m 5P 6M 9M",
    "3m 5P 6M 8P 9M",
    "3m 6M 9M 10m 12P",
    "1P 5P 9M 10m 13M",
    "3m 5P 8P 9M 13M",
    "5P 8P 9M 10m 13M",
    "5P 8P 10m 13M 16M"
  ],
  "-^7": [
    "1P 3m 5P 7M 9M",
    "1P 5P 7M 10m 11P",
    "3m 7M 9M 10m 11P",
    "3m 7M 9M 10m 12P",
    "3m 7M 9M 12P 14M",
    "7M 10m 11P 12P 14M",
    "7M 10m 12P 14M 16M"
  ],
  "-^9": [
    "1P 3m 5P 7M 9M",
    "1P 5P 7M 10m 11P",
    "3m 7M 9M 10m 11P",
    "3m 7M 9M 10m 12P",
    "3m 7M 9M 12P 14M",
    "7M 10m 11P 12P 14M",
    "7M 10m 12P 14M 16M"
  ],
  "-9": [
    "1P 3m 5P 7m 9M",
    "1P 3m 7m 9M 11P",
    "3m 7m 9M 10m 11P",
    "3m 7m 9M 10m 12P",
    "3m 7m 9M 10m 14m",
    "3m 7m 9M 12P 15P",
    "7m 10m 11P 14m 16M",
    "7m 10m 12P 16M 18P"
  ],
  "-add9": ["1P 2M 3m 5P 8P", "1P 3m 5P 9M", "3m 5P 8P 9M 12P", "5P 8P 9M 10m 12P"],
  "-11": [
    "3m 5P 7m 9M 11P",
    "7m 9M 10m 11P",
    "1P 4P 7m 10m 12P",
    "3m 7m 9M 11P 12P",
    "7m 9M 10m 11P 12P",
    "3m 7m 9M 11P 14m",
    "4P 10m 12P 14m",
    "5P 8P 11P 14m",
    "5P 8P 11P 14m 16M",
    "7m 10m 12P 16M 18P",
    "7m 10m 11P 16M 21m"
  ],
  "-7b5": [
    "1P 5d 7m 10m 11P",
    "3m 5d 7m 8P 11P",
    "5d 7m 8P 10m 11P",
    "1P 7m 10m 12d",
    "3m 7m 8P 10m 12d",
    "3m 7m 8P 12d 14m",
    "5d 8P 10m 11P 14m",
    "7m 10m 11P 12d 14m",
    "7m 10m 12d 14m 15P",
    "5d 8P 10m 14m 17m"
  ],
  h9: [
    "3m 5d 7m 9M 11P",
    "1P 7m 9M 10m 12d",
    "3m 7m 9M 12d 14m",
    "5d 8P 9M 10m 14m",
    "7m 10m 11P 12d 14m",
    "7m 10m 12d 14m 16M"
  ],
  "-b6": ["1P 3m 5P 6m 8P", "3m 5P 8P 11P 13m", "5P 8P 10m 11P 13m"],
  "-#5": ["1P 6m 8P 10m 13m", "3m 6m 8P 11P 13m", "6m 8P 10m 13m 15P"],
  "7b9": ["1P 3M 7m 9m 10M", "3M 7m 8P 9m 10M", "3M 7m 8P 9m 14m", "7m 9m 10M 14m 15P"],
  "7#9": ["1P 3M 7m 10m", "3M 7m 10m 10M 12P", "3M 7m 10m 12P 14m", "7m 10M 12P 14m 17m"],
  "7#11": ["1P 3M 7m 9M 12d", "3M 7m 9M 12d 13M", "7m 10M 12d 13M 16M"],
  "7b5": ["1P 3M 7m 9M 12d", "3M 7m 9M 12d 13M", "7m 10M 12d 13M 16M"],
  "7#5": ["1P 3M 7m 10M 13m", "3M 7m 8P 10M 13m", "3M 7m 8P 13m 14m", "7m 10M 13m 14m 15P", "7m 10M 13m 14m 17M"],
  "9#11": ["1P 7m 9M 10M 12d", "3M 7m 8P 9M 12d", "7m 10M 12d 15P 16M"],
  "9b5": ["1P 7m 9M 10M 12d", "3M 7m 8P 9M 12d", "7m 10M 12d 15P 16M"],
  "9#5": ["1P 7m 9M 10M 13m", "3M 7m 9M 10M 13m", "3M 7m 9M 13m 14m", "7m 10M 13m 14m 16M", "7m 10M 13m 16M 17M"],
  "7b13": ["1P 3M 7m 10M 13m", "3M 7m 8P 10M 13m", "3M 7m 8P 13m 14m", "7m 10M 13m 14m 15P", "7m 10M 13m 14m 17M"],
  "7#9#5": ["3M 7m 10m 10M 13m", "3M 7m 10m 13m 14m", "7m 10M 13m 14m 17m"],
  "7#9b5": ["3M 7m 10m 10M 12d", "3M 7m 10m 12d 14m", "7m 10M 12d 14m 17m"],
  "7#9#11": ["3M 7m 10m 10M 12d", "3M 7m 10m 12d 14m", "7m 10M 12d 14m 17m"],
  "7b9#11": ["3M 7m 9m 10M 12d", "3M 7m 9m 12d 14m", "7m 8P 10M 12d 16m", "7m 10M 12d 14m 16m"],
  "7b9b5": ["3M 7m 9m 10M 12d", "3M 7m 9m 12d 14m", "7m 8P 10M 12d 16m", "7m 10M 12d 14m 16m"],
  "7b9#5": ["1P 7m 9m 10M 13m", "3M 7m 9m 10M 13m", "3M 7m 10M 13m 16m", "7m 10M 13m 14m 16m", "7m 10M 13m 16m 17M"],
  "7b9#9": ["1P 3M 7m 9m 10m", "3M 7m 10m 13m 16m", "7m 10M 13m 16m 17m"],
  "7b9b13": ["1P 7m 9m 10M 13m", "3M 7m 9m 10M 13m", "3M 7m 10M 13m 16m", "7m 10M 13m 14m 16m", "7m 10M 13m 16m 17M"],
  "7alt": [
    "3M 7m 8P 10m 13m",
    "3M 7m 9m 12d 13m",
    "3M 7m 9m 10m 13m",
    "3M 7m 10m 13m 14m",
    "3M 7m 9m 12d 14m",
    "3M 7m 10m 13m 15P",
    "3M 7m 10m 13m 16m",
    "7m 10M 12d 14m 16m",
    "7m 10M 12d 13m 16m",
    "7m 10M 13m 15P 17m",
    "7m 10M 13m 16m 17m",
    "7m 10M 13m 16m 19d"
  ],
  "13#11": ["3M 7m 9M 12d 13M", "7m 10M 12d 13M 16M"],
  "13b9": ["3M 7m 9m 10M 13M", "3M 7m 10M 13M 16m", "7m 10M 13M 16m 17M"],
  "13#9": ["3M 7m 10m 10M 13M", "7m 10M 13M 14m 17m"],
  "7b9sus": ["1P 5P 7m 9m 11P", "5P 7m 8P 9m 11P", "7m 8P 11P 14m 16m"],
  "7susadd3": ["1P 4P 5P 7m 10M", "5P 8P 10M 11P 14m", "7m 11P 12P 15P 17M"],
  "9sus": [
    "1P 4P 6M 7m 9M",
    "1P 5P 7m 9M 11P",
    "4P 6M 7m 9M 11P",
    "5P 8P 9M 11P 14m",
    "7m 9M 11P 13M 15P",
    "7m 11P 12P 14m 18P"
  ],
  "13sus": [
    "1P 4P 6M 7m 9M",
    "1P 7m 9M 11P 13M",
    "4P 7m 9M 11P 13M",
    "7m 9M 11P 13M 15P",
    "7m 11P 13M 14m 16M",
    "7m 11P 13M 16M 18P"
  ],
  "7b13sus": ["1P 5P 7m 11P 13m", "5P 7m 8P 11P 13m", "7m 11P 13m 14m 15P"]
};
var { dictionaryVoicing: p1, minTopNoteDiff: h1 } = import_chord_voicings.default.default || import_chord_voicings.default;
var v1 = {
  m7: ["3m 5P 7m 9M", "7m 9M 10m 12P"],
  7: ["3M 6M 7m 9M", "7m 9M 10M 13M"],
  "^7": ["3M 5P 7M 9M", "7M 9M 10M 12P"],
  69: ["3M 5P 6A 9M"],
  m7b5: ["3m 5d 7m 8P", "7m 8P 10m 12d"],
  "7b9": ["3M 6m 7m 9m", "7m 9m 10M 13m"],
  "7b13": ["3M 6m 7m 9m", "7m 9m 10M 13m"],
  o7: ["1P 3m 5d 6M", "5d 6M 8P 10m"],
  "7#11": ["7m 9M 11A 13A"],
  "7#9": ["3M 7m 9A"],
  mM7: ["3m 5P 7M 9M", "7M 9M 10m 12P"],
  m6: ["3m 5P 6M 9M", "6M 9M 10m 12P"]
};
var w1 = {
  m7: ["3m 7m", "7m 10m"],
  m9: ["3m 7m", "7m 10m"],
  7: ["3M 7m", "7m 10M"],
  "^7": ["3M 7M", "7M 10M"],
  "^9": ["3M 7M", "7M 10M"],
  69: ["3M 6M"],
  6: ["3M 6M", "6M 10M"],
  m7b5: ["3m 7m", "7m 10m"],
  "7b9": ["3M 7m", "7m 10M"],
  "7b13": ["3M 7m", "7m 10M"],
  o7: ["3m 6M", "6M 10m"],
  "7#11": ["3M 7m", "7m 10M"],
  "7#9": ["3M 7m", "7m 10M"],
  mM7: ["3m 7M", "7M 10m"],
  m6: ["3m 6M", "6M 10m"]
};
var y1 = {
  "": ["1P 3M 5P", "3M 5P 8P", "5P 8P 10M"],
  M: ["1P 3M 5P", "3M 5P 8P", "5P 8P 10M"],
  m: ["1P 3m 5P", "3m 5P 8P", "5P 8P 10m"],
  o: ["1P 3m 5d", "3m 5d 8P", "5d 8P 10m"],
  aug: ["1P 3m 5A", "3m 5A 8P", "5A 8P 10m"]
};
var A1 = {
  // triads
  "": ["1P 3M 5P", "3M 5P 8P", "5P 8P 10M"],
  M: ["1P 3M 5P", "3M 5P 8P", "5P 8P 10M"],
  m: ["1P 3m 5P", "3m 5P 8P", "5P 8P 10m"],
  o: ["1P 3m 5d", "3m 5d 8P", "5d 8P 10m"],
  aug: ["1P 3m 5A", "3m 5A 8P", "5A 8P 10m"],
  // sevenths chords
  m7: ["3m 5P 7m 9M", "7m 9M 10m 12P"],
  7: ["3M 6M 7m 9M", "7m 9M 10M 13M"],
  "^7": ["3M 5P 7M 9M", "7M 9M 10M 12P"],
  69: ["3M 5P 6A 9M"],
  m7b5: ["3m 5d 7m 8P", "7m 8P 10m 12d"],
  "7b9": ["3M 6m 7m 9m", "7m 9m 10M 13m"],
  "7b13": ["3M 6m 7m 9m", "7m 9m 10M 13m"],
  o7: ["1P 3m 5d 6M", "5d 6M 8P 10m"],
  "7#11": ["7m 9M 11A 13A"],
  "7#9": ["3M 7m 9A"],
  mM7: ["3m 5P 7M 9M", "7M 9M 10m 12P"],
  m6: ["3m 5P 6M 9M", "6M 9M 10m 12P"]
};
var y = {
  lefthand: { dictionary: v1, range: ["F3", "A4"], mode: "below", anchor: "a4" },
  triads: { dictionary: y1, mode: "below", anchor: "a4" },
  guidetones: { dictionary: w1, mode: "above", anchor: "a4" },
  legacy: { dictionary: A1, mode: "below", anchor: "a4" }
};
var q2 = "ireal";
var N1 = (m) => q2 = m;
var G1 = (m, M) => x1(m, y[m].dictionary, M);
var x1 = (m, M, P = ["F3", "A4"]) => {
  Object.assign(y, { [m]: { dictionary: M, range: P } });
};
var K = (m, M, P = {}) => {
  Object.assign(y, { [m]: { dictionary: M, ...P } });
};
var V1 = (m, M, P) => {
  const { dictionary: t, range: e } = y[M];
  return p1({
    chord: m,
    dictionary: t,
    range: e,
    picker: h1,
    lastVoicing: P
  });
};
var V2;
var F1 = a("voicings", function(m, M) {
  return M.fmap((P) => (V2 = V1(P, m, V2), A(...V2))).outerJoin();
});
var O1 = a("rootNotes", function(m, M) {
  return M.fmap((P) => {
    const n = (P.chord || P).match(/^([a-gA-G][b#]?).*$/)[1] + m;
    return P.chord ? { note: n } : n;
  });
});
var _1 = a("voicing", function(m) {
  return m.fmap((M) => {
    M = typeof M == "string" ? { chord: M } : M;
    let { dictionary: P = q2, chord: t, anchor: e, offset: n, mode: d, n: r, octaves: o, ...c } = M;
    P = typeof P == "string" ? y[P] : { dictionary: P, mode: "below", anchor: "c5" };
    try {
      let i = l1({ ...P, chord: t, anchor: e, offset: n, mode: d, n: r, octaves: o });
      return A(...i).note().set(c);
    } catch {
      return H(`[voicing]: unknown chord "${t}"`), q;
    }
  }).outerJoin();
});
function C(m, M, P) {
  P = Array.isArray(P) ? P : [P], P.forEach((t) => {
    t[M] = t[m];
  });
}
C("^", "", [p, w]);
Object.keys(p).forEach((m) => {
  if (m.includes("-")) {
    let M = m.replace("-", "m");
    C(m, M, [w, p]);
  }
  if (m.includes("^")) {
    let M = m.replace("^", "M");
    C(m, M, [w, p]);
  }
  if (m.includes("+")) {
    let M = m.replace("+", "aug");
    C(m, M, [w, p]);
  }
});
K("ireal", p);
K("ireal-ext", w);
function z1() {
  V2 = void 0, N1("ireal");
}
var B1 = "@strudel/tonal";

export {
  $1,
  k1,
  E1,
  j1,
  T1,
  S1,
  y,
  N1,
  G1,
  x1,
  K,
  F1,
  O1,
  _1,
  C,
  z1,
  B1
};
//# sourceMappingURL=chunk-W7DUWYM5.js.map
