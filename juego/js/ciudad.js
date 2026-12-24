// La avenida: piso mojado con reflejos, edificios, tiendas, taxis, postes, cielo y lluvia
import * as THREE from 'three';
import { V3, TAU, RUIDO, azar, lerp, clamp, pieza, unir, caja, cil, esf, tubo, toro, romper, matPiezas, lienzo } from './util.js';

export const LIM = { x: 18.4, z: 33 };           // hasta dónde se puede caminar
export const ACERA = 14, CRUCE = 8, FACHADA = 20;
export const alturaSuelo = (x, z) => (Math.abs(x) > ACERA && Math.abs(z) > CRUCE ? .16 : 0);

// ---------- Fachadas ----------
function fachada(rng, est) {
  const W = 1024, H = 1024, C = 8, F = 8, cw = W / C, fh = H / F, luces = [];
  for (let i = 0; i < C * F; i++) luces.push(rng() < est.luz ? rng.de(est.tonos) : null);
  const col = lienzo(W, H, g => {
    g.fillStyle = est.muro; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${rng() < .5 ? '0,0,0' : '255,240,220'},${rng() * .07})`; g.fillRect(rng() * W, rng() * H, rng.r(6, 34), est.ladrillo ? 5 : rng.r(3, 30)); }
    if (est.ladrillo) { g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; for (let y = 0; y < H; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 8 % 2) * 11; x < W; x += 22) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 8); g.stroke(); } } }
    for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) {
      const x = c * cw + cw * est.mx, y = f * fh + fh * est.my, w = cw * (1 - 2 * est.mx), h = fh * est.alto;
      g.fillStyle = est.marco; g.fillRect(x - 7, y - 9, w + 14, h + 20);
      g.fillStyle = '#05070b'; g.fillRect(x, y, w, h);
      const l = luces[f * C + c]; if (l) { g.fillStyle = l; g.globalAlpha = .35; g.fillRect(x, y, w, h); g.globalAlpha = 1; }
      g.fillStyle = est.marco; g.fillRect(x + w / 2 - 2, y, 4, h); g.fillRect(x, y + h * .5 - 2, w, 4);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - 7, y + h + 11, w + 14, 8);
    }
  });
  const emi = lienzo(W, H, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) {
      const l = luces[f * C + c]; if (!l) continue;
      const x = c * cw + cw * est.mx, y = f * fh + fh * est.my, w = cw * (1 - 2 * est.mx), h = fh * est.alto;
      const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, l); G.addColorStop(1, '#000'); g.fillStyle = l; g.globalAlpha = rng.r(.35, 1); g.fillRect(x, y, w, h); g.fillStyle = G; g.fillRect(x, y, w, h); g.globalAlpha = 1;
      if (rng() < .5) { g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(x, y, w, h * rng.r(.15, .6)); }
      if (rng() < .3) { g.fillStyle = 'rgba(0,0,0,.8)'; g.beginPath(); g.arc(x + w * rng.r(.3, .7), y + h * .62, w * .11, 0, TAU); g.fill(); g.fillRect(x + w * .3, y + h * .72, w * .4, h * .3); }
      g.fillStyle = '#000'; g.fillRect(x + w / 2 - 2, y, 4, h); g.fillRect(x, y + h * .5 - 2, w, 4);
    }
  });
  const rug = lienzo(W, H, g => {
    g.fillStyle = 'rgb(0,205,0)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgb(0,36,70)';
    for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) g.fillRect(c * cw + cw * est.mx, f * fh + fh * est.my, cw * (1 - 2 * est.mx), fh * est.alto);
  }, { lineal: true });
  return new THREE.MeshStandardMaterial({ map: col, emissiveMap: emi, emissive: 0xffffff, emissiveIntensity: est.fuerza ?? 1.15, roughnessMap: rug, metalnessMap: rug, roughness: 1, metalness: 1 });
}
const CAL = ['#ffd9a0', '#ffc070', '#ffe8c4', '#ffb35c'], FRI = ['#cfe6ff', '#bfe0ff', '#e8f3ff'];
const ESTILOS = [
  { muro: '#4a2a22', marco: '#6d5a4c', ladrillo: 1, mx: .24, my: .2, alto: .58, luz: .24, tonos: [...CAL, '#ffd9a0'] },
  { muro: '#5c564b', marco: '#7a7263', mx: .22, my: .16, alto: .64, luz: .2, tonos: [...CAL, FRI[0]] },
  { muro: '#1c2530', marco: '#2d3a47', mx: .05, my: .08, alto: .84, luz: .3, tonos: [...FRI, ...FRI, CAL[2]], fuerza: .8 },
  { muro: '#2b2a2e', marco: '#3b3a40', ladrillo: 1, mx: .27, my: .22, alto: .54, luz: .17, tonos: [...CAL, '#ff8d5c'] },
];
const TX = 24, TY = 28.8;
function bloque(rng, w, h, d, x, y, z) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, a = rng.i(0, 7) / 8, b = rng.i(0, 7) / 8, med = [d, d, 0, 0, w, w];
  for (let i = 0; i < 24; i++) { const c = i >> 2, m = med[c]; if (!m) uv.setXY(i, .001, .999); else uv.setXY(i, a + uv.getX(i) * Math.round(m / 3) * 3 / TX, b + uv.getY(i) * Math.round(h / 3.6) * 3.6 / TY); }
  g.translate(x, y + h / 2, z); return g;
}

function letrero(txt, { w = 512, h = 128, c = '#ff5a3c', f = '#0b0b0d', tam = 84, peso = 900, borde = true, vert = false } = {}) {
  return lienzo(w, h, g => {
    g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = c; g.strokeStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${peso} ${tam}px Overpass, "Arial Narrow", Arial, sans-serif`;
    if (borde) { g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); }
    if (vert) [...txt].forEach((l, i, t) => g.fillText(l, w / 2, h * (i + .75) / (t.length + .5))); else txt.split('\n').forEach((l, i, t) => g.fillText(l, w / 2, h * (i + .5) / t.length + 6));
  });
}

