// El cuerpo: correr, saltar, correr por la pared, trepar, deslizarse, planear, nadar. Sin dibujo, solo física.
import { aLocal, altura, base, distancia, AGUA } from './ciudad.js';
const R = .4, ALTO = 1.75, BAJO = .95, lim = (v, a, b) => v < a ? a : v > b ? b : v, N = [0, 0];

export class Jugador {
  constructor(rej, ciudad) { this.rej = rej; this.ciudad = ciudad; this.eventos = []; this.nace(); }
  nace() {
    const i = this.ciudad.inicio; Object.assign(this, { x: i.x, y: i.y, z: i.z, vx: 0, vy: 0, vz: 0, yaw: i.yaw, pitch: 0, alto: ALTO, estado: 'suelo', suelo: null, tAire: 0, tBuf: 9, ritmo: 0, nx: 0, nz: 0, lado: 0, ultima: null, tPared: 0, tCerca: 9, trepado: null, sube: null, cable: null, tCable: 0, desliza: false, planea: false, soplo: true, caida: 0, tSuelo: 0, impulso: 0, tubo: false });
    this.seguro = { x: i.x, y: i.y, z: i.z };
  }
  ev(n, v) { this.eventos.push([n, v]); }
  get rapidez() { return Math.hypot(this.vx, this.vz); }

  paso(dt, e) { // e: {f, l, salto, saltoP, baja, yaw, pitch}
    this.yaw = e.yaw; this.pitch = e.pitch; const fx = -Math.sin(e.yaw), fz = -Math.cos(e.yaw), dx = fx * e.f - fz * e.l, dz = fz * e.f + fx * e.l, m = Math.hypot(dx, dz) || 1, wx = dx / m, wz = dz / m, quiere = e.f || e.l ? 1 : 0;
    this.fx = fx; this.fz = fz; this.tBuf = e.saltoP ? 0 : this.tBuf + dt; this.tCerca += dt; this.tCable += dt; this.impulso = Math.max(0, this.impulso - dt);
    if (this.estado === 'sube') return this.pasoSube(dt);
    if (this.estado === 'cable') return this.pasoCable(dt, e);
    const lista = this.rej.cerca(this.x, this.z);
    if (this.y < AGUA - .75 && !this.tubo) { if (this.estado !== 'agua') { this.estado = 'agua'; this.ev('agua', -this.vy); this.vy *= .35; this.desliza = false; this.planea = false; this.suelo = null; } return this.pasoAgua(dt, e, wx, wz, quiere, lista); }
    if (this.estado === 'agua') { this.estado = 'aire'; this.tAire = .2; }

    // tubos de burbujas
    let t = null; for (const q of this.ciudad.tubos) if (Math.hypot(this.x - q.x, this.z - q.z) < q.r && this.y < q.y1 + .4 && this.y > q.y0 - .5) t = q;
    if (t) { if (!this.tubo) this.ev('tubo'); this.tubo = true; this.estado = 'aire'; this.suelo = null; this.planea = false; this.soplo = true; this.trepado = this.ultima = null; this.caida = this.y; const arr = this.y > t.y1 - 1.6; this.vy += ((arr ? (t.y1 - .5 - this.y) * 3 : 15) - this.vy) * Math.min(1, dt * 4); this.vx += (wx * quiere * (arr ? 8 : 2) + (arr ? 0 : (t.x - this.x) * 2) - this.vx) * Math.min(1, dt * 6); this.vz += (wz * quiere * (arr ? 8 : 2) + (arr ? 0 : (t.z - this.z) * 2) - this.vz) * Math.min(1, dt * 6); if (e.saltoP && arr) { this.vy = 8; this.vx = fx * 9; this.vz = fz * 9; } this.mueve(dt, lista); return; }
    if (this.tubo) { this.tubo = false; this.vy = Math.min(this.vy, 5); }

    if (this.estado === 'pared') this.pasoPared(dt, e, wx, wz, lista);
    else if (this.estado === 'trepa') this.pasoTrepa(dt, e, lista);
    else if (this.estado === 'suelo') this.pasoSuelo(dt, e, wx, wz, quiere);
    else this.pasoAire(dt, e, wx, wz, quiere, lista);
    if (this.estado === 'sube' || this.estado === 'cable') return;
    this.mueve(dt, lista);
  }

