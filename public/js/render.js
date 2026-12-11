// Renderer WebGL2: sfondo atmosferico + grana (punti) + scia. Nessun frame video viene mai mostrato.
import { CW, CH } from './particles.js';

const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
`;

// Simplex noise 3D (Ashima Arts / Stefan Gustavson, licenza MIT): turbolenza organica e continua per il flusso interno delle sagome
const SIMPLEX = `
vec3 m289(vec3 x){ return x - floor(x*(1./289.))*289.; } vec4 m289(vec4 x){ return x - floor(x*(1./289.))*289.; }
vec4 perm(vec4 x){ return m289(((x*34.)+1.)*x); } vec4 tis(vec4 r){ return 1.79284291400159 - 0.85373472095314*r; }
float snoise(vec3 v){
  const vec2 C = vec2(1./6., 1./3.); const vec4 D = vec4(0., .5, 1., 2.);
  vec3 i = floor(v + dot(v, C.yyy)), x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz), l = 1. - g, i1 = min(g.xyz, l.zxy), i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx, x2 = x0 - i2 + C.yyy, x3 = x0 - D.yyy;
  i = m289(i);
  vec4 p = perm(perm(perm(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
  vec3 ns = 0.142857142857*D.wyz - D.xzx;
  vec4 j = p - 49.*floor(p*ns.z*ns.z), x_ = floor(j*ns.z), y_ = floor(j - 7.*x_);
  vec4 x = x_*ns.x + ns.yyyy, y = y_*ns.x + ns.yyyy, h = 1. - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy), b1 = vec4(x.zw, y.zw), s0 = floor(b0)*2.+1., s1 = floor(b1)*2.+1., sh = -step(h, vec4(0.));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy, a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x), p1 = vec3(a0.zw, h.y), p2 = vec3(a1.xy, h.z), p3 = vec3(a1.zw, h.w);
  vec4 nr = tis(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3))); p0 *= nr.x; p1 *= nr.y; p2 *= nr.z; p3 *= nr.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.); m = m*m;
  return 42.*dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
// curl noise 2D (rotore del campo scalare): flusso senza sorgenti ne' pozzi, le particelle girano invece di ammassarsi
vec2 curl2(vec2 p, float t){
  const float e = 0.35;
  float dx = snoise(vec3(p + vec2(e, 0.), t)) - snoise(vec3(p - vec2(e, 0.), t));
  float dy = snoise(vec3(p + vec2(0., e), t)) - snoise(vec3(p - vec2(0., e), t));
  return vec2(dy, -dx) / (2.*e);
}
`;

const BG_VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const BG_FS = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 uRes; uniform float uTime, uFlow, uHaze, uHalo; uniform vec3 uA, uB, uBody; uniform sampler2D uCov;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy/uRes; uv.y = 1.-uv.y; float asp=uRes.x/uRes.y;
  float t = uTime*0.03*uFlow;
  float br = 1. + 0.10*sin(uTime*0.11) + 0.05*sin(uTime*0.07 + 1.7);            // respiro lento di scala
  vec2 q = vec2(uv.x*asp, uv.y)*1.1*br + 0.35*vec2(sin(uTime*0.021), cos(uTime*0.017));   // deriva ampia e lentissima
  vec2 w = vec2(vnoise(q+vec2(0.,t)), vnoise(q+vec2(5.2,1.3-t)));
  float n = vnoise(q*1.1 + w*1.8 + t*0.6)*0.65 + vnoise(q*2.3 - w + t)*0.35;
  float pulse = 0.85 + 0.15*sin(uTime*0.23 + n*3.);                              // pulsazione lenta di intensita'
  vec3 col = uA + uB * (smoothstep(0.42, 0.86, n) * pulse * uHalo);             // nero + bagliori scuri appena accennati
  float cov = texture(uCov, uv).r;
  float gr = hash(gl_FragCoord.xy + floor(uTime*14.)*17.3);
  float h = pow(smoothstep(0.0, 1.0, cov), 1.4) * uHaze * (0.45 + 1.1*gr);
  col = mix(col, uBody, h);
  col += (gr-0.5)*0.02;
  col *= 1.0 - 0.08*dot(uv-0.5, uv-0.5)*2.;
  o = vec4(col,1);
}`;

