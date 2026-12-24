// Ayudas compartidas: azar con semilla, ruido GLSL y piezas con color por vértice
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V3 = THREE.Vector3;
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const suave = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const angDif = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

export function azar(s) {
  const f = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (a, b) => a + (b - a) * f();
  f.i = (a, b) => Math.floor(f.r(a, b + 1));
  f.de = l => l[Math.floor(f() * l.length)];
  return f;
}

export const RUIDO = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float rui2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float rui3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*rui2(p);p=p*2.03+17.7;a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*rui3(p);p=p*2.03+9.1;a*=.5;}return s;}
vec2 voro(vec3 x){vec3 n=floor(x),f=fract(x);float a=8.,b=8.;
 for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(i,j,k);vec3 r=g+h33(n+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}
 return sqrt(vec2(a,b));}
`;

// Prepara una geometría: color, (rugosidad, metal, brillo) por vértice y transformación
export function pieza(g, { c = 0x888888, r = .7, m = 0, e = 0, p = [0, 0, 0], rot = [0, 0, 0], s = 1 } = {}) {
  g = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.applyMatrix4(new THREE.Matrix4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), typeof s === 'number' ? new V3(s, s, s) : new V3(...s)));
  const n = g.attributes.position.count, col = new Float32Array(n * 3), mat = new Float32Array(n * 3), C = new THREE.Color(c);
  for (let i = 0; i < n; i++) { col.set([C.r, C.g, C.b], i * 3); mat.set([r, m, e], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aMat', new THREE.BufferAttribute(mat, 3));
  return g;
}
export const unir = l => mergeGeometries(l, false);
export const caja = (w, h, d, o) => pieza(new THREE.BoxGeometry(w, h, d), o);
export const cil = (a, b, h, n, o) => pieza(new THREE.CylinderGeometry(a, b, h, n), o);
export const esf = (r, o, a = 14, b = 10) => pieza(new THREE.SphereGeometry(r, a, b), o);
export const caps = (r, l, o, n = 10) => pieza(new THREE.CapsuleGeometry(r, l, 5, n), o);
export const toro = (R, r, o, a = 8, b = 24, arc = TAU) => pieza(new THREE.TorusGeometry(R, r, a, b, arc), o);
export function tubo(pts, r, o, n = 24, k = 7) {
  return pieza(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new V3(...q))), n, r, k), o);
}

// Mueve los vértices de forma irregular sin abrir la malla, y deja caras planas
export function romper(g, rng, k) {
  g = g.index ? g : g; const P = g.attributes.position, M = new Map();
  for (let i = 0; i < P.count; i++) {
    const key = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(3)).join();
    if (!M.has(key)) M.set(key, [rng.r(-k, k), rng.r(-k, k), rng.r(-k, k)]);
    const d = M.get(key); P.setXYZ(i, P.getX(i) + d[0], P.getY(i) + d[1], P.getZ(i) + d[2]);
  }
  g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g;
}

export function matPiezas(op = {}) {
  const { extra, ...o } = op, M = o.clearcoat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new M({ vertexColors: true, roughness: 1, metalness: 1, ...o });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMat; varying vec3 vMat; varying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat=aMat; vObj=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMat; varying vec3 vObj;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMat.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMat.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vMat.z;');
    if (extra) extra(s);
  };
  if (extra) m.customProgramCacheKey = () => extra.toString().slice(0, 400) + (o.clearcoat || '');
  return m;
}

export function lienzo(w, h, f, op = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (!op.lineal) t.colorSpace = THREE.SRGBColorSpace; return t;
}