const AMAR = 0xf4b100, NEGRO = 0x0c0d10, VIDRIO = 0x07090d, CROMO = 0xaeb6bd;
export function taxiGeo(color = AMAR, lucesOn = 1) {
  const f = new THREE.Shape(); f.moveTo(-2.3, .42); f.lineTo(-2.34, .86); f.quadraticCurveTo(-2.2, 1.0, -1.7, 1.02); f.lineTo(1.0, 1.0); f.quadraticCurveTo(2.0, .96, 2.3, .8); f.lineTo(2.34, .42); f.closePath();
  const k = new THREE.Shape(); k.moveTo(-1.62, 1.0); k.quadraticCurveTo(-1.35, 1.46, -.95, 1.5); k.lineTo(.12, 1.5); k.quadraticCurveTo(.5, 1.46, 1.02, .98); k.closePath();
  const ex = (s, d, b) => { const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * .6, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -d / 2 + b); return g; };
  const L = [pieza(ex(f, 1.84, .12), { c: color, r: .28, m: .25 }), pieza(ex(k, 1.52, .16), { c: VIDRIO, r: .08, m: .3 }), caja(1.0, .06, 1.3, { c: color, r: .3, m: .2, p: [-.42, 1.56, 0] })];
  for (const s of [-1, 1]) {
    for (const x of [-1.42, 1.44]) L.push(cil(.36, .36, .24, 18, { c: 0x08080a, r: .9, p: [x, .36, s * .84], rot: [Math.PI / 2, 0, 0] }), cil(.2, .2, .26, 10, { c: CROMO, r: .3, m: .9, p: [x, .36, s * .85], rot: [Math.PI / 2, 0, 0] }));
    L.push(caja(.08, .15, .4, { c: 0xfff0cf, r: .3, e: lucesOn ? 7 : .1, p: [2.33, .73, s * .62] }), caja(.08, .14, .34, { c: 0xff1a0a, r: .3, e: lucesOn ? 4 : .1, p: [-2.36, .78, s * .66] }));
    L.push(caja(3.0, .12, .02, { c: NEGRO, r: .5, p: [-.1, .74, s * .95] }), caja(.18, .13, .1, { c: color, r: .4, p: [.85, 1.08, s * 1.0] }));
  }
  L.push(caja(.16, .2, 1.7, { c: 0x15161a, r: .5, m: .4, p: [2.36, .48, 0] }), caja(.16, .2, 1.7, { c: 0x15161a, r: .5, m: .4, p: [-2.38, .5, 0] }));
  if (color === AMAR) L.push(caja(.3, .2, .8, { c: 0xffe9b0, r: .4, e: lucesOn ? 3 : .2, p: [-.4, 1.68, 0] }));
  return unir(L);
}

