// Cardinal: mensajero con impermeable amarillo, brújula en el brazo y la aguja como espada
import * as THREE from 'three';
import { V3, TAU, azar, lerp, clamp, damp, suave, pieza, unir, caja, cil, esf, caps, tubo, toro, romper, matPiezas } from './util.js';

const AMA = 0xf2ad00, OSC = 0x14171d, PIEL = 0x8d5a3b, PELO = 0x120d0b, LATON = 0xc08a35, BOTA = 0x1b1512, LUZ = 0xffb84a;

export function crearHeroe(esc) {
  const r = azar(9), G = () => new THREE.Group(), tela = matPiezas({ clearcoat: .75, clearcoatRoughness: .22, side: THREE.DoubleSide }), duro = matPiezas();
  const H = { raiz: G(), pos: new V3(0, 0, 14), yaw: Math.PI, t: 0, mallas: [] }; esc.add(H.raiz);
  const pon = (L, pa, m = duro) => { const x = new THREE.Mesh(unir(L), m); x.castShadow = true; pa.add(x); H.mallas.push(x); return x; };
  const cad = H.cad = G(), tor = H.tor = G(), cab = H.cab = G(); H.raiz.add(cad); cad.position.y = .96; cad.add(tor); tor.position.y = .08; tor.add(cab); cab.position.set(0, .56, .02);
  pon([caps(.135, .12, { c: OSC, r: .8, s: [1.15, 1, .85] })], cad);
  // torso: impermeable con cuello, capucha caída, cierre y cinta reflejante
  const perfil = [[.165, -.08], [.178, .02], [.185, .16], [.205, .3], [.2, .4], [.13, .49], [.085, .52]].map(p => new THREE.Vector2(...p)), lat = new THREE.LatheGeometry(perfil, 22);
  pon([pieza(lat, { c: AMA, r: .42, s: [1.14, 1, .8] }), toro(.105, .035, { c: AMA, r: .42, p: [0, .51, .0], rot: [Math.PI / 2 - .15, 0, 0], s: [1, 1, 1.4] }, 8, 18), pieza(romper(new THREE.SphereGeometry(.15, 12, 8, 0, TAU, 0, 2.1), r, .008), { c: 0xd89600, r: .45, p: [0, .46, -.13], rot: [-1.9, 0, 0], s: [1.1, .8, .7] })], tor, tela);
  pon([caja(.018, .5, .012, { c: 0x1c1c1f, r: .4, m: .6, p: [0, .2, .163], rot: [-.04, 0, 0] }), pieza(new THREE.CylinderGeometry(.212, .208, .035, 22, 1, true), { c: 0xdfe8ea, r: .2, e: .5, p: [0, .27, 0], s: [1.14, 1, .8] }),
    // mochila de mensajero y correa
    pieza(romper(new THREE.BoxGeometry(.34, .27, .13, 3, 3, 2), r, .008), { c: 0x22262e, r: .75, p: [.05, .12, -.235], rot: [.06, 0, .12] }), caja(.35, .12, .02, { c: 0x2d333d, r: .7, p: [.04, .19, -.305], rot: [.06, 0, .12] }), caja(.16, .025, .012, { c: 0xffffff, r: .3, e: .9, p: [.05, .1, -.318], rot: [.06, 0, .12] }),
    tubo([[.16, .1, -.17], [.215, .3, -.02], [.1, .47, .05], [-.03, .36, .17], [-.17, .12, .14], [-.2, .03, 0], [-.1, .05, -.17]], .017, { c: 0x2d333d, r: .7 }, 30, 6)], tor);
  // cabeza
  { const P = { c: PIEL, r: .55 }, L = [esf(.105, { ...P, p: [0, .115, .0], s: [.92, 1.12, 1.02] }, 20, 16), caja(.1, .06, .07, { ...P, p: [0, .035, .05] }), cil(.05, .056, .1, 12, { ...P, p: [0, -.01, -.01] }), pieza(new THREE.ConeGeometry(.019, .05, 6), { ...P, p: [0, .105, .108], rot: [-.35, 0, 0] })];
    for (const s of [-1, 1]) L.push(esf(.02, { ...P, p: [s * .098, .11, 0], s: [.5, 1.2, .9] }, 8, 6), esf(.013, { c: 0xf2efe8, r: .2, p: [s * .036, .13, .093], s: [1.2, .8, .6] }, 8, 6), esf(.007, { c: 0x2a160a, r: .1, p: [s * .036, .13, .1] }, 8, 6), caja(.036, .009, .012, { c: PELO, r: .9, p: [s * .037, .152, .099], rot: [0, 0, s * -.12] }));
    L.push(caja(.04, .006, .01, { c: 0x5a2f22, r: .7, p: [0, .062, .092] }));
    for (let i = 0; i < 74; i++) { const y = 1 - 1.12 * (i + .5) / 74, a = i * 2.399, k = Math.sqrt(1 - y * y), d = new V3(Math.cos(a) * k, y, Math.sin(a) * k); if (d.z > .35 && y < .62) continue; const s = r.r(.022, .036) * (y > .3 ? 1.15 : .75); L.push(pieza(romper(new THREE.IcosahedronGeometry(1, 0), r, .2), { c: PELO, r: .75, s: [s, s * r.r(.8, 1.3), s], p: [d.x * .1, .135 + d.y * .112, d.z * .108 - .008], rot: [r() * 3, r() * 3, 0] })); }
    pon(L, cab); }
  // brazos
  const brazo = s => { const B = { s, hom: G(), cod: G(), man: G() }; B.hom.position.set(s * .225, .42, 0); B.hom.rotation.order = 'YXZ'; tor.add(B.hom); B.hom.add(B.cod); B.cod.position.y = -.29; B.cod.add(B.man); B.man.position.y = -.26;
    pon([caps(.066, .22, { c: AMA, r: .42, p: [0, -.13, 0] }, 12), esf(.078, { c: AMA, r: .42, p: [0, 0, 0] }, 12, 10)], B.hom, tela); pon([cil(.066, .056, .22, 14, { c: AMA, r: .42, p: [0, -.1, 0] }), esf(.066, { c: AMA, r: .42 }, 12, 8)], B.cod, tela);
    const M = [caja(.075, .09, .038, { c: s > 0 ? 0x2a2119 : PIEL, r: .6, p: [0, -.055, 0] })]; for (let i = 0; i < 4; i++) M.push(caps(.0105, .045, { c: s > 0 ? 0x2a2119 : PIEL, r: .6, p: [(i - 1.5) * .02, -.115, .012], rot: [-.5, 0, 0] }, 6)); M.push(caps(.012, .035, { c: s > 0 ? 0x2a2119 : PIEL, r: .6, p: [-s * .045, -.06, .02], rot: [-.3, 0, s * .6] }, 6)); pon(M, B.man); return B; };
  const D = H.bd = brazo(-1), I = H.bi = brazo(1);
  // guantelete con brújula
  { const g = H.brujula = G(); g.position.set(0, -.13, 0); I.cod.add(g); pon([cil(.082, .072, .16, 16, { c: LATON, r: .3, m: .95 }), toro(.084, .01, { c: 0x6b4a1c, r: .4, m: .9, p: [0, .07, 0], rot: [Math.PI / 2, 0, 0] }, 6, 18), toro(.075, .01, { c: 0x6b4a1c, r: .4, m: .9, p: [0, -.07, 0], rot: [Math.PI / 2, 0, 0] }, 6, 18), cil(.058, .058, .03, 20, { c: LATON, r: .25, m: 1, p: [.075, 0, 0], rot: [0, 0, Math.PI / 2] }), cil(.048, .048, .034, 20, { c: LUZ, r: .3, e: 1.8, p: [.077, 0, 0], rot: [0, 0, Math.PI / 2] })], g);
    H.aros = [0, 1].map(i => { const a = new THREE.Mesh(new THREE.TorusGeometry(.115 + i * .03, .0045, 6, 36), new THREE.MeshBasicMaterial({ color: new THREE.Color(LUZ).multiplyScalar(3) })); a.position.x = .03; g.add(a); return a; }); }
  // la aguja: media hoja de latón, media de acero oscuro
  { const e = H.espada = G(); e.position.set(0, -.075, .012); e.rotation.x = -1.25; D.man.add(e); const hoja = (c, m, s) => { const g = new THREE.BufferGeometry(), a = .052 * s, h = 1.28, z = .013; const v = [[0, .1, z], [a, .22, 0], [0, h, 0], [0, .1, -z]]; const t = s > 0 ? [0, 1, 2, 3, 2, 1, 0, 3, 1] : [0, 2, 1, 3, 1, 2, 0, 1, 3]; g.setAttribute('position', new THREE.Float32BufferAttribute(t.flatMap(i => v[i]), 3)); g.computeVertexNormals(); return pieza(g, { c, r: .2, m: 1 }); };
    pon([hoja(0xd49a3c, 1, 1), hoja(0x3a4048, 1, -1), cil(.016, .018, .2, 10, { c: 0x1d1512, r: .7, p: [0, -.06, 0] }), toro(.05, .011, { c: LATON, r: .25, m: 1, p: [0, .085, 0] }, 8, 24), esf(.022, { c: LATON, r: .25, m: 1, p: [0, -.17, 0] }, 10, 8)], e);
    H.filo = new THREE.Mesh(new THREE.BoxGeometry(.007, 1.02, .03), new THREE.MeshBasicMaterial({ color: new THREE.Color(LUZ).multiplyScalar(2.4) })); H.filo.position.y = .68; e.add(H.filo); }
  // piernas
  const pierna = s => { const P = { s, cad: G(), rod: G(), pie: G() }; P.cad.position.set(s * .098, -.02, 0); cad.add(P.cad); P.cad.add(P.rod); P.rod.position.y = -.44; P.rod.add(P.pie); P.pie.position.y = -.42; pon([caps(.085, .33, { c: OSC, r: .8, p: [0, -.21, 0] }, 12)], P.cad); pon([caps(.062, .22, { c: OSC, r: .8, p: [0, -.13, 0] }, 12), cil(.074, .068, .26, 14, { c: BOTA, r: .4, p: [0, -.31, 0] }), toro(.074, .012, { c: 0x2b211b, r: .5, p: [0, -.18, 0], rot: [Math.PI / 2, 0, 0] }, 6, 16)], P.rod); pon([caja(.1, .075, .27, { c: BOTA, r: .4, p: [0, -.02, .055] }), caja(.106, .03, .285, { c: 0x080808, r: .8, p: [0, -.062, .055] }), esf(.052, { c: BOTA, r: .4, p: [0, .0, .16], s: [1, .8, 1.2] }, 10, 8)], P.pie); return P; };
  const PD = H.pd = pierna(-1), PI = H.pi = pierna(1);

  // ---------- faldón del impermeable: tela por puntos ----------
  const NA = 17, NF = 7, LAR = .56, X = [], ant = [], arco = 2.72, cg = new THREE.BufferGeometry(), cp = new Float32Array(NA * NF * 3), ci = [];
  for (let f = 0; f < NF; f++) for (let a = 0; a < NA; a++) { X.push(new V3()); ant.push(new V3()); if (f < NF - 1 && a < NA - 1) { const i = f * NA + a; ci.push(i, i + 1, i + NA, i + 1, i + NA + 1, i + NA); } }
  cg.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cg.setIndex(ci); { const col = new Float32Array(NA * NF * 3), am = new Float32Array(NA * NF * 3), c = new THREE.Color(AMA), re = new THREE.Color(0xdfe8ea); for (let i = 0; i < NA * NF; i++) { const f = i / NA | 0, q = f === NF - 2 ? re : c; col.set([q.r, q.g, q.b], i * 3); am.set([.4, 0, f === NF - 2 ? .28 : 0], i * 3); } cg.setAttribute('color', new THREE.BufferAttribute(col, 3)); cg.setAttribute('aMat', new THREE.BufferAttribute(am, 3)); cg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NA * NF * 3), 3)); }
  const falda = H.falda = new THREE.Mesh(cg, tela); falda.frustumCulled = false; falda.castShadow = true; esc.add(falda); H.mallas.push(falda);
  const ancla = (a, o) => { const th = lerp(-arco, arco, a / (NA - 1)) + Math.PI; return tor.localToWorld(o.set(Math.sin(th) * .2, .0, Math.cos(th) * .15)); }, T = new V3(), c0 = new V3(), dl = LAR / (NF - 1); let ini = true;
  H.reiniciarTela = () => { ini = true; };
  H.telaPaso = (dt, viento) => {
    cad.getWorldPosition(c0); const pasos = Math.max(1, Math.min(3, Math.ceil(dt / .012))), h = dt / pasos;
    for (let k = 0; k < pasos; k++) {
      for (let a = 0; a < NA; a++) { ancla(a, X[a]); if (ini) for (let f = 1; f < NF; f++) { X[f * NA + a].copy(X[a]); X[f * NA + a].y -= f * dl; ant[f * NA + a].copy(X[f * NA + a]); } } ini = false;
      for (let i = NA; i < NA * NF; i++) { const p = X[i], q = ant[i]; T.copy(p).sub(q).multiplyScalar(.955); if (T.length() > .22) T.setLength(.22); q.copy(p); p.add(T); p.y -= 8.2 * h * h; p.x += (viento.x + Math.sin(H.t * 7 + i) * .9) * h * h; p.z += (viento.z + Math.cos(H.t * 6.1 + i * 1.7) * .9) * h * h; }
      for (let it = 0; it < 4; it++) for (let f = 1; f < NF; f++) for (let a = 0; a < NA; a++) {
        const i = f * NA + a, p = X[i], u = X[i - NA]; T.copy(p).sub(u); let d = T.length() || 1e-5; T.multiplyScalar((d - dl) / d * (f === 1 ? 1 : .6)); p.sub(T); if (f > 1) u.addScaledVector(T, .6);
        if (a) { const v = X[i - 1], re = .075 + f * .006; T.copy(p).sub(v); d = T.length() || 1e-5; T.multiplyScalar((d - re) / d * .32); p.sub(T); v.add(T); }
        const mi = .155 + f * .014, dx = p.x - c0.x, dz = p.z - c0.z, dd = Math.hypot(dx, dz); if (dd < mi) { p.x = c0.x + dx / (dd || 1) * mi; p.z = c0.z + dz / (dd || 1) * mi; } if (p.y < H.pos.y + .05) p.y = H.pos.y + .05;
      }
    }
    for (let i = 0; i < NA * NF; i++) { cp[i * 3] = X[i].x; cp[i * 3 + 1] = X[i].y; cp[i * 3 + 2] = X[i].z; } cg.attributes.position.needsUpdate = true; cg.computeVertexNormals();
  };

  // ---------- poses ----------
  const J0 = { y: 0, cx: 0, cy: 0, cz: 0, tx: .05, ty: 0, tz: 0, hx: 0, hy: 0, bdx: .1, bdy: 0, bdz: -.16, cdx: -.35, mdx: 0, mdz: 0, bix: .1, biy: 0, biz: .16, cix: -.35, plx: 0, prx: 0, klx: .06, krx: .06, plz: .05, prz: -.05 };
  const A = { ...J0 }, M = { ...J0 }; H.A = A;
  H.pose = o => { Object.assign(M, J0, o); };
  H.aplicar = (dt, k = 18) => {
    H.t += dt; const f = 1 - Math.exp(-k * dt); for (const n in M) A[n] += (M[n] - A[n]) * f;
    H.raiz.position.copy(H.pos); H.raiz.rotation.y = H.yaw; cad.position.y = .96 + A.y; cad.rotation.set(A.cx, A.cy, A.cz); tor.rotation.set(A.tx, A.ty, A.tz); cab.rotation.set(A.hx, A.hy, 0);
    D.hom.rotation.set(A.bdx, A.bdy, A.bdz); D.cod.rotation.x = A.cdx; D.man.rotation.set(A.mdx, 0, A.mdz); I.hom.rotation.set(A.bix, A.biy, A.biz); I.cod.rotation.x = A.cix;
    PI.cad.rotation.set(A.plx, 0, A.plz); PD.cad.rotation.set(A.prx, 0, A.prz); PI.rod.rotation.x = A.klx; PD.rod.rotation.x = A.krx; PI.pie.rotation.x = -(A.plx + A.klx) * .55; PD.pie.rotation.x = -(A.prx + A.krx) * .55;
    H.aros.forEach((a, i) => { a.rotation.set(H.t * (1.3 + i), H.t * (2.1 - i * 3.1), 0); }); H.raiz.updateMatrixWorld(true);
  };
  // ciclo de correr: fase en radianes, v de 0 a 1.4
  H.correr = (fa, v, lado = 0) => { const s = Math.sin(fa), c = Math.cos(fa), k = clamp(v); return { y: -.045 * k + Math.abs(c) * .055 * k, cx: .06 * k, tx: .05 + .2 * v, ty: s * .22 * k, cz: lado * .08, hx: -.12 * v, plx: -s * .95 * k, prx: s * .95 * k, klx: .1 + clamp(c * .5 + .5) * 1.45 * k * (s < 0 ? 1 : .55), krx: .1 + clamp(-c * .5 + .5) * 1.45 * k * (s > 0 ? 1 : .55), bix: -s * -.75 * k + .1, bdx: s * -.55 * k + .25 * k, cdx: -.55 - .35 * k, cix: -.5 - .85 * k, bdz: -.24, biz: .2, mdx: .25 * k }; };
  H.quieto = t => ({ y: -.055 + Math.sin(t * 2) * .006, cy: .32, ty: -.12, tx: .1 + Math.sin(t * 2) * .012, hy: -.2, plx: -.34, prx: .3, klx: .34, krx: .3, plz: .12, prz: -.14, bdx: .18, bdy: -.2, bdz: -.34, cdx: -.62, mdx: -.12, bix: -.5, biy: -.1, biz: .22, cix: -1.05 });
  H.puntas = (a, b) => { H.espada.localToWorld(a.set(0, .22, 0)); H.espada.localToWorld(b.set(0, 1.3, 0)); };
  H.manoI = o => I.man.localToWorld(o.set(0, -.1, .05));
  H.verse = v => { H.raiz.visible = falda.visible = v; };
  H.aplicar(.5, 60); return H;
}
