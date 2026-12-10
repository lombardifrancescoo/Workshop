// Renderer WebGL2: sfondo atmosferico + grana (punti) + scia. Nessun frame video viene mai mostrato.
import { CW, CH } from './particles.js';

const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
`;

const BG_VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const BG_FS = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 uRes; uniform float uTime, uFlow, uHaze; uniform vec3 uA, uB, uBody; uniform sampler2D uCov;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy/uRes; uv.y = 1.-uv.y; float asp=uRes.x/uRes.y;
  float t = uTime*0.03*uFlow; vec2 q = vec2(uv.x*asp, uv.y)*1.2;
  vec2 w = vec2(vnoise(q+vec2(0.,t)), vnoise(q+vec2(5.2,1.3-t)));
  float n = vnoise(q*1.1 + w*1.8 + t*0.6)*0.65 + vnoise(q*2.3 - w + t)*0.35;
  vec3 col = mix(uA, uB, smoothstep(0.25,0.75,n));
  float cov = texture(uCov, uv).r;
  float gr = hash(gl_FragCoord.xy + floor(uTime*14.)*17.3);
  float h = pow(smoothstep(0.0, 1.0, cov), 1.4) * uHaze * (0.45 + 1.1*gr);
  col = mix(col, uBody, h);
  col += (gr-0.5)*0.07;
  col *= 1.0 - 0.08*dot(uv-0.5, uv-0.5)*2.;
  o = vec4(col,1);
}`;

const P_VS = `#version 300 es
precision highp float;
in vec2 aBase; in float aSeed;
uniform vec2 uRes; uniform float uTime, uFlow, uDens, uSize, uDpr;
uniform vec3 uGrain, uBody;
out vec4 vCol;
${NOISE}
void main(){
  float asp = uRes.x/uRes.y; float t = uTime*0.05*uFlow;
  vec2 q = vec2(aBase.x*asp, aBase.y)*1.5;
  vec2 w1 = vec2(vnoise(q+vec2(0.,t)), vnoise(q+vec2(5.2,1.3-t)))-0.5;
  vec2 q2 = q + w1*2.2;
  vec2 w2 = vec2(vnoise(q2*1.2+vec2(t*.8,0.)), vnoise(q2*1.2+vec2(8.,2.-t*.9)))-0.5;
  vec2 bg = aBase + (w1*0.55 + w2*0.45)*vec2(1./asp, 1.);
  bg = fract(bg + 1.);
  float cl = vnoise(vec2(bg.x*asp,bg.y)*2.4 + vec2(t*.7, -t*.5) + w2);
  float vis = (1.-smoothstep(uDens-0.06, uDens, aSeed)) * (0.25 + 0.75*smoothstep(0.22,0.72,cl));
  float ph = aSeed*60.;
  vec2 pos = bg*uRes + vec2(sin(uTime*1.3+ph), cos(uTime*1.1+ph*1.7)) * 1.2;
  gl_Position = vec4(pos.x/uRes.x*2.-1., 1.-pos.y/uRes.y*2., 0., 1.);
  gl_PointSize = uSize * (0.75 + 0.7*fract(aSeed*7.31)) * uDpr;
  vec3 c = mix(uGrain, uBody, step(0.9, fract(aSeed*13.7))*0.6);   // pochi punti piu' scuri nel fondo
  vCol = vec4(c, 0.75*vis);
}`;
const P_FS = `#version 300 es
precision mediump float; in vec4 vCol; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.55,d)*vCol.a; if(a<.01) discard; o=vec4(vCol.rgb,a); }`;

const C_VS = `#version 300 es
precision highp float;
in vec2 aCell; in vec3 aRnd; in float aE;
uniform vec2 uRes, uCellSz; uniform float uTime, uFloat, uSize, uDpr;
uniform vec3 uBody, uGrain;
out vec4 vCol;
${NOISE}
void main(){
  if(aE < 0.01){ gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; vCol = vec4(0); return; }
  // casualita' per-particella da attributi (NON da hash(gl_VertexID): con id grandi perde precisione e diventa costante)
  vec3 r = aRnd;
  float t = uTime*0.10*uFloat;
  vec2 n = vec2(vnoise(aCell*0.006 + vec2(t, 3.1)), vnoise(aCell*0.006 + vec2(7.7, -t))) - 0.5;   // deriva coerente, lenta
  vec2 m = vec2(vnoise(r.xy*40. + vec2(t*1.7, 0.)), vnoise(r.yz*40. + vec2(0., t*1.7) + 11.)) - 0.5; // deriva individuale
  vec2 off = (r.xy - 0.5)*1.5 + n*0.9 + m*0.8;                    // jitter ampio: nessuna riga/colonna visibile
  float l = length(off)/0.75; off /= sqrt(1. + l*l*l*l);          // morbido, mai oltre 0.75 cella dal centro
  vec2 pos = aCell + off*uCellSz;
  gl_Position = vec4(pos.x/uRes.x*2.-1., 1.-pos.y/uRes.y*2., 0., 1.);
  // dimensioni organiche: molto pulviscolo fine + qualche granulo piu' morbido (come lo sfondo)
  float sz = 0.25 + 0.85*r.z*r.z*r.z + 0.3*r.z;
  sz *= mix(0.6, 1.15, smoothstep(0.2, 0.95, aE));                // nucleo: punti piu' presenti; perimetro: piu' minuti
  gl_PointSize = max(1.5, uSize * sz * uDpr);
  // opacita' modulata da rumore lento: texture vellutata, non piatta
  float tone = vnoise(aCell*0.02 + vec2(t*1.5, -t)) * 0.6 + vnoise(aCell*0.07 - vec2(t, t*0.7)) * 0.4;
  float op = (0.45 + 0.75*tone) * (0.7 + 0.3*fract(r.x*17.3));
  vec3 c = mix(uBody, uGrain, step(0.9, fract(r.y*13.7))*0.6);
  c = mix(c, uBody*1.12, smoothstep(0.6, 1., aE)*0.5);           // centro leggermente piu' luminoso
  vCol = vec4(c, clamp(aE*(0.55+0.6*aE)*op*1.15, 0., 0.97));
}`;

