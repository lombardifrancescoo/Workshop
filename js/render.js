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
in vec2 aBase; in float aSeed; in vec3 aDyn;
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
  float e = smoothstep(0., 1., aDyn.z);
  float ph = aSeed*60.;
  vec2 wob = vec2(sin(uTime*1.3+ph), cos(uTime*1.1+ph*1.7)) * mix(1.2, 1.4, e);
  vec2 pos = mix(bg*uRes, aDyn.xy, e) + wob;
  gl_Position = vec4(pos.x/uRes.x*2.-1., 1.-pos.y/uRes.y*2., 0., 1.);
  float sz = uSize * (0.75 + 0.7*fract(aSeed*7.31)) * mix(1., 1.12, e);
  gl_PointSize = sz*uDpr;
  vec3 c = mix(uGrain, uBody, e);
  c = mix(c, mix(c, uBody, 0.6), step(0.9, fract(aSeed*13.7)) * (1.-e)); // pochi punti piu' scuri nel fondo
  vCol = vec4(c, mix(0.75*vis, 0.95, e));
}`;
const P_FS = `#version 300 es
precision mediump float; in vec4 vCol; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.55,d)*vCol.a; if(a<.01) discard; o=vec4(vCol.rgb,a); }`;

const T_VS = `#version 300 es
precision highp float;
in vec2 aPos; in vec2 aVel; in vec2 aT;
uniform vec2 uRes; uniform float uTime, uSize, uDpr; uniform vec3 uBody;
out vec4 vCol;
void main(){
  float age = uTime - aT.x; float k = aT.y>0. ? age/aT.y : 2.;
  if(k<0. || k>=1.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vCol=vec4(0); return; }
  vec2 pos = aPos + aVel*age*(1.-0.4*k);
  gl_Position = vec4(pos.x/uRes.x*2.-1., 1.-pos.y/uRes.y*2., 0., 1.);
  gl_PointSize = uSize*uDpr*(1.-0.35*k);
  vCol = vec4(uBody, 0.85*pow(1.-k,1.3));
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
    this.bg = prog(gl, BG_VS, BG_FS); this.pp = prog(gl, P_VS, P_FS); this.tp = prog(gl, T_VS, P_FS);
    this.vaoBg = gl.createVertexArray();
    this.covTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.covTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, CW, CH, 0, gl.RED, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.trailBuf = gl.createBuffer(); this.vaoT = gl.createVertexArray();
    gl.bindVertexArray(this.vaoT); gl.bindBuffer(gl.ARRAY_BUFFER, this.trailBuf);
    this._attr(this.tp.p, 'aPos', 2, 24, 0); this._attr(this.tp.p, 'aVel', 2, 24, 8); this._attr(this.tp.p, 'aT', 2, 24, 16);
    this.vaoP = null;
  }
  _attr(p, name, size, stride, off) { const gl = this.gl, l = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, off); }

  setParticles(ps) {   // (ri)crea i buffer quando cambia il numero di particelle
    const gl = this.gl;
    if (this.vaoP) { gl.deleteVertexArray(this.vaoP); gl.deleteBuffer(this.bufS); gl.deleteBuffer(this.bufD); }
    this.vaoP = gl.createVertexArray(); gl.bindVertexArray(this.vaoP);
    const N = ps.N, st = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { st[3 * i] = ps.base[2 * i]; st[3 * i + 1] = ps.base[2 * i + 1]; st[3 * i + 2] = ps.seed[i]; }
    this.bufS = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufS); gl.bufferData(gl.ARRAY_BUFFER, st, gl.STATIC_DRAW);
    this._attr(this.pp.p, 'aBase', 2, 12, 0); this._attr(this.pp.p, 'aSeed', 1, 12, 8);
    this.bufD = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufD); gl.bufferData(gl.ARRAY_BUFFER, ps.dyn.byteLength, gl.DYNAMIC_DRAW);
    this._attr(this.pp.p, 'aDyn', 3, 12, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.trailBuf); gl.bufferData(gl.ARRAY_BUFFER, ps.trail.byteLength, gl.DYNAMIC_DRAW);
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

    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const size = 2.4 * cfg.grainSize * (H / 1080) + 0.4;
    gl.useProgram(this.pp.p); gl.bindVertexArray(this.vaoP);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufD); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ps.dyn);
    const p = this.pp.u;
    gl.uniform2f(p.uRes, W, H); gl.uniform1f(p.uTime, time); gl.uniform1f(p.uFlow, cfg.flowSpeed); gl.uniform1f(p.uDens, dens);
    gl.uniform1f(p.uSize, size); gl.uniform1f(p.uDpr, this.dpr); gl.uniform3fv(p.uGrain, pal.grain); gl.uniform3fv(p.uBody, pal.body);
    gl.drawArrays(gl.POINTS, 0, ps.N);

    gl.useProgram(this.tp.p); gl.bindVertexArray(this.vaoT);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.trailBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ps.trail);
    const t = this.tp.u;
    gl.uniform2f(t.uRes, W, H); gl.uniform1f(t.uTime, time); gl.uniform1f(t.uSize, size * 1.1); gl.uniform1f(t.uDpr, this.dpr); gl.uniform3fv(t.uBody, pal.body);
    gl.drawArrays(gl.POINTS, 0, ps.trail.length / 6);
  }
}