function poste(x, z, s) { // s: hacia dónde cuelga el brazo
  const L = [cil(.09, .15, 8, 8, { c: 0x23282b, r: .5, m: .7, p: [0, 4, 0] }), cil(.26, .32, .7, 10, { c: 0x1b1f22, r: .6, m: .6, p: [0, .35, 0] }),
  tubo([[0, 7.8, 0], [s * .5, 8.6, 0], [s * 1.6, 8.9, 0], [s * 2.7, 8.8, 0]], .06, { c: 0x23282b, r: .5, m: .7 }, 12, 6),
  caja(1.0, .16, .36, { c: 0x2b3033, r: .4, m: .7, p: [s * 2.9, 8.78, 0] }), caja(.8, .05, .28, { c: 0xffc27a, e: 9, p: [s * 2.95, 8.68, 0] })];
  const g = unir(L); g.translate(x, 0, z); return g;
}
function semaforo(x, z, s) {
  const L = [cil(.1, .14, 6.4, 8, { c: 0x2a2f2c, r: .5, m: .6, p: [0, 3.2, 0] }), cil(.06, .08, 6.5, 6, { c: 0x2a2f2c, r: .5, m: .6, p: [s * 3.1, 6.1, 0], rot: [0, 0, Math.PI / 2 - s * .03] })];
  for (const q of [1.9, 5.6]) { L.push(caja(.42, 1.25, .34, { c: 0xc79a12, r: .55, p: [s * q, 5.6, 0] })); [[0x7a0d08, .3], [0x4a3404, .2], [0x18ff8a, 5]].forEach(([c, e], i) => { for (const k of [-1, 1]) L.push(cil(.13, .13, .06, 14, { c, e, p: [s * q, 6.0 - i * .4, k * .18], rot: [Math.PI / 2, 0, 0] })); }); }
  const g = unir(L); g.translate(x, 0, z); return g;
}
const hidrante = (x, z) => { const g = unir([cil(.16, .2, .62, 10, { c: 0xb32318, r: .45, m: .3, p: [0, .31, 0] }), esf(.17, { c: 0xb32318, r: .45, m: .3, p: [0, .64, 0] }), cil(.08, .08, .5, 8, { c: 0xd8d2c4, r: .4, m: .5, p: [0, .45, 0], rot: [0, 0, Math.PI / 2] }), cil(.05, .05, .1, 6, { c: 0xd8d2c4, r: .4, m: .5, p: [0, .84, 0] })]); g.translate(x, 0, z); return g; };
const bote = (x, z) => { const g = unir([cil(.34, .28, .95, 12, { c: 0x1e3a2c, r: .6, m: .4, p: [0, .47, 0] }), cil(.37, .37, .08, 12, { c: 0x10201a, r: .5, m: .5, p: [0, .97, 0] })]); g.translate(x, 0, z); return g; };
const tinaco = (x, y, z, r = 1.7) => { const L = [cil(r, r * .96, 3.2, 14, { c: 0x3d2a1e, r: .9, p: [0, 4, 0] }), cil(.05, r * 1.12, 1.3, 14, { c: 0x2a201a, r: .9, p: [0, 6.2, 0] })]; for (const a of [0, 1, 2, 3]) L.push(cil(.09, .09, 2.6, 5, { c: 0x15171a, r: .6, m: .6, p: [Math.cos(a * TAU / 4 + .8) * r * .72, 1.25, Math.sin(a * TAU / 4 + .8) * r * .72] })); for (const q of [3.1, 4.1, 5.1]) L.push(toro(r + .01, .04, { c: 0x14110f, m: .5, p: [0, q, 0], rot: [Math.PI / 2, 0, 0] }, 4, 16)); const g = unir(L); g.translate(x, y, z); return g; };

