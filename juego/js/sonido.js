// Todo el sonido se genera aquí: golpes, metal, tren, lluvia y música que sube con la pelea
export function crearSonido() {
  let ac, sal, mus, ru, S = { on: false, inten: 0, mudo: false };
  const ruido = s => { const b = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  S.iniciar = () => {
    if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); ru = ruido(2);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination); sal = ac.createGain(); sal.gain.value = .85; sal.connect(comp); mus = ac.createGain(); mus.gain.value = 0; mus.connect(comp);
    const l = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); l.buffer = ru; l.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .35; g.gain.value = .035; l.connect(f).connect(g).connect(sal); l.start(); S.on = true; musica();
  };
  const env = (g, t, a, p, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const tono = (f0, f1, d, v, tipo = 'sine', o = {}) => { if (!S.on) return; const t = ac.currentTime + (o.en || 0), s = ac.createOscillator(), g = ac.createGain(); s.type = tipo; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(Math.max(12, f1), t + d); env(g, t, o.a ?? .004, v, d); if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; s.connect(f).connect(g); } else s.connect(g); g.connect(o.a_ || sal); s.start(t); s.stop(t + d + .1); };
  const soplo = (f0, f1, d, v, tipo = 'bandpass', q = 1, o = {}) => { if (!S.on) return; const t = ac.currentTime + (o.en || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ru; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); env(g, t, o.a ?? .01, v, d); s.connect(f).connect(g).connect(o.a_ || sal); s.start(t, Math.random()); s.stop(t + d + .1); };
  Object.assign(S, {
    corte: (k = 0) => { soplo(900 + k * 200, 3600, .13, .16, 'bandpass', 1.4); tono(1500, 2600, .09, .012, 'triangle'); },
    golpe: (f = 1) => { tono(190, 48, .16, .42 * f, 'sine'); soplo(3400, 700, .09, .34 * f, 'bandpass', .8); tono(2300 + Math.random() * 500, 1900, .22, .035, 'triangle'); },
    pesado: (f = 1) => { tono(92, 22, .95, .95 * f, 'sine'); tono(60, 26, .5, .4 * f, 'triangle'); soplo(900, 60, .75, .6 * f, 'lowpass', .5); soplo(2600, 400, .35, .16 * f, 'bandpass', .6, { en: .05 }); },
    paso: v => { tono(62, 24, .3, .34 * v); soplo(340, 70, .26, .2 * v, 'lowpass'); },
    pisada: () => soplo(1500, 500, .05, .022, 'bandpass', 1.2),
    dano: () => { tono(150, 42, .3, .6, 'square', { lp: 520 }); soplo(1700, 240, .2, .3, 'bandpass'); },
    pliegue: () => { soplo(500, 5200, .16, .2, 'bandpass', 3); tono(320, 1300, .15, .06, 'sine'); },
    barrera: () => { tono(196, 392, .4, .13, 'sine'); tono(294, 588, .45, .08, 'sine'); soplo(700, 2400, .35, .06, 'bandpass', 4); },
    frena: () => { tono(880, 110, .5, .16, 'sine'); tono(1320, 165, .45, .06, 'triangle'); },
    perfecto: () => { [784, 1175, 1568].forEach((f, i) => tono(f, f, .7, .1, 'sine', { en: i * .045 })); },
    atraer: () => { tono(52, 180, 1.05, .4, 'sawtooth', { lp: 420, a: .3 }); soplo(120, 1500, 1.05, .28, 'bandpass', 1.5, { a: .5 }); },
    repeler: () => { tono(260, 30, .6, .7); soplo(3000, 140, .55, .5, 'lowpass', .8); },
    metal: (f = 1) => { [310, 467, 733, 1190].forEach(q => tono(q * (1 + Math.random() * .08), q * .96, .5 + Math.random() * .4, .06 * f, 'triangle')); soplo(4200, 900, .28, .32 * f, 'bandpass', .5); tono(95, 34, .4, .4 * f); },
    tren: () => { [311, 370, 466].forEach(f => tono(f, f * .985, 1.3, .07, 'sawtooth', { lp: 1700, a: .06 })); soplo(160, 420, 1.7, .5, 'lowpass', .7, { a: .4 }); },
    rugido: (f = 1) => { [58, 63, 87].forEach(q => tono(q * 1.9, q * .62, 2.1, .23 * f, 'sawtooth', { lp: 620, a: .18 })); soplo(420, 130, 2.1, .5 * f, 'bandpass', .9, { a: .2 }); },
    carga: () => { tono(70, 560, 1.5, .2, 'sawtooth', { lp: 900, a: .9 }); soplo(300, 5200, 1.5, .2, 'bandpass', 2, { a: 1 }); },
    rayo: () => { tono(110, 72, 1.9, .5, 'sawtooth', { lp: 760, a: .02 }); tono(55, 40, 2.1, .6, 'sine'); soplo(5200, 800, 1.9, .42, 'bandpass', .4); },
    aviso: () => tono(520, 430, .16, .05, 'triangle'), cafe: () => { soplo(900, 2200, .22, .06, 'bandpass', 3); tono(520, 780, .3, .06, 'sine', { en: .28 }); }, foco: () => { tono(1900, 1500, .06, .03, 'square'); },
    trueno: () => { soplo(260, 50, 2.6, .34, 'lowpass', .4, { a: .05 }); }, fin: () => [392, 494, 587, 784].forEach((f, i) => tono(f, f, 1.6, .1, 'triangle', { en: i * .16 })), mal: () => [220, 208, 165, 110].forEach((f, i) => tono(f, f * .98, 1.2, .13, 'sawtooth', { en: i * .22, lp: 700 })),
    silencio: () => { S.mudo = !S.mudo; if (ac) { sal.gain.value = S.mudo ? 0 : .85; mus.gain.value = S.mudo ? 0 : mus.gain.value; } return S.mudo; }
  });
  // música: tambores graves, bajo y metales; la intensidad va de 0 a 3
  function musica() {
    let i = 0, sig = ac.currentTime + .1; const bpm = 132, d = 60 / bpm / 4, bajo = [36.7, 36.7, 43.65, 34.65], K = 'x..x..x...x.x...', T = '....x.......x..x';
    setInterval(() => {
      const V = S.mudo ? 0 : [0, .3, .52, .62][S.inten] ?? 0; mus.gain.value += (V - mus.gain.value) * .06; if (document.hidden) { sig = ac.currentTime + .1; return; }
      while (sig < ac.currentTime + .22) { const en = Math.max(0, sig - ac.currentTime), p = i % 16, c = (i / 16 | 0) % 4, o = { en, a_: mus }; sig += d; i++; if (!S.inten) continue;
        if (K[p] === 'x') { tono(118, 38, .3, .9, 'sine', o); soplo(700, 120, .1, .3, 'lowpass', .6, o); } if (S.inten > 1 && T[p] === 'x') { tono(205, 92, .22, .4, 'triangle', o); soplo(1900, 900, .14, .28, 'bandpass', .7, o); }
        if (S.inten > 1 && p % 2 === 0) soplo(7600, 6800, .035, .08, 'highpass', .7, o); if (p % 4 === 0 || (S.inten > 1 && p % 4 === 3)) tono(bajo[c] * 2, bajo[c] * 1.99, d * 2.3, .34, 'sawtooth', { ...o, lp: S.inten > 2 ? 520 : 300 });
        if (p === 0 && c % 2 === 0) [1, 1.5, 2.378].forEach(k => tono(bajo[c] * 4 * k, bajo[c] * 4 * k, d * 30, .05, 'sawtooth', { ...o, lp: 900, a: .8 })); if (S.inten > 2 && (p === 0 || p === 6 || p === 10)) [4, 4.757, 6].forEach(k => tono(bajo[c] * k, bajo[c] * k * .99, d * 3, .1, 'sawtooth', { ...o, lp: 1600, a: .02 })); }
    }, 60);
  }
  return S;
}
