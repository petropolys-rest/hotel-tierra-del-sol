// Convierte los sólidos en mallas con orillas redondeadas. No usa three: corre en segundo plano (fabrica.js).
import { altura, distancia, PX, PZ } from './ciudad.js';
export const TIPO = { liso: 0, franjas: 1, pastel: 2, pasto: 3, camino: 4, terraza: 5, arena: 6, burbujon: 7, solar: 8, hoja: 9, cromo: 10, tren: 11, blanco: 12, tierra: 13, piso: 14, calle: 15, torre: 16, tienda: 17, fondo: 18, cruce: 20, cinta: 21, luz: 22, toldo: 23, baldosa: 24, muro: 25, espejo: 26, negro: 27, noche: 28, roca: 29 };
const VIDRIO = { losa: ['#7fe6d0', 0], vidrioVerde: ['#7be08a', 0], vidrioAzul: ['#6cc8ff', 0], tobogan: ['#5fd2ff', 0], ventanal: ['#d8f3ff', 1], cristal: ['#9fe4ff', 2] };
const COL = {}, lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; export const color = h => COL[h] || (COL[h] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255))); const mez = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export class Malla { // triángulos con: posición, normal, color y dato (a lo largo, a lo alto, tipo, medida)
  constructor(n = 2048) { this.f = new Float32Array(n * 13); this.i = new Uint32Array(n * 3); this.k = 0; this.m = 0; }
  v(x, y, z, nx, ny, nz, c, u, w, t, h) { let o = this.k * 13; if (o + 13 > this.f.length) { const g = new Float32Array(this.f.length * 2); g.set(this.f); this.f = g; } const f = this.f; f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = nx; f[o + 4] = ny; f[o + 5] = nz; f[o + 6] = c[0]; f[o + 7] = c[1]; f[o + 8] = c[2]; f[o + 9] = u; f[o + 10] = w; f[o + 11] = t; f[o + 12] = h; return this.k++; }
  t(a, b, c) { if (this.m + 3 > this.i.length) { const g = new Uint32Array(this.i.length * 2); g.set(this.i); this.i = g; } this.i[this.m++] = a; this.i[this.m++] = b; this.i[this.m++] = c; }
  q(a, b, c, d) { this.t(a, b, c); this.t(a, c, d); }
  fin() { return { f: this.f.slice(0, this.k * 13), i: this.i.slice(0, this.m) }; }
}
export function contorno(hx, hz, r, sub, lejos) {
  const L = [], n = lejos ? (r > 2.5 ? 4 : r > .6 ? 2 : 1) : Math.max(2, Math.min(14, Math.ceil(r * 1.5 + 1.4))), esq = [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]];
  for (const [sx, sz, k] of esq) for (let i = 0; i <= n; i++) { const a = (k + i / n) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); L.push([sx * (hx - r) + c * r, sz * (hz - r) + s * r, c, s]); }
  const M = []; let u = 0; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 1e-4) continue; const m = sub ? Math.max(1, Math.ceil(d / sub)) : 1; for (let k = 0; k < m; k++) { const t = k / m, nx = a[2] + (b[2] - a[2]) * t, nz = a[3] + (b[3] - a[3]) * t, l = Math.hypot(nx, nz); M.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, nx / l, nz / l, u + d * t]); } u += d; }
  M.largo = u; return M;
}
export function prisma(m, s, lado, arriba, cl, ca, vidrio, lejos) {
  const curvo = s.k || s.arco, C = contorno(s.hx, s.hz, s.r, curvo && !(s.global) ? (lejos ? 6 : s.arco ? 1.2 : 3) : 0, lejos), n = C.length, H = s.y1 - s.y0, bis = Math.min(s.fino ? .12 : s.suelo ? .05 : vidrio ? .06 : s.bisel ?? .24, (s.fino || H) * .45, s.r * .5), pasos = lejos ? 0 : s.r < .13 ? 1 : 3;
  const W = (lx, lz) => [s.x + lx * s.c - lz * s.s, s.z + lx * s.s + lz * s.c], NW = (a, b) => [a * s.c - b * s.s, a * s.s + b * s.c], yb = (lx, lz) => s.fino ? altura(s, lx, lz) - s.fino : s.y0;
  const fila = f => { const F = []; for (let i = 0; i <= n; i++) { const q = C[i % n]; F.push(f(q, i === n ? C.largo : q[4])); } return F; }, une = (A, B) => { for (let i = 0; i < n; i++) m.q(A[i], B[i], B[i + 1], A[i + 1]); };
  if (lado != null) {
    let A = fila((q, u) => { const [x, z] = W(q[0], q[1]), [nx, nz] = NW(q[2], q[3]); return m.v(x, yb(q[0], q[1]), z, nx, 0, nz, cl, u, 0, lado, H); });
    if (s.suelo && s.y0 < -5 && !s.k) { const B = fila((q, u) => { const [x, z] = W(q[0], q[1]), [nx, nz] = NW(q[2], q[3]); return m.v(x, -.5, z, nx, 0, nz, cl, u, 0, lado, H); }); une(A, B); A = fila((q, u) => { const [x, z] = W(q[0], q[1]), [nx, nz] = NW(q[2], q[3]); return m.v(x, -.5, z, nx, 0, nz, ca, u, 0, 12, H); }); }
    for (let k = 0; k <= pasos; k++) { const a = pasos ? k / pasos * Math.PI / 2 : 0, ins = pasos ? bis * (1 - Math.cos(a)) : 0, sub = pasos ? bis * (1 - Math.sin(a)) : 0; const B = fila((q, u) => { const lx = q[0] - q[2] * ins, lz = q[1] - q[3] * ins, [x, z] = W(lx, lz), [nx, nz] = NW(q[2], q[3]), t = altura(s, lx, lz) - sub; return m.v(x, t, z, nx * Math.cos(a), Math.sin(a), nz * Math.cos(a), cl, u, t - s.y0, lado, H); }); une(A, B); A = B; }
  }
  const bt = pasos ? bis : 0, tapa = (ab, tipo, c) => { const N = s.domo ? (lejos ? 4 : 9) : curvo && !s.global ? 3 : 1, e = .15; let P = null; const med = Math.min(s.hx, s.hz);
    for (let k = 0; k < N; k++) { const t = 1 - k / N, F = C.map(q => { const lx = (q[0] - q[2] * bt) * t, lz = (q[1] - q[3] * bt) * t, [x, z] = W(lx, lz), y = altura(s, lx, lz); let nx = 0, nz = 0; if (s.domo || curvo) { nx = -(altura(s, lx + e, lz) - altura(s, lx - e, lz)) / (2 * e); nz = -(altura(s, lx, lz + e) - altura(s, lx, lz - e)) / (2 * e); } const l = Math.hypot(nx, 1, nz), [a, b] = NW(nx / l, nz / l); return ab ? m.v(x, y, z, a, 1 / l, b, c, lx, lz, tipo, med) : m.v(x, yb(lx, lz), z, -a, -1 / l, -b, c, lx, lz, tipo, med); });
      if (P) for (let i = 0; i < n; i++) { const j = (i + 1) % n; ab ? m.q(P[i], F[i], F[j], P[j]) : m.q(P[j], F[j], F[i], P[i]); } P = F; }
    const [x, z] = W(0, 0), o = ab ? m.v(x, altura(s, 0, 0), z, 0, 1, 0, c, 0, 0, tipo, med) : m.v(x, yb(0, 0), z, 0, -1, 0, c, 0, 0, tipo, med); for (let i = 0; i < n; i++) { const j = (i + 1) % n; ab ? m.t(P[i], o, P[j]) : m.t(P[j], o, P[i]); } };
  if (arriba != null) tapa(true, arriba, ca); if (!lejos && !s.sinbajo && (s.fino || s.y0 > .3) && lado != null) tapa(false, [1, 2, 16, 17, 21].includes(lado) ? 12 : lado, cl);
}
export function aro(m, x, y, z, r, g, tipo, c, A = Math.max(24, Math.min(64, r * 5 | 0)), B = 6) { const F = []; for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); for (let j = 0; j <= B; j++) { const b = j / B * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b); F.push(m.v(x + ca * (r + cb * g), y + sb * g, z + sa * (r + cb * g), ca * cb, sb, sa * cb, c, 0, 0, tipo, 1)); } } for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j; m.q(F[a], F[a + 1], F[a + B + 2], F[a + B + 1]); } }
export function tubo(m, P, r0, r1, lados, tipo, c0) { // tubo por una lista de puntos [x,y,z]
  const F = [], nor = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; let l = 0;
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[Math.min(i + 1, P.length - 1)], w = P[Math.max(i - 1, 0)], a = nor([q[0] - w[0], q[1] - w[1], q[2] - w[2]]), e = nor(cruz(Math.abs(a[1]) > .9 ? [1, 0, 0] : [0, 1, 0], a)), f = cruz(a, e), r = r0 + (r1 - r0) * i / (P.length - 1); if (i) l += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]); for (let j = 0; j <= lados; j++) { const b = j / lados * Math.PI * 2, x = Math.cos(b), y = Math.sin(b), nx = e[0] * x + f[0] * y, ny = e[1] * x + f[1] * y, nz = e[2] * x + f[2] * y; F.push(m.v(p[0] + nx * r, p[1] + ny * r, p[2] + nz * r, nx, ny, nz, c0, j / lados, l, tipo, 1)); } }
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < lados; j++) { const q = i * (lados + 1) + j; m.q(F[q], F[q + 1], F[q + lados + 2], F[q + lados + 1]); }
}
export const cuadro = (x, z) => Math.floor((x + PX / 2) / PX) + ',' + Math.floor((z + PZ / 2) / PZ);
export function reparte(ciudad) { // qué hay en cada cuadro de la ciudad
  const Q = new Map(), de = (x, z) => { const k = cuadro(x, z); let q = Q.get(k); if (!q) Q.set(k, q = { k, s: [], a: [], v: [], t: [], l: [], c: [] }); return q; };
  for (const s of ciudad.todo) if (!s.nd && !s.global) de(s.x, s.z).s.push(s); for (const a of ciudad.aros) de(a.x, a.z).a.push(a); for (const v of ciudad.vidrios) de(v.x, v.z).v.push(v); for (const t of ciudad.tiras) de(t.x, t.z).t.push(t); for (const l of ciudad.luces) de(l.x, l.z).l.push(l); for (const c of ciudad.cables) de((c.a[0] + c.b[0]) / 2, (c.a[2] + c.b[2]) / 2).c.push(c); return Q;
}
const B = '#f6fbff', SOLO = { burbujon: 1, luz: 1 };
function acabado(s) { const c = s.color || (s.mat === 'cromo' ? '#e9f3fb' : B), tm = s.top || s.mat; return { l: s.mat === 'nada' ? null : s.mat === 'pasto' ? 13 : s.mat === 'solar' ? 12 : TIPO[s.mat] ?? 12, a: tm === 'nada' ? null : tm === 'torre' || tm === 'tienda' || tm === 'franjas' || tm === 'cinta' || tm === 'pastel' ? 12 : TIPO[tm] ?? 12, c: color(c), t: tm === s.mat ? color(c) : color(B) }; }
export function cerca(q) { // malla completa de un cuadro
  const m = new Malla(1 << 15), g = new Malla(4096), so = new Malla(1024), CR = color('#e9f3fb');
  for (const s of q.s) { if (s.lod === 'l') continue; const V = VIDRIO[s.mat], A = acabado(s); if (V) { const c = color(s.verde ? '#6fe39a' : V[0]); prisma(g, s, V[1], VIDRIO[s.top || s.mat] ? V[1] : null, c, c, true); if (s.top && !VIDRIO[s.top]) prisma(m, s, null, A.a, A.c, A.t); } else prisma(m, s, A.l, A.a, A.c, A.t);
    if (!s.suelo && s.y0 < .3 && !s.fino && s.hx > .7 && s.mat !== 'nada' || s.lod === 'c' && s.mat === 'cinta' && s.y0 < .3) { const C = contorno(s.hx, s.hz, s.r, 0), n = C.length, an = Math.min(2.6, s.hx * .6), F = []; for (let i = 0; i <= n; i++) for (let k = 0; k < 2; k++) { const w = C[i % n], lx = w[0] + w[2] * an * k, lz = w[1] + w[3] * an * k; F.push(so.v(s.x + lx * s.c - lz * s.s, Math.max(.205, s.y0 + .02), s.z + lx * s.s + lz * s.c, 0, 1, 0, CR, 1 - k, 0, 0, 0)); } for (let i = 0; i < n; i++) so.q(F[i * 2], F[i * 2 + 2], F[i * 2 + 3], F[i * 2 + 1]); } }
  for (const a of q.a) if (a.poste) tubo(m, [[a.x, a.y0, a.z], [a.x, a.y + .1, a.z]], .13, .1, 8, 10, CR); else aro(m, a.x, a.y, a.z, a.r, a.g, 10, CR);
  for (const t of q.v) if (t.nucleo !== 0) { const f = (r, y0, y1, l, a, c) => prisma(m, { x: t.x, z: t.z, hx: r, hz: r, r, y0, y1, c: 1, s: 0 }, l, a, c, c); f(t.r * (t.nucleo || .3), 0, t.y1 - .3, 12, null, mez(color(t.tinte), color(B), .55)); for (let y = 3.5; y < t.y1 - 1; y += 3.5) f(t.r - .12, y - .3, y, 12, 14, color(B)); }
  for (const t of q.t) tubo(m, t.p, t.r0, t.r1, t.r0 < .06 ? 5 : 9, TIPO[t.mat] ?? 0, color(t.color || (t.mat === 'cromo' ? '#e9f3fb' : B)));
  for (const c of q.c) { const P = []; for (let i = 0; i <= 12; i++) P.push([0, 1, 2].map(k => c.a[k] + (c.b[k] - c.a[k]) * i / 12)); tubo(m, P, .035, .035, 6, 0, color('#ff9a1f')); }
  for (const l of q.l) { const N = 10, M = 7, F = [], c = color('#fff4d6'); for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) { const a = i / M * Math.PI, b = j / N * Math.PI * 2, x = Math.sin(a) * Math.cos(b), y = Math.cos(a), z = Math.sin(a) * Math.sin(b); F.push(m.v(l.x + x * .27, l.y + y * .27, l.z + z * .27, x, y, z, c, 0, 0, 22, 1)); } for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j; m.q(F[a], F[a + 1], F[a + N + 2], F[a + N + 1]); } }
  return { m: m.fin(), g: g.fin(), s: so.fin() };
}
export function lejos(q) { // versión sencilla, para verse a la distancia
  const m = new Malla(4096); for (const s of q.s) { const h = s.y1 - s.y0; if (s.lod === 'c' || s.mat === 'nada' || !s.suelo && !s.via && (s.hx < 1.2 && h < 6 || s.hx * s.hz < 2.5 || h < .3 && !s.fino) || s.mat === 'losa') continue; const V = VIDRIO[s.mat], A = acabado(s); if (V && V[1]) continue; prisma(m, s.suelo ? { ...s, y0: Math.max(s.y0, s.y1 - .5) } : s, V ? 0 : A.l === 21 ? 21 : A.l, V ? 0 : A.a, V ? color(V[0]) : A.c, V ? color(V[0]) : A.t, false, true); } return m.fin();
}
export function suelos(ciudad) { const m = new Malla(4096); for (const s of ciudad.todo) if (s.global) { const A = acabado(s); prisma(m, s, A.l, A.a, A.c, A.t); } return m.fin(); }
export { VIDRIO };
