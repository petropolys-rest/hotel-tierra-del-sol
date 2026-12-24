// El Rey de Abajo: cuerpo por piezas de asfalto y acero, brazos y piernas con cinemática inversa
import * as THREE from 'three';
import { V3, TAU, RUIDO, azar, lerp, clamp, damp, suave, angDif, pieza, unir, caja, cil, esf, tubo, toro, romper, matPiezas } from './util.js';

const ASF = [0x17181b, 0x1e1f22, 0x232021, 0x141416], ACERO = 0x5a5f66, OXIDO = 0x5a2c17;
const L1 = 3.55, L2 = 3.75, M1 = 2.85, M2 = 2.7, TOB = .55;   // brazo, antebrazo, muslo, pierna, tobillo

function losa(r, w, h, d, o = {}) { return pieza(romper(new THREE.BoxGeometry(w, h, d, 2, 2, 1), r, Math.min(w, h, d) * .2), { c: r.de(ASF), r: r.r(.55, .95), m: .08, ...o }); }
function orientada(g, dir, p, giro = 0) { const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), dir).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), giro)); g.applyMatrix4(new THREE.Matrix4().compose(p, q, new V3(1, 1, 1))); return g; }
function miembro(r, largo, r0, r1, n, L = []) {
  L.push(pieza(romper(new THREE.CylinderGeometry(r0 * .72, r1 * .72, largo, 10, 5), r, r0 * .1), { c: 0x120806, r: .9, e: 1, p: [0, -largo / 2, 0] }));
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, a = i * 2.399 + r.r(-.25, .25), R = lerp(r0, r1, t), k = r.r(.75, 1.15), dir = new V3(Math.cos(a), r.r(-.12, .2), Math.sin(a)).normalize(); L.push(orientada(losa(r, R * 1.05 * k, R * 1.25 * k, R * .42), dir, new V3(Math.cos(a) * R * .8, -t * largo, Math.sin(a) * R * .8), r.r(-.3, .3))); }
  return L;
}
function riel(L, a, b, k = .16) { const A = new V3(...a), B = new V3(...b), l = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize()), e = new THREE.Euler().setFromQuaternion(q), p = A.add(B).multiplyScalar(.5).toArray(), rot = [e.x, e.y, e.z]; L.push(caja(k * 1.2, l, k * .35, { c: ACERO, r: .35, m: .9, p, rot }), caja(k * .3, l, k * 1.3, { c: OXIDO, r: .7, m: .6, p, rot })); }

function material(uJ) {
  return matPiezas({ extra: s => {
    Object.assign(s.uniforms, uJ);
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vMat;', 'varying vec3 vMat;uniform float uT,uCalor,uFuria,uGolpe,uCrit;\n' + RUIDO)
      .replace('float roughnessFactor=vMat.x;', `float ro_=vMat.x;float duro=step(.01,1.-vMat.y*1.4)*(1.-vMat.z);vec2 vo=voro(vObj*1.25+3.);float gri=smoothstep(.17,.015,vo.y-vo.x);float gra=rui3(vObj*13.);diffuseColor.rgb*=.65+.7*gra;diffuseColor.rgb*=1.-gri*duro*.7;float mojado=smoothstep(.45,.7,fbm3(vObj*.9+7.));float roughnessFactor=mix(ro_,.16,mojado*.75*(1.-vMat.z));`)
      .replace('totalEmissiveRadiance+=diffuseColor.rgb*vMat.z;', `{float f=fbm3(vObj*vec3(1.3,1.,1.3)+vec3(0.,-uT*.42,uT*.1));float viva=smoothstep(.36,.72,f);vec3 lava=mix(vec3(.42,.02,.0),vec3(3.4,.92,.13),viva*viva);
        float nu=step(.5,vMat.z)*step(vMat.z,1.5);totalEmissiveRadiance+=lava*nu*(.55+1.1*uFuria)*uCalor;
        totalEmissiveRadiance+=lava*gri*duro*(1.-vMat.y)*(.22+1.5*uFuria*viva)*uCalor;totalEmissiveRadiance+=diffuseColor.rgb*step(1.5,vMat.z)*vMat.z*(.35+.65*uCalor);
        vec3 N_=normalize(normal),V_=normalize(vViewPosition);float ri=pow(1.-clamp(dot(N_,V_),0.,1.),3.);totalEmissiveRadiance+=ri*(vec3(.05,.085,.13)+uFuria*vec3(.16,.03,.0))*(1.-nu);
        totalEmissiveRadiance+=vec3(1.3,.62,.2)*uGolpe*(.015+ri*.5);totalEmissiveRadiance+=vec3(1.,.72,.1)*uCrit*ri*.9;}`);
  } });
}