  pasoSuelo(dt, e, wx, wz, quiere) {
    const s = this.suelo; let v = this.rapidez; this.tSuelo += dt;
    // pendiente
    let gx = 0, gz = 0; if (s && (s.k || s.domo || s.arco)) { const h = .15, f = (x, z) => { const [a, b] = aLocal(s, x, z); return altura(s, a, b); }; gx = (f(this.x + h, this.z) - f(this.x - h, this.z)) / (2 * h); gz = (f(this.x, this.z + h) - f(this.x, this.z - h)) / (2 * h); }
    const tob = s && s.mat === 'tobogan';
    if ((e.baja && v > 5 || tob && v > 1) && !this.desliza) { this.desliza = true; this.ev('desliza'); if (this.impulso <= 0 && v < 14) { const b = Math.min(2.6, 14 - v); this.vx += this.vx / v * b; this.vz += this.vz / v * b; this.impulso = 1.4; } }
    if (this.desliza && !tob && (!e.baja || v < 3.2) && this.cabe(this.x, this.y, this.z, ALTO)) this.desliza = false;
    this.alto = this.desliza || (e.baja && v < 5) ? BAJO : this.cabe(this.x, this.y, this.z, ALTO) ? ALTO : BAJO;
    if (this.desliza) {
      const g = 21; this.vx -= gx * g * dt; this.vz -= gz * g * dt; const fr = tob ? .3 : 2.6; v = this.rapidez; if (v > .01) { const q = Math.max(0, v - fr * dt) / v; this.vx *= q; this.vz *= q; }
      this.vx += wx * quiere * 7 * dt; this.vz += wz * quiere * 7 * dt; v = this.rapidez; if (v > 21) { this.vx *= 21 / v; this.vz *= 21 / v; }
    } else {
      this.ritmo = quiere && e.f > 0 && v > 5 ? Math.min(1, this.ritmo + dt / 2.2) : Math.max(0, this.ritmo - dt * 1.4);
      const max = this.alto < ALTO ? 3 : (e.f > 0 ? 7.6 + 3.6 * this.ritmo : 5.4), meta = quiere ? Math.max(max, v > max ? v - 7 * dt : 0) : 0, ac = (quiere ? 48 : 38) * dt, ax = wx * meta - this.vx, az = wz * meta - this.vz, l = Math.hypot(ax, az); if (l > ac) { this.vx += ax / l * ac; this.vz += az / l * ac; } else { this.vx = wx * meta; this.vz = wz * meta; }
    }
    this.vy = 0; const c = this.interior; if (c < -.5 && s && !s.bota) { this.tSeg = (this.tSeg || 0) + dt; if (this.tSeg > .4) { this.tSeg = 0; this.seguro = { x: this.x, y: this.y, z: this.z }; } }
    if (this.tBuf < .13) { this.salta(8.5); return; }
    if (e.f > 0) this.buscaBorde(1.4, true);
  }
  salta(v) { this.vy = v; this.estado = 'aire'; this.suelo = null; this.tBuf = 9; this.tAire = .2; this.saltando = true; this.caida = this.y; this.desliza = false; this.ev('salto'); }

