/* Escenas en 3D de "Antes de que preguntes": una por pregunta, sobre un pedestal.
   Objetos.iniciar(canvas), Objetos.ir(n) para cambiar y Objetos.dibuja(dt, mx, my) en cada cuadro. */
window.Objetos = (function () {
  var T, esc, cam, ren, lienzo, W = 0, H = 0, giro, base, borde, piezas = [], act = 0, sale = -1, te = 9, reloj = 0;
  var NAVY = '#00305c', AZUL = '#0079c1', SOL = '#ffa726';
  var ESCALA = [1, 1, 1.17, 1.04, 1.08, 1.08];
  var TONOS = ['#ffbe5c', '#8fd9d1', '#f7c98d', '#97d8f0', '#f7a684', '#92c8ee']; // color del pedestal en cada escena

  function mat(c, r, m) { return new T.MeshStandardMaterial({ color: c, roughness: r == null ? .6 : r, metalness: m || 0 }); }
  function pon(g, geo, m, x, y, z, rx, ry, rz) { var o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
  function caja(w, h, d, r) { return new T.RoundedBoxGeometry(w, h, d, 6, r == null ? Math.min(w, h, d) * .3 : r); }
  function cil(a, b, h, n) { return new T.CylinderGeometry(a, b, h, n || 48); }
  function bola(r) { return new T.SphereGeometry(r, 40, 28); }
  function textura(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  var lim = function (v) { return Math.max(0, Math.min(1, v)); }, suave = function (t) { t = lim(t); return t * t * (3 - 2 * t); };
  function rebota(t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 + Math.pow(2, -9 * t) * Math.sin((t * 8 - .75) * 2.094); }

  // 1. despertador que se acomoda a las 12:00
  function despertador() {
    var g = new T.Group(), c = new T.Group(); g.add(c); c.position.y = 1.31; c.scale.setScalar(.86); var n = mat(NAVY, .35), bl = mat('#fffdf8', .5), na = mat('#ff7a2f', .4);
    pon(c, cil(1.16, 1.16, .5, 72), n, 0, 0, -.08, Math.PI / 2); pon(c, new T.TorusGeometry(1.14, .13, 24, 80), n, 0, 0, .17); pon(c, cil(1.05, 1.05, .04, 72), bl, 0, 0, .18, Math.PI / 2);
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, G = i % 3 === 0; pon(c, caja(G ? .09 : .05, G ? .22 : .12, .04, .02), i ? n : na, Math.sin(a) * .86, Math.cos(a) * .86, .21, 0, 0, -a); }
    function mano(w, l, m, z) { var p = new T.Group(); p.position.z = z; pon(p, caja(w, l, .05, .022), m, 0, l / 2 - .1, 0); c.add(p); return p; }
    var hh = mano(.12, .62, n, .25), mm = mano(.085, .88, n, .3), ss = mano(.03, .95, na, .35); pon(c, bola(.09), na, 0, 0, .36);
    var camp = new T.Group(); c.add(camp); [-1, 1].forEach(function (l) { var b = pon(camp, new T.SphereGeometry(.42, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), na, l * .68, 1.12, 0, 0, 0, -l * .55); b.scale.y = .8; pon(camp, bola(.07), n, l * .87, 1.44, 0); pon(c, cil(.07, .1, .42, 20), n, l * .66, -1.2, 0, 0, 0, l * .45); });
    pon(c, new T.TorusGeometry(.3, .06, 16, 40, Math.PI), n, 0, 1.36, 0);
    return { g: g, a: function (t, e) { g.rotation.y += .24; var k = suave((e - .25) / 1.5); hh.rotation.z = -(k - 1) * Math.PI * 1.35; mm.rotation.z = -(k - 1) * Math.PI * 6; ss.rotation.z = -Math.floor(t) * Math.PI / 30 - suave((t % 1) / .16) * Math.PI / 30; var r = Math.exp(-Math.pow((e - 1.95) / .28, 2)); c.rotation.z = Math.sin(t * 46) * .035 * r; camp.position.y = Math.abs(Math.sin(t * 40)) * .03 * r; } };
  }
  // 2. carro que llega a su lugar
  function carro() {
    var g = new T.Group(), c = new T.Group(); g.add(c); var az = mat('#0b84d0', .28), vi = mat('#12385c', .12), n = mat('#16202e', .8), bl = mat('#ffffff', .4);
    pon(c, caja(2.7, .56, 1.24, .2), az, 0, .58, 0); pon(c, caja(1.56, .62, 1.1, .24), az, -.12, 1.02, 0); pon(c, caja(1.6, .36, .98, .1), vi, -.12, 1.03, 0); pon(c, caja(1.22, .35, 1.13, .1), vi, -.12, 1.03, 0); pon(c, caja(.09, .4, 1.14, .02), az, -.12, 1.03, 0);
    pon(c, caja(2.74, .1, 1.1, .04), n, 0, .38, 0); var ru = []; [[-.82, .62], [.82, .62], [-.82, -.62], [.82, -.62]].forEach(function (p) { var r = new T.Group(); r.position.set(p[0], .33, p[1]); pon(r, cil(.33, .33, .22, 40), n, 0, 0, 0, Math.PI / 2); pon(r, cil(.18, .18, .235, 32), bl, 0, 0, 0, Math.PI / 2); for (var i = 0; i < 3; i++) pon(r, caja(.3, .05, .245, .01), mat('#b9c6d2', .4), 0, 0, 0, 0, 0, i * Math.PI / 3); c.add(r); ru.push(r); });
    var fa = new T.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffd878', emissiveIntensity: .9, roughness: .3 }); [-1, 1].forEach(function (l) { pon(c, caja(.1, .16, .28, .05), fa, 1.33, .64, l * .38); pon(c, caja(.08, .14, .24, .04), mat('#e4432f', .4), -1.33, .66, l * .4); });
    [-1, 1].forEach(function (l) { pon(g, caja(2.9, .012, .07, .005), bl, 0, .012, l * .92); }); pon(g, caja(.07, .012, 1.9, .005), bl, 1.5, .012, 0);
    var tp = textura(256, 256, function (x) { x.fillStyle = AZUL; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff'; x.font = '800 190px Hanken, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('P', 132, 140); });
    var s = new T.Group(); s.position.set(-1.35, 0, -1.12); pon(s, cil(.045, .045, 2.2, 20), mat('#dfe7ee', .35, .3), 0, 1.1, 0); pon(s, caja(.86, .86, .1, .05), mat(AZUL, .45), 0, 2.36, 0); var pl = pon(s, new T.PlaneGeometry(.74, .74), new T.MeshStandardMaterial({ map: tp, roughness: .5 }), 0, 2.36, .056); pl.castShadow = false; g.add(s);
    return { g: g, a: function (t, e) { var k = 1 - Math.pow(1 - lim((e - .1) / 1.4), 3); c.position.x = -1.5 * (1 - k); ru.forEach(function (r) { r.rotation.z = -c.position.x / .33; }); c.rotation.z = Math.sin(lim((e - 1.05) / .7) * Math.PI * 2) * -.025 * (1 - lim((e - 1.05) / .7)); c.position.y = Math.sin(t * 9) * .004; } };
  }
  // 3. perrito
  function perro() {
    var g = new T.Group(), p = mat('#c9782f', .85), o = mat('#8d4d1c', .85), cr = mat('#fbe9cf', .9), n = mat('#1a1410', .25), az = mat(AZUL, .4);
    var cu = new T.Group(); g.add(cu); pon(cu, new T.CapsuleGeometry(.5, .86, 14, 32), p, 0, 1.02, -.12, Math.PI / 2 - .1); var pe = pon(cu, bola(.46), cr, 0, 1.0, .42); pe.scale.set(.86, 1.02, .8);
    [[-.27, .42], [.27, .42], [-.27, -.62], [.27, -.62]].forEach(function (q) { pon(g, new T.CapsuleGeometry(.155, .52, 10, 24), p, q[0], .42, q[1]); var f = pon(g, bola(.19), cr, q[0], .12, q[1] + .06); f.scale.set(1, .62, 1.25); });
    var co = new T.Group(); co.position.set(0, 1.28, -.86); pon(co, new T.CapsuleGeometry(.09, .52, 8, 20), p, 0, .3, -.1, -.35); pon(co, bola(.105), cr, 0, .62, -.21); g.add(co);
    var ca = new T.Group(); ca.position.set(0, 1.62, .5); g.add(ca); pon(ca, caja(1.02, .92, .9, .38), p, 0, .3, .06); var ho = pon(ca, caja(.6, .42, .5, .2), cr, 0, .1, .52); pon(ca, bola(.105), n, 0, .27, .77).scale.set(1.25, .85, .8); pon(ca, caja(.17, .2, .05, .024), mat('#f0708a', .6), 0, -.13, .7, .25);
    pon(ca, caja(.24, .5, .06, .03), cr, 0, .5, .49, -.12); [-1, 1].forEach(function (l) { pon(ca, bola(.085), n, l * .25, .38, .5); pon(ca, bola(.026), mat('#fff', .2), l * .25 + .03, .42, .575); });
    var or = [-1, 1].map(function (l) { var e = new T.Group(); e.position.set(l * .46, .62, 0); pon(e, caja(.16, .62, .42, .078), o, l * .07, -.24, 0, 0, 0, l * .14); ca.add(e); return e; });
    pon(g, new T.TorusGeometry(.43, .06, 16, 48), az, 0, 1.46, .36, Math.PI / 2 - .35); pon(g, cil(.12, .12, .035, 32), mat('#ffd45e', .25, .5), 0, 1.24, .82, Math.PI / 2 - .2);
    return { g: g, a: function (t, e) { co.rotation.z = Math.sin(t * 11) * .55; cu.rotation.z = Math.sin(t * 11) * .012; var l = suave(Math.sin(t * .9) * 1.6 + .5); ca.rotation.z = (l - .5) * .34; ca.rotation.x = Math.sin(t * 1.7) * .035; ca.position.y = 1.62 + Math.sin(t * 2.4) * .014; or[0].rotation.z = Math.sin(t * 2.4) * .06; or[1].rotation.z = -Math.sin(t * 2.4 + .5) * .06; g.rotation.y = .82 - (1 - suave(e / .9)) * 1.5; ca.rotation.y = -.42 + Math.sin(t * .6) * .12; } };
  }
  // 4. alberca con flotador y señal de wifi
  function alberca() {
    var g = new T.Group(), bl = mat('#ffffff', .55), me = mat('#e8eef3', .18, .55);
    [[0, 1.0, 3.1, .34], [0, -1.0, 3.1, .34]].forEach(function (q) { pon(g, caja(q[2], .46, q[3], .1), bl, q[0], .23, q[1]); }); [-1, 1].forEach(function (l) { pon(g, caja(.34, .46, 2.3, .1), bl, l * 1.38, .23, 0); });
    var tm = textura(512, 384, function (x, w, h) { x.fillStyle = '#1fa9dc'; x.fillRect(0, 0, w, h); for (var i = 0; i < 32; i++) for (var j = 0; j < 24; j++) { x.fillStyle = 'rgba(255,255,255,' + (Math.random() * .13) + ')'; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); } });
    var geo = new T.PlaneGeometry(2.5, 1.74, 40, 28), ag = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tm, roughness: .08, metalness: .05, envMapIntensity: 1.6 })); ag.rotation.x = -Math.PI / 2; ag.position.y = .34; ag.receiveShadow = true; g.add(ag);
    var es = new T.Group(); es.position.set(.98, .46, -.62); es.rotation.y = -Math.PI / 2; [-1, 1].forEach(function (l) { pon(es, new T.TorusGeometry(.24, .038, 14, 36, Math.PI), me, 0, .42, l * .2); pon(es, cil(.038, .038, .9, 16), me, .24, -.03, l * .2); pon(es, cil(.038, .038, .42, 16), me, -.24, .21, l * .2); }); [.18, -.1].forEach(function (y) { pon(es, caja(.07, .045, .42, .02), me, .24, y, 0); }); g.add(es);
    var tr = textura(512, 32, function (x) { for (var i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff8a2b'; x.fillRect(i * 64, 0, 64, 32); } });
    var fl = pon(g, new T.TorusGeometry(.36, .14, 28, 72), new T.MeshStandardMaterial({ map: tr, roughness: .35 }), -.5, .46, .2, -Math.PI / 2);
    var wi = new T.Group(); wi.position.set(-.35, 1.42, -.1); var arcos = [0, 1, 2, 3].map(function (i) { var m = new T.MeshStandardMaterial({ color: NAVY, roughness: .35 }), o = i ? pon(wi, new T.TorusGeometry(.05 + i * .3, .078, 18, 48, Math.PI / 2), m, 0, 0, 0, 0, 0, Math.PI / 4) : pon(wi, bola(.12), m); if (i) [Math.PI / 4, Math.PI * .75].forEach(function (a) { var b = new T.Mesh(bola(.078), m), r = .05 + i * .3; b.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); b.castShadow = true; o.add(b); b.position.applyAxisAngle(new T.Vector3(0, 0, 1), -Math.PI / 4); }); return o; }); g.add(wi);
    var po = geo.attributes.position;
    return { g: g, a: function (t, e) { for (var i = 0; i < po.count; i++) { var x = po.getX(i), y = po.getY(i); po.setZ(i, Math.sin(x * 3.2 + t * 1.7) * .02 + Math.sin(y * 4.4 - t * 2.1 + x) * .018); } po.needsUpdate = true; geo.computeVertexNormals(); fl.position.set(-.52 + Math.sin(t * .5) * .1, .44 + Math.sin(t * 1.7) * .02, .1 + Math.cos(t * .42) * .1); fl.rotation.set(-Math.PI / 2 + Math.sin(t * 1.3) * .05, Math.sin(t * 1.6) * .05, t * .25); wi.position.y = 1.42 + Math.sin(t * 1.4) * .05; arcos.forEach(function (o, i) { var k = rebota((e - .55 - i * .16) / .8), p = .5 + .5 * Math.sin(t * 3.2 - i * .9); o.scale.setScalar(Math.max(.001, k)); o.material.color.set(NAVY).lerp(new T.Color('#ff8a2b'), i === 0 ? 1 : p > .82 ? (p - .82) * 4 : 0); }); } };
  }
  // 5. tacos de cochinita con cebolla morada
  function comida() {
    var g = new T.Group(), pl = mat('#ffffff', .25), pts = [[0, 0], [1.15, 0], [1.45, .1], [1.62, .22], [1.6, .27], [1.4, .16], [1.1, .07], [0, .07]].map(function (q) { return new T.Vector2(q[0], q[1]); });
    pon(g, new T.LatheGeometry(pts, 96), pl, 0, .02, 0); pon(g, new T.TorusGeometry(1.5, .022, 10, 96), mat(AZUL, .4), 0, .235, 0, Math.PI / 2);
    var tor = mat('#f1c36f', .85), car = mat('#b2441b', .75), ceb = mat('#e54f97', .4), ver = mat('#5fae3f', .6), tz = [];
    function media(r) { var s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI, false); s.lineTo(r, 0); return s; }
    [-.62, 0, .62].forEach(function (z, i) {
      var q = new T.Group(); q.position.set(i === 1 ? .12 : -.06, .13, z); q.rotation.y = (i - 1) * .07; [-1, 1].forEach(function (l) { var m = pon(q, new T.ExtrudeGeometry(media(.72), { depth: .035, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 4, curveSegments: 40 }), tor, 0, 0, l * .13 - .02, l * .2); });
      pon(q, new T.ExtrudeGeometry(media(.66), { depth: .13, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 32 }), car, 0, .03, -.065);
      for (var k = 0; k < 9; k++) { var a = Math.PI * (.12 + k * .095), r = .7 + (k % 2) * .03; pon(q, new T.CapsuleGeometry(.055, .1, 6, 14), car, Math.cos(a) * r, Math.sin(a) * r + .03, (k % 3 - 1) * .05, k, k * 2, k); } for (k = 0; k < 7; k++) { a = Math.PI * (.17 + k * .11); pon(q, new T.TorusGeometry(.1, .021, 10, 24, Math.PI * 1.3), ceb, Math.cos(a) * .77, Math.sin(a) * .77 + .03, (k % 2 ? .05 : -.05), k * .8, k * 1.3, k); } for (k = 0; k < 5; k++) { a = Math.PI * (.22 + k * .14); pon(q, bola(.035), ver, Math.cos(a) * .82, Math.sin(a) * .82 + .02, k % 2 ? -.06 : .06).scale.set(1.5, .5, 1); }
      g.add(q); tz.push(q);
    });
    [[1.08, .62, .4], [1.16, -.42, 2.3]].forEach(function (q) { var l = new T.Group(); l.position.set(q[0], .2, q[1]); l.rotation.set(0, q[2], .2); pon(l, new T.SphereGeometry(.24, 32, 20, 0, Math.PI), mat('#58b23c', .5), 0, .04, 0); pon(l, new T.CircleGeometry(.225, 32), mat('#d9f2a0', .4), 0, .04, -.002, 0, Math.PI); g.add(l); });
    var hum = []; for (var i = 0; i < 3; i++) { var cu = new T.CatmullRomCurve3([0, 1, 2, 3, 4].map(function (k) { return new T.Vector3((k % 2 ? .1 : -.1) * (k ? 1 : .3), k * .24, 0); })), m = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false }), h = new T.Mesh(new T.TubeGeometry(cu, 40, .035, 10), m); h.position.set((i - 1) * .48, 1.1, (i - 1) * .1); g.add(h); hum.push(h); }
    return { g: g, a: function (t, e) { tz.forEach(function (q, i) { var k = rebota((e - .3 - i * .14) / .9); q.scale.setScalar(Math.max(.001, k)); q.position.y = .13 + (1 - lim((e - .3 - i * .14) / .35)) * .9; }); hum.forEach(function (h, i) { var f = (t * .38 + i * .33) % 1; h.position.y = 1.0 + f * .55; h.material.opacity = Math.sin(f * Math.PI) * .55 * lim(e - 1); h.scale.set(1 + f * .5, 1, 1); h.rotation.y = t * .5 + i; }); } };
  }
  // 6. avión entre nubes
  function avion() {
    var g = new T.Group(), a = new T.Group(); g.add(a); var bl = mat('#ffffff', .3), az = mat(AZUL, .35), na = mat('#ff8a2b', .4), vi = mat('#12385c', .15);
    pon(a, new T.CapsuleGeometry(.36, 1.75, 18, 40), bl, 0, 0, 0, 0, 0, Math.PI / 2); var na2 = pon(a, new T.CapsuleGeometry(.365, 1.7, 18, 40), az, 0, -.028, 0, 0, 0, Math.PI / 2); na2.scale.set(.93, .9, .96); na2.position.x = -.06;
    pon(a, caja(.24, .2, .54, .08), vi, 1.03, .17, 0, 0, 0, -.5); for (var i = 0; i < 7; i++) [-1, 1].forEach(function (l) { pon(a, bola(.05), vi, .58 - i * .22, .1, l * .338).scale.z = .35; });
    [-1, 1].forEach(function (l) { var s = new T.Shape(); s.moveTo(.34, 0); s.lineTo(-.1, 1.62); s.quadraticCurveTo(-.16, 1.72, -.3, 1.7); s.lineTo(-.42, 1.68); s.lineTo(-.34, 0); var w = pon(a, new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .03, bevelThickness: .025, bevelSegments: 4 }), bl, 0, -.1, l * .2, l * Math.PI / 2 - l * .07); if (l < 0) w.position.y = -.05; pon(a, new T.CapsuleGeometry(.13, .3, 12, 28), na, .14, -.26, l * .78, 0, 0, Math.PI / 2); var c = new T.Shape(); c.moveTo(.16, 0); c.lineTo(-.12, .6); c.lineTo(-.3, .6); c.lineTo(-.24, 0); pon(a, new T.ExtrudeGeometry(c, { depth: .035, bevelEnabled: true, bevelSize: .02, bevelThickness: .015, bevelSegments: 3 }), bl, -1.0, .1, l * .1, l * Math.PI / 2); });
    var d = new T.Shape(); d.moveTo(.3, 0); d.lineTo(-.16, .74); d.lineTo(-.4, .74); d.lineTo(-.3, 0); pon(a, new T.ExtrudeGeometry(d, { depth: .05, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 4 }), na, -.93, .2, -.025);
    var bn = mat('#ffffff', .95), nubes = [[0, .62, .95, 1], [.45, 2.35, -1.0, .8], [.8, 1.0, -.85, .62]].map(function (q) { var n = new T.Group(); [[0, 0, .34], [.34, -.05, .25], [-.36, -.06, .27], [.12, .17, .24], [-.16, .14, .2]].forEach(function (b) { pon(n, bola(b[2]), bn, b[0], b[1], 0); }); n.scale.setScalar(q[3]); n.userData = q; g.add(n); return n; });
    return { g: g, a: function (t, e) { var k = 1 - Math.pow(1 - lim((e - .1) / 1.5), 3); a.position.set(-1.1 * (1 - k), 1.05 + .5 * k + Math.sin(t * 1.2) * .07, 0); a.rotation.set(Math.sin(t * .8) * .09, -.42, .17 + Math.sin(t * 1.2 + .6) * .035); nubes.forEach(function (n) { var q = n.userData, f = (q[0] + t * .11) % 1, s = Math.min(1, Math.min(f, 1 - f) * 6); n.position.set(2.0 - f * 4.0, q[1], q[2]); n.scale.setScalar(Math.max(.001, s * q[3] * lim(e))); }); } };
  }

  function iniciar(cv) {
    T = window.THREE; if (!T) return false; lienzo = cv;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    ren.shadowMap.enabled = true; ren.toneMapping = T.NoToneMapping; esc = new T.Scene(); cam = new T.PerspectiveCamera(24, 1, .1, 60);
    var pm = new T.PMREMGenerator(ren); esc.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; esc.environmentIntensity = .4;
    esc.add(new T.HemisphereLight('#ffffff', '#cfe0ee', .62)); var s = new T.DirectionalLight('#fff3df', 1.75); s.position.set(3.6, 7, 5.2); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.radius = 6; s.shadow.bias = -.0004; s.shadow.normalBias = .025; var c = s.shadow.camera; c.left = c.bottom = -4; c.right = c.top = 4; c.far = 20; esc.add(s);
    var con = new T.DirectionalLight('#bfe2ff', .7); con.position.set(-5, 3, -3); esc.add(con);
    giro = new T.Group(); esc.add(giro); base = pon(giro, new T.LatheGeometry([[0, -.3], [2.08, -.3], [2.2, -.26], [2.24, -.16], [2.22, -.06], [2.14, 0], [0, 0]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 128), mat('#ffffff', .7), 0, 0, 0);
    var so = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: .17 })); so.rotation.x = -Math.PI / 2; so.position.y = -.31; so.receiveShadow = true; esc.add(so);
    piezas = [despertador(), carro(), perro(), alberca(), comida(), avion()]; piezas.forEach(function (p, i) { p.g.visible = false; giro.add(p.g); }); base.material.color.set(TONOS[act]); te = 0; return true;
  }
  function ir(n) { if (n === act && te < 90) return; sale = act; act = n; te = 0; }
  function dibuja(dt, mx, my) {
    if (!ren) return; var w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    if (w !== W || h !== H) { W = w; H = h; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.setSize(w, h, false); }
    reloj += dt; te += dt; var e = Math.max(0, te - (sale >= 0 ? .26 : 0));
    piezas.forEach(function (p, i) {
      if (i === act) { var k = rebota(e / 1.05); p.g.visible = e > 0; p.g.scale.setScalar(Math.max(.001, k * ESCALA[i])); p.g.position.y = 0; p.g.rotation.y = -(1 - suave(e / .9)) * 1.5; p.a(reloj, e); }
      else if (i === sale && te < .32) { var q = te / .32; q *= q; p.g.visible = true; p.g.scale.setScalar(Math.max(.001, (1 - q) * ESCALA[i])); p.g.rotation.y += dt * 7 * q; }
      else p.g.visible = false;
    });
    base.material.color.lerp(new T.Color(TONOS[act]), 1 - Math.exp(-6 * dt)); base.scale.y = 1 - .25 * Math.exp(-Math.pow((te - .36) / .09, 2));
    giro.rotation.y = -.3 + mx * .3 + Math.sin(reloj * .45) * .1; var hv = innerWidth > 900 ? h * .67 : Math.min(innerWidth * .76, 340), asp = w / hv, R = 2.36; cam.aspect = asp; cam.setViewOffset(w, hv, 0, 0, w, h); // la escena ocupa la parte de arriba y el texto queda debajo
    var tv = Math.tan(cam.fov * Math.PI / 360), d = Math.max(R / (tv * asp) * 1.0, 2.24 / tv);
    var al = .27 - my * .1; cam.position.set(0, Math.sin(al) * d + .95, Math.cos(al) * d); cam.lookAt(0, 1.02, 0); ren.render(esc, cam);
  }
  return { iniciar: iniciar, ir: ir, dibuja: dibuja };
})();