const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _m = new THREE.Matrix4();
function apuntar(obj, dir, polo) { // −Y local hacia dir, +Z local cerca de polo; en mundo
  const y = _a.copy(dir).negate(), z = _b.copy(polo).addScaledVector(y, -polo.dot(y)).normalize(), x = _c.crossVectors(y, z);
  _q.setFromRotationMatrix(_m.makeBasis(x, y, z)); obj.parent.getWorldQuaternion(_p); obj.quaternion.copy(_p.invert().multiply(_q)); obj.updateMatrixWorld(true);
}
function ik(sup, inf, meta, l1, l2, polo) {
  const o = sup.getWorldPosition(new V3()), d = _d.subVectors(meta, o); let D = clamp(d.length(), .4, (l1 + l2) * .999); const u = d.normalize().clone(), ca = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), a = Math.acos(ca);
  const pe = polo.clone().addScaledVector(u, -polo.dot(u)).normalize(), dir = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(pe, Math.sin(a)), codo = o.clone().addScaledVector(dir, l1), fin = o.clone().addScaledVector(u, D);
  apuntar(sup, dir, pe.clone().negate()); apuntar(inf, fin.sub(codo).normalize(), pe.clone().negate());
}

export function crearJefe(esc) {
  const r = azar(77), uJ = { uT: { value: 0 }, uCalor: { value: 1 }, uFuria: { value: 0 }, uGolpe: { value: 0 }, uCrit: { value: 0 } }, mat = material(uJ);
  const J = { u: uJ, raiz: new THREE.Group(), partes: [] }, G = () => new THREE.Group();
  const malla = (L, pa) => { const m = new THREE.Mesh(unir(L), mat); m.castShadow = true; m.receiveShadow = true; pa.add(m); J.partes.push(m); return m; };
  esc.add(J.raiz); const pel = J.pel = G(), tor = J.tor = G(), pec = J.pec = G(), cab = J.cab = G(); J.raiz.add(pel); pel.add(tor); tor.add(pec); pec.position.y = 1.7;
  // pelvis
  { const L = [pieza(romper(new THREE.IcosahedronGeometry(1.35, 2), r, .1), { c: 0x120806, e: 1, s: [1.15, .8, .85] })]; for (let i = 0; i < 16; i++) { const a = i * 2.399, dir = new V3(Math.cos(a), r.r(-.5, .5), Math.sin(a)).normalize(); L.push(orientada(losa(r, 1.15, 1.25, .5), dir, new V3(dir.x * 1.5, dir.y * 1.0, dir.z * 1.15), r.r(-.4, .4))); } for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; L.push(tubo([[Math.sin(a) * 1.6, -.2, Math.cos(a) * 1.2], [Math.sin(a) * 1.8, -1.4, Math.cos(a) * 1.4], [Math.sin(a) * 1.65 + r.r(-.2, .2), -2.6 - r() * .7, Math.cos(a) * 1.35]], .06, { c: 0x0b0b0c, r: .5 }, 10, 5)); } malla(L, pel); }
  // abdomen
  malla(miembro(r, 1.9, 1.25, 1.35, 14).map(g => (g.rotateX(Math.PI), g)), tor);
  // pecho
  { const L = [pieza(romper(new THREE.IcosahedronGeometry(1.9, 2), r, .14), { c: 0x120806, e: 1, s: [1.28, 1.0, .82], p: [0, 1.5, 0] })];
    for (let i = 0; i < 52; i++) { const y = 1 - 2 * (i + .5) / 52, a = i * 2.399, k = Math.sqrt(1 - y * y), dir = new V3(Math.cos(a) * k, y, Math.sin(a) * k); if (dir.z > .62 && Math.abs(dir.x) < .5 && Math.abs(dir.y) < .55) continue; const s = r.r(.85, 1.25); L.push(orientada(losa(r, 1.35 * s, 1.35 * s, .55), dir, new V3(dir.x * 2.5, 1.5 + dir.y * 1.95, dir.z * 1.6), r.r(-.5, .5))); }
    // horno del pecho con reja
    L.push(cil(1.02, 1.02, .3, 26, { c: 0xffa040, e: 1, p: [0, 1.42, 1.38], rot: [Math.PI / 2, 0, 0] }), toro(1.12, .17, { c: ACERO, r: .35, m: .9, p: [0, 1.42, 1.62] }, 8, 26)); for (let i = -3; i <= 3; i++) L.push(caja(.09, 2 * Math.sqrt(1.1 - (i * .3) ** 2), .12, { c: 0x3a3e44, r: .4, m: .9, p: [i * .3, 1.42, 1.62] })); L.push(caja(2.1, .1, .1, { c: 0x3a3e44, r: .4, m: .9, p: [0, 1.42, 1.66] }));
    // anillos de túnel en la espalda
    for (let i = 0; i < 4; i++) L.push(toro(1.95 - i * .2, .17, { c: OXIDO, r: .6, m: .65, p: [0, 2.7 - i * .62, -.75 - i * .06], rot: [-.35 + i * .1, 0, 0] }, 6, 20, Math.PI));
    // hombros: pedazos de calle con pintura
    for (const s of [-1, 1]) { L.push(losa(r, 2.3, 1.0, 2.2, { p: [s * 2.55, 2.95, -.1], rot: [0, s * .2, -s * .38], c: 0x1b1c1f }), losa(r, 2.0, .7, 1.9, { p: [s * 2.95, 2.35, .1], rot: [.1, 0, -s * .75] }), caja(1.7, .06, .2, { c: 0xd8d5c6, r: .8, p: [s * 2.5, 3.5, .1], rot: [0, s * .2, -s * .38] })); for (let i = 0; i < 6; i++) L.push(cil(.035, .035, r.r(.7, 1.5), 5, { c: OXIDO, r: .6, m: .7, p: [s * r.r(1.9, 3.5), 3.5, r.r(-.9, .8)], rot: [r.r(-.5, .5), 0, -s * r.r(.1, .8)] })); }
    L.push(caja(.46, 1.3, .38, { c: 0xc79a12, r: .5, p: [3.15, 3.95, .5], rot: [.15, .3, -.4] })); [[0xff2412, 7], [0x4a3404, 1.6], [0x0a4a28, 1.6]].forEach(([c, e], i) => L.push(cil(.13, .13, .1, 12, { c, e, p: [3.02 + i * -.14 + .28, 4.32 - i * .37, .72], rot: [Math.PI / 2, 0, -.4] })));
    riel(L, [-1.6, .3, -1.3], [-2.4, 4.7, -1.5], .22); riel(L, [1.1, .2, -1.4], [1.0, 4.4, -1.9], .22); malla(L, pec); }
  // cabeza
  cab.position.set(0, 3.25, .55); pec.add(cab);
  { const L = [pieza(romper(new THREE.IcosahedronGeometry(.86, 2), r, .06), { c: 0x120806, e: 1, s: [.86, 1.05, .92], p: [0, .75, 0] })];
    for (let i = 0; i < 22; i++) { const y = 1 - 2 * (i + .5) / 22, a = i * 2.399, k = Math.sqrt(1 - y * y), dir = new V3(Math.cos(a) * k, y, Math.sin(a) * k); if (dir.z > .35) continue; L.push(orientada(losa(r, .7, .75, .32), dir, new V3(dir.x * .82, .78 + dir.y * .92, dir.z * .85), r.r(-.4, .4))); }
    const O = { c: 0x26282c, r: .42, m: .55 };
    L.push(losa(r, 1.62, .42, .62, { ...O, p: [0, 1.2, .62], rot: [.28, 0, 0] }), losa(r, .36, .95, .5, { ...O, p: [0, .72, .86], rot: [-.12, 0, 0] })); // ceja y nariz
    for (const s of [-1, 1]) L.push(losa(r, .52, .85, .55, { ...O, p: [s * .68, .42, .55], rot: [0, s * .5, s * .16] }), caja(.46, .12, .16, { c: 0xffd27a, e: 11, p: [s * .4, .9, .82], rot: [0, s * .28, s * .3] }), losa(r, .3, 1.3, .4, { ...O, p: [s * .96, .95, .1], rot: [0, 0, s * .1] }));
    malla(L, cab);
    const Q = [], q = J.quijada = G(); q.position.set(0, .22, .1); cab.add(q); Q.push(losa(r, 1.15, .42, .95, { ...O, p: [0, -.22, .5] }), losa(r, .7, .3, .4, { ...O, p: [0, -.3, .98] })); for (let i = -4; i <= 4; i++) Q.push(cil(.0, .055, .34, 5, { c: 0xb9b2a4, r: .4, m: .5, p: [i * .12, .1, .92 - Math.abs(i) * .05] })); malla(Q, q);
    // corona de postes de luz
    J.focos = []; const K = []; for (let i = 0; i < 7; i++) { const a = (i - 3) * .42, sx = Math.sin(a), h = 2.3 - Math.abs(i - 3) * .24, z = -.25 - Math.cos(a) * .15; const pts = [[sx * .7, 1.35, z], [sx * 1.05, 1.35 + h * .5, z - .2], [sx * 1.65, 1.35 + h * .92, z - .1], [sx * 2.05, 1.35 + h, z + .45]]; K.push(tubo(pts, .062, { c: 0x2a2f33, r: .4, m: .85 }, 12, 6), caja(.52, .13, .3, { c: 0x2a2f33, r: .4, m: .85, p: [sx * 2.1, 1.4 + h, z + .55], rot: [.2, -a, 0] })); const f = new THREE.Mesh(new THREE.BoxGeometry(.4, .07, .22), new THREE.MeshBasicMaterial({ color: 0xffd59a })); f.position.set(sx * 2.1, 1.31 + h, z + .56); f.rotation.set(.2, -a, 0); cab.add(f); J.focos.push(f); } malla(K, cab); }
  // brazos
  const brazo = s => { const B = { s, sup: G(), inf: G(), mano: G(), ded: [] }; B.sup.position.set(s * 2.75, 2.45, 0); pec.add(B.sup); B.sup.add(B.inf); B.inf.position.y = -L1; B.inf.add(B.mano); B.mano.position.y = -L2;
    malla(miembro(r, L1, .92, .82, 15), B.sup); const A = miembro(r, L2, .95, 1.12, 20); riel(A, [s * .9, .5, -.3], [s * 1.1, -3.4, -.2], .2); riel(A, [-s * .3, .3, -.95], [-s * .3, -3.2, -1.1], .2); malla(A, B.inf);
    const H = [losa(r, 1.65, 1.35, .95, { p: [0, -.65, 0] }), pieza(romper(new THREE.IcosahedronGeometry(.62, 1), r, .08), { c: 0x120806, e: 1, p: [0, -.6, .1] })]; for (let i = 0; i < 4; i++) H.push(losa(r, .42, .4, .5, { p: [(i - 1.5) * .42, -1.2, -.32], c: 0x2a2b2e })); malla(H, B.mano);
    for (let i = 0; i < 5; i++) { const d = G(), pu = i === 4; d.position.set(pu ? s * -.85 : (i - 1.5) * .42, pu ? -.5 : -1.25, pu ? .2 : 0); if (pu) d.rotation.z = -s * .6; B.mano.add(d); const D = [losa(r, .36, .72, .4, { p: [0, -.32, 0] }), losa(r, .3, .62, .34, { p: [0, -.86, .1], rot: [.35, 0, 0] })]; malla(D, d); B.ded.push(d); } return B; };
  J.bd = brazo(-1); J.bi = brazo(1);
  // piernas
  const pierna = s => { const P = { s, sup: G(), inf: G(), pie: G(), pos: new V3(s * 1.25, TOB, 0), de: new V3(), a: new V3(), t: 1, h: 1.1 }; P.sup.position.set(s * 1.05, -.35, 0); pel.add(P.sup); P.sup.add(P.inf); P.inf.position.y = -M1; P.inf.add(P.pie); P.pie.position.y = -M2; malla(miembro(r, M1, 1.02, .85, 14), P.sup); const A = miembro(r, M2, .88, .82, 13); riel(A, [0, .3, .85], [0, -2.5, .95], .22); malla(A, P.inf); const F = [losa(r, 1.35, .6, 1.5, { p: [0, -.22, .3] })]; for (let i = 0; i < 3; i++) F.push(losa(r, .42, .45, .8, { p: [(i - 1) * .45, -.3, 1.25] })); malla(F, P.pie); return P; };
  J.pd = pierna(-1); J.pi = pierna(1);
  // vagón que usa como mazo
  { const L = [caja(2.1, 9.6, 2.0, { c: 0x9aa2a8, r: .3, m: .85, p: [0, -4.6, 0] }), caja(2.16, 9.4, .3, { c: 0xe0a800, r: .4, m: .2, p: [0, -4.6, .55] }), caja(1.7, 9.9, 1.6, { c: 0x2a2d31, r: .6, m: .5, p: [0, -4.6, 0] })]; for (let i = 0; i < 6; i++) for (const x of [-1, 1]) L.push(caja(.05, i % 3 === 1 ? 1.3 : .95, .8, { c: i % 3 === 1 ? 0x30343a : 0xffe2b0, r: .2, e: i % 3 === 1 ? 0 : 1.0, p: [x * 1.06, -1 - i * 1.45, -.25] })); for (let i = 0; i < 9; i++) L.push(losa(r, r.r(.3, .8), r.r(.3, .8), r.r(.3, .6), { c: 0x7c8388, m: .8, r: .4, p: [r.r(-1, 1), -9.4 + r.r(-.4, .3), r.r(-1, 1)], rot: [r() * 3, r() * 3, 0] })); for (const s of [-1, 1]) for (const y of [-1.6, -7.6]) L.push(cil(.42, .42, .16, 14, { c: 0x2b2e31, r: .4, m: .9, p: [s * .7, y, 1.15], rot: [Math.PI / 2, 0, 0] })); J.vagon = new THREE.Mesh(unir(L), mat); J.vagon.castShadow = true; J.vagon.visible = false; J.vagon.rotation.x = -.5; J.vagon.position.set(0, -1.1, .3); J.bd.mano.add(J.vagon); }
  J.luz = new THREE.PointLight(0xff6a24, 0, 26, 2); J.luz.position.set(0, 1.5, 2.6); pec.add(J.luz); J.luzC = new THREE.PointLight(0xffc98a, 0, 18, 2); J.luzC.position.set(0, 3.6, .8); cab.add(J.luzC);

  // ---------- estado ----------
  Object.assign(J, { pos: new V3(0, 0, -15), yaw: 0, vel: 0, t: 0, y: 0, baja: 0, furia: 0, calor: 1, golpe: 0, crit: 0, boca: 0, focosOn: 7, vaiven: 0 });
  const base = () => ({ hd: new V3(-4.4, 3.3, 2.3), hi: new V3(4.4, 3.3, 2.3), pit: .1, yaw: 0, rol: 0, baja: .25, cx: 0, cy: 0, cd: .45, ci: .45, z: 0 }); J.base = base; J.P = base(); J.M = base();
  J.local = (w, o = new V3()) => { o.copy(w).sub(J.pos); const c = Math.cos(-J.yaw), s = Math.sin(-J.yaw); return o.set(o.x * c + o.z * s, o.y, -o.x * s + o.z * c); };
  J.mundo = (x, y, z, o = new V3()) => { const c = Math.cos(J.yaw), s = Math.sin(J.yaw); return o.set(J.pos.x + x * c + z * s, y, J.pos.z - x * s + z * c); };
  const T1 = new V3(), T2 = new V3(), polo = new V3(), w = new V3();
  // mezcla la pose hacia el objetivo y resuelve todo el cuerpo
  J.poner = (dt, k = 12, alPisar) => {
    const P = J.P, M = J.M; J.t += dt; uJ.uT.value += dt; const f = 1 - Math.exp(-k * dt); P.hd.lerp(M.hd, f); P.hi.lerp(M.hi, f); for (const n of ['pit', 'yaw', 'rol', 'baja', 'cx', 'cy', 'cd', 'ci', 'z']) P[n] += (M[n] - P[n]) * f;
    const res = Math.sin(J.t * 1.5) * .06; J.raiz.position.set(J.pos.x, J.y, J.pos.z); J.raiz.rotation.y = J.yaw;
    pel.position.set(Math.sin(J.t * 1.5) * .05 + J.vaiven, 5.35 - P.baja + res, P.z); tor.rotation.set(P.pit * .45, P.yaw * .4, P.rol * .5); pec.rotation.set(P.pit * .55 + res * .3, P.yaw * .6, P.rol * .5); cab.rotation.set(P.cx - P.pit * .75, P.cy, 0); J.quijada.rotation.x = J.boca * .55 + Math.max(0, res) * .5;
    // pies: se plantan y dan pasos cuando el cuerpo se aleja
    for (const [L, O] of [[J.pd, J.pi], [J.pi, J.pd]]) { J.mundo(L.s * 1.55, TOB, L.s * .25 + J.vel * .38, w); if (L.t >= 1) { const d = Math.hypot(w.x - L.pos.x, w.z - L.pos.z); if (d > (J.vel > .5 ? 1.15 : .75) && O.t >= .85 || d > 4) { L.de.copy(L.pos); L.a.copy(w); L.t = 0; } } else { L.t = Math.min(1, L.t + dt / (L.dur || .46)); const e = L.fijo ? L.t * L.t : suave(L.t); if (!L.fijo) L.a.lerp(w, .2); L.pos.lerpVectors(L.de, L.a, e); L.pos.y = TOB + Math.sin(L.t * Math.PI) * L.h; if (L.t >= 1) { L.pos.y = TOB; if (!L.fijo) alPisar?.(L.pos); } } }
    J.vaiven = damp(J.vaiven || 0, (J.pd.t < 1 ? .3 : J.pi.t < 1 ? -.3 : 0), 6, dt); J.raiz.updateMatrixWorld(true);
    const y0 = J.y, fw = T1.set(Math.sin(J.yaw), 0, Math.cos(J.yaw)).clone();
    for (const L of [J.pd, J.pi]) { T2.copy(L.pos); T2.y += y0; ik(L.sup, L.inf, T2, M1, M2, fw); L.pie.quaternion.copy(L.inf.getWorldQuaternion(_p).invert().multiply(_q.setFromAxisAngle(new V3(0, 1, 0), J.yaw + L.s * .2))); L.pie.updateMatrixWorld(true); }
    for (const [B, h, cu] of [[J.bd, P.hd, P.cd], [J.bi, P.hi, P.ci]]) { J.mundo(h.x, h.y + y0, h.z, T2); J.mundo(B.s * 1.0, .1, -1.0, polo).sub(J.pos); polo.y = .15; ik(B.sup, B.inf, T2, L1, L2, polo); for (let i = 0; i < 5; i++) B.ded[i].rotation.x = cu * (i === 4 ? .7 : 1.5) ; }
    J.golpe = damp(J.golpe, 0, 9, dt); uJ.uGolpe.value = J.golpe; uJ.uCrit.value = damp(uJ.uCrit.value, J.crit, 6, dt); uJ.uFuria.value = damp(uJ.uFuria.value, J.furia, 1.6, dt); uJ.uCalor.value = J.calor;
    J.luz.intensity = (55 + 190 * uJ.uFuria.value + Math.sin(J.t * 11) * 12 + J.crit * 160) * J.calor * (J.y > -8 ? 1 : 0); J.focos.forEach((f, i) => { const on = i < J.focosOn ? (Math.sin(J.t * 23 + i * 9) > -.93 ? 1 : .15) : .02; f.material.color.setRGB(6.5 * on, 4.6 * on - uJ.uFuria.value * 2.6 * on, 2.4 * on * (1 - uJ.uFuria.value)); }); J.luzC.intensity = J.focosOn * 12 * J.calor;
  };
  J.manoPos = (B, o = new V3()) => B.mano.localToWorld(o.set(0, -.9, 0));
  J.puntaVagon = (o = new V3()) => J.vagon.localToWorld(o.set(0, -8.6, 0));
  J.pecho = (o = new V3()) => pec.localToWorld(o.set(0, 1.4, 1.2));
  J.cabeza = (o = new V3()) => cab.localToWorld(o.set(0, .8, .3));
  J.poner(.016); J.pd.pos.copy(J.mundo(-1.55, TOB, 0)); J.pi.pos.copy(J.mundo(1.55, TOB, 0)); return J;
}
