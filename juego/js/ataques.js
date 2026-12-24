// Ataques del jefe. Cada uno da su duración, poses clave y eventos en el tiempo
import * as THREE from 'three';
import { V3, clamp, lerp, azar } from './util.js';
const r = azar(31);

// m: mano que ataca [hacia afuera, alto, al frente]; o: la otra; atras: jala el hombro que ataca
function pose(b, s, o = {}) {
  const P = b.base(), q = (h, v) => P[h].set(v[0] * (h === 'hd' ? -1 : 1), v[1], v[2]);
  if (o.m) q(s < 0 ? 'hd' : 'hi', o.m); if (o.o) q(s < 0 ? 'hi' : 'hd', o.o); if (o.los2) { q('hd', o.los2); q('hi', o.los2); }
  if (o.atras !== undefined) P.yaw = s * o.atras; for (const k of ['pit', 'baja', 'cx', 'cy', 'rol', 'z', 'cd', 'ci']) if (o[k] !== undefined) P[k] = o[k]; return P;
}
const lado = (G, loc) => (G.b.vagon.visible ? -1 : loc.x > 0 ? 1 : -1);

export const ATAQUES = {
  puno(G) {
    const { b, j, fx, son } = G, v = b.vagon.visible, obj = new V3(), loc = new V3(), s = lado(G, b.local(j.pos, loc)), seguir = () => { b.local(j.pos, loc); const d = clamp(Math.hypot(loc.x, loc.z), 4.6, v ? 14 : 10.4), a = clamp(Math.atan2(loc.x, loc.z), -.55, .55); b.mundo(Math.sin(a) * d, 0, Math.cos(a) * d, obj); }; seguir();
    const R = 4.3, av = fx.aviso(obj, R, 1.32, { sigue: obj }); let baja; const L = new V3();
    return { T: 2.75, gira: .82, kf: [[0, b.base()], [.8, pose(b, s, { m: [2.4, 12.6, .2], o: [4.6, 4.4, 3], pit: -.24, atras: -.5, baja: .5, cx: -.1 })], [1.12, pose(b, s, { m: [2.1, 13.2, -.4], o: [4.6, 4.4, 3], pit: -.3, atras: -.6, baja: .35 })], [1.32, () => { b.local(obj, L); const k = v ? .52 : 1; return pose(b, s, { m: [L.x * s * k, v ? 2.6 : 1.0, L.z * k], o: [4.8, 3.4, .5], pit: v ? .6 : .82, atras: .4, baja: v ? 1.7 : 2.25, cd: 1.1, ci: 1.1 }); }, 'in'], [1.85, 'igual'], [2.75, b.base()]],
      ev: [[0, () => son.aviso()], [.8, () => { av.sigueNo = 1; }], [1.32, () => { G.impacto(obj, { R, dano: v ? 40 : 34, onda: v ? 19 : 14, fuerza: 1 }); }]], tick: t => { if (t < .8) seguir(); }, k: 26 };
  },
  barrido(G) {
    const { b, j, fx, son } = G, v = b.vagon.visible, s = lado(G, b.local(j.pos, new V3())), R = v ? 14 : 10.6, p = new V3(); fx.aviso(b.pos, R, 1.0, { sigue: b.pos, c: [1.5, .3, .08] }); let dio = 0;
    return { T: 2.35, gira: .7, kf: [[0, b.base()], [.72, pose(b, s, { m: [7.0, 4.2, -2.2], o: [3.4, 4, 3.4], pit: .25, atras: -.95, baja: 1.4 })], [.95, pose(b, s, { m: [7.6, 2.4, .5], o: [3.4, 4, 3], pit: .5, atras: -1.0, baja: 2.3 })], [1.12, pose(b, s, { m: [3.6, 1.25, 7.6], o: [4.6, 3.4, .4], pit: .72, atras: -.1, baja: 2.5 }), 'in'], [1.34, pose(b, s, { m: [-5.2, 1.7, 5.4], o: [5, 3.4, -.6], pit: .62, atras: .95, baja: 2.2 })], [1.7, 'igual'], [2.35, b.base()]],
      ev: [[0, () => son.aviso()], [.95, () => { son.corte(-2); G.sacude(.25); }]], tick: t => { if (t > .98 && t < 1.42) { const B = s < 0 ? b.bd : b.bi; b.manoPos(B, p); fx.polvo(p, 1.4, 2); if (r() < .5) fx.chispas(new V3(p.x, .2, p.z), 5, { k: 5 }); if (!dio) { const q = v ? b.puntaVagon() : p; const c = [p, q, p.clone().lerp(q, .5)]; for (const e of c) if (Math.hypot(e.x - j.pos.x, e.z - j.pos.z) < 2.7) { dio = 1; G.danar(v ? 36 : 28, { de: b.pos, empuje: 15 }); break; } } } }, k: 26 };
  },
  pisoton(G) {
    const { b, j, fx, son } = G, loc = b.local(j.pos, new V3()), L = loc.x > 0 ? b.pi : b.pd, ob = new V3(); b.mundo(clamp(loc.x, -3, 3), 0, clamp(loc.z, -2, 4), ob); fx.aviso(ob, 4.6, .92);
    return { T: 1.75, gira: 0, kf: [[0, b.base()], [.45, pose(b, 1, { los2: [5.4, 5.2, .4], pit: -.12, baja: 0 })], [.92, pose(b, 1, { los2: [5.0, 3.4, 1.4], pit: .28, baja: .9 }), 'in'], [1.75, b.base()]],
      ev: [[0, () => { son.aviso(); L.de.copy(L.pos); L.a.copy(ob); L.a.y = .55; L.t = 0; L.dur = .92; L.h = 3.1; L.fijo = 1; }], [.93, () => { L.dur = 0; L.h = 1.1; L.fijo = 0; G.impacto(ob, { R: 4.6, dano: 30, onda: 11, fuerza: .85 }); }]] };
  },
  taxis(G) {
    const { b, son } = G, n = G.fase2 ? 5 : 3, ev = [[0, () => { son.atraer(); }]]; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .62; ev.push([.1 + i * .08, () => G.taxi(b.mundo(Math.sin(a) * 9, 0, Math.cos(a) * 4 - 3, new V3()), b.mundo(Math.sin(a) * 7.4, 8.4 + Math.cos(a) * 2.6, Math.cos(a) * 1.5 + 1.2, new V3()), 1.35 + i * .42)]); ev.push([1.35 + i * .42, () => { G.sacude(.12); son.corte(-1); b.brinco = 1; }]); }
    return { T: 1.9 + n * .42, gira: 9, kf: [[0, b.base()], [.7, pose(b, 1, { los2: [5.2, 11.2, 1.6], pit: -.2, baja: .2, cx: -.15, cd: .1, ci: .1 })], [1.3 + n * .42, pose(b, 1, { los2: [4.6, 10.4, 3.6], pit: .05, baja: .3, cd: .1, ci: .1 })], [1.9 + n * .42, b.base()]], ev };
  },
  gravedad(G) {
    const { b, j, son } = G, n = G.fase2 ? 8 : 5, paso = G.fase2 ? .36 : .5, ev = [[0, () => son.rugido(.35)]]; for (let i = 0; i < n; i++) ev.push([.55 + i * paso, () => { const p = j.pos.clone().addScaledVector(j.vel, i % 2 ? .62 : .1); G.limita(p); G.aplasta(p, 3.5, .95); if (G.fase2 && i % 3 === 2) for (const k of [-1, 1]) G.aplasta(G.limita(new V3(p.x + k * 6.5, 0, p.z)), 3.0, 1.1); }]);
    return { T: 1.5 + n * paso, gira: 9, kf: [[0, b.base()], [.5, pose(b, 1, { los2: [4.6, 9.4, 4.6], pit: .05, baja: .4, cd: -.1, ci: -.1, cx: .1 })], [.8 + n * paso, pose(b, 1, { los2: [4.4, 6.6, 5.4], pit: .3, baja: 1.0, cd: -.1, ci: -.1, cx: .1 })], [1.5 + n * paso, b.base()]], ev };
  },
  tren(G) {
    const { b, son, j } = G, ev = [[0, () => son.rugido(.5)], [.62, () => { b.manoPos(b.bi, P); G.impacto(new V3(P.x, 0, P.z), { R: 2.6, dano: 16, onda: 7, fuerza: .7 }); }]], P = new V3(), n = 3; for (let i = 0; i < n; i++) ev.push([.75 + i * .95, () => G.tren(j.pos.clone().addScaledVector(j.vel, .3), i % 2 ? Math.PI / 2 : r.r(-.3, .3), 1.15)]);
    return { T: 4.3, gira: 0, kf: [[0, b.base()], [.45, pose(b, 1, { m: [3.0, 11.6, 1.6], o: [4.2, 4, 2], pit: -.2, baja: .3, atras: -.4 })], [.62, pose(b, 1, { m: [2.6, 1.0, 5.6], o: [4.2, 3.6, 1], pit: .8, baja: 2.3, atras: .2 }), 'in'], [3.5, pose(b, 1, { m: [2.6, 1.0, 5.6], o: [4.4, 3.6, 1], pit: .74, baja: 2.3, atras: .2, cx: -.3 })], [4.3, b.base()]], ev };
  },
};
export { pose };