const P_VS = `#version 300 es
precision highp float;
in vec2 aBase; in float aSeed;
uniform vec2 uRes; uniform float uTime, uFlow, uDens, uSize, uDpr, uG; uniform int uNT; uniform vec4 uT[5]; uniform float uTw[5];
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
  // cattura: la particella parte dallo sfondo e converge dentro la sagoma man mano che questa si forma (uG)
  float cq = clamp(uG*1.3 - aSeed*0.3, 0., 1.), keep = 1.;
  if(cq > 0. && uNT > 0 && (uTw[0]+uTw[1]+uTw[2]+uTw[3]+uTw[4]) > 0.001){
    // bersaglio = media pesata tra gli slot, con appartenenza MORBIDA (soglie sfumate): quando i pesi cambiano la particella
    // scivola da una sagoma all'altra invece di saltare
    float tot = 0.; for(int k=0;k<5;k++) tot += uTw[k];
    float u = fract(aSeed*7.13)*tot, c0 = 0., bw = 0.07*tot + 1e-4;
    vec4 bx = vec4(0.); float msum = 0.; float lastC = 0.; int lastK = 0;
    for(int k=0;k<5;k++){
      if(uTw[k] < 0.001) continue;
      float c1 = c0 + uTw[k];
      float lo = (c0 <= 0.) ? 1. : smoothstep(c0-bw, c0+bw, u), hi = (c1 >= tot - 1e-4) ? 0. : smoothstep(c1-bw, c1+bw, u);
      float m = lo*(1.-hi); bx += uT[k]*m; msum += m; c0 = c1; lastK = k;
    }
    bx = msum > 0.001 ? bx/msum : uT[lastK];
    float ang = 6.2832*fract(aSeed*91.7), rr = sqrt(fract(aSeed*53.3));
    vec2 tp = bx.xy + vec2(cos(ang), sin(ang))*rr*bx.zw, d = tp - pos, perp = vec2(-d.y, d.x);
    float e = cq*cq*(3.-2.*cq);
    pos = mix(pos, tp, e) + perp*sin(3.14159*e)*0.28*(fract(aSeed*29.1)-0.5)*2.;
    keep = 1. - smoothstep(0.72, 1., cq);
  }
  gl_Position = vec4(pos.x/uRes.x*2.-1., 1.-pos.y/uRes.y*2., 0., 1.);
  gl_PointSize = uSize * (0.75 + 0.7*fract(aSeed*7.31)) * uDpr;
  vec3 c = mix(uGrain, uBody, step(0.9, fract(aSeed*13.7))*0.6);   // pochi punti piu' scuri nel fondo
  vCol = vec4(c, 0.75*vis*keep);
  if(vCol.a < 0.01){ gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; }
}`;
const P_FS = `#version 300 es
precision mediump float; in vec4 vCol; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.55,d)*vCol.a; if(a<.01) discard; o=vec4(vCol.rgb,a); }`;

