/* "Antes de que preguntes" en 3D: diez piezas talladas y pintadas a mano, con las mismas formas de las ilustraciones planas.
   Objetos.iniciar(canvas), Objetos.ir(n) para cambiar y Objetos.dibuja(dt, mx, my) en cada cuadro. */
window.Objetos = (function () {
  var T, esc, cam, ren, lienzo, W = 0, H = 0, giro, piso, piezas = [], act = 0, te = 9, reloj = 0, veta, mats = {};
  var N = '#00427a', A = '#0088cf', O = '#ffa726', B = '#ffffff', C = '#8fd8f5', PI = Math.PI;
  var lim = function (v) { return Math.max(0, Math.min(1, v)); }, mez = function (a, b, t) { return a + (b - a) * t; }, suave = function (t) { t = lim(t); return t * t * (3 - 2 * t); }, sale3 = function (t) { return 1 - Math.pow(1 - lim(t), 3); };
  function rebota(t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 + Math.pow(2, -9 * t) * Math.sin((t * 6 - .75) * 2.094) * .8; }
  function azar(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  // ---------- pintura mate con marcas de brocha
  function pinta(c, extra) {
    var k = c + (extra ? JSON.stringify(extra) : ''); if (mats[k]) return mats[k];
    var m = extra && extra.roughness ? new T.MeshStandardMaterial({ color: c }) : new T.MeshLambertMaterial({ color: c, bumpMap: veta, bumpScale: 1.3 }); for (var p in extra || {}) m[p] = extra[p]; return mats[k] = m;
  }
  function hazVeta() {
    var c = document.createElement('canvas'), n = 512, r = azar(77); c.width = c.height = n; var x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, n, n); x.lineCap = 'round';
    for (var i = 0; i < 900; i++) { var y = r() * n, X = r() * n, l = 60 + r() * 190, g = r() > .5 ? 255 : 0; x.strokeStyle = 'rgba(' + g + ',' + g + ',' + g + ',' + (.03 + r() * .07) + ')'; x.lineWidth = 1 + r() * 5; for (var d = -1; d < 2; d++) { x.beginPath(); x.moveTo(X + d * n, y); x.quadraticCurveTo(X + l / 2 + d * n, y + (r() - .5) * 9, X + l + d * n, y + (r() - .5) * 8); x.stroke(); } }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.42, .42); t.anisotropy = 4; return t;
  }
  // ---------- tallas
  var P = function (q) { return q.map(function (p) { return [(p[0] - 389) / 100, (566 - p[1]) / 100]; }); }; // de la ilustración plana a metros
  function forma(p, e) { // orilla recortada con esquinas apenas redondas
    var s = new T.Shape(), n = p.length; e = e == null ? .09 : e;
    function hacia(a, b) { var L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = Math.min(e, L * .46); return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]; }
    for (var i = 0; i < n; i++) { var b = p[i], u = hacia(b, p[(i + n - 1) % n]), v = hacia(b, p[(i + 1) % n]); if (i) s.lineTo(u[0], u[1]); else s.moveTo(u[0], u[1]); s.quadraticCurveTo(b[0], b[1], v[0], v[1]); } s.closePath(); return s;
  }
  function mete(g, geo, m, x, y, z) { var o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
  function grosor(s, f, b, seg) { b = Math.min(b, f * .49); var g = new T.ExtrudeGeometry(s, { depth: f - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: seg || 5, curveSegments: 7 }); g.translate(0, 0, -(f - 2 * b) / 2); return T.toCreasedNormals(g, .62); }
  function talla(g, p, f, b, c, z, e) { return mete(g, grosor(forma(p, e), f, b), pinta(c), 0, 0, z); }
  function rueda(r, s, n, w) { var q = azar(s + 11), o = []; n = n || 26; w = w == null ? .018 : w; for (var i = 0; i < n; i++) { var a = i / n * PI * 2, k = r * (1 + (q() - .5) * 2 * w); o.push([Math.cos(a) * k, Math.sin(a) * k]); } return o; }
  function cuerda(g, p, an, c, op) { // trazo de pincel con volumen: grosor variable y puntas redondas
    op = op || {}; var v = p.map(function (q) { return new T.Vector3(q[0], q[1], q[2] || 0); }), cu = new T.CatmullRomCurve3(v, !!op.cierra, 'centripetal'), L = cu.getLength(), n = op.n || Math.max(10, Math.round(L * 13)), R = op.lados || 14, fr = cu.computeFrenetFrames(n, !!op.cierra), an2 = op.aplasta || 1, pos = [], uv = [], idx = [], rng = azar(op.s || 5), f1 = rng() * 6, f2 = rng() * 6, V = new T.Vector3(), filas = 0;
    function an_(u) { u *= an.length - 1; var k = Math.min(an.length - 2, Math.floor(u)); return an[k] + (an[k + 1] - an[k]) * suave(u - k); }
    function anillo(c0, i, r, l) { for (var j = 0; j <= R; j++) { var a = j / R * PI * 2, N_ = fr.normals[i], B_ = fr.binormals[i], w = 1 + (op.cierra ? 0 : .028 * Math.sin(l * 5 + f1 + Math.cos(a) * 2) + .02 * Math.sin(l * 11 + f2 + a)); V.copy(c0).addScaledVector(N_, Math.cos(a) * r * w * (op.gira ? an2 : 1)).addScaledVector(B_, Math.sin(a) * r * w * (op.gira ? 1 : an2)); pos.push(V.x, V.y, V.z); uv.push(l, j / R * Math.max(.4, r * 5)); } filas++; }
    var i, k; if (!op.cierra) for (k = 4; k > 0; k--) { var a0 = k / 4.001 * PI / 2; anillo(cu.getPointAt(0).addScaledVector(fr.tangents[0], -Math.sin(a0) * an_(0)), 0, Math.cos(a0) * an_(0), 0); }
    for (i = 0; i <= n; i++) anillo(cu.getPointAt(i / n), i, an_(i / n), i / n * L);
    if (!op.cierra) for (k = 1; k < 5; k++) { var a1 = k / 4.001 * PI / 2; anillo(cu.getPointAt(1).addScaledVector(fr.tangents[n], Math.sin(a1) * an_(1)), n, Math.cos(a1) * an_(1), L); }
    for (i = 0; i < filas - 1; i++) for (k = 0; k < R; k++) { var q = i * (R + 1) + k; idx.push(q, q + 1, q + R + 1, q + 1, q + R + 2, q + R + 1); }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    var no = geo.attributes.normal; for (i = 0; i < filas; i++) { var s0 = i * (R + 1), s1 = s0 + R; V.set(no.getX(s0) + no.getX(s1), no.getY(s0) + no.getY(s1), no.getZ(s0) + no.getZ(s1)).normalize(); no.setXYZ(s0, V.x, V.y, V.z); no.setXYZ(s1, V.x, V.y, V.z); }
    return mete(g, geo, op.m || pinta(c));
  }
  function espiral(r, vueltas, ini) { var o = [], n = Math.round(vueltas * 16); for (var i = 0; i <= n; i++) { var u = i / n, a = ini + u * vueltas * PI * 2; o.push([Math.cos(a) * r * (.06 + .94 * u), -Math.sin(a) * r * (.06 + .94 * u), 0]); } return o; }
  function sol(g, x, y, z, r, gr, c, lado) { var q = new T.Group(); q.position.set(x, y, z); if (lado < 0) q.rotation.y = PI; cuerda(q, espiral(r, 2.05, lado < 0 ? .7 : 2.4), [gr * .5, gr, gr * 1.15, gr * 1.15, gr, gr * .45], c, { aplasta: .6, lados: 10, n: 90 }); g.add(q); return q; }
  function bola(r, s) { var g = new T.SphereGeometry(r, 36, 26), p = g.attributes.position, q = azar((s || 3) + 5), a = q() * 6, b = q() * 6; for (var i = 0; i < p.count; i++) { var x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 + .012 * Math.sin(x * 5 + a) * Math.cos(y * 4 + b) + .01 * Math.sin(z * 6 + b); p.setXYZ(i, x * r * k, y * r * k, z * r * k); } g.computeVertexNormals(); return g; }
  function pivote(g, x, y, z) { var a = new T.Group(), b = new T.Group(); a.position.set(x, y, z || 0); b.position.set(-x, -y, -(z || 0)); a.add(b); g.add(a); return { eje: a, g: b }; }
  var dos = [1, -1];

  // 1. despertador
  function despertador() {
    var g = new T.Group(), s = new T.Group(), Y = 2.14; g.add(s);
    var ar = forma(rueda(1.92, 1, 30, .008), .2), hu = new T.Path(); rueda(1.52, 2, 30, .006).forEach(function (q, i) { if (i) hu.lineTo(q[0], q[1]); else hu.moveTo(q[0], q[1]); }); hu.closePath(); ar.holes.push(hu); mete(s, grosor(ar, 1.05, .13), pinta(N), 0, Y);
    talla(s, rueda(1.62, 3), .78, .02, B, 0).position.y = Y; talla(s, rueda(1.7, 4), .3, .1, N, -.4).position.y = Y;
    for (var i = 1; i < 12; i++) { var a = i * PI / 6, G = i % 3 === 0, r = G ? 1.24 : 1.3, l = G ? .15 : .085, w = G ? .07 : .055, t = talla(s, [[-w, -l], [w * .9, -l], [w, l], [-w * .95, l * .95]], .09, .03, G ? N : A, .42, .03); t.position.set(Math.sin(a) * r, Y + Math.cos(a) * r, .42); t.rotation.z = -a; }
    talla(s, P([[358, 228], [375, 216], [384, 217], [384, 266], [370, 266], [370, 237], [362, 241]]), .1, .03, N, .42, .03); cuerda(s, P([[394, 232], [402, 222], [414, 224], [416, 236], [407, 249], [396, 260], [408, 260.5], [421, 260]]).map(function (q) { return [q[0], q[1], .42]; }), [.055, .062, .062, .062, .058], N, { aplasta: .8, n: 40, gira: true });
    function mano(p, c, z) { var q = new T.Group(); q.position.set(0, Y, z); talla(q, p, .1, .035, c, 0, .05); s.add(q); return q; }
    var mm = mano([[-.05, -.34], [.05, -.34], [.085, .2], [.04, .84], [-.03, .84], [-.085, .2]], A, .5), hh = mano([[-.08, -.26], [.08, -.26], [.135, .16], [.05, .66], [-.05, .66], [-.135, .16]], O, .6); mete(s, bola(.17), pinta(N), 0, Y, .64).scale.z = .7;
    var camp = dos.map(function (l) { var q = new T.Group(); q.position.set(l * 1.14, Y + 1.6, 0); q.rotation.z = -l * .64; var c = mete(q, new T.LatheGeometry([[.001, -.16], [.6, -.16], [.7, -.14], [.72, -.06], [.68, .08], [.6, .36], [.42, .6], [.2, .72], [.001, .74]].map(function (v) { return new T.Vector2(v[0], v[1]); }), 40), pinta(O)); cuerda(q, [[0, .66, 0], [.01, .98, 0]], [.085, .1], N); s.add(q); return q; });
    cuerda(s, P([[354, 172], [350, 128], [367, 101], [389, 94], [411, 101], [428, 128], [424, 172]]), [.085, .09, .1, .1, .1, .09, .085], N); dos.forEach(function (l) { cuerda(s, [[l * .92, .92, .12], [l * 1.13, .42, .2], [l * 1.27, .13, .24]], [.2, .18, .13], N, { s: 3 + l }); });
    return { g: g, y: -.34, an: 2.6, al: 5.4, a: function (t, e) { var f = (Math.max(0, e - .9) % 9) / 9, k = suave(f / .46), v = f > .46 && f < .58 ? Math.sin((f - .46) * 9 * 60) * (1 - (f - .46) / .12) : 0; k = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); mm.rotation.z = -k * PI * 8; hh.rotation.z = -k * PI * 2; s.rotation.z = v * .045; s.position.y = Math.abs(v) * .05; } };
  }
  // 2. carro azul en su cajón, con el letrero de estacionamiento
  function carro() {
    var g = new T.Group(), c = new T.Group(); g.add(c);
    talla(c, [[-2.3, .66], [-2.33, 1.2], [-2.12, 1.47], [-1.0, 1.5], [1.1, 1.49], [2.08, 1.43], [2.32, 1.18], [2.33, .68], [2.16, .46], [-2.14, .45]], 1.95, .24, A, 0, .14); talla(c, [[-1.72, 1.1], [-1.5, 2.02], [-1.2, 2.36], [.84, 2.37], [1.12, 2.04], [1.42, 1.1]], 1.7, .22, A, 0, .16);
    talla(c, [[-1.2, 1.6], [-1.1, 2.08], [-.27, 2.11], [-.26, 1.58]], 1.75, .03, N, 0, .08); talla(c, [[-.1, 1.58], [-.1, 2.11], [.73, 2.08], [.92, 1.59]], 1.75, .03, N, 0, .08); talla(c, [[.98, 2.14], [1.14, 2.12], [1.38, 1.55], [1.1, 1.54]], 1.3, .05, N, 0, .06); talla(c, [[-1.7, 1.55], [-1.44, 1.54], [-1.32, 2.12], [-1.53, 2.12]], 1.26, .05, N, 0, .06);
    var ru = []; [-1.36, 1.36].forEach(function (x, k) { talla(c, rueda(.61, k + 2, 20, .01).map(function (q) { return [q[0] + x, q[1] + .54]; }), 2.0, .03, N, 0, .1); dos.forEach(function (l) { var r = new T.Group(); r.position.set(x, .5, l * .84); talla(r, rueda(.52, 7 + k + l, 18, .016), .44, .13, N, 0, .1); talla(r, rueda(.29, 3 + k + l, 12, .03), .5, .05, B, 0, .06); sol(r, 0, 0, l * .25, .16, .026, A, l); c.add(r); ru.push(r); }); });
    dos.forEach(function (l) { mete(c, bola(.27, 4), pinta('#fff3d0'), 2.23, 1.02, l * .6).scale.set(.55, 1, 1); mete(c, bola(.14, 6), pinta('#e8541e'), -2.27, 1.08, l * .68).scale.set(.45, 1.2, 1); [-.42, .62].forEach(function (x) { cuerda(c, [[x, 1.3, l * .98], [x + .13, 1.31, l * 1.0], [x + .26, 1.3, l * .98]], [.035, .042, .035], B, { lados: 8 }); }); });
    cuerda(c, [[2.3, .62, -.94], [2.44, .6, -.5], [2.45, .6, .5], [2.3, .62, .94]], [.1, .12, .12, .1], N); cuerda(c, [[-2.28, .62, -.94], [-2.42, .6, -.5], [-2.42, .6, .5], [-2.28, .62, .94]], [.1, .12, .12, .1], N);
    function raya(x, z, w, f) { var o = talla(g, [[-w / 2, -f / 2], [w / 2, -f / 2 * .9], [w / 2 * .995, f / 2], [-w / 2, f / 2 * .92]], .04, .012, B, 0, .03); o.rotation.x = -PI / 2; o.position.set(x, .02, z); } raya(0, 1.56, 6.1, .13); raya(0, -1.56, 6.1, .13); raya(3.0, 0, .13, 3.2);
    var le = new T.Group(); le.position.set(-2.75, 0, -1.95); g.add(le); cuerda(le, [[0, -.1, 0], [.01, 1.6, 0], [0, 3.3, 0]], [.085, .08, .08], B, { s: 9 }); talla(le, [[-.7, 2.92], [.69, 2.9], [.71, 4.27], [-.68, 4.29]], .2, .06, N, .04, .17); cuerda(le, [[-.2, 3.2, .15], [-.205, 3.6, .15], [-.2, 3.97, .15]], [.125, .13, .125], B, { aplasta: .45, gira: true }); cuerda(le, [[-.18, 3.97, .15], [.06, 3.97, .15], [.24, 3.9, .15], [.31, 3.75, .15], [.24, 3.59, .15], [.06, 3.52, .15], [-.18, 3.52, .15]], [.12, .125, .12], B, { aplasta: .45, gira: true, n: 40 });
    return { g: g, y: -.56, x: .06, an: 3.6, al: 4.7, gy: -.55, a: function (t, e) { var k = sale3((e - .05) / 1.5), f = lim((e - 1.1) / .8); c.position.x = -7.5 * (1 - k); ru.forEach(function (r) { r.rotation.z = -c.position.x / .52; }); c.rotation.z = Math.sin(f * PI * 2) * -.03 * (1 - f); c.position.y = Math.abs(Math.sin(t * 5.2)) * .012; var u = rebota((e - .1) / 1.1); le.scale.setScalar(Math.max(.001, u)); le.rotation.z = Math.sin(t * 1.3) * .012; } };
  }
  // 3. perrito
  function perro() {
    var g = new T.Group();
    talla(g, P([[404, 226], [368, 262], [328, 306], [292, 362], [262, 426], [250, 496], [262, 545], [306, 563], [400, 562], [440, 520], [462, 462], [500, 440], [552, 436], [570, 380], [572, 340], [560, 292], [536, 250]]), 1.2, .38, N, 0, .2); talla(g, P([[500, 300], [562, 296], [584, 352], [578, 412], [562, 462], [534, 452], [514, 404], [496, 350]]), .74, .2, B, 0, .16);
    dos.forEach(function (l) {
      var d = l < 0 ? -10 : 0; talla(g, rueda(.86, 6 + l, 20, .012).map(function (q) { return [q[0] - .42, q[1] + .9]; }), .44, .2, N, l * .5, .2); sol(g, -.42, .9, l * .725, .6, .078, B, l); talla(g, P([[330, 516], [420, 520], [470, 532], [488, 548], [482, 565], [326, 565]]), .46, .18, N, l * .56, .12);
      talla(g, P([[486, 400], [504, 500], [506, 565], [590, 565], [597, 546], [580, 530], [556, 524], [562, 470], [574, 390]]).map(function (q) { return [q[0] + d / 100, q[1]]; }), .42, .17, N, l * .33, .12);
    });
    talla(g, P([[398, 254], [410, 200], [530, 212], [556, 250], [562, 306], [470, 302], [402, 280]]), .84, .3, N, 0, .16);
    var an = []; for (var i = 0; i < 20; i++) { var a = i / 20 * PI * 2; an.push([.885 + Math.cos(a) * .85 * .972, 2.99 - Math.cos(a) * .85 * .235, Math.sin(a) * .56]); } cuerda(g, an, [.115, .115], O, { cierra: true, n: 80 });
    var pl = new T.Group(); pl.position.set(.885 + .95 * Math.cos(.8), 2.5, .74 * Math.sin(.8)); pl.rotation.y = PI / 2 - .8; talla(pl, rueda(.25, 9, 10, .05), .13, .045, O, 0, .07); sol(pl, 0, 0, .07, .14, .026, N, 1); g.add(pl);
    var co = pivote(g, -1.1, .3), ca = pivote(g, .81, 3.04); cuerda(co.g, P([[284, 536], [212, 532], [158, 490], [142, 428], [156, 374], [192, 346], [232, 352]]), [.24, .22, .2, .18, .15, .11, .06], N);
    talla(ca.g, P([[394, 172], [406, 132], [436, 104], [478, 92], [520, 98], [548, 120], [566, 152], [572, 206], [560, 246], [524, 270], [468, 272], [416, 246]]), 1.04, .36, N, 0, .22); talla(ca.g, P([[540, 146], [584, 144], [620, 153], [642, 172], [646, 200], [630, 228], [592, 244], [554, 246], [526, 222], [520, 190], [526, 162]]), .74, .27, B, 0, .16);
    talla(ca.g, P([[598, 142], [630, 139], [654, 152], [660, 172], [644, 188], [620, 184], [602, 168]]), .46, .18, N, 0, .1); cuerda(ca.g, [[.5, .0, 0]].concat([]).length ? dos.map(function (l) { return l; }).reduce(function (o, l) { var q = P([[560, 190], [576, 208], [598, 217], [619, 217], [633, 212]]); q = q.map(function (p, i) { return [p[0], p[1], l * [.378, .382, .372, .32, .14][i]]; }); return o.concat(l > 0 ? q : q.reverse()); }, []) : [], [.03, .036, .036, .036, .03], N, { lados: 8 });
    var ojos = dos.map(function (l) { var q = new T.Group(); q.position.set(1.2, 4.13, l * .5); talla(q, rueda(.2, 5, 14, .03), .1, .04, B, 0, .06); talla(q, rueda(.098, 6, 10, .03), .1, .035, N, l * .035, .03).position.x = .045; ca.g.add(q); cuerda(ca.g, P([[486, 124], [506, 113], [528, 119]]).map(function (p) { return [p[0], p[1], l * .47]; }), [.03, .05, .03], A, { lados: 8 }); return q; });
    var or = dos.map(function (l) { var e = pivote(ca.g, .5, 4.52, l * .5); talla(e.g, P([[420, 110], [450, 104], [472, 122], [476, 160], [464, 208], [446, 248], [420, 270], [394, 264], [378, 236], [380, 190], [394, 144]]), .22, .1, A, l * .6, .2); return e.eje; });
    return { g: g, y: -.26, an: 2.3, al: 5.1, gy: -.62, x: -.25, a: function (t, e) { co.eje.rotation.y = Math.sin(t * 9.5) * .42; co.eje.rotation.z = Math.sin(t * 9.5 + .6) * .05; var l = suave(Math.sin(t * .95) * 1.7 + .4); ca.eje.rotation.x = l * .2 - .06; ca.eje.rotation.z = l * .1; ca.eje.rotation.y = Math.sin(t * .6) * .14 - .34; or.forEach(function (o, i) { o.rotation.x = (i ? -1 : 1) * -(.05 + .05 * Math.sin(t * 2.2 + i)); }); var p = t % 3.7; ojos.forEach(function (o) { o.scale.y = p < .16 ? Math.max(.1, Math.abs(p - .08) / .08) : 1; }); } };
  }
  // 4. alberca con señal de wifi
  function alberca() {
    var g = new T.Group(), o = [], i, x;
    for (x = -9; x <= -1.5; x += 1.5) o.push([x, 1.2]); talla(g, [[-9, -3], [-9, 1.16], [-5, 1.2], [-3.2, 1.15], [-1.72, 1.18], [-1.68, .9], [-1.74, -3]], 9, .1, B, -.6, .08); talla(g, [[-9, .86], [-9, 1.03], [-1.6, 1.03], [-1.6, .86]], 9.06, .03, O, -.6, .03);
    dos.forEach(function (l) { cuerda(g, [[-1.28, -1.4, l * .5], [-1.27, .6, l * .5], [-1.3, 1.9, l * .5], [-1.38, 2.42, l * .5], [-1.74, 2.7, l * .5], [-2.14, 2.5, l * .5], [-2.26, 2.0, l * .5], [-2.26, 1.1, l * .5]], [.11, .11], N, { s: 4 + l }); }); [.52, 1.06, 1.6].forEach(function (y, k) { cuerda(g, [[-1.28, y, -.5], [-1.26, y + .01, 0], [-1.28, y, .5]], [.085, .09, .085], B, { s: k + 2 }); });
    var geo = new T.PlaneGeometry(14, 11, 70, 50); geo.rotateX(-PI / 2); var ag = new T.Mesh(geo, new T.MeshLambertMaterial({ color: A, flatShading: true })); ag.position.set(5.25, .72, -1.2); ag.receiveShadow = true; g.add(ag); var po = geo.attributes.position;
    var pe = new T.Group(); pe.position.set(1.3, .95, .5); g.add(pe); var r = .58; for (i = 0; i < 6; i++) { var s = mete(pe, new T.SphereGeometry(r, 10, 24, i * PI / 3, PI / 3), pinta(i % 2 ? B : i === 2 ? N : O)); } [1, -1].forEach(function (l) { mete(pe, bola(.13), pinta(N), 0, l * (r - .045), 0).scale.y = .5; });
    var wi = new T.Group(); wi.position.set(1.3, 1.6, .5); g.add(wi); var ar = [.72, 1.2, 1.68].map(function (R, k) { var q = []; for (var j = 0; j <= 10; j++) { var a = (43 + 94 * j / 10) * PI / 180; q.push([Math.cos(a) * R, Math.sin(a) * R, 0]); } return cuerda(wi, q, [.12, .155, .165, .155, .12], O, { s: 8 + k }); });
    return { g: g, y: -.1, an: 2.5, al: 4.6, gy: -.5, libre: true, a: function (t, e) { function ola(x, z) { return Math.sin(x * 1.5 + t * 1.5) * .06 + Math.sin(z * 1.9 - t * 1.8 + x * .8) * .05 + Math.sin((x + z) * 3.1 + t * 2.3) * .018; } for (i = 0; i < po.count; i++) po.setY(i, ola(po.getX(i), po.getZ(i))); po.needsUpdate = true; pe.position.y = 1.0 + ola(-4.25, 1.7) * 1.4; pe.rotation.set(.5 + Math.sin(t * 1.1) * .14, t * .35, Math.sin(t * 1.4) * .16); wi.rotation.y = .5 + Math.sin(t * .7) * .1; ar.forEach(function (m, k) { var f = (Math.max(0, e - .35) % 3.4), v = rebota((f - k * .2) / .7) * (1 - suave((f - 2.9 - k * .08) / .3)); m.scale.setScalar(Math.max(.001, v)); }); } };
  }
  // 5. desayuno
  function plato() {
    var g = new T.Group(), q = new T.Group(), i; g.add(q); 
    mete(q, new T.LatheGeometry([[.001, 0], [1.3, 0], [1.72, .08], [2.42, .3], [2.5, .37], [2.44, .43], [1.72, .2], [1.45, .12], [.001, .12]].map(function (v) { return new T.Vector2(v[0], v[1]); }), 72), pinta(B, { side: T.DoubleSide }));
    for (i = 0; i < 24; i++) { var a = i / 24 * PI * 2, m = talla(q, i % 2 ? rueda(.075, i, 8, .08) : [[-.07, -.17], [.06, -.17], [.09, .15], [-.05, .17]], .05, .02, i % 2 ? O : A, 0, .04); m.rotation.set(-PI / 2 + .0, 0, 0); var h = new T.Group(); h.rotation.y = a; m.position.set(0, .345, 2.1); m.rotation.x = -PI / 2 - .3 + .6 * 0; h.add(m); q.add(h); }
    var an = []; for (i = 0; i < 40; i++) an.push([Math.cos(i / 40 * PI * 2) * 2.46, .4, Math.sin(i / 40 * PI * 2) * 2.46]); cuerda(q, an, [.055, .055], N, { cierra: true, n: 120, lados: 8 });
    function acuesta(o, x, y, z, r) { o.rotation.set(-PI / 2, 0, r || 0); o.position.set(x, y, z); return o; }
    var hc = [[-.62, .24, -.5, .98, 0], [-.52, .47, -.42, .95, 1], [-.66, .7, -.5, .92, 2]].map(function (v) { var h = new T.Group(); acuesta(talla(h, rueda(v[3], v[4] + 3, 22, .025), .25, .1, '#ffd394', 0, .12), 0, 0, 0); acuesta(talla(h, rueda(v[3] * .87, v[4] + 8, 20, .03), .07, .03, '#f08a1d', 0, .12), 0, .125, 0); h.position.set(v[0], v[1], v[2]); h.userData.y = v[1]; q.add(h); return h; });
    var mt = new T.Group(); acuesta(talla(mt, [[-.24, -.2], [.22, -.22], [.24, .2], [-.2, .22]], .2, .06, '#fff4cc', 0, .05), 0, 0, 0, .3); mt.position.set(-.66, .95, -.5); mt.userData.y = .95; q.add(mt); hc.push(mt);
    var hu = [[.72, .2, .42, 1, 4], [-.42, .2, 1.02, .82, 9]].map(function (v) { var h = new T.Group(), r = azar(v[4] + 20), p = []; for (var k = 0; k < 11; k++) { var a = k / 11 * PI * 2, d = v[3] * (.72 + r() * .3); p.push([Math.cos(a) * d * 1.05, Math.sin(a) * d]); } acuesta(talla(h, p, .13, .055, B, 0, .3), 0, 0, 0); var y = mete(h, bola(.33 * v[3] + .03, v[4]), pinta(O, { roughness: .45 }), -.04, .07, .02); y.scale.y = .62; h.position.set(v[0], v[1], v[2]); h.userData.y = v[1]; q.add(h); return h; });
    var to = [[1.02, .3, -.82, -.5], [.72, .3, -1.18, -.42]].map(function (v, k) { var h = new T.Group(), s = [], j; for (j = 0; j <= 12; j++) s.push([-.85 + j * .142, Math.sin(j * 1.25 + k) * .075 + .05]); for (j = 12; j >= 0; j--) s.push([-.85 + j * .142, Math.sin(j * 1.25 + k) * .075 - .05]); talla(h, s, .36, .035, '#d9481c', 0, .03); talla(h, s.map(function (p) { return [p[0], p[1] * 1.05 + .012]; }), .1, .02, '#ffd9ae', .03, .03); h.position.set(v[0], v[1], v[2]); h.rotation.y = v[3]; h.userData.y = v[1]; q.add(h); return h; });
    var todo = hc.concat(to, hu); return { g: g, y: -1.75, an: 2.72, al: 4.2, gy: .25, alza: .78, a: function (t, e) { todo.forEach(function (h, k) { var u = lim((e - .35 - k * .09) / .55); h.position.y = h.userData.y + (1 - u * u) * 2.6; h.visible = u > 0; h.scale.y = 1 - .28 * Math.sin(lim((u - .82) / .18) * PI) + (u >= 1 ? -.12 * Math.sin(lim((e - .9 - k * .09) / .3) * PI) : 0); }); } };
  }
  // 6. avión
  function avion() {
    var g = new T.Group(), a = new T.Group(), i; g.add(a);
    var c = document.createElement('canvas'); c.width = 2048; c.height = 1024; var x = c.getContext('2d'), r = azar(5); x.fillStyle = B; x.fillRect(0, 0, 2048, 1024);
    function pol(p, f) { x.fillStyle = f; x.beginPath(); p.forEach(function (q, k) { x[k ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = f; x.fill(); x.stroke(); }
    // la tela del fuselaje: a lo ancho va de cola a nariz y a lo alto da la vuelta completa
    [256, 768].forEach(function (cy, lado) { var s = lado ? -1 : 1; for (i = 0; i < 8; i++) { var X = 640 + i * 118, w = 26, h = 38, y = cy - s * 62; pol([[X - w + r() * 6, y - h + r() * 8], [X + w - r() * 6, y - h + r() * 8], [X + w - r() * 4, y + h - r() * 8], [X - w + r() * 6, y + h - r() * 6]], N); } pol([[1690, cy - s * 40], [1700, cy - s * 200], [1790, cy - s * 200], [1850, cy - s * 60], [1800, cy - s * 34]], N); pol([[0, cy + s * 92], [900, cy + s * 104], [1960, cy + s * 70], [1960, cy + s * 100], [900, cy + s * 142], [0, cy + s * 122]], A); });
    var tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    var L = 4.7, n = 90, R = 48, pos = [], uv = [], idx = [], pr = [[0, .05], [.04, .16], [.14, .27], [.3, .42], [.42, .5], [.62, .52], [.78, .5], [.88, .42], [.95, .28], [.985, .15], [1, .01]];
    function rad(u) { for (var k = 0; k < pr.length - 2 && u > pr[k + 1][0]; k++); var q = pr, m = function (j) { return q[Math.max(0, Math.min(q.length - 1, j))]; }, t = (u - q[k][0]) / (q[k + 1][0] - q[k][0]), s0 = (m(k + 1)[1] - m(k - 1)[1]) / ((m(k + 1)[0] - m(k - 1)[0]) || 1), s1 = (m(k + 2)[1] - m(k)[1]) / ((m(k + 2)[0] - m(k)[0]) || 1), h = q[k + 1][0] - q[k][0]; return Math.max(.005, (2 * t * t * t - 3 * t * t + 1) * q[k][1] + (t * t * t - 2 * t * t + t) * h * s0 + (-2 * t * t * t + 3 * t * t) * q[k + 1][1] + (t * t * t - t * t) * h * s1); }
    for (i = 0; i <= n; i++) { var u = i / n; u = u < .8 ? u : .8 + (1 - Math.pow(1 - (u - .8) / .2, 1.8)) * .2; for (var j = 0; j <= R; j++) { var an = j / R * PI * 2, k = rad(u); pos.push((u - .5) * L, Math.cos(an) * k + .26 * Math.pow(1 - lim(u / .32), 2) - .05 * lim((u - .8) / .2), Math.sin(an) * k); uv.push(u, 1 - j / R); } }
    for (i = 0; i < n; i++) for (j = 0; j < R; j++) { var q = i * (R + 1) + j; idx.push(q, q + 1, q + R + 1, q + 1, q + R + 2, q + R + 1); }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); mete(a, geo, new T.MeshLambertMaterial({ map: tx, side: T.DoubleSide }));
    function ala(p, f, col, y, l, d) { var o = talla(a, p.map(function (v) { return [v[0], v[1]]; }), f, f * .42, col, 0, .09); o.rotation.x = l * PI / 2 - l * d; o.position.set(0, y, l * .12); if (l < 0) o.scale.y = 1; return o; }
    dos.forEach(function (l) { ala([[.72, 0], [-.42, 2.36], [-.62, 2.5], [-.92, 2.46], [-.96, 2.3], [-.42, 0]], .15, N, -.16, l, .1); ala([[-1.72, 0], [-2.2, .92], [-2.5, .94], [-2.52, .82], [-2.24, 0]], .11, N, .3, l, .08); cuerda(a, [[-.42, -.36, l * 1.02], [.12, -.37, l * 1.02], [.42, -.37, l * 1.02]], [.13, .17, .155], O, { lados: 20 }); mete(a, new T.CylinderGeometry(.11, .11, .1, 20), pinta(N), .55, -.37, l * 1.02).rotation.z = PI / 2; });
    talla(a, [[-1.3, .3], [-2.12, 1.52], [-2.3, 1.6], [-2.62, 1.56], [-2.66, 1.44], [-2.3, .34]], .2, .08, O, 0, .1); dos.forEach(function (l) { sol(a, -2.2, 1.12, l * .105, .2, .035, B, l); });
    var es = cuerda(g, [[-7.5, -.9, 1.6], [-5.6, .1, 1.1], [-4.1, 1.2, .5], [-3.2, 2.5, 0], [-3.35, 3.5, -.3], [-3.95, 3.7, -.4], [-4.35, 3.1, -.3], [-4.0, 2.4, 0], [-3.2, 2.1, .2], [-2.2, 2.2, .1]], [.2, .19, .18, .17, .16, .15, .14, .13, .1, .05], C, { n: 150, s: 6 });
    return { g: g, y: .25, x: .55, an: 3.2, al: 4.4, gy: -.5, vuela: true, a: function (t, e) { var k = sale3((e - .05) / 1.7); a.position.set(.3 - 6 * (1 - k), 2.6 - 1.4 * (1 - k) + Math.sin(t * 1.25) * .09, 0); a.rotation.set(.42 + Math.sin(t * .9) * .09, 0, .2 + Math.sin(t * 1.25 + .7) * .03); es.position.set(-6 * (1 - k), Math.sin(t * 1.25 - .4) * .05 - 1.4 * (1 - k), 0); } };
  }

  // 7. tarjeta y monedas (formas de pago)
  function pago() {
    var g = new T.Group(), c = new T.Group(), i, j; c.position.set(-.5, 1.72, -.62); c.rotation.set(-.2, 0, .1); g.add(c);
    talla(c, [[-2.16, -1.36], [2.15, -1.38], [2.17, 1.35], [-2.17, 1.37]], .24, .09, N, 0, .3); talla(c, [[-2.1, .5], [2.1, .47], [2.1, .92], [-2.1, .95]], .27, .02, A, 0, .04);
    talla(c, [[-1.72, -.36], [-1.0, -.37], [-.99, .2], [-1.71, .21]], .36, .06, O, 0, .1); cuerda(c, [[-1.68, -.08, .2], [-1.36, -.075, .21], [-1.03, -.08, .2]], [.022, .022], N, { lados: 8 }); cuerda(c, [[-1.36, .16, .2], [-1.355, -.08, .21], [-1.36, -.32, .2]], [.022, .022], N, { lados: 8, s: 3 });
    for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) mete(c, bola(.066, i + j), pinta(B), -1.66 + i * .66 + j * .165, -.86, .12).scale.z = .6; sol(c, 1.42, -.5, .13, .46, .066, O, 1);
    var mo = [[1.62, .13, .95, .8, 0], [1.68, .39, .9, .79, 1], [1.58, .65, .98, .8, 2], [1.66, .91, .92, .78, 3], [-.1, .13, 1.28, .74, 4]].map(function (v) { var m = new T.Group(), d = new T.Group(); d.rotation.x = -PI / 2; m.add(d); talla(d, rueda(v[3], v[4] + 3, 28, .01), .25, .08, O, 0, .1); talla(d, rueda(v[3] * .76, v[4] + 9, 26, .012), .27, .02, '#ffc15e', 0, .08); sol(d, 0, 0, .13, v[3] * .45, .055, N, 1); m.position.set(v[0], v[1], v[2]); m.rotation.y = v[4] * 1.1 + .4; m.userData.y = v[1]; g.add(m); return m; });
    return { g: g, y: -.62, an: 3.05, al: 4.35, gy: -.3, a: function (t, e) { c.rotation.z = .1 + Math.sin(t * 1.1) * .018; mo.forEach(function (m, k) { var u = lim((e - .5 - k * .16) / .5); m.position.y = m.userData.y + (1 - u * u) * 3.4; m.visible = u > 0; m.scale.y = 1 - (u >= 1 ? .22 * Math.sin(lim((e - 1 - k * .16) / .26) * PI) : 0); }); } };
  }
  // 8. calendario: la fecha elegida brinca a otro día
  function calendario() {
    var g = new T.Group(), c = new T.Group(), i, j, X = function (q) { return -1.44 + q * .72; }, Y = function (q) { return 2.42 - q * .64; }; c.rotation.x = -.1; g.add(c);
    talla(c, [[-2.05, 0], [2.06, .02], [2.02, 3.9], [-2.03, 3.92]], .62, .14, B, 0, .24); talla(c, [[-2.1, 2.92], [2.11, 2.9], [2.08, 4.0], [-2.09, 4.02]], .76, .16, N, 0, .26);
    dos.forEach(function (l) { talla(c, rueda(.17, 5 + l, 12, .02), .8, .03, B, 0, .05).position.set(l * 1.02, 3.48, 0); cuerda(c, [[l * 1.02, 3.48, .4], [l * 1.02, 3.95, .56], [l * 1.03, 4.38, .26], [l * 1.03, 4.4, -.2], [l * 1.02, 3.95, -.5]], [.095, .1, .1, .1, .095], O, { s: 4 + l }); });
    for (j = 0; j < 4; j++) for (i = 0; i < 5; i++) { if (j === 3 && i > 2) continue; var h = talla(c, [[-.2, -.19], [.21, -.2], [.2, .2], [-.21, .19]], .12, .04, (i + j * 5) % 7 > 4 ? A : C, .33, .07); h.position.set(X(i), Y(j), .33); }
    var m = new T.Group(); talla(m, [[-.33, -.32], [.32, -.33], [.33, .32], [-.32, .33]], .26, .09, O, 0, .1); sol(m, 0, 0, .15, .2, .036, B, 1); c.add(m); var P_ = [[1, 1], [3, 2], [0, 3], [4, 0]];
    return { g: g, y: -.3, an: 2.55, al: 4.75, gy: -.5, a: function (t, e) { var q = Math.max(0, e - 1.1) / 2.1, k = Math.floor(q) % 4, u = suave((q % 1 - .52) / .4), a = P_[k], b = P_[(k + 1) % 4], s = Math.sin(u * PI); m.position.set(mez(X(a[0]), X(b[0]), u), mez(Y(a[1]), Y(b[1]), u) + s * .5, .44 + s * 1.15); m.rotation.set(-s * .5, u * PI * 2, 0); m.scale.setScalar(1 + s * .16); c.rotation.z = Math.sin(t * .8) * .012; } };
  }
  // 9. factura: el sello baja y deja el sol del hotel
  function factura() {
    var g = new T.Group(), h = new T.Group(), i; h.rotation.x = -PI / 2; g.add(h); var p = [[-1.62, 2.25], [-1.64, -2.02]]; for (i = 0; i <= 8; i++) p.push([-1.62 + i * .405, i % 2 ? -2.28 : -2.02]); p.push([1.63, 2.23]);
    talla(h, p, .16, .05, B, .08, .07); sol(h, -1.02, 1.62, .17, .32, .05, O, 1); talla(h, [[-.42, 1.7], [1.18, 1.68], [1.19, 1.9], [-.41, 1.92]], .06, .02, N, .18, .06); talla(h, [[-.42, 1.36], [.62, 1.35], [.63, 1.5], [-.41, 1.51]], .05, .02, C, .18, .05);
    [[.86, 1.0], [.5, .62], [.84, .24]].forEach(function (v, k) { cuerda(h, [[-1.3, v[1], .18], [-.7, v[1] + .012, .18], [v[0] - .78, v[1], .18]], [.06, .066, .06], A, { aplasta: .6, s: k + 2, lados: 8 }); cuerda(h, [[.72, v[1], .18], [1.24, v[1] + .01, .18]], [.06, .06], N, { aplasta: .6, s: k + 6, lados: 8 }); });
    cuerda(h, [[-1.32, -.12, .17], [0, -.105, .17], [1.3, -.12, .17]], [.026, .03, .026], N, { lados: 8 }); talla(h, [[-1.32, -.66], [-.36, -.67], [-.35, -.4], [-1.31, -.39]], .07, .025, N, .18, .06);
    var hu = new T.Group(); hu.position.set(.72, -1.1, .17); h.add(hu); cuerda(hu, rueda(.62, 4, 22, .012).map(function (q) { return [q[0], q[1], 0]; }), [.05, .05], A, { cierra: true, aplasta: .5, n: 70, lados: 8 }); sol(hu, 0, 0, 0, .4, .062, A, 1);
    var s = new T.Group(); g.add(s); mete(s, new T.LatheGeometry([[.001, 0], [.74, 0], [.76, .06], [.76, .3], [.7, .38], [.3, .5], [.2, .72], [.2, 1.02], [.32, 1.2], [.001, 1.2]].map(function (v) { return new T.Vector2(v[0], v[1]); }), 48), pinta(N)); mete(s, bola(.44, 7), pinta(A), 0, 1.5, 0);
    return { g: g, y: -2.0, an: 2.85, al: 5.1, gy: .3, alza: .84, x: -.12, a: function (t, e) { var f = Math.max(0, e - .7) % 4.6, b = f < .55 ? Math.pow(f / .55, 2.4) : f < .85 ? 1 : 1 - suave((f - .85) / .7), gl = f > .55 && f < .72 ? Math.sin((f - .55) / .17 * PI) : 0; s.position.set(mez(1.5, .72, b), .2 + (1 - b) * 1.1, mez(-.3, 1.1, b)); s.rotation.z = -(1 - b) * .3; s.scale.set(1 + gl * .05, 1 - gl * .12, 1 + gl * .05); hu.visible = e > 1.25; hu.scale.setScalar(e > 1.25 ? 1 : .001); } };
  }
  // 10. la calle de noche: el hotel con las luces prendidas
  function noche() {
    var g = new T.Group(), i, M = '#fff3d0', luz = []; function foco(o) { luz.push(o); return o; } var br = function () { return new T.MeshLambertMaterial({ color: '#ffb74a', emissive: '#ff9d2e', emissiveIntensity: .75 }); };
    talla(g, [[-3.0, -.02], [3.0, 0], [3.02, .2], [-3.01, .19]], 2.5, .05, C, .3, .06); talla(g, [[-2.3, .18], [2.3, .17], [2.31, 2.72], [-2.3, 2.74]], 1.15, .06, A, -.2, .06);
    talla(g, [[-2.46, 2.62], [2.46, 2.6], [2.5, 2.86], [-2.49, 2.88]], 1.4, .06, B, -.2, .07); talla(g, [[-2.36, 2.84], [2.37, 2.82], [2.36, 3.1], [-2.35, 3.12]], 1.2, .05, A, -.2, .06);
    [-2.12, 0, 2.12].forEach(function (x) { talla(g, [[x - .15, .2], [x + .15, .19], [x + .14, 2.6], [x - .14, 2.61]], .22, .05, B, .42, .05); });
    [-1.06, 1.06].forEach(function (x, k) { var ar = [[x - .5, .2], [x + .5, .19]], a; for (a = 0; a <= 8; a++) ar.push([x + Math.cos(a / 8 * PI) * .5, 1.55 + Math.sin(a / 8 * PI) * .5]); talla(g, ar.map(function (q) { return [x + (q[0] - x) * 1.26, .2 + (q[1] - .2) * 1.1]; }), .16, .04, B, .4, .05); foco(mete(g, grosor(forma(ar, .04), .2, .03), br(), 0, 0, .42)); cuerda(g, [[x, .24, .54], [x + .004, 1.0, .545], [x, 2.0, .54]], [.03, .03], N, { lados: 8, s: k + 2 }); cuerda(g, [[x - .46, 1.5, .54], [x, 1.505, .545], [x + .46, 1.5, .54]], [.03, .03], N, { lados: 8, s: k + 5 }); });
    var le = new T.Group(); le.position.set(0, 3.62, .1); talla(le, rueda(.5, 3, 22, .012), .2, .07, B, 0, .1); sol(le, 0, 0, .11, .33, .052, O, 1); g.add(le);
    var fa = new T.Group(); fa.position.set(-2.62, .18, 1.15); g.add(fa); cuerda(fa, [[0, 0, 0], [.012, 1.3, 0], [0, 2.5, 0]], [.1, .066, .06], B, { s: 8 }); mete(fa, new T.LatheGeometry([[.001, 0], [.22, 0], [.24, .06], [.12, .16], [.001, .16]].map(function (v) { return new T.Vector2(v[0], v[1]); }), 24), pinta(B)); foco(mete(fa, bola(.27, 5), br(), 0, 2.72, 0)); mete(fa, new T.ConeGeometry(.34, .24, 20), pinta(B), 0, 3.02, 0);
    var lu = new T.Group(), cr = [], a; for (i = 0; i <= 20; i++) { a = (66 + i * 11.4) * PI / 180; cr.push([Math.cos(a) * .78, Math.sin(a) * .78]); } for (i = 0; i < 16; i++) { a = (262 - i * 10.93) * PI / 180; cr.push([.38 + Math.cos(a) * .66, Math.sin(a) * .66]); } talla(lu, cr, .3, .09, M, 0, .08); lu.position.set(1.95, 4.55, -.4); g.add(lu);
    var es = [[-1.9, 4.35, .12], [-.95, 5.0, .085], [.75, 4.75, .1], [-2.75, 4.9, .075], [1.25, 5.35, .07]].map(function (v, k) { var p = [], j; for (j = 0; j < 8; j++) { var c = j / 8 * PI * 2, r = j % 2 ? v[2] * .75 : v[2] * 2; p.push([Math.cos(c) * r, Math.sin(c) * r]); } var o = talla(g, p, .1, .035, k % 2 ? O : B, -.4, .02); o.position.set(v[0], v[1], -.4); return o; });
    return { g: g, y: -.3, x: .1, an: 3.15, al: 5.75, gy: -.4, a: function (t, e) { luz.forEach(function (o, k) { var u = e - .75 - k * .38, z = u < 0 ? 0 : u < .34 ? (Math.sin(u * 44) > 0 ? .9 : .15) : 1; o.material.emissiveIntensity = z * .75; o.material.color.set(z > .5 ? '#ffb74a' : '#2b5f8f'); }); lu.rotation.z = -.5 + Math.sin(t * .7) * .08; lu.position.y = 4.55 + Math.sin(t * .9) * .06; es.forEach(function (o, k) { o.scale.setScalar(rebota((e - .5 - k * .12) / .8) * (1 + Math.sin(t * 2.1 + k * 1.7) * .16) + .001); o.rotation.z = Math.sin(t * .8 + k) * .2; }); } };
  }

  function iniciar(cv) {
    T = window.THREE; if (!T) return false; lienzo = cv;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    ren.shadowMap.enabled = true; ren.toneMapping = T.NoToneMapping; esc = new T.Scene(); cam = new T.PerspectiveCamera(22, 1, 1, 80); veta = hazVeta();
    esc.add(new T.HemisphereLight('#ffffff', '#d6e6f2', 1.75)); var s = new T.DirectionalLight('#fff6e6', 2.1); s.position.set(5, 9, 8); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.radius = 5; s.shadow.bias = -.0005; s.shadow.normalBias = .03; var c = s.shadow.camera; c.left = -6; c.right = 6; c.bottom = -5; c.top = 7; c.far = 30; esc.add(s);
    giro = new T.Group(); esc.add(giro); piso = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: '#00274d', opacity: .2 })); piso.rotation.x = -PI / 2; piso.receiveShadow = true; esc.add(piso);
    piezas = [despertador, carro, perro, alberca, plato, avion, pago, calendario, factura, noche].map(function (f) { var p = null; return { da: function () { if (!p) { p = f(); giro.add(p.g); } return p; } }; }); te = 0;
    (function sigue_(i) { if (i < piezas.length) setTimeout(function () { piezas[i].da().g.visible = i === act; if (i === piezas.length - 1) ren.compile(esc, cam); sigue_(i + 1); }, 160); })(0); return true;
  }
  function ir(n, t) { if (n === act && t == null) return; act = n; te = t || 0; }
  var vira = 0, mal = 0, van = 0, tope = 1.75;
  function dibuja(dt, mx, my) {
    if (!ren) return; var w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    if (w !== W || h !== H) { W = w; H = h; ren.setPixelRatio(Math.min(devicePixelRatio || 1, tope)); ren.setSize(w, h, false); }
    if (dt > 0 && te > .6 && tope > 1) { mal += dt; if (++van === 45) { if (mal / 45 > .034) { tope = 1; W = 0; } mal = van = 0; } } // si el equipo va lento, baja la resolución
    reloj += dt; te += dt; var p = piezas[act].da(), e = te; giro.children.forEach(function (g) { g.visible = g === p.g; });
    var k = p.libre || p.vuela || act === 1 ? 1 : rebota((e - .05) / 1.1); p.g.scale.setScalar(Math.max(.001, k)); p.a(reloj, e); piso.visible = !p.libre; piso.material.opacity = p.vuela ? .1 : .2;
    p.g.rotation.y = (p.gy || -.38) + (p.libre || p.vuela || act === 1 ? 0 : (1 - suave(e / 1.1)) * 1.6); vira += (mx - vira) * (1 - Math.exp(-5 * dt)); giro.rotation.y = vira * .3 + Math.sin(reloj * .5) * (p.libre ? .05 : .13); giro.position.x = p.x || 0;
    var asp = w / h, tv = Math.tan(cam.fov * PI / 360), alto = p.al, d = Math.max(p.an / (tv * asp), (alto / 2 + .35) / tv), al = (p.alza || .17) - my * .07, cy = alto / 2 + (p.y || 0);
    cam.aspect = asp; cam.position.set(0, Math.sin(al) * d + cy, Math.cos(al) * d); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix(); ren.render(esc, cam);
  }
  return { iniciar: iniciar, ir: ir, dibuja: dibuja };
})();
