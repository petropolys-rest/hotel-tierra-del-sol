/* Apertura: las letras llegan volando como vidrio blanco, se arman, el sol cae en su lugar y de ahí salen dos ondas:
   una pinta el logo y la otra lo vuelve alberca.
   Apertura.iniciar(canvas, {letras, sol, lugar}) y Apertura.pon(t) con el tiempo en segundos. */
window.Apertura = (function () {
  var T, ren, esc, cam, todo, piezas = [], sol, estela, luz, piso, u, W = 0, H = 0, sitio, lienzo, U = 100, PI = Math.PI;
  var DURA = 4.35, PINTA = 2.02, AGUA = 3.12, SX = 372 - 272.5, SY = -(205 - 147.5);
  var lim = function (v) { return Math.max(0, Math.min(1, v)); }, suave = function (t) { t = lim(t); return t * t * (3 - 2 * t); }, fuera = function (t, n) { return 1 - Math.pow(1 - lim(t), n || 4); }, mez = function (a, b, t) { return a + (b - a) * t; };
  function dobla(t) { t = lim(t); return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }

  // ---------- del trazo del logo a piezas: cada contorno, con sus huecos
  function contornos(d) {
    var n = d.match(/[MCZ]|-?\d+\.?\d*/g), i = 0, o = [], p, x = 0, y = 0, c = '';
    while (i < n.length) { if (/[MCZ]/.test(n[i])) c = n[i++]; if (c === 'Z') continue; if (c === 'M') { x = +n[i++]; y = +n[i++]; p = [[x, y]]; o.push(p); c = 'C'; } else { var v = n.slice(i, i + 6).map(Number); i += 6; for (var k = 1; k <= 4; k++) { var t = k / 4, s = 1 - t; p.push([s * s * s * x + 3 * s * s * t * v[0] + 3 * s * t * t * v[2] + t * t * t * v[4], s * s * s * y + 3 * s * s * t * v[1] + 3 * s * t * t * v[3] + t * t * t * v[5]]); } x = v[4]; y = v[5]; } }
    return o.map(function (q) { var r = [q[0]]; q.forEach(function (a) { var b = r[r.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > .55) r.push(a); }); if (Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) < .55) r.pop(); return r; });
  }
  function dentro(p, q) { for (var i = 0, j = q.length - 1, s = false; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) s = !s; return s; }
  function figuras(d) { // regla par-impar: un contorno dentro de otro es un hueco
    var l = contornos(d), fig = []; l.forEach(function (c, i) { var papas = l.filter(function (q, j) { return j !== i && dentro(c[0], q); }); if (papas.length % 2 === 0) fig.push({ c: c, h: [] }); else c.papa = papas; });
    l.forEach(function (c) { if (c.papa) { var f = fig.filter(function (g) { return c.papa.indexOf(g.c) >= 0; }).sort(function (a, b) { return a.c.length - b.c.length; })[0]; if (f) f.h.push(c); } }); return fig;
  }
  function separa(c, d) { var r = [c[0]]; c.forEach(function (a) { var b = r[r.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > d) r.push(a); }); return r; }
  function cara(g, alto) { for (var p = g.attributes.position, i = 0, a = 0; i < p.count; i += 3) if (p.getZ(i) > alto + .03 && p.getZ(i + 1) > alto + .03 && p.getZ(i + 2) > alto + .03) a += Math.abs((p.getX(i + 1) - p.getX(i)) * (p.getY(i + 2) - p.getY(i)) - (p.getX(i + 2) - p.getX(i)) * (p.getY(i + 1) - p.getY(i))) / 2; return a; }
  function pieza(f, mat, alto) {
    var v = function (p) { return new T.Vector2((p[0] - 272.5) / U, -(p[1] - 147.5) / U); }, xs = f.c.map(function (p) { return p[0]; }), ys = f.c.map(function (p) { return p[1]; }), cx = ((Math.min.apply(0, xs) + Math.max.apply(0, xs)) / 2 - 272.5) / U, cy = -((Math.min.apply(0, ys) + Math.max.apply(0, ys)) / 2 - 147.5) / U;
    // la cara de enfrente mide siempre menos que la letra; si sale más grande es que se rellenó un hueco (le pasaba a la E): se vuelve a armar sin los puntos casi encimados
    var g, n = f.c.length, real = Math.abs(f.c.reduce(function (a, p, i) { var q = f.c[(i + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2 / U / U;
    for (var k = 0; k < 8; k++) {
      var c = k ? separa(f.c, .5 + k * .2) : f.c, s = new T.Shape(c.map(v)); f.h.forEach(function (h) { s.holes.push(new T.Path(h.map(v))); });
      if (g) g.dispose(); g = new T.ExtrudeGeometry(s, { depth: alto, bevelEnabled: true, bevelSize: .022, bevelThickness: .035, bevelOffset: -.022, bevelSegments: 4, curveSegments: 1 }); if (cara(g, alto) < real) break;
    }
    g = T.toCreasedNormals(g, .7); g.setAttribute('lugar', new T.Float32BufferAttribute(g.attributes.position.array.slice(), 3)); g.translate(-cx, -cy, 0);
    var m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData = { x: cx, y: cy }; m.position.set(cx, cy, 0); todo.add(m); return m;
  }
  // vidrio blanco con cantos de color; la onda que sale del sol lo pinta y la segunda lo deja listo para el agua
  function vidrio(esSol) {
    var m = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .2, metalness: 0, clearcoat: 1, clearcoatRoughness: .06, iridescence: .55, iridescenceIOR: 1.35 });
    m.onBeforeCompile = function (s) {
      s.uniforms.uP = u.pinta; s.uniforms.uA = u.agua; s.uniforms.uS = { value: new T.Vector2(SX / U, SY / U) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 lugar;varying vec3 vL;varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=lugar;vNo=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vNo;uniform float uP,uA;uniform vec2 uS;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat rr=distance(vL.xy,uS);float canto=1.-smoothstep(.25,.75,abs(normalize(vNo).z));float yy=clamp((vL.y+1.35)/2.7,0.,1.);\n' +
        (esSol ? 'vec3 tinta=mix(vec3(1.,.23,.008),vec3(1.,.36,.018),yy);vec3 lado=vec3(1.,.22,.0);' : 'vec3 tinta=mix(vec3(.0,.245,.625),vec3(.0,.058,.195),yy);vec3 lado=mix(vec3(.0,.42,.86),vec3(.0,.13,.47),yy);') +
        'vec3 crudo=mix(vec3(.60,.67,.80),lado,canto*.95);float f1=smoothstep(0.,.42,uP-rr);float f2=smoothstep(0.,.3,uA-rr);vec3 fin=mix(tinta,tinta*.55,canto);diffuseColor.rgb=mix(crudo,fin,f1);diffuseColor.rgb=mix(diffuseColor.rgb,' + (esSol ? 'vec3(1.,.39,.02)' : 'vec3(.96,.985,1.)') + ',f2);float filo=(1.-smoothstep(0.,.3,abs(uP-.12-rr)))*step(.001,uP);')
        .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\nvec3 panza=vec3(sin(vL.x*1.35+.4)*.15+vL.x*.05,cos(vL.x*.8)*.05-(vL.y-uS.y)*.14,0.);normal=normalize(normal+panza);\n#ifdef USE_CLEARCOAT\nclearcoatNormal=normalize(clearcoatNormal+panza*1.25);\n#endif')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.62,.22)*filo*.75+(' + (esSol ? 'vec3(.55,.2,.01)' : 'vec3(.5,.52,.55)') + ')*f2;');
    }; m.customProgramCacheKey = function () { return esSol ? 'sol' : 'letra'; }; return m;
  }
  function estudio() { // cuarto blanco con luces largas: de aquí salen los reflejos
    var s = new T.Scene(), c = new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: '#b9c6da', side: T.BackSide })); s.add(c);
    [['#ffffff', 9, 1.5, 0, 7, 5, 9], ['#ffffff', 2, 9, -8, 1, 3, 6], ['#ffb04a', 1.1, 8, 7.5, 0, 4, 7], ['#7cc9ff', 1.2, 8, -4, -5, 8, 4], ['#ffffff', 7, 1.0, 3, -7, 4, 5], ['#ffd9a0', 6, .8, -3, 5, 8.5, 6]].forEach(function (q) { var m = new T.MeshBasicMaterial({ color: q[0] }); m.color.multiplyScalar(q[6]); var l = new T.Mesh(new T.BoxGeometry(q[1], q[2], .1), m); l.position.set(q[3], q[4], q[5]); l.lookAt(0, 0, 0); s.add(l); });
    var pm = new T.PMREMGenerator(ren), t = pm.fromScene(s, .012).texture; pm.dispose(); return t;
  }
  function iniciar(cv, d) {
    T = window.THREE; lienzo = cv; sitio = d.lugar; try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    ren.toneMapping = T.NoToneMapping; ren.shadowMap.enabled = true; esc = new T.Scene(); cam = new T.PerspectiveCamera(28, 1, .1, 80); todo = new T.Group(); esc.add(todo); u = { pinta: { value: 0 }, agua: { value: 0 } };
    esc.environment = estudio(); esc.environmentIntensity = .95; esc.add(new T.HemisphereLight('#ffffff', '#cfdaf0', .62)); luz = new T.DirectionalLight('#ffffff', 1.25); luz.position.set(-3.4, 5.2, 7.5); luz.castShadow = true; luz.shadow.mapSize.set(2048, 2048); luz.shadow.radius = 7; luz.shadow.bias = -.0004; luz.shadow.normalBias = .02; var c = luz.shadow.camera; c.left = -6; c.right = 6; c.top = 5; c.bottom = -5; c.near = .5; c.far = 24; todo.add(luz, luz.target);
    piso = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: '#3b5a96', opacity: .3 })); piso.receiveShadow = true; todo.add(piso);
    var mL = vidrio(false), mS = vidrio(true), orden = figuras(d.letras).map(function (f) { return pieza(f, mL, .3); }).sort(function (a, b) { return a.userData.x - b.userData.x; });
    orden.forEach(function (m, i) { var q = m.userData, r = (i * 137.5) * PI / 180, l = i % 2 ? 1 : -1; q.t0 = .02 + i * .052; q.d = 1.0; q.de = [q.x * .3 + Math.cos(r) * 4.6, Math.sin(r) * 2.9 - 1.6, 4.2 + (i % 3) * .75]; q.gi = [l * (1.5 + (i % 4) * .5), -l * (1.9 + (i % 3) * .6), l * 1.3]; piezas.push(m); });
    var fs = figuras(d.sol); sol = pieza(fs[0], mS, .3); var g = sol.userData; g.t0 = .78; g.d = 1.02;
    // el camino del sol: entra por abajo, da la vuelta y cae en su lugar
    g.via = new T.CatmullRomCurve3([[-8.5, -2.6, 1.2], [-4.2, -3.1, 2.6], [.6, -2.6, 3.6], [3.7, -.6, 3.4], [2.9, 1.6, 2.4], [g.x, g.y, 0]].map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), false, 'centripetal');
    estela = new T.Mesh(new T.TubeGeometry(g.via, 120, .034, 8), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying float v;void main(){v=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform float h,a;void main(){float k=smoothstep(h-.42,h,v)*step(v,h)*a;gl_FragColor=vec4(mix(vec3(1.,.72,.3),vec3(1.,.96,.86),k),k*k*.95);}' })); todo.add(estela); return true;
  }
  function mide() { var w = lienzo.clientWidth, h = lienzo.clientHeight; if (w !== W || h !== H) { W = w; H = h; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.setSize(w, h, false); } }
  function pon(t) {
    mide(); var s = sitio(), tg = Math.tan(cam.fov * PI / 360), Z = H * (545 / U) / (2 * tg * s.l), z = lim((t - .15) / 1.9);
    // la cámara: muy cerca y de lado; luego se endereza hasta calcar el logo de la alberca
    var k = dobla((t - 1.02) / 1.35), der = 1 - k, flota = t * .1, chico = W < 760 ? .62 : 1; cam.aspect = W / H; cam.setViewOffset(W, H, 0, (H / 2 - s.y), W, H); cam.position.set(0, 0, .3 + Z * mez(.62 * (W < 760 ? .8 : 1), 1, k)); cam.updateProjectionMatrix();
    todo.rotation.set((-1.02 + flota * .5) * der, (-.34 + flota) * der, (.42 - flota * .7) * der); todo.position.set((-.25 + flota * 1.2) * der * chico, (-.62 + flota * .4) * der, 0);
    var hunde = suave((t - AGUA) / .75), golpe = Math.exp(-Math.pow((t - 1.8) / .1, 2)); todo.scale.set(1, 1, 1 - hunde * .985); todo.position.z = .3 * hunde * 0 - golpe * .12; piso.material.opacity = .3 * (1 - hunde) * lim(t * 3); cam.position.z += -.3 * hunde * 0;
    piezas.forEach(function (m) { var q = m.userData, a = fuera((t - q.t0) / q.d, 3.6), b = 1 - a, g = fuera((t - q.t0) / (q.d * 1.12), 3); m.position.set(q.x + q.de[0] * b, q.y + q.de[1] * b, q.de[2] * b + Math.sin(lim((t - q.t0) / q.d) * PI) * .5); m.rotation.set(q.gi[0] * (1 - g), q.gi[1] * (1 - g), q.gi[2] * (1 - g)); m.visible = t > q.t0; });
    var q = sol.userData, a = lim((t - q.t0) / q.d), e = 1 - Math.pow(1 - a, 2.1), p = q.via.getPointAt(e); sol.position.copy(p); sol.visible = t > q.t0; var g = fuera((t - q.t0) / (q.d * 1.75), 2.6); sol.rotation.set((1 - e) * 1.1, (1 - e) * -.9, (1 - g) * PI * 4.4); estela.material.uniforms.h.value = e; estela.material.uniforms.a.value = 1 - lim((t - q.t0 - q.d * .8) / .5);
    u.pinta.value = t < PINTA ? 0 : .05 + Math.pow((t - PINTA) / .8, 1.25) * 4.9; u.agua.value = t < AGUA ? 0 : .02 + Math.pow((t - AGUA) / .85, 1.35) * 5.4;
    if (esc.environmentRotation) esc.environmentRotation.set(.25 + Math.sin(t * .9) * .25, -1.5 + t * 1.05, .2);
    lienzo.style.opacity = 1 - lim((t - AGUA - .62) / .42); ren.render(esc, cam); return { x: s.x + SX * s.l / 545, y: s.y - SY * s.l / 545, r: u.agua.value * U * s.l / 545 };
  }
  function cierra() { if (!ren) return; esc.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); ren = null; }
  return { iniciar: iniciar, pon: pon, cierra: cierra, dura: DURA, agua: AGUA };
})();
