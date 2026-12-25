// La vía del tren: un circuito cerrado. Solo números, lo usan la ciudad, el tren y el mapa.
export const VIA = { X: 336, Z: 280, R: 70, Y: 18, PISO: 12.9, CARRO: 16.4 };
const { X, Z, R } = VIA, Q = Math.PI / 2 * R, A = X - R, B = Z - R, TR = [[A], [Q], [2 * B], [Q], [2 * A], [Q], [2 * B], [Q], [A]].map(a => a[0]); export const LARGO = TR.reduce((a, b) => a + b);
export function enVia(s) { // punto y dirección a la distancia s
  s = ((s % LARGO) + LARGO) % LARGO; let k = 0; while (s > TR[k]) s -= TR[k++]; const arco = (cx, cz, a0) => { const a = a0 - s / R; return { x: cx + Math.cos(a) * R, z: cz + Math.sin(a) * R, dx: Math.sin(a), dz: -Math.cos(a) }; };
  switch (k) { case 0: return { x: s, z: Z, dx: 1, dz: 0 }; case 1: return arco(A, B, Math.PI / 2); case 2: return { x: X, z: B - s, dx: 0, dz: -1 }; case 3: return arco(A, -B, 0); case 4: return { x: A - s, z: -Z, dx: -1, dz: 0 }; case 5: return arco(-A, -B, -Math.PI / 2); case 6: return { x: -X, z: -B + s, dx: 0, dz: 1 }; case 7: return arco(-A, B, -Math.PI); default: return { x: -A + s, z: Z, dx: 1, dz: 0 }; }
}
export const ESTACIONES = [{ n: 'Estación Central', s: 0 }, { n: 'Estación Playa', s: 192 }, { n: 'Estación Canal', s: A + Q + B }, { n: 'Estación Prisma', s: A + 2 * Q + 2 * B + A }, { n: 'Estación Museo', s: 3 * A + 3 * Q + 3 * B }];
// horario: acelera, viaja, frena, abre puertas
const VM = 24, AC = 2.4, PARA = 13; const TRAMOS = ESTACIONES.map((e, i) => { const d = (ESTACIONES[(i + 1) % 5].s - e.s + LARGO) % LARGO, v = Math.min(VM, Math.sqrt(d * AC)), ta = v / AC, tc = (d - v * ta) / v; return { s: e.s, d, v, ta, tc, t: PARA + 2 * ta + tc, i }; }); export const VUELTA = TRAMOS.reduce((a, b) => a + b.t, 0);
export function tren(t) { t = ((t % VUELTA) + VUELTA) % VUELTA; for (const r of TRAMOS) { if (t > r.t) { t -= r.t; continue; } if (t < PARA) return { s: r.s, v: 0, puerta: Math.max(0, Math.min(1, (t - .8) / 1.1, (PARA - 1.2 - t) / 1.1)), en: r.i, sig: (r.i + 1) % 5, falta: PARA - t }; t -= PARA; let s, v; if (t < r.ta) { s = .5 * AC * t * t; v = AC * t; } else if (t < r.ta + r.tc) { s = r.v * r.ta / 2 + r.v * (t - r.ta); v = r.v; } else { const u = r.t - PARA - t; s = r.d - .5 * AC * u * u; v = AC * u; } return { s: r.s + s, v, puerta: 0, en: -1, sig: (r.i + 1) % 5, falta: r.t - PARA - t }; } }
export function carro(s, k) { // centro y giro del carro k (-1,0,1)
  const c = s + k * VIA.CARRO, a = enVia(c - 5.4), b = enVia(c + 5.4), l = Math.hypot(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / l, dz = (b.z - a.z) / l; return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, dx, dz };
}
export function lejosVia(x, z) { // distancia a la vía
  const ax = Math.abs(x), az = Math.abs(z), qx = Math.max(ax - A, 0), qz = Math.max(az - B, 0); return Math.abs(Math.hypot(qx, qz) + Math.min(Math.max(ax - A, az - B), 0) - R);
}