function prog(gl, vs, fs) {
  const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
  return { p, u };
}

export class Renderer {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 non disponibile');
    this.canvas = canvas;
    this.bg = prog(gl, BG_VS, BG_FS); this.pp = prog(gl, P_VS, P_FS); this.cp = prog(gl, C_VS, P_FS);
    this.vaoBg = gl.createVertexArray();
    this.covTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.covTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, CW, CH, 0, gl.RED, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.vaoC = gl.createVertexArray(); this.bufCell = null; this.bufE = null;
    this.vaoP = null;
  }
  _attr(p, name, size, stride, off) { const gl = this.gl, l = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, off); }

  setParticles(ps) {   // grana di sfondo: (ri)crea i buffer statici
    const gl = this.gl;
    if (this.vaoP) { gl.deleteVertexArray(this.vaoP); gl.deleteBuffer(this.bufS); }
    this.vaoP = gl.createVertexArray(); gl.bindVertexArray(this.vaoP);
    const N = ps.N, st = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { st[3 * i] = ps.base[2 * i]; st[3 * i + 1] = ps.base[2 * i + 1]; st[3 * i + 2] = ps.seed[i]; }
    this.bufS = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufS); gl.bufferData(gl.ARRAY_BUFFER, st, gl.STATIC_DRAW);
    this._attr(this.pp.p, 'aBase', 2, 12, 0); this._attr(this.pp.p, 'aSeed', 1, 12, 8);
  }

  setCells(ps) {       // griglia di celle delle sagome: centri statici + visibilita' dinamica
    const gl = this.gl;
    if (this.bufCell) { gl.deleteBuffer(this.bufCell); gl.deleteBuffer(this.bufE); }
    gl.bindVertexArray(this.vaoC);
    this.bufCell = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufCell); gl.bufferData(gl.ARRAY_BUFFER, ps.centers, gl.STATIC_DRAW);
    this._attr(this.cp.p, 'aCell', 2, 8, 0);
    const rn = new Float32Array(ps.nc * 3); for (let i = 0; i < rn.length; i++) rn[i] = Math.random();
    if (this.bufR) gl.deleteBuffer(this.bufR);
    this.bufR = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufR); gl.bufferData(gl.ARRAY_BUFFER, rn, gl.STATIC_DRAW);
    this._attr(this.cp.p, 'aRnd', 3, 12, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufCell);
    this.bufE = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufE); gl.bufferData(gl.ARRAY_BUFFER, ps.e.byteLength, gl.DYNAMIC_DRAW);
    this._attr(this.cp.p, 'aE', 1, 4, 0);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.W = w; this.H = h; this.dpr = dpr; this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(ps, pal, cfg, time, dens) {
    const gl = this.gl, W = this.W, H = this.H;
    gl.disable(gl.BLEND); gl.useProgram(this.bg.p); gl.bindVertexArray(this.vaoBg);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.covTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CW, CH, gl.RED, gl.UNSIGNED_BYTE, ps.covU8);
    const u = this.bg.u;
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uFlow, cfg.flowSpeed); gl.uniform1f(u.uHaze, cfg.haze);
    gl.uniform3fv(u.uA, pal.a); gl.uniform3fv(u.uB, pal.b); gl.uniform3fv(u.uBody, pal.body); gl.uniform1i(u.uCov, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);   // alpha normale: niente sovraesposizione
    const size = 2.4 * cfg.grainSize * (H / 1080) + 0.4;
    gl.useProgram(this.pp.p); gl.bindVertexArray(this.vaoP);
    const p = this.pp.u;
    gl.uniform2f(p.uRes, W, H); gl.uniform1f(p.uTime, time); gl.uniform1f(p.uFlow, cfg.flowSpeed); gl.uniform1f(p.uDens, dens);
    gl.uniform1f(p.uSize, size); gl.uniform1f(p.uDpr, this.dpr); gl.uniform3fv(p.uGrain, pal.grain); gl.uniform3fv(p.uBody, pal.body);
    gl.drawArrays(gl.POINTS, 0, ps.N);

    gl.useProgram(this.cp.p); gl.bindVertexArray(this.vaoC);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufE); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ps.e);
    const c = this.cp.u, cell = ps.cellW;
    gl.uniform2f(c.uRes, W, H); gl.uniform2f(c.uCellSz, ps.cellW, ps.cellH); gl.uniform1f(c.uTime, time); gl.uniform1f(c.uFloat, cfg.floatSpeed);
    gl.uniform1f(c.uSize, Math.max(1.5, cell * 1.0 * cfg.grainSize)); gl.uniform1f(c.uDpr, this.dpr);
    gl.uniform3fv(c.uBody, pal.body); gl.uniform3fv(c.uGrain, pal.grain);
    gl.drawArrays(gl.POINTS, 0, ps.nc);
  }
}
