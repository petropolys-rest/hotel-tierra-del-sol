/* Movimiento y reserva de la version 3. Un solo ciclo de animación mueve todo. */
(function () {
  var raiz = document.documentElement, $ = function (i) { return document.getElementById(i); };
  var todos = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lim = function (v, a, b) { return Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, v)); };
  var mez = function (a, b, t) { return a + (b - a) * t; };
  var suave = function (t) { t = lim(t); return t * t * (3 - 2 * t); };
  var sigue = function (a, b, k, dt) { return quieto ? b : mez(a, b, 1 - Math.exp(-k * dt)); }; // acercarse con suavidad, igual a 60 que a 144 Hz

  // ---------- desplazamiento fluido
  var lenis = null;
  if (!quieto && window.Lenis) lenis = new Lenis({ lerp: .095, wheelMultiplier: 1, smoothWheel: true });
  function irA(y, dur, calma) { // calma: arranca y termina despacio
    if (!lenis) { scrollTo({ top: y, behavior: 'auto' }); return; }
    dur = dur || 1.5; pasos.meta = y; pasos.fin = performance.now() + dur * 1000; raiz.classList.add('viaja');
    lenis.scrollTo(y, { duration: dur, force: true, easing: function (t) { return typeof calma === 'function' ? calma(t) : calma ? .5 - Math.cos(Math.PI * t) / 2 : 1 - Math.pow(1 - t, dur === 1.5 ? 4 : 2.3); }, onComplete: function () { pasos.meta = null; pasos.fin = 0; raiz.classList.remove('viaja'); } });
  }

  // ---------- un giro de rueda = un paso (puntos de la calle); de las habitaciones en adelante se baja normal
  var pasos = { meta: null, fin: 0, libre: 0, ult: 0, tam: 0, dir: 0, S: [] };
  function donde() { if (pasos.meta != null && performance.now() > pasos.fin + 300) { pasos.meta = null; raiz.classList.remove('viaja'); } return pasos.meta != null ? pasos.meta : scrollY; }
  // en celular la calle se recorre con una sola deslizada: primero se abre la espiral y luego el sol pasa por cada punto
  var tacto = matchMedia('(hover:none) and (pointer:coarse)').matches;
  function paseo(t) { return t < .27 ? .4 * suave(t / .27) : .4 + .6 * (t - .27) / .73; }
  function paso(dir, t) { // devuelve true si aquí se avanza por pasos
    var S = pasos.S, y = donde(), n = S.length - 1, i, k = -1; if (!n) return false;
    if (dir > 0) { if (y < S[0] - vh * .55 || y > S[n] - 5) return false; for (i = 0; i <= n; i++) if (S[i] > y + 5) { k = i; break; } }
    else { if (y < S[0] + 5 || y > S[n] + 5) return false; for (i = n; i >= 0; i--) if (S[i] < y - 5) { k = i; break; } }
    if (k < 0) return false;
    t = t || performance.now(); if (t >= pasos.libre) { var abre = k === 1 && dir > 0 || k === 0 && dir < 0, viaje = tacto && k === 1 && dir > 0 && y <= S[0] + 5, d = viaje ? 5.2 : abre ? 1.6 : 1.15; pasos.libre = t + (viaje ? 700 : d * (abre ? 850 : 520)); irA(S[k], d, viaje && paseo); }
    return true;
  }
  function asienta() { // si quedó a media sección, acomodarse en el paso más cercano
    var S = pasos.S, y = scrollY, n = S.length - 1; if (pasos.meta != null || y < S[0] + 3 || y > S[n] - 3) return; var k = 0; S.forEach(function (v, i) { if (Math.abs(v - y) < Math.abs(S[k] - y)) k = i; }); frena(); irA(S[k], .5);
  }
  function frena() { raiz.style.overflow = 'hidden'; requestAnimationFrame(function () { requestAnimationFrame(function () { raiz.style.overflow = ''; }); }); } // corta el impulso del dedo
  if (lenis) {
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || $('menu').classList.contains('on')) return;
      var t = e.timeStamp, d = Math.abs(e.deltaY) * (e.deltaMode ? 33 : 1), hueco = t - pasos.ult, dir = e.deltaY > 0 ? 1 : -1;
      // la inercia de un touchpad no cuenta como otro paso; un giro nuevo de la rueda sí
      var nuevo = hueco > 110 || dir !== pasos.dir || d > pasos.tam * 1.25 || (d === pasos.tam && d >= 50); pasos.ult = t; pasos.tam = d; pasos.dir = dir;
      var y = donde(), S = pasos.S, n = S.length - 1, dentro = dir > 0 ? y >= S[0] - vh * .55 && y <= S[n] - 5 : y >= S[0] + 5 && y <= S[n] + 5;
      if (!dentro) { pasos.meta = null; raiz.classList.remove('viaja'); return; } e.preventDefault(); e.stopImmediatePropagation(); if (nuevo) paso(dir, t);
    }, { passive: false, capture: true });
    // dedo: cada deslizada también es un paso
    addEventListener('touchstart', function (e) { pasos.t0 = e.touches[0].clientY; pasos.x0 = e.touches[0].clientX; pasos.dedo = true; pasos.hecho = false; pasos.modo = 0; if (pasos.meta != null) e.stopImmediatePropagation(); }, { passive: true, capture: true });
    addEventListener('touchmove', function (e) {
      if (e.touches.length > 1 || $('menu').classList.contains('on')) return; var d = pasos.t0 - e.touches[0].clientY, dx = Math.abs(pasos.x0 - e.touches[0].clientX), S = pasos.S, n = S.length - 1, y = donde();
      if (!pasos.modo && Math.abs(d) + dx > 3) { var dir = d > 0 ? 1 : -1; pasos.modo = Math.abs(d) >= dx && (pasos.meta != null || (dir > 0 ? y >= S[0] - 8 && y <= S[n] - 5 : y >= S[0] + 5 && y <= S[n] + 5)) ? 2 : 1; }
      pasos.ult = performance.now(); pasos.dir = d > 0 ? 1 : -1; if (pasos.modo !== 2) return; if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); // para que nada más cancele el paso
      if (!pasos.hecho && Math.abs(d) > 26) { pasos.hecho = true; paso(pasos.dir); }
    }, { passive: false, capture: true });
    ['touchend', 'touchcancel'].forEach(function (n) { addEventListener(n, function (e) { pasos.dedo = false; pasos.toque = pasos.ult = performance.now(); if (pasos.modo === 2 || pasos.meta != null) e.stopImmediatePropagation(); if (pasos.modo === 1) setTimeout(asienta, 0); }, { passive: true, capture: true }); });
    addEventListener('keydown', function (e) {
      var dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!dir || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.id === 'tira') return; if (paso(dir)) e.preventDefault();
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return; var d = $(a.getAttribute('href').slice(1)); if (!d) return; e.preventDefault(); menu(false);
    if (a.dataset.tipo != null) { $('tipo' + a.dataset.tipo).checked = true; R.tipo = +a.dataset.tipo; mensaje(); }
    irA(d.id === 'inicio' ? 0 : d.getBoundingClientRect().top + scrollY + (d.id === 'reservar' ? 20 : 2));
  });
  function menu(on) { var m = $('menu'), b = $('abre'); if (m.classList.contains('on') === on) return; m.classList.toggle('on', on); $('barra').classList.toggle('abierta', on); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú'); if (lenis) on ? lenis.stop() : lenis.start(); }
  $('abre').addEventListener('click', function () { menu(!$('menu').classList.contains('on')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  // ---------- títulos: cada palabra sube
  todos('.t[data-p]').forEach(function (h) {
    var i = 0; h.innerHTML = h.textContent.split(/\s+/).map(function (w) { return '<span class="p" style="--i:' + (i++) + '"><span>' + w + '</span></span>'; }).join(' ');
  });
  var ve = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ya'); ve.unobserve(e.target); } }); }, { threshold: .25 });
  todos('.t[data-p]').forEach(function (h) { ve.observe(h); });
  var ve2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ya'); ve2.disconnect(); } }); }, { rootMargin: '0px 0px -32% 0px' }); ve2.observe($('losetas'));

  // ---------- agua
  var conAgua = window.Agua && Agua.iniciar($('agua'), { letras: $('letras').getAttribute('d'), sol: $('solecito').getAttribute('d') });
  if (!conAgua) raiz.classList.add('sin-agua');
  var raton = { x: innerWidth / 2, y: innerHeight / 2, px: null, py: null, mx: 0, my: 0 };
  function mueve(x, y) { raton.x = x; raton.y = y; if (raton.px == null) { raton.px = x; raton.py = y; } var d = Math.hypot(x - raton.px, y - raton.py); if (d > 7 && aguaVisible) { Agua.gota(x, y, lim(16 + d * .22, 16, 30), lim(d * .0011, 0, .05)); raton.px = x; raton.py = y; } }
  if (conAgua && !quieto) {
    addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') mueve(e.clientX, e.clientY); }, { passive: true });
    addEventListener('touchmove', function (e) { mueve(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    addEventListener('pointerdown', function (e) { raton.px = null; if (aguaVisible) Agua.gota(e.clientX, e.clientY, 34, .2); }, { passive: true });
  } else addEventListener('pointermove', function (e) { raton.x = e.clientX; raton.y = e.clientY; }, { passive: true });

  // ---------- medidas de las secciones
  var sec = {}, vh = innerHeight, vw = innerWidth;
  function mide() {
    vh = innerHeight; vw = innerWidth;
    ['inicio', 'cerca', 'habitaciones', 'servicios', 'restaurante', 'fotos', 'preguntas', 'reservar', 'pies'].forEach(function (id) { var r = $(id).getBoundingClientRect(); sec[id] = { y: r.top + scrollY, h: r.height }; });
    var c = sec.cerca, h = sec.habitaciones, S = [c.y]; for (var k = tacto ? 5 : 0; k <= 5; k++) S.push(c.y + (c.h - vh) * (.4 + .6 * k / 5)); S.push(h.y); pasos.S = S;
    lienzoCalle();
  }
  var avance = function (s, y) { return lim((y - s.y) / Math.max(1, s.h - vh)); };
  var seVe = function (s, y, m) { m = m || 0; return y + vh + m > s.y && y - m < s.y + s.h; };

  // ---------- distancias: la espiral del sol se desenrolla y se vuelve calle
  var cv = $('calle'), cx = cv.getContext('2d'), CW = 0, CH = 0, N = 420, giroEsp = new Float32Array(N), paradas = todos('#paradas li'), M = paradas.map(function (l) { return +l.dataset.m; }), solP = new Path2D($('solecito').getAttribute('d'));
  (function () { // rumbo de una espiral de Arquímedes, a pasos iguales de longitud
    var V = 2.45, T0 = .9, T1 = V * 2 * Math.PI, largo = [], tot = 0, k = 4000, ant = null, pts = [];
    for (var i = 0; i <= k; i++) { var t = mez(T0, T1, i / k), x = t * Math.cos(t), y = t * Math.sin(t); if (ant) tot += Math.hypot(x - ant[0], y - ant[1]); largo.push(tot); pts.push(t); ant = [x, y]; }
    var j = 0; for (var n = 0; n < N; n++) { var s = tot * n / (N - 1); while (j < k && largo[j] < s) j++; var t2 = pts[j]; giroEsp[n] = t2 + Math.atan2(t2, 1) - (T0 + Math.atan2(T0, 1)); }
  })();
  function lienzoCalle() { var w = cv.clientWidth, h = cv.clientHeight; if (!w || (w === CW && h === CH)) return; CW = w; CH = h; var d = Math.min(devicePixelRatio || 1, 2); cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  // recorrido con pausa en cada parada
  function recorrido(q) { var n = M.length - 1, f = lim(q) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; return mez(M[i], M[i + 1], suave(t / .92)); }
  var PX = new Float32Array(N), PY = new Float32Array(N), ultM = '', ultL = '';
  function calle(p, dt, entrada) {
    var mov = CW < 760, pad = parseFloat(getComputedStyle(cv.parentNode.querySelector('h2')).left) || 20, des = suave(p / .36), m = recorrido((p - .4) / .6), ancho = mov ? 13 : lim(CW * .014, 16, 30);
    var largo = mov ? CW * 2.5 : CW - pad * 2 - 20, yR = CH * (mov ? .5 : .555), g = 1 - des;
    var paso = largo / (N - 1), x = 0, y = 0, sx = 0, sy = 0, base = 1; // en celular la espiral se dibuja más chica
    var esc = mov ? mez(.44, 1, des) : mez(lim(CH * .62 / (largo * .29), .5, 1), 1, des), gir = (1 - des) * (1.1 + entrada * 1.6);
    for (var i = 0; i < N; i++) { PX[i] = x; PY[i] = y; sx += x; sy += y; var a = giroEsp[i] * g - gir; x += Math.cos(a) * paso * esc * base; y += Math.sin(a) * paso * esc * base; }
    sx /= N; sy /= N; var u = m / 1100, fx = mov ? mez(CW / 2, CW * .5 - (u - .5) * largo, des) : mez(CW * .68, CW / 2, suave(des * 1.15)), fy = mez(CH * (mov ? .5 : .52), yR, des);
    for (i = 0; i < N; i++) { PX[i] += fx - sx; PY[i] += fy - sy; }
    cx.clearRect(0, 0, CW, CH); cx.lineCap = cx.lineJoin = 'round';
    // rayos del sol: se guardan mientras la espiral se abre
    var ray = lim(1 - des * 2.6) * suave(entrada * 1.2);
    if (ray > .01) { var rad = Math.hypot(PX[N - 1] - PX[0], PY[N - 1] - PY[0]) * 1.02, cxs = PX[0], cys = PY[0]; cx.fillStyle = '#fff'; for (i = 0; i < 9; i++) { var an = i * Math.PI * 2 / 9 - gir * .6 + .2, r0 = rad * 1.16, r1 = r0 + rad * (i % 2 ? .52 : .66) * ray, w = rad * .13 * ray; cx.beginPath(); cx.moveTo(cxs + Math.cos(an) * r0 - Math.sin(an) * w, cys + Math.sin(an) * r0 + Math.cos(an) * w); cx.quadraticCurveTo(cxs + Math.cos(an + .05) * (r0 + r1) / 2, cys + Math.sin(an + .05) * (r0 + r1) / 2, cxs + Math.cos(an + .09) * r1, cys + Math.sin(an + .09) * r1); cx.quadraticCurveTo(cxs + Math.cos(an - .02) * (r0 + r1) / 2, cys + Math.sin(an - .02) * (r0 + r1) / 2, cxs + Math.cos(an) * r0 + Math.sin(an) * w, cys + Math.sin(an) * r0 - Math.cos(an) * w); cx.fill(); } }
    var hasta = Math.max(2, Math.floor(N * suave(entrada * 1.25)));
    cx.strokeStyle = '#fff'; cx.lineWidth = ancho; cx.beginPath(); cx.moveTo(PX[0], PY[0]); for (i = 1; i < hasta; i++) cx.lineTo(PX[i], PY[i]); cx.stroke();
    // tramo recorrido y paradas
    var listo = suave((p - .33) / .07);
    if (listo > 0) {
      var hx = PX[0] + u * largo; cx.globalAlpha = listo; cx.strokeStyle = '#0079c1'; cx.beginPath(); cx.moveTo(PX[0], yR); cx.lineTo(Math.max(PX[0] + .1, hx), yR); cx.stroke();
      paradas.forEach(function (l, k) { var px = PX[0] + M[k] / 1100 * largo, on = m >= M[k] - 2; cx.fillStyle = on ? '#00305c' : '#ffa726'; cx.beginPath(); cx.arc(px, yR, ancho * (on ? .74 : .24) * listo, 0, 7); cx.fill(); if (on) { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(px, yR, ancho * .27, 0, 7); cx.fill(); } l.style.transform = 'translate(' + px.toFixed(1) + 'px,' + yR.toFixed(1) + 'px)'; l.classList.toggle('on', on && listo > .9); });
      // el sol del logo rueda por la calle
      var e = (mov ? 60 : lim(CW * .05, 60, 104)) / 138; cx.save(); cx.translate(hx, yR); cx.rotate(u * largo / (48 * e)); cx.scale(e, e); cx.translate(-370, -210); cx.fillStyle = '#ffa726'; cx.beginPath(); cx.arc(370, 210, 42, 0, 7); cx.fill(); cx.fillStyle = '#00427a'; cx.fill(solP, 'evenodd'); cx.restore(); cx.globalAlpha = 1;
    } else paradas.forEach(function (l) { l.classList.remove('on'); });
    var r = Math.round(m / 5) * 5, tx = r >= 1000 ? (r / 1000).toFixed(1).replace('.0', '') + '<small>km</small>' : r + '<small>m</small>', k2 = 0; for (i = 0; i < M.length; i++) if (m >= M[i] - 2) k2 = i;
    var lu = k2 ? paradas[k2].dataset.n : 'Sales del hotel'; if (tx !== ultM) { $('metros').innerHTML = tx; ultM = tx; } if (lu !== ultL) { $('lugar').textContent = lu; ultL = lu; }
    $('ir').classList.toggle('on', m > 1090);
  }

  // ---------- habitaciones
  var FONDOS = [[191, 233, 247], [255, 199, 107], [127, 214, 205], [4, 38, 74]], hab = $('habitaciones'), fichas = todos('.ficha'), pest = todos('.pestanas button'), cual = 0, con3d = false, pidio = false, listo3d = false;
  function carga3d() { if (pidio) return; pidio = true; var s = document.createElement('script'); s.src = 'lib/three.min.js'; s.onload = function () { listo3d = true; }; document.body.appendChild(s); }
  function prende3d() { listo3d = false; con3d = Cuarto.iniciar($('cuarto')); raiz.classList.toggle('con3d', !!con3d); if (con3d) { Cuarto.ir(cual); Cuarto.dibuja(1, 0, 0); avanceC = 1; } } // se prepara con la página quieta para no trabar la animación
  // las habitaciones se cambian solo con los botones
  var de = FONDOS[0], color = FONDOS[0], avanceC = 1;
  function elige(n) {
    if (n === cual) return; var antesN = cual; cual = n; de = color; avanceC = quieto ? 1 : 0; if (con3d) Cuarto.ir(n);
    fichas.forEach(function (x, k) { if (k === n) x.style.setProperty('--d', n > antesN ? 1 : -1); if (k === antesN) x.style.setProperty('--d', n > antesN ? -1 : 1); }); void hab.offsetWidth;
    fichas.forEach(function (x, k) { x.classList.toggle('on', k === n); }); pest.forEach(function (b, k) { b.setAttribute('aria-current', k === n); });
  }
  function habitaciones(dt) {
    avanceC = Math.min(1, avanceC + dt / 2); var k = .5 - Math.cos(Math.PI * avanceC) / 2, hacia = FONDOS[cual];
    color = [0, 1, 2].map(function (i) { return mez(de[i], hacia[i], k); }); hab.style.backgroundColor = 'rgb(' + color.map(Math.round) + ')'; hab.classList.toggle('noche', color[0] + color[1] + color[2] < 440);
    if (con3d) Cuarto.dibuja(k, raton.mx, raton.my);
  }
  pest.forEach(function (b) { b.addEventListener('click', function () { elige(+b.dataset.ir); }); });

  // ---------- borde líquido, reloj y fotos
  var olas = todos('.ola').map(function (o) { return { p: o.firstElementChild, s: o.parentNode.id, v: 0 }; }), vel = 0, sup = 0;
  var tira = $('tira'), figs = todos('figure', tira), marcas = todos('.reloj .m'), mano = $('mano');
  function fotos() { var c = tira.getBoundingClientRect(), mid = c.width / 2; figs.forEach(function (f) { var x = (f.offsetLeft + f.offsetWidth / 2 - tira.scrollLeft - mid) / c.width; x = lim(x, -1.3, 1.3); if (!quieto) { f.style.transformOrigin = (50 - 50 * lim(x * 2.2, -1, 1)).toFixed(1) + '% 50%'; f.style.transform = 'rotateY(' + (-x * 20).toFixed(2) + 'deg)'; f.querySelector('img').style.transform = 'translateX(' + (-x * 6.5).toFixed(2) + '%)'; } }); }
  var fotoI = null, fotoT; function mueveFoto(d) { var c = tira.scrollLeft + tira.clientWidth / 2, i = 0, b = 1e9; figs.forEach(function (f, k) { var q = Math.abs(f.offsetLeft + f.offsetWidth / 2 - c); if (q < b) { b = q; i = k; } }); if (fotoI != null) i = fotoI; i = lim(i + d, 0, figs.length - 1); fotoI = i; clearTimeout(fotoT); fotoT = setTimeout(function () { fotoI = null; }, 900); var f = figs[i]; tira.scrollTo({ left: f.offsetLeft + f.offsetWidth / 2 - tira.clientWidth / 2, behavior: quieto ? 'auto' : 'smooth' }); }
  $('fa').addEventListener('click', function () { mueveFoto(-1); }); $('fs').addEventListener('click', function () { mueveFoto(1); });
  tira.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mueveFoto(e.key === 'ArrowRight' ? 1 : -1); } });
  var jala = null, inercia = 0;
  tira.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') { jala = { x: e.clientX, s: tira.scrollLeft, u: e.clientX }; inercia = 0; tira.classList.add('jala'); tira.setPointerCapture(e.pointerId); } });
  tira.addEventListener('pointermove', function (e) { if (jala) { inercia = jala.u - e.clientX; jala.u = e.clientX; tira.scrollLeft = jala.s + jala.x - e.clientX; } });
  ['pointerup', 'pointercancel'].forEach(function (n) { tira.addEventListener(n, function () { if (jala) { jala = null; if (Math.abs(inercia) < 1) tira.classList.remove('jala'); } }); });

  function hora() { // hora de Mérida
    var t; try { t = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Merida', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()); } catch (e) { return; }
    var h = +t.find(function (x) { return x.type === 'hour'; }).value, m = +t.find(function (x) { return x.type === 'minute'; }).value;
    $('ahora').innerHTML = 'Ahora mismo en Mérida ' + ((h % 12 || 12) === 1 ? 'es la ' : 'son las ') + '<b>' + (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' am' : ' pm') + '</b> y está abierto.'; mano.dataset.g = (h + m / 60) * 15;
  }
  hora(); setInterval(hora, 20000);

  // ---------- ciclo principal
  var lento = 0, cuenta = 0, planoYa = false, aviso = document.querySelector('.aviso'), antes = 0, yA = scrollY, entra = quieto || scrollY > 60 ? 1 : 0, letras = entra, noche = 0, gotaEn = .6, aguaVisible = true, barra = $('barra'), flota = $('flota'), pie = $('pie'), barY = scrollY, soles = todos('.logo .s');
  function cuadro(ms) {
    requestAnimationFrame(cuadro); var real = ms - antes, dt = Math.min(.05, real / 1000 || .016); antes = ms; if (lenis) lenis.raf(ms);
    donde(); var y = scrollY, dy = y - yA, PS = pasos.S, un = PS.length - 1; if (lenis && !pasos.dedo && pasos.meta == null && ms - pasos.ult < (pasos.toque ? 4000 : 1600)) { var ab = pasos.dir > 0 && yA < PS[0] - 3 && y >= PS[0] - 3, ar = pasos.dir < 0 && yA > PS[un] + 3 && y <= PS[un] + 3; if (ab || ar) { if (pasos.toque) frena(); irA(PS[ab ? 0 : un], ab ? .6 : .5); } } yA = y; vel = sigue(vel, dy / dt, 10, dt); raton.mx = sigue(raton.mx, raton.x / vw * 2 - 1, 5, dt); raton.my = sigue(raton.my, raton.y / vh * 2 - 1, 5, dt);
    // portada
    var pz = avance(sec.inicio, y), veI = seVe(sec.inicio, y), veR = seVe(sec.reservar, y, 200);
    if (entra < 1) { entra = lim(entra + dt / 2.3); if (entra > .62) raiz.classList.add('entro'); if (y > vh * .3) entra = 1; } else raiz.classList.add('entro');
    var clav = veR && !veI ? 0 : Math.max(lim(pz / .92) * .35 + .65 * Math.pow(lim(pz / .92), 1.6), 1 - (1 - Math.pow(1 - entra, 3.2))); aguaVisible = conAgua && ((veI && clav < .995) || veR);
    if (veI) { var o = lim(1 - pz * 5); pie.style.opacity = entra < 1 || pz === 0 ? '' : o; pie.style.transform = 'translateY(' + (-pz * vh * .5).toFixed(1) + 'px)'; pie.style.visibility = o <= 0 ? 'hidden' : ''; }
    if (conAgua && (veI || veR)) { letras = lim((entra - .35) / .3) ; noche = veR && !veI ? 1 : 0; if (!quieto && (gotaEn -= dt) < 0) { gotaEn = 1.1 + Math.random() * 1.9; Agua.gota(Math.random() * vw, Math.random() * vh, 15 + Math.random() * 12, .10); } if (clav < .999 || !planoYa) Agua.dibuja(quieto ? .0001 : dt, { clavado: clav, noche: noche, letras: suave(letras) }); planoYa = clav >= .999;
      if (entra >= 1 && real < 400 && clav < .9) { lento += real; if (++cuenta === 50) { if (lento / 50 > 25) Agua.aligera(); lento = cuenta = 0; } } }
    if (seVe(sec.cerca, y)) calle(avance(sec.cerca, y), dt, lim((y + vh - sec.cerca.y) / vh));
    if (y > 40) carga3d(); if (listo3d && (seVe(sec.habitaciones, y, vh * .4) || (pasos.meta == null && !pasos.dedo && Math.abs(vel) < 4 && y > sec.cerca.y - vh * .5))) prende3d(); if (seVe(sec.habitaciones, y)) habitaciones(Math.min(.3, real / 1000 || .016));
    // borde líquido
    olas.forEach(function (q) { var s = sec[q.s]; if (!seVe(s, y, 200)) return; var meta = quieto ? 0 : lim(vel * .042, -30, 120); q.v = sigue(q.v, meta, 7, dt); var a = 151 - Math.max(0, q.v), b = 151 - Math.max(0, q.v) * 0; q.p.setAttribute('d', 'M0 ' + b + 'C28 ' + a.toFixed(1) + ' 72 ' + a.toFixed(1) + ' 100 ' + b + 'V152H0Z'); });
    if (seVe(sec.restaurante, y)) { var r = lim((y + vh - sec.restaurante.y) / (vh * 1.1)); marcas.forEach(function (l, k) { l.style.opacity = r * 26 > k ? 1 : .18; }); mano.setAttribute('transform', 'rotate(' + ((+mano.dataset.g || 0) * suave(r * 1.1)).toFixed(2) + ' 400 400)'); var im = $('reloj').querySelector('img'); im.style.transform = 'scale(' + mez(1.5, 1.08, suave(r)).toFixed(3) + ')'; }
    if (seVe(sec.fotos, y)) { if (!jala && Math.abs(inercia) >= 1) { tira.scrollLeft += inercia; inercia *= Math.pow(.94, dt * 60); if (Math.abs(inercia) < 1) tira.classList.remove('jala'); } fotos(); }
    // barra: se esconde al bajar, vuelve al subir
    var alto = y < vh * .5; aviso.style.opacity = alto ? 1 : 0; barra.classList.toggle('arriba', alto); barra.classList.toggle('fondo', !alto); if (Math.abs(y - barY) > 12) { barra.classList.toggle('fuera', y > barY && y > vh * .3 && !$('menu').classList.contains('on')); barY = y; } if (y < 10) barra.classList.remove('fuera');
    var enR = y + vh * .6 > sec.reservar.y; flota.classList.toggle('on', y > (vw < 761 ? sec.habitaciones.y : sec.cerca.y - vh * .3) && !enR && !(y + vh * .5 > sec.habitaciones.y && y < sec.habitaciones.y + sec.habitaciones.h * .5));
    if (!quieto) { sup += dy * .16; soles.forEach(function (s) { s.style.transform = 'rotate(' + sup.toFixed(1) + 'deg)'; }); }
  }
  addEventListener('resize', mide); new ResizeObserver(mide).observe(document.body); mide(); requestAnimationFrame(cuadro);

  // ---------- preguntas
  todos('.duda').forEach(function (d) { var b = d.querySelector('button'); b.addEventListener('click', function () { var on = !d.classList.contains('on'); todos('.duda.on').forEach(function (o) { o.classList.remove('on'); o.querySelector('button').setAttribute('aria-expanded', 'false'); }); d.classList.toggle('on', on); b.setAttribute('aria-expanded', on); }); });

  // ---------- reserva
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], TIPO = ['una habitación de 1 cama (1 persona)', 'una habitación King Size', 'una habitación de 2 camas (2 personas)', 'una suite'];
  var hoy = new Date(); hoy.setHours(12, 0, 0, 0); var tope = new Date(hoy); tope.setFullYear(tope.getFullYear() + 1);
  var R = { ini: null, fin: null, gente: 2, tipo: -1 }, mesV = new Date(hoy.getFullYear(), hoy.getMonth(), 1, 12);
  var noches = function () { return R.ini && R.fin ? Math.round((R.fin - R.ini) / 864e5) : 0; };
  var fecha = function (d) { return DIA[d.getDay()] + ' ' + d.getDate() + ' de ' + MES[d.getMonth()] + ' de ' + d.getFullYear(); };
  function calendario(foco) {
    var h = ''; for (var k = 0; k < 2; k++) {
      var m = new Date(mesV.getFullYear(), mesV.getMonth() + k, 1, 12), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), v = (m.getDay() + 6) % 7;
      h += '<div class="mes"><b>' + MES[m.getMonth()] + ' ' + m.getFullYear() + '</b><div class="dias"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>';
      for (var i = 1; i <= n; i++) { var d = new Date(m.getFullYear(), m.getMonth(), i, 12), c = []; if (+d === +hoy) c.push('hoy'); if (R.ini && +d === +R.ini) c.push('fin', 'ini', R.fin ? 'con' : 'solo'); if (R.fin && +d === +R.fin) c.push('fin', 'sal'); if (R.ini && R.fin && d > R.ini && d < R.fin) c.push('en');
        h += '<button type="button" data-d="' + (+d) + '" class="' + c.join(' ') + '"' + (i === 1 ? ' style="grid-column-start:' + (v + 1) + '"' : '') + (d < hoy || d > tope ? ' disabled' : '') + ' aria-label="' + fecha(d) + '"' + (c.indexOf('fin') >= 0 ? ' aria-pressed="true"' : '') + '>' + i + '</button>'; }
      h += '</div></div>';
    }
    $('meses').innerHTML = h; $('mesa').disabled = mesV <= new Date(hoy.getFullYear(), hoy.getMonth(), 1, 12); $('mess').disabled = mesV >= new Date(tope.getFullYear(), tope.getMonth(), 1, 12);
    $('guia').textContent = !R.ini ? 'Toca tu día de llegada' : !R.fin ? 'Ahora toca tu día de salida' : noches() + (noches() === 1 ? ' noche' : ' noches');
    if (foco) { var b = $('meses').querySelector('[data-d="' + foco + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  $('meses').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var d = new Date(+b.dataset.d); if (!R.ini || R.fin || d <= R.ini) { R.ini = d; R.fin = null; } else R.fin = d; calendario(b.dataset.d); mensaje(); });
  $('mesa').addEventListener('click', function () { mesV = new Date(mesV.getFullYear(), mesV.getMonth() - 1, 1, 12); calendario(); }); $('mess').addEventListener('click', function () { mesV = new Date(mesV.getFullYear(), mesV.getMonth() + 1, 1, 12); calendario(); });
  function gente(d) { R.gente = lim(R.gente + d, 1, 5); $('gente').textContent = R.gente === 5 ? '5+' : R.gente; $('menos').disabled = R.gente === 1; $('mas').disabled = R.gente === 5; mensaje(); }
  $('menos').addEventListener('click', function () { gente(-1); }); $('mas').addEventListener('click', function () { gente(1); });
  todos('[name=tipo]').forEach(function (r) { r.addEventListener('change', function () { R.tipo = +r.value; mensaje(); }); });
  function falta() { return !R.ini ? 'Elige tu día de llegada en el calendario.' : !R.fin ? 'Elige tu día de salida en el calendario.' : R.tipo < 0 ? 'Elige qué habitación quieres.' : ''; }
  function mensaje() {
    var n = noches(), g = R.gente === 5 ? '5 o más' : R.gente, L = [['Llegada: ', R.ini && fecha(R.ini), 'elige el día'], ['Salida: ', R.fin && fecha(R.fin), 'elige el día'], ['Noches: ', n || null, '…'], ['Huéspedes: ', g], ['Me interesa: ', R.tipo >= 0 && TIPO[R.tipo], 'elige tu habitación']];
    $('nube').innerHTML = 'Hola, quiero reservar en el Hotel Tierra del Sol.\n\n' + L.map(function (l) { return l[0] + (l[1] ? '<mark>' + l[1] + '</mark>' : '<span class="falta">' + l[2] + '</span>'); }).join('\n') + '\n\n¿Tienen disponibilidad? Gracias.';
    var ok = !falta(); if (ok) $('error').textContent = '';
    $('enviar').href = 'https://wa.me/529999238554' + (ok ? '?text=' + encodeURIComponent('Hola, quiero reservar en el Hotel Tierra del Sol.\n\n' + L.map(function (l) { return l[0] + l[1]; }).join('\n') + '\n\n¿Tienen disponibilidad? Gracias.') : '');
  }
  $('enviar').addEventListener('click', function (e) { var f = falta(); if (f) { e.preventDefault(); $('error').textContent = f; } });
  $('forma').addEventListener('submit', function (e) { e.preventDefault(); });
  calendario(); gente(0);

  // mapa de Google; en la vista previa de Claude no se permite y queda el croquis
  if (/^https?:$/.test(location.protocol) && location.origin !== 'null' && !/claude|localhost|127\.0/.test(location.hostname)) { var f = document.createElement('iframe'); f.title = 'Mapa: Hotel Tierra del Sol, Calle 69 núm. 570-B, Mérida'; f.loading = 'lazy'; f.src = 'https://maps.google.com/maps?q=Calle+69+570B+Centro+Merida+Yucatan&z=16&output=embed'; $('mapa').appendChild(f); }
})();