  pasoAire(dt, e, wx, wz, quiere, lista) {
    this.tAire += dt; this.caida = Math.max(this.caida, this.y); this.alto = this.cabe(this.x, this.y, this.z, ALTO) ? ALTO : BAJO;
    if (this.tBuf < .13 && this.tAire < .13 && !this.saltando) { this.salta(8.5); }
    // cable
    if (this.tCable > .6 && this.y > 4) for (const c of this.ciudad.cables) { const [a, b] = [c.a, c.b], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz), hx = this.x - a[0], hy = this.y + 2 - a[1], hz = this.z - a[2], s = (hx * dx + hy * dy + hz * dz) / L; if (s < .3 || s > L - 3) continue; const q = s / L; if (Math.hypot(hx - dx * q, hy - dy * q, hz - dz * q) < 1.25) { const v = (this.vx * dx + this.vy * dy + this.vz * dz) / L; this.cable = { c, L, s, v: Math.max(5, v), dx: dx / L, dy: dy / L, dz: dz / L }; this.estado = 'cable'; this.planea = false; this.ev('cable'); return; } }
    const p = this.pared(lista, .28), v = this.rapidez;
    if (p) { this.nx = p.nx; this.nz = p.nz; this.tCerca = 0; this.pegada = p.s; }
    // brinco de pared
    if (this.tBuf < .13 && this.tCerca < .14 && this.tAire > .13 && this.ultimoBrinco !== this.pegada) { this.brincaPared(e); this.ultimoBrinco = this.pegada; return; }
    if (e.f > 0) { if (this.vy < 6 && this.buscaBorde(2.2, false)) return;
      if (p) { const mira = this.fx * p.nx + this.fz * p.nz;
        if (mira < -.74) { if (this.trepado !== p.s && p.top > this.y + .4) { this.trepado = p.s; this.estado = 'trepa'; this.tPared = 0; this.planea = false; this.ev('trepa'); return; } }
        else if (mira < .35 && v > 4.2 && this.ultima !== p.s && p.top > this.y + 1.1 && this.vy < 7) { const tx = -p.nz, tz = p.nx, q = this.vx * tx + this.vz * tz; if (Math.abs(q) > 3.4) { this.lado = Math.sign(q); this.estado = 'pared'; this.ultima = p.s; this.tPared = 0; this.vy = Math.max(this.vy * .55, 2.6); this.planea = false; this.vPared = Math.max(9, v); this.sPared = p.s; this.ev('pared'); return; } } } }
    // planear: Espacio otra vez en el aire y mantenerlo
    if (e.saltoP && this.tAire > .2 && this.tCerca > .14) { this.planea = true; this.tBuf = 9; if (this.soplo) { this.vy = Math.max(this.vy, 4.2); this.soplo = false; } this.ev('planea'); }
    if (!e.salto) { this.planea = false; if (this.saltando && this.vy > 3) this.vy -= 26 * dt; }
    if (this.vy < 0) this.saltando = false;
    this.vy -= (this.vy > 0 ? 21 : 24) * dt; if (this.planea && this.vy < -2.9) this.vy += (-2.9 - this.vy) * Math.min(1, dt * 7); this.vy = Math.max(this.vy, -38);
    const max = Math.max(this.planea ? 11 : 8, v); if (quiere) { this.vx += wx * 22 * dt; this.vz += wz * 22 * dt; const n = this.rapidez; if (n > max) { this.vx *= max / n; this.vz *= max / n; } } else { const q = Math.exp(-dt * .5); this.vx *= q; this.vz *= q; }
  }
  brincaPared(e) { const mx = this.fx, mz = this.fz, d = mx * this.nx + mz * this.nz, v = Math.max(8.5, Math.min(12.5, this.rapidez)); let ax = mx - Math.min(0, d) * this.nx * 1.02, az = mz - Math.min(0, d) * this.nz * 1.02; const l = Math.hypot(ax, az); if (l < .3) { ax = this.nx; az = this.nz; } else { ax /= l; az /= l; } const q = d > .5 ? 1 : 6; this.vx = ax * v + this.nx * q; this.vz = az * v + this.nz * q; const n = this.rapidez; if (n > 13) { this.vx *= 13 / n; this.vz *= 13 / n; } this.salta(8.7); this.tCerca = 9; this.trepado = null; this.soplo = true; }

  pasoPared(dt, e, wx, wz, lista) {
    this.tPared += dt; const p = this.pared(lista, .5, this.sPared); if (!p || e.f <= 0 || this.tPared > 2 || p.top < this.y + .3) { this.estado = 'aire'; this.tAire = .2; if (p) { this.vx += p.nx * 1.5; this.vz += p.nz * 1.5; } if (e.f > 0) this.buscaBorde(2.2, false); return; }
    this.nx = p.nx; this.nz = p.nz; this.tCerca = 0; this.pegada = p.s; const tx = -p.nz * this.lado, tz = p.nx * this.lado; this.vPared += (10.8 - this.vPared) * Math.min(1, dt * 2); this.vx = tx * this.vPared - p.nx * 2; this.vz = tz * this.vPared - p.nz * 2; this.vy -= (3.2 + this.tPared * 5) * dt; this.caida = this.y;
    if (this.tBuf < .13) { this.brincaPared(e); this.ultimoBrinco = this.pegada; }
  }
  pasoTrepa(dt, e, lista) {
    this.tPared += dt; const p = this.pared(lista, .5); if (!p || e.f <= 0 || this.tPared > .72) { this.estado = 'aire'; this.tAire = .2; return; }
    this.nx = p.nx; this.nz = p.nz; this.tCerca = 0; this.pegada = p.s; if (this.buscaBorde(2.2, false)) return; this.vy = 6.4 * (1 - this.tPared / .85); this.vx = -p.nx * 2; this.vz = -p.nz * 2; this.caida = this.y;
    if (this.tBuf < .13) { this.fx = p.nx; this.fz = p.nz; this.brincaPared(e); this.ultimoBrinco = this.pegada; }
  }
  pasoCable(dt, e) {
    const c = this.cable; c.v += (-c.dy * 30 + (c.v > 17 ? -6 : 2)) * dt; c.v = lim(c.v, 3, 19); c.s += c.v * dt; this.x = c.c.a[0] + c.dx * c.s; this.y = c.c.a[1] + c.dy * c.s - 2.02; this.z = c.c.a[2] + c.dz * c.s; this.vx = c.dx * c.v; this.vy = c.dy * c.v; this.vz = c.dz * c.v; this.caida = this.y; this.alto = ALTO;
    if (e.saltoP || c.s > c.L - 1.2) { this.cable = null; this.tCable = 0; this.soplo = true; this.trepado = this.ultima = null; const fin = !e.saltoP; this.salta(fin ? 3 : 8.5); }
  }
  pasoSube(dt) {
    const q = this.sube; q.t += dt; const t = Math.min(1, q.t / q.d), a = Math.min(1, t / .62), b = Math.max(0, (t - .34) / .66), s = b * b * (3 - 2 * b); this.y = q.y0 + (q.y1 - q.y0) * (1 - (1 - a) * (1 - a)); this.x = q.x0 + (q.x1 - q.x0) * s; this.z = q.z0 + (q.z1 - q.z0) * s;
    if (t >= 1) { this.y = q.y1; this.estado = 'suelo'; this.suelo = q.s; this.interior = -.4; this.vy = 0; this.vx = this.fx * q.v; this.vz = this.fz * q.v; this.sube = null; this.ultima = this.trepado = this.ultimoBrinco = null; this.soplo = true; this.caida = this.y; if (this.tBuf < .2) this.tBuf = 0; }
  }
  pasoAgua(dt, e, wx, wz, quiere, lista) {
    const cp = Math.cos(e.pitch), sp = Math.sin(e.pitch), v = 5.6, fr = this.y > AGUA - 1.15; let tx = (this.fx * cp * e.f - this.fz * e.l) * v, tz = (this.fz * cp * e.f + this.fx * e.l) * v, ty = sp * e.f * v + (e.salto ? 5 : 0) - (e.baja ? 4 : 0); if (!quiere && !e.salto && !e.baja) ty = .9; const q = Math.min(1, dt * 3.2); this.vx += (tx - this.vx) * q; this.vz += (tz - this.vz) * q; this.vy += (ty - this.vy) * q; this.alto = 1.2; this.trepado = this.ultima = this.ultimoBrinco = null; this.soplo = true; this.caida = this.y; this.tAire = .2;
    if (this.y > AGUA - 1.5) this.vy = Math.min(this.vy, (AGUA - .95 - this.y) * 8); // flota en la superficie
    if (fr && e.f > 0 && this.buscaBorde(2.6, false)) return; if (fr && this.tBuf < .13) { this.vy = 8.6; this.y = AGUA - .7; this.tBuf = 9; this.saltando = true; this.ev('sale'); } this.mueve(dt, lista); if (this.estado === 'suelo') { this.estado = 'agua'; }
  }

  pared(lista, hol, solo) { let m = null; for (const s of lista) { if (solo && s !== solo || s.suelo || s.k) continue; const [lx, lz] = aLocal(s, this.x, this.z), d = distancia(s, lx, lz, N); if (d > R + hol || d < -.2) continue; const top = altura(s, lx, lz); if (top < this.y + .5 || base(s, top) > this.y + .7) continue; if (!m || d < m.d) m = { s, d, nx: N[0], nz: N[1], top }; } return m; }
  buscaBorde(max, suelo) {
    let m = null; for (const s of this.rej.cerca(this.x, this.z)) { const [lx, lz] = aLocal(s, this.x, this.z), d = distancia(s, lx, lz, N); if (d > R + .3 || d < -.3 || s.k) continue; if (this.fx * N[0] + this.fz * N[1] > -.4) continue; const px = this.x - N[0] * (d + .45), pz = this.z - N[1] * (d + .45), [ax, az] = aLocal(s, px, pz), top = altura(s, ax, az), h = top - this.y; if (h < .39 || h > max) continue; if (this.vy > 0 && !suelo && this.vy * this.vy / 42 > h + .25) continue; if (!this.cabe(px, top + .02, pz, 1.0, s)) continue; if (!m || h > m.h) m = { s, h, px, pz, top }; }
    if (!m) return false; const v = this.rapidez; this.sube = { s: m.s, t: 0, d: .13 + .15 * m.h, x0: this.x, y0: this.y, z0: this.z, x1: m.px, y1: m.top, z1: m.pz, v: lim(v * .92, 5.5, 11) }; this.estado = 'sube'; this.planea = false; this.desliza = false; this.ev(m.h < 1.4 && suelo ? 'brinca' : 'sube'); return true;
  }
  cabe(x, y, z, alto, menos) { for (const s of this.rej.cerca(x, z)) { if (s === menos) continue; const [lx, lz] = aLocal(s, x, z); if (distancia(s, lx, lz) > R * .7) continue; const top = altura(s, lx, lz), b = base(s, top); if (y + alto > b + .02 && y < top - .1) return false; } return true; }

  mueve(dt, lista) {
    const y0 = this.y, ant = this.suelo; this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt; lista = this.rej.cerca(this.x, this.z);
    for (let i = 0; i < 3; i++) { let toco = false; for (const s of lista) { const [lx, lz] = aLocal(s, this.x, this.z), d = distancia(s, lx, lz, N); if (d >= R) continue; const top = altura(s, lx, lz), b = base(s, top); if (this.y > top - .38 || this.y + this.alto < b) continue; const n0 = N[0], n1 = N[1];
        if (this.y < b && this.y + this.alto - b < .5 + Math.max(0, this.vy * dt) && d < R * .4) { this.y = b - this.alto - .001; if (this.vy > 0) this.vy = 0; continue; }
        const q = R - d; if (d < -1.2 && top - this.y < 1.6) { this.y = top; continue; } this.x += n0 * q; this.z += n1 * q; const vn = this.vx * n0 + this.vz * n1; if (vn < 0) { this.vx -= n0 * vn; this.vz -= n1 * vn; if (vn < -6 && this.estado === 'suelo') this.ritmo *= .4; } toco = true; } if (!toco) break; }
    // piso
    let m = null, mt = -1e9, mi = 0; const baja = this.estado === 'suelo' ? .42 : .02; if (this.vy <= .01) for (const s of lista) { const [lx, lz] = aLocal(s, this.x, this.z), d = distancia(s, lx, lz); if (d > .14) continue; const top = altura(s, lx, lz); if (top > mt && this.y <= top + baja && Math.max(this.y, y0) >= top - .45) { m = s; mt = top; mi = d; } }
    if (m) { this.interior = mi; if (m.bota) { this.y = mt; this.vy = 15.5; this.estado = 'aire'; this.suelo = null; this.tAire = .2; this.saltando = false; this.caida = this.y; this.ultima = this.trepado = this.ultimoBrinco = null; this.soplo = true; this.ev('bota'); return; }
      this.y = mt; if (this.estado !== 'suelo' && this.estado !== 'agua') { const h = this.caida - this.y; this.ev('cae', h); this.tSuelo = 0; if (h > 9) this.ritmo = 0; this.planea = false; } if (this.estado !== 'agua') { this.estado = 'suelo'; this.suelo = m; this.saltando = false; this.ultima = this.trepado = this.ultimoBrinco = null; this.soplo = true; } this.vy = this.estado === 'agua' ? Math.max(0, this.vy) : 0; this.caida = this.y;
    } else if (this.estado === 'suelo') { this.estado = 'aire'; this.suelo = null; this.tAire = 0; this.saltando = false; this.caida = this.y; this.desliza = false; if (ant && (ant.k || ant.arco || ant.domo)) this.vy = 0; }
    this.x = lim(this.x, -1150, 1150); this.z = lim(this.z, -900, 900);
    if (this.y < -30) { Object.assign(this, this.seguro, { vx: 0, vy: 0, vz: 0, estado: 'suelo' }); }
  }
}