const C_VS = `#version 300 es
precision highp float;
in vec2 aCell; in vec3 aRnd; in float aE; in float aE2;
uniform vec2 uRes, uCellSz; uniform float uTime, uFloat, uSize, uDpr, uCore, uMicro; uniform int uNT; uniform vec4 uT[5];
uniform vec3 uBody, uGrain;
out vec4 vCol;
${NOISE}
${SIMPLEX}
void main(){
  int layer = gl_InstanceID;           // 0 = particella di base; 1..3 = micro-particelle extra nel nucleo
  vec3 r = layer == 0 ? aRnd : fract(aRnd + float(layer)*vec3(0.618, 0.382, 0.771));
  float aEv = aE;
  if(layer > 0){ float v = uCore*aE2 - float(layer-1); aEv = (v <= 0. || r.x > v) ? 0. : 0.55 + 0.45*aE2; }
  if(aEv < 0.01){ gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; vCol = vec4(0); return; }
  // casualita' per-particella da attributi (NON da hash(gl_VertexID): con id grandi perde precisione e diventa costante)
  float aE_ = aEv;
  float t = uTime*0.10*uFloat;
  vec2 n = vec2(vnoise(aCell*0.006 + vec2(t, 3.1)), vnoise(aCell*0.006 + vec2(7.7, -t))) - 0.5;   // deriva coerente, lenta
  vec2 m = vec2(vnoise(r.xy*40. + vec2(t*1.7, 0.)), vnoise(r.yz*40. + vec2(0., t*1.7) + 11.)) - 0.5; // deriva individuale
  vec2 off = (r.xy - 0.5)*1.5 + n*0.9 + m*0.8;                    // jitter ampio: nessuna riga/colonna visibile
  float l = length(off)/0.75; off /= sqrt(1. + l*l*l*l);          // morbido, mai oltre 0.75 cella dal centro
  // turbolenza interna (curl noise): flusso continuo e coerente su scala di alcune celle, fase propria per particella.
  // E' smorzata dove la cella e' sul contorno o su un arto sottile (aE basso): li' le particelle restano ferme e la sagoma resta
  // nitida; dentro il corpo (aE alto) possono spostarsi fino a ~1.6 celle, quindi non escono mai dalla sagoma in movimento.
  float inner = smoothstep(0.3, 0.8, aE_);
  // scala spaziale ampia (~100-170 px) e tempo lento: flusso sinuoso, nessun tremolio
  vec2 fl = curl2(aCell*0.0065, uTime*0.11*uFloat) * 0.8 + curl2(aCell*0.016 + r.xy*0.3 + 9.1, uTime*0.19*uFloat + 3.7) * 0.3;
  vec2 mv = fl * uMicro * inner * 2.6;
  float ml = length(mv); mv *= 3.0 / (3.0 + ml) ;                  // limite morbido (~3 celle): restano nel corpo
  off += mv;
  vec2 pos = aCell + off*uCellSz;
  gl_Position = vec4(pos.x/uRes.x*2.-1., 1.-pos.y/uRes.y*2., 0., 1.);
  // eterogeneita': ogni particella ha un moltiplicatore di diametro persistente (casuale r.z + noise spaziale lento), cosi' piccole e grandi
  // convivono. Nel corpo (w=1) varia 0.55x..1.75x; sul contorno (w=0) torna a ~1x per non spezzare il bordo.
  float w = smoothstep(0.3, 0.8, aE_);
  float u = clamp(0.75*r.z + 0.25*vnoise(aCell*0.02 + vec2(5.3, t*0.6)), 0., 1.);
  float sizeMul = mix(1.0, mix(0.55, 1.75, u*u*(3.-2.*u)), w);
  float sz = 0.95 * sizeMul * mix(0.75, 1.1, smoothstep(0.1, 0.95, aE_));
  gl_PointSize = max(1.8, uSize * sz * 1.7 * uDpr);
  // porosita' organica a bassa frequenza + opacita' individuale (0.30..1.0 nel corpo, >=0.8 sul contorno) con respiro lento per particella
  float tone = vnoise(aCell*0.012 + vec2(t*1.5, -t)) * 0.55 + vnoise(aCell*0.045 - vec2(t, t*0.7)) * 0.45;
  float ai = mix(0.30, 1.0, fract(r.x*17.3 + 0.37));
  ai *= 0.88 + 0.12*sin(uTime*0.35*uFloat + r.y*40.);
  ai = mix(0.8, ai, w);
  float op = (0.7 + 0.5*tone) * ai;
  vec3 c = mix(uBody, uGrain, step(0.92, fract(r.y*13.7))*0.5);
  c = mix(c, uBody*1.2, smoothstep(0.55, 1., aE_)*0.55);
  vCol = vec4(c, clamp(aE_*op*1.15, 0., 0.97));
}`;

