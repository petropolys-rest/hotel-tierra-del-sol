/* Cuarto en 3D que se transforma: 1 cama, King Size, 2 camas y Suite.
   Cuarto.iniciar(canvas), Cuarto.ir(n) para elegir habitación (0 a 3)
   y Cuarto.dibuja(avance, mx, my) en cada cuadro, con avance de 0 a 1. */
window.Cuarto = (function () {
  var T, esc, cam, ren, lienzo, W = 0, H = 0, piezas = {}, luces = {}, desde = null, hacia = null, act = null, ult = '';
  // Medidas de cada habitación (en metros aproximados; es una ilustración)
  var ESTADOS = [
    { an: 4.3, ax: 0, aw: 1.1, bx: 1.3, bw: 1.0, bs: 0, m1: 1.0, m2: -1.0, m2s: 0, sofa: 0, noche: 0, giro: -.62 },
    { an: 5.2, ax: 0, aw: 2.05, bx: 1.5, bw: 1.0, bs: 0, m1: 1.48, m2: -1.48, m2s: 1, sofa: 0, noche: .12, giro: -.42 },
    { an: 5.7, ax: -1.25, aw: 1.4, bx: 1.25, bw: 1.4, bs: 1, m1: 0, m2: -1.48, m2s: 0, sofa: 0, noche: 0, giro: -.66 },
    { an: 7.4, ax: -1.75, aw: 1.85, bx: 1.25, bw: 1.0, bs: 0, m1: -.35, m2: -3.1, m2s: 1, sofa: 1, noche: 1, giro: -.46 }
  ];
  function mat(c, r, m) { return new T.MeshStandardMaterial({ color: c, roughness: r == null ? .85 : r, metalness: m || 0 }); }
  function caja(w, h, d, m, r) {
    var g = r ? new T.RoundedBoxGeometry(w, h, d, 4, r) : new T.BoxGeometry(w, h, d), o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o;
  }
  function pon(p, o, x, y, z) { o.position.set(x, y, z); p.add(o); return o; }
  function lienzoTex(w, h, f, rx, ry) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = 8; return t;
  }
  function onda(x, w, h) { // camino de cama turquesa con flores, como las colchas del hotel
    x.fillStyle = '#17839a'; x.fillRect(0, 0, w, h); x.fillStyle = '#0f5f78'; x.fillRect(0, 0, w, 26); x.fillRect(0, h - 26, w, 26);
    function flor(a, b, r) { x.fillStyle = '#e6f6f4'; for (var i = 0; i < 6; i++) { x.save(); x.translate(a, b); x.rotate(i * Math.PI / 3); x.beginPath(); x.ellipse(0, -r * .62, r * .26, r * .42, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#ffa726'; x.beginPath(); x.arc(a, b, r * .2, 0, 7); x.fill(); }
    for (var k = 0; k < 4; k++) { flor(64 + k * 128, 86, 44); flor(k * 128, 172, 34); } flor(w, 172, 34);
  }
  function piso(x) { // piso de pasta en azules
    x.fillStyle = '#eef2f2'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#b4d8ec';
    [[0, 0], [256, 0], [0, 256], [256, 256]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 92, 0, 7); x.fill(); });
    x.fillStyle = '#eef2f2'; [[0, 0], [256, 0], [0, 256], [256, 256]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 58, 0, 7); x.fill(); });
    x.fillStyle = '#4c9bcf'; x.save(); x.translate(128, 128); for (var i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(26, -34, 0, -74); x.quadraticCurveTo(-26, -34, 0, 0); x.fill(); } x.restore();
    x.fillStyle = '#f5b455'; x.beginPath(); x.arc(128, 128, 14, 0, 7); x.fill(); x.strokeStyle = '#d5e3ec'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256);
  }
  function cama() {
    var g = new T.Group(), lin = mat('#ffffff', .95), cuerpo = new T.Group(); g.add(cuerpo);
    pon(cuerpo, caja(1.06, .3, 2.12, mat('#cfc6b8', .95), .03), 0, .15, 0); pon(cuerpo, caja(1, .27, 2.04, lin, .09), 0, .43, 0);
    var cab = pon(cuerpo, caja(1.1, .95, .1, mat('#00539b', .8), .04), 0, .62, -1.09); cab.receiveShadow = true;
    var te = lienzoTex(512, 256, onda), cm = new T.MeshStandardMaterial({ map: te, roughness: .9 });
    var ca = caja(1.03, .02, .62, cm, .008); pon(cuerpo, ca, 0, .575, .45);
    [-1, 1].forEach(function (l) { var f = caja(.02, .26, .62, cm, .008); pon(cuerpo, f, l * .515, .45, .45); });
    g.alm = []; for (var i = 0; i < 2; i++) { var a = caja(.56, .17, .4, lin, .08); a.position.set(0, .63, -.74); a.rotation.x = .3; g.add(a); var n = caja(.36, .13, .34, mat('#0f5f78', .9), .06); n.position.set(0, .72, -.5); n.rotation.x = -1.0; g.add(n); g.alm.push([a, n]); }
    g.cuerpo = cuerpo; g.tex = te; return g;
  }
  function anchoCama(g, w) { // ensancha la cama y acomoda las almohadas
    g.cuerpo.scale.x = w; g.tex.repeat.x = w * .9; var dos = Math.max(0, Math.min(1, (w - 1.05) / .3));
    g.alm.forEach(function (p, i) { var x = (i ? 1 : -1) * w * .235 * dos, s = Math.min(1.45, w * (dos > .5 ? .46 : .8) / .56); p[0].position.x = x; p[1].position.x = x; p[0].scale.x = s; if (i) { p[0].scale.setScalar(Math.max(.001, dos)); p[0].scale.x = s * Math.max(.001, dos); p[1].scale.setScalar(Math.max(.001, dos)); } });
  }
  function buro() {
    var g = new T.Group(); pon(g, caja(.46, .46, .42, mat('#b98b5e', .7), .03), 0, .23, 0); pon(g, caja(.38, .02, .02, mat('#6e4a2b')), 0, .26, .215);
    var pie = new T.Mesh(new T.CylinderGeometry(.05, .08, .16, 20), mat('#ffa726', .6)); pie.castShadow = true; pon(g, pie, 0, .54, 0);
    var mp = new T.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ff9d2e', emissiveIntensity: .2, roughness: .9 });
    var pan = new T.Mesh(new T.CylinderGeometry(.12, .18, .24, 28), mp); pon(g, pan, 0, .74, 0);
    var l = new T.PointLight('#ffb45a', 0, 5, 1.6); l.position.set(0, .8, .25); g.add(l); g.luz = l; g.pan = mp; return g;
  }
  function planta(h) {
    var g = new T.Group(), v = new T.MeshStandardMaterial({ color: '#2f8a57', roughness: .8, side: T.DoubleSide }); var m = new T.Mesh(new T.CylinderGeometry(.17, .12, .3, 24), mat('#ffa726', .8)); m.castShadow = true; pon(g, m, 0, .15, 0);
    for (var i = 0; i < 11; i++) { var o = new T.Mesh(new T.ConeGeometry(.075, h * (.8 + (i % 3) * .15), 5), v); o.geometry.translate(0, h * .42, 0); o.scale.z = .3; o.position.y = .28; o.rotation.set((i % 2 ? .35 : .75) * 1, i * 2.4, 0, 'YXZ'); o.castShadow = true; g.add(o); } return g;
  }
  function iniciar(cv) {
    T = window.THREE; if (!T) return false; lienzo = cv;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    ren.shadowMap.enabled = true; ren.toneMapping = T.NoToneMapping;
    esc = new T.Scene(); cam = new T.PerspectiveCamera(22, 1, .1, 80);
    var pm = new T.PMREMGenerator(ren); esc.environment = pm.fromScene(new T.RoomEnvironment(), .05).texture; esc.environmentIntensity = .3;
    var r = piezas.todo = new T.Group(); esc.add(r);
    luces.cielo = new T.HemisphereLight('#ffffff', '#cfe4f2', .8); esc.add(luces.cielo);
    var s = luces.sol = new T.DirectionalLight('#fff1da', 2.5); s.position.set(5.5, 8.5, 6.5); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.radius = 5; s.shadow.bias = -.0004; s.shadow.normalBias = .03;
    var c = s.shadow.camera; c.left = c.bottom = -6; c.right = c.top = 6; c.far = 30; esc.add(s);

    var pared = mat('#f3ead9', .95), azul = mat('#0079c1', .85);
    var tp = piezas.texPiso = lienzoTex(256, 256, piso, 8, 10);
    piezas.piso = pon(r, caja(1, .22, 4.7, mat('#dfe9ef')), 0, -.11, 0);
    var pl = piezas.losa = new T.Mesh(new T.PlaneGeometry(1, 4.7), new T.MeshStandardMaterial({ map: tp, roughness: .55 })); pl.rotation.x = -Math.PI / 2; pl.receiveShadow = true; pon(r, pl, 0, .002, 0);
    // muro del fondo en dos partes: en la suite se abre el balcón
    piezas.fondo = pon(r, caja(1, 2.6, .16, pared), 0, 1.3, -2.43); piezas.dintel = pon(r, caja(1, .25, .16, pared), 0, 2.475, -2.43); piezas.fin = pon(r, caja(1, 2.6, .16, pared), 0, 1.3, -2.43);
    piezas.zoc = pon(r, caja(1, .16, .03, azul), 0, .08, -2.33); piezas.lado = pon(r, caja(.16, 2.6, 4.86, pared), 0, 1.3, 0); piezas.zocL = pon(r, caja(.03, .16, 4.7, azul), 0, .08, 0);

    piezas.a = cama(); piezas.a.position.z = -1.18; r.add(piezas.a); piezas.b = cama(); piezas.b.position.z = -1.18; r.add(piezas.b);
    piezas.m1 = buro(); piezas.m1.position.z = -2.05; r.add(piezas.m1); piezas.m2 = buro(); piezas.m2.position.z = -2.05; r.add(piezas.m2);

    // aire acondicionado
    var ai = piezas.aire = new T.Group(); pon(ai, caja(1.0, .3, .22, mat('#ffffff', .5), .06), 0, 0, 0); pon(ai, caja(.84, .03, .02, mat('#9fb4c2')), 0, -.09, .11); r.add(ai); ai.position.set(0, 2.2, -2.24);
    // tele y ventana en la pared izquierda
    var iz = piezas.izq = new T.Group(); r.add(iz);
    pon(iz, caja(.05, .62, 1.06, mat('#10151f', .3), .02), .13, 1.55, 1.15); var pt = new T.MeshStandardMaterial({ color: '#0a2a4a', emissive: '#1c8fd6', emissiveIntensity: .35, roughness: .3 }); pon(iz, caja(.012, .54, .98, pt), .16, 1.55, 1.15); piezas.tele = pt;
    pon(iz, caja(.06, 1.3, 1.2, mat('#ffffff', .6), .02), .1, 1.6, -.75); var vid = piezas.vidrio = new T.MeshStandardMaterial({ color: '#bfe8fa', emissive: '#8fd8f7', emissiveIntensity: .55, roughness: .2 }); pon(iz, caja(.02, 1.12, 1.02, vid), .135, 1.6, -.75); pon(iz, caja(.03, 1.12, .05, mat('#ffffff')), .15, 1.6, -.75);
    var cor = mat('#dcc9ab', .95); [-1, 1].forEach(function (l) { for (var i = 0; i < 4; i++) { var t = new T.Mesh(new T.CylinderGeometry(.052, .058, 1.62, 12), cor); t.castShadow = true; pon(iz, t, .21, 1.52, -.75 + l * (.5 + i * .085)); } });
    var barra = new T.Mesh(new T.CylinderGeometry(.018, .018, 1.8, 10), mat('#4a4038')); barra.rotation.x = Math.PI / 2; pon(iz, barra, .21, 2.34, -.75);

    // sala y balcón de la suite
    var so = piezas.sala = new T.Group(), te = mat('#ffa726', .9), te2 = mat('#ffb74a', .92); r.add(so);
    pon(so, caja(.92, .34, 2.0, te, .1), 0, .27, 0); pon(so, caja(.26, .78, 2.0, te, .1), .38, .5, 0); [-1, 1].forEach(function (l) { pon(so, caja(.92, .56, .22, te, .09), 0, .38, l * 1.0); pon(so, caja(.62, .16, .84, te2, .07), -.1, .5, l * .43); });
    var me = new T.Mesh(new T.CylinderGeometry(.4, .4, .05, 40), mat('#b98b5e', .6)); me.castShadow = me.receiveShadow = true; pon(so, me, -1.15, .4, 0); var pi = new T.Mesh(new T.CylinderGeometry(.05, .22, .38, 24), mat('#8a6240', .7)); pi.castShadow = true; pon(so, pi, -1.15, .19, 0);
    var ba = piezas.balcon = new T.Group(); r.add(ba); pon(ba, caja(2.1, .22, 1.1, mat('#dfe9ef')), 0, -.11, -.62);
    for (var i = 0; i < 11; i++) { var ba1 = new T.Mesh(new T.CylinderGeometry(.022, .022, .86, 10), mat('#ffffff', .5)); ba1.castShadow = true; pon(ba, ba1, -1 + i * .2, .43, -1.12); } pon(ba, caja(2.1, .06, .08, mat('#ffffff', .5), .02), 0, .88, -1.12);
    var p1 = planta(.75); pon(ba, p1, .72, 0, -.7); var p2 = piezas.planta = planta(.95); r.add(p2);
    [-1, 1].forEach(function (l) { pon(ba, caja(.07, 2.35, .2, mat('#ffffff', .6)), l * .95, 1.17, 0); });
    var so2 = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .16 })); so2.rotation.x = -Math.PI / 2; so2.position.y = -.24; so2.receiveShadow = true; esc.add(so2); piezas.sombra = so2;
    return true;
  }
  var mez = function (a, b, t) { return a + (b - a) * t; };
  function elast(t) { return t <= 0 ? .0001 : t >= 1 ? 1 : 1 + Math.pow(2, -9 * t) * Math.sin((t * 9 - .75) * 2.094); }
  function acomoda(e, q) {
    var P = piezas, an = e.an, iz = -an / 2, de = an / 2, hueco = e.sofa * 1.9, cx = de - 1.75;
    P.piso.scale.x = an; P.losa.scale.x = an; P.texPiso.repeat.x = an / .47; P.texPiso.offset.x = -an / .94;
    var fin = hueco > .02 ? cx - hueco / 2 : de, w1 = fin - iz; P.fondo.scale.x = w1 + .16; P.fondo.position.x = iz - .08 + w1 / 2; P.zoc.scale.x = w1; P.zoc.position.x = iz + w1 / 2;
    P.dintel.visible = P.fin.visible = hueco > .02; if (hueco > .02) { P.dintel.scale.x = hueco; P.dintel.position.x = cx; var w2 = de - (cx + hueco / 2); P.fin.scale.x = w2; P.fin.position.x = de - w2 / 2; }
    P.balcon.visible = e.sofa > .02; P.balcon.position.set(cx, 0, -2.43); P.balcon.scale.set(Math.max(.01, e.sofa), 1, Math.max(.01, e.sofa));
    P.lado.position.x = iz - .08; P.zocL.position.x = iz + .015; P.izq.position.x = iz - .08 + .02;
    P.a.position.x = e.ax; anchoCama(P.a, e.aw); P.b.position.x = e.bx; anchoCama(P.b, e.bw); var sb = elast(e.bs); P.b.visible = e.bs > .01; P.b.scale.setScalar(sb);
    P.m1.position.x = e.m1; P.m2.position.x = e.m2; P.m2.visible = e.m2s > .01; P.m2.scale.setScalar(elast(e.m2s));
    P.aire.position.x = e.ax + (e.bs > 0 ? 1.25 * e.bs : 0);
    var ss = elast(Math.max(0, e.sofa * 1.5 - .5)); P.sala.visible = P.planta.visible = e.sofa > .34; P.sala.scale.setScalar(ss); P.sala.position.set(de - .75, 0, .75); P.planta.scale.setScalar(ss); P.planta.position.set(de - .45, 0, -1.9);
    var n = e.noche; luces.sol.intensity = mez(1.75, .42, n); luces.sol.color.set('#fff1da').lerp(new T.Color('#86b4ff'), n); luces.cielo.intensity = mez(.8, .3, n); esc.environmentIntensity = mez(.3, .12, n);
    [P.m1, P.m2].forEach(function (m) { m.luz.intensity = mez(.35, 2.6, n); m.pan.emissiveIntensity = mez(.45, 1.5, n); });
    P.vidrio.emissive.set('#8fd8f7').lerp(new T.Color('#0b2b57'), n); P.vidrio.color.set('#bfe8fa').lerp(new T.Color('#12345f'), n); P.tele.emissiveIntensity = mez(.35, 1.1, n); P.sombra.material.opacity = mez(.16, .4, n);
  }
  // va directo de lo que se ve ahora a la habitación elegida, sin pasar por las otras
  function ir(n) { desde = act || ESTADOS[n]; hacia = ESTADOS[n]; }
  function dibuja(t, mx, my) {
    if (!ren) return; var w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    if (w !== W || h !== H) { W = w; H = h; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); ult = ''; }
    if (!hacia) ir(0); var e = {}; for (var k in hacia) e[k] = mez(desde[k], hacia[k], t); act = e;
    var firma = JSON.stringify(e); ren.shadowMap.autoUpdate = false; if (firma !== ult) { acomoda(e); ren.shadowMap.needsUpdate = true; ult = firma; }
    var g = -e.giro + mx * .2 + (desde === hacia ? 0 : Math.sin(t * Math.PI) * .25), al = .47 - my * .08, asp = w / h, ancho = asp > 1.05;
    // encuadre: en pantallas anchas el cuarto se acomoda en los dos tercios de la derecha
    var libre = ancho ? .60 : .98, R = Math.hypot(e.an / 2, 2.35, 1.0), tv = Math.tan(cam.fov * Math.PI / 360), ang = Math.min(Math.atan(tv), Math.atan(tv * asp * libre));
    var dist = R / Math.sin(ang) * (ancho ? .93 : .9); if (ancho) cam.setViewOffset(w, h, -w * .185, 0, w, h); else cam.clearViewOffset();
    cam.position.set(Math.sin(g) * Math.cos(al) * dist, Math.sin(al) * dist + .9, Math.cos(g) * Math.cos(al) * dist); cam.lookAt(0, .9, -.1); ren.render(esc, cam);
  }
  return { iniciar: iniciar, ir: ir, dibuja: dibuja };
})();