export function crearCiudad(esc, cal) {
  const rng = azar(20261223), mats = ESTILOS.map(e => fachada(rng, e)), porMat = mats.map(() => []), P = [], out = { luces: [], humo: [], ventanas: mats, taxisLibres: [] };
  // ---------- edificios ----------
  for (const s of [-1, 1]) for (const dir of [-1, 1]) {
    let z = dir * CRUCE;
    while (Math.abs(z) < 190) {
      const w = rng.r(13, 22), d = 24, lejos = Math.abs(z) > 60, k = rng.i(0, 3), h = Math.round((lejos ? rng.r(40, 96) : rng.r(24, 58)) / 3.6) * 3.6, cx = s * (FACHADA + d / 2), cz = z + dir * w / 2, base = 4.6;
      porMat[k].push(bloque(rng, d, h, w - .25, cx, base, cz));
      if (h > 42) { const h2 = Math.round(rng.r(12, 34) / 3.6) * 3.6; porMat[k].push(bloque(rng, d - 6, h2, w - 5, cx + s * 2, base + h, cz)); if (rng() < .5) P.push(tinaco(cx + s * 1, base + h + h2, cz)); }
      else if (rng() < .75) P.push(tinaco(cx - s * rng.r(4, 7), base + h, cz + rng.r(-3, 3), rng.r(1.4, 2)));
      // planta baja, cornisas y pilastras
      P.push(caja(d, base, w - .3, { c: 0x121316, r: .6, m: .2, p: [cx, base / 2, cz] }), caja(.7, .5, w, { c: [0x3a2620, 0x57514a, 0x20272f, 0x26252a][k], r: .85, p: [s * (FACHADA - .2), base + .1, cz] }), caja(1.1, .8, w, { c: [0x33211c, 0x4d483f, 0x1b2129, 0x222126][k], r: .85, p: [s * (FACHADA - .35), base + h, cz] }));
      if (k !== 2) for (let f = 2; f * 3.6 < h; f += 3) P.push(caja(.36, .2, w - .2, { c: [0x2e1d18, 0x4a453d, 0, 0x1f1e22][k], r: .9, p: [s * (FACHADA - .1), base + f * 3.6, cz] }));
      // escalera de incendios
      if (k !== 2 && Math.abs(z) < 75 && rng() < .75) { const ez = cz + rng.r(-3, 3), n = Math.min(8, Math.floor(h / 3.6) - 1); for (let f = 1; f <= n; f++) { const y = base + f * 3.6 - .4, H = { c: 0x0d0e10, r: .6, m: .7 }; P.push(caja(1.2, .06, 4.4, { ...H, p: [s * (FACHADA - .75), y, ez] })); for (const q of [.5, 1]) P.push(caja(.04, .04, 4.4, { ...H, p: [s * (FACHADA - 1.33), y + q, ez] })); for (let j = -2; j <= 2; j++) P.push(caja(.04, 1, .04, { ...H, p: [s * (FACHADA - 1.33), y + .5, ez + j * 1.1] })); if (f < n) P.push(caja(.5, .05, 4.6, { ...H, p: [s * (FACHADA - .7), y + 1.8, ez], rot: [(f % 2 ? 1 : -1) * .85, 0, 0] })); } }
      z += dir * w;
    }
  }
  porMat.forEach((l, i) => { const m = new THREE.Mesh(unir(l), mats[i]); m.receiveShadow = true; esc.add(m); });

  // ---------- tiendas ----------
  const nombres = [['DELI 24 H', '#ffb13d'], ['PIZZA', '#ff4a2e'], ['LAVANDERÍA', '#5fd0ff'], ['LIBROS', '#ffe6b8'], ['CAFÉ', '#ffc27a'], ['FLORES', '#ff7aa8'], ['ZAPATERO', '#ffd23d'], ['MÚSICA', '#8dffcf']];
  for (const s of [-1, 1]) for (const dir of [-1, 1]) for (let i = 0; i < 7; i++) {
    const z = dir * (CRUCE + 3.4 + i * 7.2), [n, c] = nombres[(i * 3 + (s > 0 ? 1 : 4) + (dir > 0 ? 2 : 0)) % 8], on = rng() < .8;
    const vit = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.5), new THREE.MeshStandardMaterial({ color: 0x050608, roughness: .15, metalness: .2, emissive: 0xffffff, emissiveIntensity: on ? .75 : .05, emissiveMap: lienzo(256, 128, g => { const G = g.createLinearGradient(0, 0, 0, 128); G.addColorStop(0, c); G.addColorStop(1, '#140a05'); g.fillStyle = G; g.fillRect(0, 0, 256, 128); for (let j = 0; j < 40; j++) { g.fillStyle = `rgba(0,0,0,${rng.r(.2, .7)})`; const w = rng.r(6, 26), h = rng.r(10, 60); g.fillRect(rng() * 256, 128 - h, w, h); } g.fillStyle = '#000'; for (const x of [0, 84, 170, 250]) g.fillRect(x, 0, 5, 128); }) }));
    vit.position.set(s * (FACHADA - .02), 1.65, z); vit.rotation.y = -s * Math.PI / 2; esc.add(vit);
    const let_ = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.0), new THREE.MeshBasicMaterial({ map: letrero(n, { c }), color: new THREE.Color(1, 1, 1).multiplyScalar(on ? 2.1 : .15) })); let_.position.set(s * (FACHADA - .06), 3.75, z); let_.rotation.y = -s * Math.PI / 2; esc.add(let_);
    if (rng() < .6) for (let j = 0; j < 8; j++) P.push(caja(1.5, .05, .7, { c: j % 2 ? 0xd8d2c4 : new THREE.Color(c).multiplyScalar(.35), r: .7, p: [s * (FACHADA - .7), 3.05, z - 2.45 + j * .7], rot: [0, 0, s * .38] }));
  }
  const neon = [['HOTEL', '#ff3b2a', 11, -1, -15], ['BAR', '#39d6ff', 9, 1, -19], ['JAZZ', '#ffcf3a', 12, 1, 17], ['CINE', '#ff5fa2', 13, -1, 20], ['TACOS', '#7dff6a', 10, 1, -40], ['BOLOS', '#ff9a3a', 12, -1, -44]];
  for (const [t, c, y, s, z] of neon) { const h = t.length * 1.35; const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, h, .3), new THREE.MeshBasicMaterial({ map: letrero(t, { w: 128, h: 128 * t.length * .85 | 0, c, vert: true, tam: 92 }), color: new THREE.Color(2.4, 2.4, 2.4) })); m.position.set(s * (FACHADA - 1.1), y, z); esc.add(m); P.push(caja(.9, .08, .08, { c: 0x111315, m: .7, p: [s * (FACHADA - .2), y + h / 2 - .3, z] })); }
  // anuncios inventados
  const anuncio = (a, b, c1, c2, y, s, z, w = 9, h = 6) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: lienzo(512, 340, g => { const G = g.createLinearGradient(0, 0, 512, 340); G.addColorStop(0, c1); G.addColorStop(1, c2); g.fillStyle = G; g.fillRect(0, 0, 512, 340); g.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(400, 120, 40 + i * 34, 0, TAU); g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,.12)'; g.stroke(); } g.fillStyle = '#fff'; g.font = '900 74px Overpass, Arial'; g.fillText(a, 30, 250); g.font = '700 32px Overpass, Arial'; g.fillText(b, 32, 300); }), color: new THREE.Color(1.25, 1.25, 1.25) })); m.position.set(s * (FACHADA - .5), y, z); m.rotation.y = -s * Math.PI / 2; esc.add(m); P.push(caja(.4, h + .5, w + .5, { c: 0x0b0c0e, r: .6, m: .5, p: [s * (FACHADA - .28), y, z] })); };
  anuncio('BRUMA', 'el refresco que no despierta', '#0e6b7a', '#0a1a3a', 17, -1, -30); anuncio('¿PRISA?', 'mensajería Cardinal, 9 minutos', '#e2a400', '#7a3b00', 15, 1, -32, 10, 6.5); anuncio('LUNA GRIS', 'colchones para insomnes', '#4a3f8c', '#140f2e', 18, 1, 30);

  // ---------- muebles de la calle ----------
  for (const s of [-1, 1]) for (const z of [-46, -28, -11, 11, 28, 46, 70, -70]) { P.push(poste(s * 14.9, z, -s)); if (Math.abs(z) < 50) out.luces.push(new V3(s * 11.9, 8.4, z)); }
  P.push(semaforo(-14.8, 9.2, 1), semaforo(14.8, -9.2, -1), hidrante(-15.2, 15), hidrante(15.3, -16), hidrante(15.2, 25), bote(-15.4, 10.5), bote(15.4, -10.6), bote(15.5, 20), bote(-15.6, -24));
  for (const [x, z] of [[-15, -20], [15, 12.5], [-15.2, 27]]) P.push(caja(.7, 1.2, .55, { c: rng.de([0x1d4c8c, 0x8c1d1d, 0xb58a12]), r: .5, m: .3, p: [x, .76, z] }));
  // entrada del metro
  { const G = { c: 0x14402f, r: .45, m: .5 }, x = -17, z = 13.5; for (const k of [-1.5, 1.5]) for (let j = 0; j < 9; j++) P.push(caja(.05, 1.1, .05, { ...G, p: [x + k, .7, z + j * .5] })); for (const k of [-1.5, 1.5]) { P.push(caja(.09, .09, 4.2, { ...G, p: [x + k, 1.28, z + 2] }), cil(.06, .08, 2.8, 8, { ...G, p: [x + k, 1.4, z - .1] }), esf(.26, { c: 0x9dffc8, e: 3.2, p: [x + k, 2.95, z - .1] })); } P.push(caja(3, .05, 4.1, { c: 0x020203, r: 1, p: [x, .19, z + 2] })); const m = new THREE.Mesh(new THREE.PlaneGeometry(3, .7), new THREE.MeshBasicMaterial({ map: letrero('METRO', { c: '#fff', f: '#0a0a0a', borde: false }), color: new THREE.Color(1.6, 1.6, 1.6) })); m.position.set(x, 2.35, z - .12); m.rotation.y = Math.PI; esc.add(m); const m2 = m.clone(); m2.rotation.y = 0; m2.position.z += .01; esc.add(m2); }
  // coches estacionados y chocados
  const T = taxiGeo(), Tq = taxiGeo(0x2a2623, 0), otro = [0x5b1512, 0x1a2a3d, 0x3c4146, 0x101214].map(c => taxiGeo(c, 0));
  const pon = (g, x, z, a, b = 0, y = 0) => { const h = g.clone(); h.applyMatrix4(new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(b, a, 0, 'YXZ')), new V3(1, 1, 1))); P.push(h); };
  for (const s of [-1, 1]) for (const z of [-58, -51, -44, -37, 37.5, 44.5, 52, 60, 68]) if (rng() < .85) pon(rng() < .45 ? T : rng.de(otro), s * 12.4, z, Math.PI / 2 + rng.r(-.05, .05));
  pon(T, -6, 39, .7); pon(Tq, 3.5, 41, -1.0); pon(otro[1], 9, 38.6, 2.5); pon(Tq, -9.5, -38.5, .4, 0); pon(T, 7, -40, 2.7); pon(otro[0], 0, -42, .15); pon(Tq, 25, 2.5, .2); pon(T, -26, -2, 3.0);
  out.humo.push({ p: new V3(3.5, 1.2, 41), fuego: 1 }, { p: new V3(-9.5, 1.2, -38.5), fuego: 1 }, { p: new V3(25, 1.1, 2.5), fuego: 1 }, { p: new V3(-8.5, 0, 6), vapor: 1 }, { p: new V3(9.5, 0, -22), vapor: 1 }, { p: new V3(6, 0, 24), vapor: 1 });
  // barreras de concreto al fondo de la arena
  for (const z of [-35.2, 35.2]) for (let x = -12; x <= 12; x += 3.1) if (rng() < .8) P.push(caja(2.7, .95, .55, { c: 0x77736a, r: .95, p: [x + rng.r(-.2, .2), .47, z + rng.r(-.4, .4)], rot: [0, rng.r(-.15, .15), 0] }), caja(2.7, .14, .57, { c: 0xd86a12, r: .7, e: .15, p: [x, .8, z] }));

  // ---------- horizonte ----------
  for (let i = 0; i < 34; i++) { const s = rng() < .5 ? -1 : 1, x = s * rng.r(48, 150), z = rng.r(-260, 160), h = rng.r(50, 150), w = rng.r(16, 30); const m = new THREE.Mesh(bloque(rng, w, h, w, x, 0, z), mats[rng.i(0, 3)]); esc.add(m); }
  { const G = [], x = 4, z = -245; let y = 0; for (const [w, h] of [[46, 60], [36, 46], [26, 38], [16, 22]]) { G.push(bloque(rng, w, h, w, x, y, z)); y += h; } esc.add(new THREE.Mesh(unir(G), mats[1])); const q = []; for (let i = 0; i < 6; i++) q.push(cil(6.5 - i, 7.4 - i, 4.2, 12, { c: 0xffc46a, e: 1.6 - i * .12, p: [x, y + 2 + i * 4.2, z] })); q.push(cil(.1, 1.1, 34, 8, { c: 0xcfd6dd, e: .8, p: [x, y + 42, z] })); P.push(...q); }

  const muebles = new THREE.Mesh(unir(P), matPiezas()); muebles.castShadow = muebles.receiveShadow = true; esc.add(muebles); out.muebles = muebles;

  // ---------- banquetas ----------
  const bmat = new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: .5, metalness: .05 });
  bmat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\n' + RUIDO).replace('#include <color_fragment>', `#include <color_fragment>\nvec2 g_=abs(fract(vW.xz/1.5)-.5);float ju=smoothstep(.485,.497,max(g_.x,g_.y));float ma=fbm2(vW.xz*.7);diffuseColor.rgb*=mix(.65,1.25,ma)*(1.-.55*ju)*(.8+.4*h21(floor(vW.xz/1.5)));`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.18,.75,smoothstep(.35,.65,fbm2(vW.xz*.45+4.)));'); };
  for (const s of [-1, 1]) for (const dir of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(8, .16, 190), bmat); m.position.set(s * (ACERA + 4), .08, dir * (CRUCE + 95)); m.receiveShadow = true; esc.add(m); }

  // ---------- cielo ----------
  const uC = { uT: { value: 0 }, uFuria: { value: 0 }, uRayo: { value: 0 } }; out.cielo = uC;
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(420, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: uC, vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: RUIDO + `varying vec3 vD;uniform float uT,uFuria,uRayo;void main(){float h=clamp(vD.y,0.,1.);vec2 q=vD.xz/(vD.y+.22);float n=fbm2(q*1.4+uT*.012);float m=fbm2(q*2.6-uT*.02+n*1.6);
     vec3 a=mix(vec3(.052,.06,.085),vec3(.012,.018,.035),smoothstep(0.,.55,h));vec3 nube=mix(vec3(.075,.072,.085),vec3(.17,.13,.11),pow(1.-h,3.));
     vec3 c=mix(a,nube,smoothstep(.35,.8,m)*.9);c+=vec3(.16,.085,.04)*pow(1.-h,7.);vec3 f=mix(vec3(.05,.006,.004),vec3(.62,.12,.03),smoothstep(.38,.85,m))*(.45+.9*pow(1.-h,2.));c=mix(c,f,uFuria);
     c+=vec3(.7,.8,1.)*uRayo*(.15+smoothstep(.4,.75,m));gl_FragColor=vec4(c,1.);}` }));
  cielo.renderOrder = -10; cielo.frustumCulled = false; esc.add(cielo);

  // ---------- piso con reflejo ----------
  const rt = new THREE.WebGLRenderTarget(cal.reflejo, Math.round(cal.reflejo * .56), { type: THREE.HalfFloatType }), vc = new THREE.PerspectiveCamera(), tm = new THREE.Matrix4();
  const uP = { uRef: { value: rt.texture }, uTM: { value: tm }, uT: uC.uT, uRefl: { value: cal.reflejo ? 1 : 0 }, uCrater: { value: 0 } }; out.piso = uP;
  const pm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6, metalness: 0 });
  pm.onBeforeCompile = s => {
    Object.assign(s.uniforms, uP);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec4 vR;uniform mat4 uTM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 w_=modelMatrix*vec4(position,1.);vW=w_.xyz;vR=uTM*w_;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec4 vR;uniform sampler2D uRef;uniform float uT,uRefl,uCrater;\n' + RUIDO + `
      float charco(vec2 p){return smoothstep(.47,.62,fbm2(p*.16+3.)*.75+.25*fbm2(p*.6));}
      vec2 gotas(vec2 p){vec2 r=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(1.5+float(k)*.9)+float(k)*7.3;vec2 i=floor(q),f=fract(q)-.5;float n=h21(i+float(k)*31.);float t=fract(uT*(.8+.5*n)+n*9.);vec2 o=(vec2(h21(i+3.1),h21(i+8.7))-.5)*.5;vec2 d=f-o;float l=length(d);float a=sin((l-t*.5)*46.)*smoothstep(.07,0.,abs(l-t*.5))*(1.-t);r+=d/(l+1e-3)*a;}return r;}`)
      .replace('#include <color_fragment>', `vec2 p=vW.xz;float gr=fbm2(p*2.3),fi=rui2(p*38.),ch=charco(p);float se=1.-ch;
       vec3 co=vec3(.030,.031,.034)*(.6+gr*.9)*(.75+.5*fi);float gt=smoothstep(.035,.0,abs(fbm2(p*.33+9.)-.5))*.7*smoothstep(.4,.6,rui2(p*.8));co*=1.-gt;
       float ax=abs(p.x),az=abs(p.y),ag=.35+.65*smoothstep(.3,.62,fbm2(p*1.7+20.)),L=0.;vec3 cl=vec3(.55,.55,.52);
       if(az>14.2){L+=smoothstep(.11,.08,abs(ax-4.7))*step(.42,fract(p.y/6.));vec3 am=vec3(.62,.42,.05);float dd=smoothstep(.10,.07,abs(ax-.2));co=mix(co,am*(.55+.5*gr),dd*ag);}
       if(az>9.4&&az<12.8&&ax<13.4)L+=smoothstep(.02,.06,abs(fract(p.x/1.3)-.5)-.18);
       if(az>13.3&&az<13.8&&ax<13.6)L+=1.;
       if(ax>14.&&az<8.)L+=0.;co=mix(co,cl*(.6+.4*gr),clamp(L,0.,1.)*ag);
       vec2 tp=p-vec2(5.8,17.5);vec2 tq=p-vec2(-7.,-24.);float tl=min(length(tp),length(tq));float ta=smoothstep(.52,.5,tl);vec2 tg=abs(fract((tl==length(tp)?tp:tq)*7.)-.5);co=mix(co,vec3(.05,.052,.055)*(.5+1.3*step(.22,min(tg.x,tg.y))),ta);
       co*=mix(1.,.42,ch);diffuseColor.rgb=co;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.42,.8,gr),.045,ch);')
      .replace('#include <normal_fragment_maps>', `vec2 e_=vec2(.045,0.);float h0=fbm2(p*5.)+.5*fi;vec2 dn=vec2(fbm2((p+e_.xy)*5.)+.5*rui2((p+e_.xy)*38.)-h0,fbm2((p+e_.yx)*5.)+.5*rui2((p+e_.yx)*38.)-h0)*1.15*se;
       vec2 rg=gotas(p)*.30*(.35+.65*ch)*smoothstep(45.,8.,length(cameraPosition-vW));vec2 on=vec2(rui2(p*2.+uT*.7),rui2(p*2.+40.-uT*.6))-.5;dn+=rg+on*.035*ch;normal=normalize((viewMatrix*vec4(normalize(vec3(-dn.x,1.,-dn.y)),0.)).xyz);`)
      .replace('#include <emissivemap_fragment>', `{vec3 V=normalize(cameraPosition-vW);float fr=.035+.965*pow(1.-clamp(V.y,0.,1.),4.);vec2 uv=vR.xy/vR.w;vec2 ds=vec2(-dn.x,-dn.y)*mix(.16,.05,ch);vec3 rf=vec3(0.);float lar=mix(.05,.012,ch);
        for(int i=0;i<6;i++){float k=(float(i)-2.5)/2.5;vec2 u=uv+ds+vec2((h21(p*90.+float(i))-.5)*.006,k*lar+(h21(p*70.-float(i))-.5)*lar*.5);rf+=min(texture2D(uRef,u).rgb,vec3(6.));}rf/=6.;
        totalEmissiveRadiance+=rf*uRefl*clamp(fr*2.1,0.,1.)*mix(.30,.95,ch);}`);
  };
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), pm); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; esc.add(piso); out.pisoMalla = piso;
  const n = new V3(0, 1, 0), v = new V3(), t = new V3(), o = new V3(), rot = new THREE.Matrix4(), pl = new THREE.Plane(), cp = new THREE.Vector4(), q = new THREE.Vector4(), cw = new V3();
  out.reflejar = (ren, cam, ocultar = []) => {
    if (!cal.reflejo) return;
    cw.setFromMatrixPosition(cam.matrixWorld); rot.extractRotation(cam.matrixWorld);
    v.set(-cw.x, -cw.y, -cw.z).reflect(n).negate(); t.set(0, 0, -1).applyMatrix4(rot).add(cw); o.copy(t).negate().reflect(n).negate();
    vc.position.copy(v); vc.up.set(0, 1, 0).applyMatrix4(rot).reflect(n); vc.lookAt(o); vc.far = cam.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
    tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n, new V3(0, .02, 0)).applyMatrix4(vc.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
    const M = vc.projectionMatrix, E = M.elements; q.x = (Math.sign(cp.x) + E[8]) / E[0]; q.y = (Math.sign(cp.y) + E[9]) / E[5]; q.z = -1; q.w = (1 + E[10]) / E[14]; cp.multiplyScalar(2 / cp.dot(q)); E[2] = cp.x; E[6] = cp.y; E[10] = cp.z + 1; E[14] = cp.w; vc.projectionMatrixInverse.copy(M).invert();
    piso.visible = false; const vis = ocultar.map(m => m.visible); ocultar.forEach(m => m.visible = false); const sh = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false;
    ren.setRenderTarget(rt); ren.clear(); ren.render(esc, vc); ren.setRenderTarget(null); piso.visible = true; ocultar.forEach((m, i) => m.visible = vis[i]); ren.shadowMap.autoUpdate = sh;
  };

  // ---------- lluvia ----------
  const N = cal.lluvia, lg = new THREE.InstancedBufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); lg.setIndex([0, 1, 2, 0, 2, 3]);
  const sem = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) sem[i] = rng(); lg.setAttribute('sem', new THREE.InstancedBufferAttribute(sem, 4)); lg.instanceCount = N;
  const uL = { uT: uC.uT, uCam: { value: new V3() }, uCol: { value: new THREE.Color(.42, .5, .62) } }; out.lluvia = uL;
  const llu = new THREE.Mesh(lg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: uL, vertexShader: `attribute vec4 sem;uniform float uT;uniform vec3 uCam;varying float vA;void main(){vec3 B=vec3(36.,20.,36.);vec3 p=sem.xyz*B;p.y-=uT*(17.+sem.w*7.);p.x+=uT*1.6;p=mod(p-uCam+B*.5,B)-B*.5+uCam;vec3 up=normalize(vec3(-.08,1.,0.));vec3 v=normalize(p-uCam);vec3 r=normalize(cross(v,up));float d=length(p-uCam);p+=up*position.y*(.55+sem.w*.5)+r*position.x*(.0035+d*.0004);vA=smoothstep(19.,6.,d)*smoothstep(1.,2.5,d)*step(0.,p.y)*(.3+.7*sem.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: 'varying float vA;uniform vec3 uCol;void main(){gl_FragColor=vec4(uCol*vA*.34,1.);}' }));
  llu.frustumCulled = false; llu.renderOrder = 20; esc.add(llu); out.lluviaMalla = llu;
  return out;
}

// Entorno para los brillos del metal y del impermeable
export function entorno(ren) {
  const e = new THREE.Scene(), m = (c, k, w, h, p) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); q.position.set(...p); q.lookAt(0, 0, 0); e.add(q); };
  e.background = new THREE.Color(0x0a0e16); m(0xffb066, 7, 5, 3, [-9, 3, 3]); m(0xffa050, 6, 4, 3, [9, 4, -4]); m(0x7fb2ff, 2.4, 12, 6, [0, 10, 5]); m(0xff5a2a, 3, 3, 6, [3, 2, -10]); m(0x58c8ff, 3, 2, 5, [-8, 2, -7]); m(0xffd9a0, 2, 20, 1.2, [0, 1, 11]);
  const p = new THREE.PMREMGenerator(ren), t = p.fromScene(e, .03).texture; p.dispose(); return t;
}