const S_VS = `#version 300 es
precision highp float;
in vec3 aR;
uniform vec2 uRes; uniform float uTime, uSize, uDpr, uDS[5]; uniform int uNS, uND; uniform vec4 uSrc[5], uDst[5];
uniform vec3 uBody, uGrain;
out vec4 vCol;
vec2 inBox(vec4 b, float u, float v){ return b.xy + vec2(cos(6.2832*u), sin(6.2832*u))*sqrt(v)*b.zw; }
void main(){
  vCol = vec4(0.); gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.;
  if(uNS == 0 || uND == 0) return;
  int di = min(int(fract(aR.x*5.37)*float(uND)), uND-1), si = min(int(fract(aR.y*3.91)*float(uNS)), uNS-1);
  float st = uDS[di]; if(aR.z > st) return;                       // quota di particelle in volo = quanto manca alla sagoma nuova
  float t = fract(uTime*0.2 + aR.x*7.3 + aR.y*3.1), e = t*t*(3.-2.*t);
  vec2 sp = inBox(uSrc[si], fract(aR.y*37.1), fract(aR.z*91.3)), dp = inBox(uDst[di], fract(aR.x*23.7), fract(aR.z*57.9));
  vec2 d = dp - sp, perp = vec2(-d.y, d.x);
  vec2 pos = mix(sp, dp, e) + perp*sin(3.14159*t)*0.22*(fract(aR.z*13.3)-0.5)*2.;
  gl_Position = vec4(pos.x/uRes.x*2.-1., 1.-pos.y/uRes.y*2., 0., 1.);
  gl_PointSize = max(1.2, uSize*(0.6 + 0.6*fract(aR.y*17.9))*uDpr);
  vCol = vec4(mix(uBody, uGrain, step(0.9, fract(aR.x*11.1))*0.5), 0.85*sin(3.14159*t));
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
    this.bg = prog(gl, BG_VS, BG_FS); this.pp = prog(gl, P_VS, P_FS); this.cp = prog(gl, C_VS, P_FS); this.sp = prog(gl, S_VS, P_FS);
    this.vaoS = gl.createVertexArray(); gl.bindVertexArray(this.vaoS);   // flussi di duplicazione: 14000 particelle con casualita' statica
    const rs = new Float32Array(14000 * 3); for (let i = 0; i < rs.length; i++) rs[i] = Math.random();
    this.bufSt = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufSt); gl.bufferData(gl.ARRAY_BUFFER, rs, gl.STATIC_DRAW);
    this._attr(this.sp.p, 'aR', 3, 12, 0); this.NS = 14000;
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
    if (this.bufE2) gl.deleteBuffer(this.bufE2);
    this.bufE2 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufE2); gl.bufferData(gl.ARRAY_BUFFER, ps.e2.byteLength, gl.DYNAMIC_DRAW);
    this._attr(this.cp.p, 'aE2', 1, 4, 0);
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
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uFlow, cfg.flowSpeed); gl.uniform1f(u.uHaze, cfg.haze); gl.uniform1f(u.uHalo, cfg.haloInt);
    gl.uniform3fv(u.uA, pal.a); gl.uniform3fv(u.uB, pal.b); gl.uniform3fv(u.uBody, pal.body); gl.uniform1i(u.uCov, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);   // alpha normale: niente sovraesposizione
    const size = 2.4 * cfg.grainSize * (H / 1080) + 0.4;
    gl.useProgram(this.pp.p); gl.bindVertexArray(this.vaoP);
    const p = this.pp.u;
    gl.uniform2f(p.uRes, W, H); gl.uniform1f(p.uTime, time); gl.uniform1f(p.uFlow, cfg.flowSpeed); gl.uniform1f(p.uDens, dens);
    gl.uniform1f(p.uSize, size); gl.uniform1f(p.uDpr, this.dpr); gl.uniform3fv(p.uGrain, pal.grain); gl.uniform3fv(p.uBody, pal.body);
    gl.uniform1f(p.uG, ps.G); gl.uniform1i(p.uNT, ps.nT); gl.uniform4fv(p['uT[0]'] || null, ps.uT); gl.uniform1fv(p['uTw[0]'] || null, ps.uTw);
    gl.drawArrays(gl.POINTS, 0, ps.N);

    if (ps.nS && ps.nD) {                                  // duplicazione: particelle che scorrono dalle sagome esistenti alla nuova
      gl.useProgram(this.sp.p); gl.bindVertexArray(this.vaoS);
      const q = this.sp.u;
      gl.uniform2f(q.uRes, W, H); gl.uniform1f(q.uTime, time); gl.uniform1f(q.uSize, size); gl.uniform1f(q.uDpr, this.dpr);
      gl.uniform1i(q.uNS, ps.nS); gl.uniform1i(q.uND, ps.nD); gl.uniform4fv(q['uSrc[0]'] || null, ps.uS); gl.uniform4fv(q['uDst[0]'] || null, ps.uD);
      gl.uniform1fv(q['uDS[0]'] || null, ps.uDS); gl.uniform3fv(q.uBody, pal.body); gl.uniform3fv(q.uGrain, pal.grain);
      gl.drawArrays(gl.POINTS, 0, this.NS);
    }

    gl.useProgram(this.cp.p); gl.bindVertexArray(this.vaoC);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufE); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ps.e);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufE2); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ps.e2);
    const c = this.cp.u, cell = ps.cellW;
    gl.uniform1i(c.uNT, ps.nT); gl.uniform4fv(c['uT[0]'] || null, ps.uT); gl.uniform2f(c.uRes, W, H); gl.uniform2f(c.uCellSz, ps.cellW, ps.cellH); gl.uniform1f(c.uTime, time); gl.uniform1f(c.uFloat, cfg.floatSpeed);
    gl.uniform1f(c.uSize, Math.max(1.2, (0.55 + 1.5 * cfg.grainSize * (H / 1080)))); gl.uniform1f(c.uDpr, this.dpr);
    gl.uniform3fv(c.uBody, pal.body); gl.uniform3fv(c.uGrain, pal.grain);
    gl.uniform1f(c.uCore, cfg.coreDens); gl.uniform1f(c.uMicro, cfg.microAmp ?? 1);
    gl.drawArraysInstanced(gl.POINTS, 0, ps.nc, 4);   // 4 strati: base + 3 micro-particelle extra nel nucleo
  }
}
