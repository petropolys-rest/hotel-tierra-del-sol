// Trabaja en segundo plano: arma cada cuadro de la ciudad sin trabar el juego
import { creaCiudad } from './ciudad.js';
import { reparte, cerca, lejos } from './forma.js';
const Q = reparte(creaCiudad()); const bufs = o => Object.values(o).flatMap(v => v.f ? [v.f.buffer, v.i.buffer] : []);
self.onmessage = e => { const { k, que } = e.data, q = Q.get(k); if (que === 'lejos') { const L = []; for (const c of Q.values()) { const m = lejos(c); if (m.i.length) L.push({ k: c.k, m }); } self.postMessage({ que, L }, L.flatMap(l => [l.m.f.buffer, l.m.i.buffer])); return; } if (!q) return self.postMessage({ que, k }); const r = cerca(q); self.postMessage({ que, k, r }, bufs(r)); };
self.postMessage({ que: 'listo' });
