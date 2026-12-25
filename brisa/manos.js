// Gota: manos y brazos de agua. La forma sale de cápsulas fundidas (sin modelos descargados).
import * as T from './lib/three.js';
import { U } from './arte.js';
const V = (x, y, z) => new T.Vector3(x, y, z);
function huesos(c, pulgar, abre) { // c = cuánto se cierra cada dedo
  const L = []; const cap = (a, b, r0, r1) => L.push([a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, r0, r1, 1 / Math.max(1e-9, a.distanceToSquared(b))]);
  cap(V(-.022, 0, -.03), V(-.027, .002, -.082), .0165, .0150); cap(V(0, .003, -.022), V(-.008, .005, -.086), .0180, .0155); cap(V(.018, .001, -.028), V(.014, .003, -.082), .0165, .0145); cap(V(.026, -.002, -.034), V(.033, 0, -.074), .0140, .0130); cap(V(0, 0, .015), V(0, 0, -.03), .0215, .0230);
  cap(V(0, 0, .02), V(.004, -.004, .19), .0205, .0300); cap(V(.004, -.004, .19), V(.010, -.012, .40), .0300, .0350);
  [[-.030, -.085, .076, -.10], [-.0095, -.091, .084, -.02], [.0125, -.087, .077, .05], [.0335, -.077, .060, .14]].forEach(([x, z, l, s], i) => { let p = V(x, .002, z), a = c[i] * .55; const g = s * abre; [.44, .31, .25].forEach((q, k) => { const d = V(Math.sin(g) * Math.cos(a), -Math.sin(a), -Math.cos(g) * Math.cos(a)), n = p.clone().addScaledVector(d, l * q); cap(p, n, .0112 - k * .0009, .0105 - k * .0010); p = n; a += c[i] * (k ? .75 : 1.05); }); });
  let p = V(-.026, -.006, -.018), a = V(-.80, -.12, -.58).lerp(V(-.18, -.70, -.69), pulgar).normalize(), b = V(-.40, -.10, -.91).lerp(V(.62, -.42, -.66), pulgar).normalize(); let q = p.clone().addScaledVector(a, .040); cap(p, q, .0150, .0128); p = q; q = p.clone().addScaledVector(a.clone().lerp(b, .5).normalize(), .029); cap(p, q, .0124, .0112); p = q; q = p.clone().addScaledVector(b, .024); cap(p, q, .0112, .0096); return L;
}
function piel(L) { // malla suave a partir de la distancia (surface nets)
  const h = .0042, x0 = -.115, y0 = -.12, z0 = -.205, nx = 50, ny = 44, nz = 144, D = new Float32Array(nx * ny * nz), K = .0105;
  const f = (x, y, z) => { let d = 1; for (const c of L) { const px = x - c[0], py = y - c[1], pz = z - c[2]; let t = (px * c[3] + py * c[4] + pz * c[5]) * c[8]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ax = px - c[3] * t, ay = py - c[4] * t, az = pz - c[5] * t, q = Math.sqrt(ax * ax + ay * ay + az * az) - c[6] - (c[7] - c[6]) * t, k = Math.max(K - Math.abs(d - q), 0) / K; d = Math.min(d, q) - k * k * K * .25; } return d; };
  for (let k = 0, i = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let e = 0; e < nx; e++) D[i++] = f(x0 + e * h, y0 + j * h, z0 + k * h);
  const id = new Int32Array(D.length).fill(-1), P = [], N = [], I = [], w = nx * ny, E = [[0, 1], [0, nx], [0, w], [1, 1 + nx], [1, 1 + w], [nx, nx + 1], [nx, nx + w], [w, w + 1], [w, w + nx], [1 + nx, 1 + nx + w], [1 + w, 1 + nx + w], [nx + w, 1 + nx + w]], pos = o => [o % nx, (o / nx | 0) % ny, o / w | 0], X = E.map(([a, b]) => { const g = q => [q === 1 || q === 1 + nx || q === 1 + w || q === 1 + nx + w ? 1 : 0, q === nx || q === 1 + nx || q === nx + w || q === 1 + nx + w ? 1 : 0, q >= w ? 1 : 0]; return [g(a), g(b)]; });
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let e = 0; e < nx - 1; e++) { const o = e + j * nx + k * w; let n = 0, sx = 0, sy = 0, sz = 0; for (let q = 0; q < 12; q++) { const a = D[o + E[q][0]], b = D[o + E[q][1]]; if (a < 0 === b < 0) continue; const t = a / (a - b), A = X[q][0], B = X[q][1]; sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; n++; } if (!n) continue; const x = x0 + (e + sx / n) * h, y = y0 + (j + sy / n) * h, z = z0 + (k + sz / n) * h, u = .0016; id[o] = P.length / 3; P.push(x, y, z); const g = V(f(x + u, y, z) - f(x - u, y, z), f(x, y + u, z) - f(x, y - u, z), f(x, y, z + u) - f(x, y, z - u)).normalize(); N.push(g.x, g.y, g.z); }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let e = 1; e < nx - 1; e++) { const o = e + j * nx + k * w, a = D[o] < 0; for (const [d, u, v] of [[1, nx, w], [nx, w, 1], [w, 1, nx]]) { if (a === D[o + d] < 0) continue; const q = [id[o], id[o - u], id[o - u - v], id[o - v]]; if (q.some(r => r < 0)) continue; a ? I.push(q[0], q[1], q[2], q[0], q[2], q[3]) : I.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
const mundo = { value: new T.Matrix3() };
function agua() {
  return new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uT: U.uT, uSol: U.uSol, uCubo: U.uCubo, uM: mundo, uBrillo: { value: 1 } }, vertexShader: 'varying vec3 vP,vN,vL;uniform float uT;void main(){vec3 p=position;p+=normal*(sin(uT*3.2+p.z*55.)*.0007+sin(uT*2.3+p.x*90.+p.z*25.)*.0005);vL=p;vec4 q=modelViewMatrix*vec4(p,1.);vP=q.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec3 vP,vN,vL;uniform float uT,uBrillo;uniform vec3 uSol;uniform samplerCube uCubo;uniform mat3 uM;float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 void main(){vec3 n=normalize(vN),v=normalize(vP);if(dot(n,v)>0.)n=-n;n=normalize(uM*n);v=normalize(uM*v);float c=max(dot(n,-v),0.),f=pow(1.-c,2.6);vec3 rr=refract(v,n,.75),r=reflect(v,n);vec3 a=textureLod(uCubo,rr,2.2).rgb,b=textureLod(uCubo,r,.6).rgb;
 vec3 o=mix(vec3(.05,.55,.86),vec3(.35,.92,.98),.5+.5*n.y)*.62+a*vec3(.42,.80,.92)*.55;float cau=pow(.5+.5*sin(vL.z*130.+sin(vL.x*160.+uT*1.7)*1.6+uT*2.),6.);o+=vec3(.5,.95,1.)*cau*.10*c;
 vec3 g=vL*85.+vec3(0.,0.,uT*.9),id=floor(g);float k=h3(id);if(k>.80){vec3 q=fract(g)-.5;float d=length(q);float R=.16+.22*fract(k*37.);o+=vec3(.75,1.,1.)*smoothstep(R,R-.07,d)*(.25+.75*smoothstep(R-.16,R,d))*.38*c;}
 o=mix(o,b*1.05+vec3(.10,.2,.24),f*.82+.06);float s=pow(max(dot(r,uSol),0.),180.)*7.+pow(max(dot(r,normalize(vec3(-.3,.9,.3))),0.),50.)*.55;o+=s;o+=vec3(.55,.95,1.)*pow(1.-c,5.)*.35;gl_FragColor=vec4(o*uBrillo,1.);}` });
}
export class Manos {
  constructor() {
    this.es = new T.Scene(); this.cam = new T.PerspectiveCamera(58, 1, .02, 5); this.mat = agua(); const G = { corre: piel(huesos([.50, .60, .68, .78], .22, .8)), abre: piel(huesos([.14, .10, .13, .20], .05, 1.5)), agarra: piel(huesos([1.42, 1.45, 1.45, 1.42], 1, .1)) }; this.G = G;
    const pul = new T.TorusGeometry(.0268, .0052, 14, 48), mp = new T.MeshBasicMaterial({ color: new T.Color(1.5, 1.7, 1.8) }), bor = new T.TorusGeometry(.0266, .0068, 14, 48), mo = new T.MeshBasicMaterial({ color: new T.Color(.05, .62, 1) });
    this.lado = [1, -1].map(s => { const e = new T.Group(); e.scale.x = s; this.es.add(e); const m = new T.Group(); e.add(m); const h = {}; for (const k in G) { h[k] = new T.Mesh(G[k], this.mat); h[k].visible = k === 'corre'; h[k].frustumCulled = false; m.add(h[k]); } const a = new T.Mesh(bor, mo), b = new T.Mesh(pul, mp); a.position.set(.001, -.001, .056); b.position.set(.001, -.001, .056); a.scale.set(1, 1, .7); b.scale.set(1.06, 1.06, 1.3); m.add(a, b); return { m, h, k: 'corre', p: V(.3, -.6, -.3), r: V(0, 0, 0), q: new T.Quaternion() }; });
    this.e = new T.Euler(); this.t = new T.Quaternion(); this.giro = V(0, 0, 0);
  }
  pon(i, x, y, z, rx, ry, rz, mano, dt, v = 14) { const L = this.lado[i], k = 1 - Math.exp(-dt * v); L.p.lerp(V(x, y, z), k); this.t.setFromEuler(this.e.set(rx, ry, rz, 'YXZ')); L.q.slerp(this.t, k); if (L.k !== mano) { L.h[L.k].visible = false; L.h[mano].visible = true; L.k = mano; } L.m.position.copy(L.p); L.m.quaternion.copy(L.q); }
  mundo(cam) { mundo.value.setFromMatrix4(cam.matrixWorld); }
}
