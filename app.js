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
  // cada giro de rueda avanza casi una quinta parte de la pantalla: en monitores altos, 100 px por giro se sentía eterno
  if (lenis) addEventListener('wheel', function (e) { var o = lenis.virtualScroll && lenis.virtualScroll.options; if (o) o.wheelMultiplier = Math.abs(e.deltaY) >= 50 || e.deltaMode ? Math.max(1, Math.min(2.6, innerHeight * .19 / 100)) : 1; }, { passive: true, capture: true });
  function irA(y) { if (lenis) lenis.scrollTo(y, { duration: 1.5, easing: function (t) { return 1 - Math.pow(1 - t, 4); } }); else scrollTo({ top: y, behavior: 'auto' }); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return; var d = $(a.getAttribute('href').slice(1)); if (!d) return; e.preventDefault(); menu(false);
    if (a.dataset.tipo != null) { $('tipo' + a.dataset.tipo).checked = true; R.tipo = +a.dataset.tipo; mensaje(); }
    irA(d.id === 'inicio' ? 0 : d.getBoundingClientRect().top + scrollY + (d.id === 'reservar' ? 20 : d.id === 'habitaciones' ? d.offsetHeight - innerHeight : 2));
  });
  function menu(on) { var m = $('menu'), b = $('abre'); if (m.classList.contains('on') === on) return; m.classList.toggle('on', on); $('barra').classList.toggle('abierta', on); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', t_(on ? 'Cerrar menú' : 'Abrir menú')); if (lenis) on ? lenis.stop() : lenis.start(); }
  $('abre').addEventListener('click', function () { menu(!$('menu').classList.contains('on')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  // ---------- idioma: el botón cambia todos los textos sin recargar
  var lg = 'es', tx = null, LOC = { es: 'es-MX', en: 'en-US', fr: 'fr-FR', de: 'de-DE', it: 'it-IT', pt: 'pt-BR', nl: 'nl-NL', pl: 'pl-PL', ru: 'ru-RU', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR' };
  function t_(s) { return tx && tx[s] != null ? tx[s] : s; }
  function conFecha(d, o) { return new Intl.DateTimeFormat(LOC[lg], o).format(d); }

  // ---------- títulos: cada palabra sube
  todos('.t[data-p]').forEach(function (h) {
    h.dataset.es = h.textContent; parte(h, h.dataset.es);
  });
  function palabras(t) { // el chino y el japonés no llevan espacios: se parten por palabra, con su puntuación pegada
    if (lg !== 'zh' && lg !== 'ja') return t.split(/\s+/); var l = window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter(lg, { granularity: 'word' }).segment(t), function (x) { return x.segment; }) : t.split(''), o = []; l.forEach(function (w) { if (o.length && /^[、。，！？：；・\s]+$/.test(w)) o[o.length - 1] += w; else o.push(w); }); return o;
  }
  function parte(h, txt) { var i = 0; h.innerHTML = palabras(txt).map(function (w) { return '<span class="p" style="--i:' + (i++) + '"><span>' + w + '</span></span>'; }).join(lg === 'zh' || lg === 'ja' ? '' : ' '); }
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

  var croquis = $('croquis'); Camino.iniciar(croquis);

  // ---------- medidas de las secciones
  var sec = {}, vh = innerHeight, vw = innerWidth;
  function mide() {
    vh = innerHeight; vw = innerWidth;
    ['inicio', 'habitaciones', 'servicios', 'restaurante', 'fotos', 'preguntas', 'reservar', 'pies'].forEach(function (id) { var r = $(id).getBoundingClientRect(); sec[id] = { y: r.top + scrollY, h: r.height }; });
  }
  var avance = function (s, y) { return lim((y - s.y) / Math.max(1, s.h - vh)); };
  var seVe = function (s, y, m) { m = m || 0; return y + vh + m > s.y && y - m < s.y + s.h; };

  // ---------- habitaciones
  var FONDOS = [[191, 233, 247], [255, 199, 107], [127, 214, 205], [4, 38, 74]], hab = $('habitaciones'), fichas = todos('.ficha'), pest = todos('.pestanas button'), cual = 0, con3d = false, pidio = false, listo3d = false;
  function carga3d() { if (pidio) return; pidio = true; var s = document.createElement('script'); s.src = 'lib/three.min.js'; s.onload = function () { listo3d = true; }; document.body.appendChild(s); }
  function prende3d() { listo3d = false; con3d = Cuarto.iniciar($('cuarto')); raiz.classList.toggle('con3d', !!con3d); if (con3d) { Cuarto.ir(cual); Cuarto.dibuja(1, 0, 0); avanceC = 1; } } // se prepara con la página quieta para no trabar la animación
  // las habitaciones se cambian solo con los botones
  var de = FONDOS[0], color = FONDOS[0], avanceC = 1;
  function elige(n) {
    if (n === cual) return; aDibujo(); hab.classList.toggle('sinfoto', !reales.some(function (b) { return +b.dataset.n === n; })); var antesN = cual; cual = n; de = color; avanceC = quieto ? 1 : 0; if (con3d) Cuarto.ir(n);
    fichas.forEach(function (x, k) { if (k === n) x.style.setProperty('--d', n > antesN ? 1 : -1); if (k === antesN) x.style.setProperty('--d', n > antesN ? -1 : 1); }); void hab.offsetWidth;
    fichas.forEach(function (x, k) { x.classList.toggle('on', k === n); }); pest.forEach(function (b, k) { b.setAttribute('aria-current', k === n); }); reales.forEach(function (b) { b.classList.toggle('on', +b.dataset.n === n); });
  }
  // foto real de la habitación, en grande
  var reales = todos('.real'), visor = $('visor');
  function amplia(b) { var i = visor.querySelector('img'); i.src = b.dataset.grande; i.alt = b.querySelector('img').alt; visor.showModal(); if (lenis) lenis.stop(); }
  // el dibujo se vuelve foto: un círculo se abre desde donde tocaste
  var retrato = $('retrato'), enFoto = null;
  function aFoto(b, x, y, foco) {
    var i = retrato.querySelector('img'), c = b.querySelector('img'), r = retrato.getBoundingClientRect(), g = new Image(); enFoto = b; i.src = c.currentSrc || c.src; i.alt = c.alt; g.onload = function () { if (enFoto === b) i.src = g.src; }; g.src = b.dataset.grande;
    retrato.style.setProperty('--x', lim((x - r.left) / r.width).toFixed(3) * 100 + '%'); retrato.style.setProperty('--y', lim((y - r.top) / r.height).toFixed(3) * 100 + '%'); void retrato.offsetWidth; retrato.inert = false; hab.classList.add('confoto'); if (foco) $('vuelve').focus({ preventScroll: true });
  }
  function aDibujo(foco) { var b = enFoto; if (!b) return; enFoto = null; hab.classList.remove('confoto'); retrato.inert = true; if (foco) b.focus({ preventScroll: true }); }
  reales.forEach(function (b) { b.addEventListener('click', function () { var r = b.getBoundingClientRect(); if (con3d) aFoto(b, r.left + r.width / 2, r.top + r.height / 2, true); else amplia(b); }); });
  $('cuarto').addEventListener('click', function (e) { var b = reales.filter(function (q) { return +q.dataset.n === cual; })[0]; if (b && con3d && !enFoto) aFoto(b, e.clientX, e.clientY); });
  $('amplia').addEventListener('click', function () { if (enFoto) amplia(enFoto); }); $('vuelve').addEventListener('click', function () { aDibujo(true); });
  visor.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG') visor.close(); }); visor.addEventListener('close', function () { if (lenis) lenis.start(); });
  // el naranja del sol se abre en círculo y aparecen las habitaciones
  var escH = hab.querySelector('.escena'), lienzoH = $('cuarto'), abierto = -1;
  function revela(k) {
    if (k === abierto) return; abierto = k; var e = k * k * (1.6 - .6 * k), ox = vw < 901 ? .5 : .67, oy = vw < 901 ? .34 : .5; escH.style.visibility = k > 0 ? '' : 'hidden';
    escH.style.clipPath = k >= 1 ? 'none' : 'circle(' + (Math.hypot(vw * ox, vh * Math.max(oy, 1 - oy)) * 1.25 * e).toFixed(1) + 'px at ' + ox * 100 + '% ' + oy * 100 + '%)'; lienzoH.style.transform = k >= 1 ? '' : 'scale(' + mez(.6, 1, suave(k)).toFixed(4) + ')'; escH.style.setProperty('--ab', suave((k - .68) / .3).toFixed(3));
  }
  function habitaciones(dt) {
    avanceC = Math.min(1, avanceC + dt / 2); var k = .5 - Math.cos(Math.PI * avanceC) / 2, hacia = FONDOS[cual];
    color = [0, 1, 2].map(function (i) { return mez(de[i], hacia[i], k); }); escH.style.backgroundColor = 'rgb(' + color.map(Math.round) + ')'; hab.classList.toggle('noche', color[0] + color[1] + color[2] < 440);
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
    $('ahora').innerHTML = tx ? tx['@ahora'].replace('{h}', '<b>' + conFecha(new Date(), { timeZone: 'America/Merida', hour: 'numeric', minute: '2-digit' }) + '</b>') : 'Ahora mismo en Mérida ' + ((h % 12 || 12) === 1 ? 'es la ' : 'son las ') + '<b>' + (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' am' : ' pm') + '</b> y está abierto.'; mano.dataset.g = (h + m / 60) * 15;
    $('pedir').href = 'https://wa.me/' + Hotel.turno(h).tel + '?text=' + encodeURIComponent('Hola, soy huésped del Hotel Tierra del Sol y quiero hacer un pedido.' + (tx ? '\n\n' + tx['@hablo'] : ''));
  }
  hora(); setInterval(hora, 20000);

  // ---------- ciclo principal
  var conRaton = false; if (!quieto) addEventListener('pointermove', function (e) { conRaton = e.pointerType === 'mouse'; }, { passive: true });
  var puestos = false, con3do = false, probo = false, pieza = document.createElement('canvas'), lento = 0, cuenta = 0, planoYa = false, aviso = document.querySelector('.aviso'), antes = 0, yA = scrollY, entra = quieto || scrollY > 60 ? 1 : 0, letras = entra, noche = 0, gotaEn = .6, aguaVisible = true, barra = $('barra'), flota = $('flota'), pie = $('pie'), barY = scrollY, soles = todos('.logo .s');
  // ---------- apertura: el logo se arma en 3D y se vuelve alberca (tocar, girar la rueda o una tecla la apura)
  var caja = $('apertura'), viva = false, tAp = 0, prisa = false, plazo;
  function sinApertura() { viva = false; clearTimeout(plazo); if (caja) { caja.remove(); caja = null; } raiz.classList.remove('abriendo'); }
  if (!raiz.classList.contains('abriendo') || !conAgua || scrollY > 60) sinApertura();
  else {
    pidio = true; var s3 = document.createElement('script'); s3.src = 'lib/three.min.js'; plazo = setTimeout(sinApertura, 5000);
    s3.onload = function () { if (!caja) { listo3d = true; return; } var ok = false; try { ok = Apertura.iniciar(caja.querySelector('canvas'), { letras: $('letras').getAttribute('d'), sol: $('solecito').getAttribute('d'), lugar: Agua.lugar }); if (ok) { Apertura.pon(1.5); Apertura.pon(.01); } } catch (e) { ok = false; } if (!ok) { sinApertura(); listo3d = true; return; } clearTimeout(plazo); caja.classList.add('va'); viva = true; };
    s3.onerror = function () { pidio = false; sinApertura(); }; document.body.appendChild(s3); ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(function (n) { addEventListener(n, function () { prisa = true; }, { passive: true, once: true }); });
  }
  function apertura(seg) { // devuelve true mientras todavía no hace falta dibujar la alberca
    var antesT = tAp; tAp += Math.min(.09, seg) * (prisa ? (tAp < Apertura.agua ? 5 : 1.5) : 1); if (tAp < Apertura.agua - .4) { Apertura.pon(tAp); return true; }
    entra = 1; if (tAp >= Apertura.dura) { Apertura.cierra(); sinApertura(); setTimeout(function () { listo3d = true; }, 900); return false; }
    var q = Apertura.pon(tAp), m = 'radial-gradient(circle at ' + q.x.toFixed(0) + 'px ' + q.y.toFixed(0) + 'px,transparent ' + Math.max(0, q.r - 70).toFixed(0) + 'px,#000 ' + (q.r + 10).toFixed(0) + 'px)', c = caja.firstElementChild; if (tAp > Apertura.agua) c.style.maskImage = c.style.webkitMaskImage = m;
    if (antesT < Apertura.agua && tAp >= Apertura.agua) { Agua.gota(q.x, q.y, 70, .3); for (var k = 0; k < 7; k++) (function (k) { setTimeout(function () { var l = Agua.lugar(), a = k * 2.4; Agua.gota(q.x + Math.cos(a) * l.l * .1 * (k + 1), q.y + Math.sin(a) * l.l * .05 * (k + 1), 34, .13); }, 90 + k * 85); })(k); } return false;
  }
  function cuadro(ms) {
    requestAnimationFrame(cuadro); var real = ms - antes, dt = Math.min(.05, real / 1000 || .016); antes = ms; if (lenis) lenis.raf(ms); if (caja && (!viva || apertura(real / 1000 || .016))) return;
    var y = scrollY, dy = y - yA; yA = y; vel = sigue(vel, dy / dt, 10, dt); raton.mx = sigue(raton.mx, raton.x / vw * 2 - 1, 5, dt); raton.my = sigue(raton.my, raton.y / vh * 2 - 1, 5, dt);
    // portada
    var pz = avance(sec.inicio, y), finR = sec.habitaciones.y + (sec.habitaciones.h - vh) * .95, veI = y < finR, veR = !veI && seVe(sec.reservar, y, 200); // al quedar abiertas las habitaciones, el agua de atrás cambia a la de noche
    if (entra < 1) { entra = lim(entra + dt / 2.3); if (entra > .62) raiz.classList.add('entro'); if (y > vh * .3) entra = 1; } else if (!viva || tAp > Apertura.agua + .5) raiz.classList.add('entro');
    var clav = veR && !veI ? 0 : Math.max(lim(pz / .92) * .35 + .65 * Math.pow(lim(pz / .92), 1.6), 1 - (1 - Math.pow(1 - entra, 3.2))); aguaVisible = conAgua && ((veI && clav < .995) || veR);
    if (veI) { var o = lim(1 - pz * 5); pie.style.opacity = entra < 1 || pz === 0 ? '' : o; pie.style.transform = 'translateY(' + (-pz * vh * .5).toFixed(1) + 'px)'; pie.style.visibility = o <= 0 ? 'hidden' : ''; }
    if (conAgua && (veI || veR)) { letras = lim((entra - .35) / .3) ; noche = veR && !veI ? 1 : 0; if (!quieto && (gotaEn -= dt) < 0) { gotaEn = 1.1 + Math.random() * 1.9; Agua.gota(Math.random() * vw, Math.random() * vh, 15 + Math.random() * 12, .10); } if (clav < .999 || !planoYa) Agua.dibuja(quieto ? .0001 : dt, { clavado: clav, noche: noche, letras: suave(letras) }); planoYa = clav >= .999;
      if (entra >= 1 && real < 400 && clav < .9) { lento += real; if (++cuenta === 50) { if (lento / 50 > 25) Agua.aligera(); lento = cuenta = 0; } } }
    if (entra >= 1) carga3d(); if (listo3d && (y > sec.habitaciones.y - vh * .15 || Math.abs(vel) < 4)) prende3d();
    escH.classList.toggle('fija', y >= sec.habitaciones.y + sec.habitaciones.h - vh); // ya abiertas, suben como una sección normal
    if (seVe(sec.habitaciones, y)) revela(lim((y - sec.habitaciones.y) / Math.max(1, sec.habitaciones.h - vh) / .92)); if (seVe(sec.habitaciones, y) && abierto > 0) habitaciones(Math.min(.3, real / 1000 || .016));
    // ilustraciones y fotos de las preguntas: se ponen un poco antes de llegar
    if (!puestos && seVe(sec.preguntas, y, vh * 1.5)) { puestos = true; dibujos(); }
    if (window.THREE && !probo && seVe(sec.preguntas, y, vh)) { probo = true; pieza.setAttribute('aria-hidden', 'true'); con3do = Objetos.iniciar(pieza); if (con3do) { raiz.classList.add('con3do'); ponPieza(); } }
    if (con3do && seVe(sec.preguntas, y)) { var ct = pieza.getBoundingClientRect(); if (ct.bottom > 0 && ct.top < vh) Objetos.dibuja(quieto ? 0 : Math.min(.1, real / 1000 || .016), conRaton ? raton.mx : 0, conRaton ? raton.my : 0); }
    // borde líquido
    olas.forEach(function (q) { var s = sec[q.s]; if (!seVe(s, y, 200)) return; var meta = quieto ? 0 : lim(vel * .042, -30, 120); q.v = sigue(q.v, meta, 7, dt); var a = 151 - Math.max(0, q.v), b = 151 - Math.max(0, q.v) * 0; q.p.setAttribute('d', 'M0 ' + b + 'C28 ' + a.toFixed(1) + ' 72 ' + a.toFixed(1) + ' 100 ' + b + 'V152H0Z'); });
    if (seVe(sec.restaurante, y)) { var r = lim((y + vh - sec.restaurante.y) / (vh * 1.1)); marcas.forEach(function (l, k) { l.style.opacity = r * 26 > k ? 1 : .18; }); mano.setAttribute('transform', 'rotate(' + ((+mano.dataset.g || 0) * suave(r * 1.1)).toFixed(2) + ' 400 400)'); var im = $('reloj').querySelector('img'); im.style.transform = 'scale(' + mez(1.5, 1.08, suave(r)).toFixed(3) + ')'; }
    if (seVe(sec.restaurante, y)) { var rc = croquis.getBoundingClientRect(); if (rc.bottom > 0 && rc.top < vh) Camino.pon(quieto ? 1 : lim((vh * .8 - rc.top) / (vh * .58))); }
    if (seVe(sec.fotos, y)) { if (!jala && Math.abs(inercia) >= 1) { tira.scrollLeft += inercia; inercia *= Math.pow(.94, dt * 60); if (Math.abs(inercia) < 1) tira.classList.remove('jala'); } fotos(); }
    // barra: se esconde al bajar, vuelve al subir
    var alto = y < vh * .5; aviso.style.opacity = alto ? 1 : 0; barra.classList.toggle('arriba', alto); barra.classList.toggle('fondo', !alto); if (Math.abs(y - barY) > 12) { barra.classList.toggle('fuera', y > barY && y > vh * .3 && !$('menu').classList.contains('on')); barY = y; } if (y < 10) barra.classList.remove('fuera');
    var enR = y + vh * .6 > sec.reservar.y && y + vh * .3 < sec.reservar.y + sec.reservar.h; flota.classList.toggle('on', y > sec.habitaciones.y + sec.habitaciones.h - vh * .6 && !enR);
    if (!quieto) { sup += dy * .16; soles.forEach(function (s) { s.style.transform = 'rotate(' + sup.toFixed(1) + 'deg)'; }); }
  }
  addEventListener('resize', mide); new ResizeObserver(mide).observe(document.body); mide(); requestAnimationFrame(cuadro);

  // ---------- preguntas: cada una abre su pieza en 3D (o el dibujo plano si el equipo no puede)
  var tarjeta = $('tarjeta'), filas = todos('#lista li'), resps = todos('.resp'), duda = 0, lugarT = tarjeta.parentNode;
  function ponTarjeta() { var d = vw < 901 ? filas[duda].querySelector('.hueco') : lugarT; if (tarjeta.parentNode !== d) d.appendChild(tarjeta); } // en celular la tarjeta va debajo de la pregunta tocada
  function dibujos() {
    todos('.esc').forEach(function (e) { var d = window.DIBUJOS && DIBUJOS[e.dataset.d]; if (d) e.innerHTML = d; });
    if (window.DIBUJOS) todos('.resp .tx').forEach(function (t) { t.insertAdjacentHTML('afterbegin', DIBUJOS.orilla); });
  }
  function ponPieza() { resps[duda].querySelector('.esc').appendChild(pieza); Objetos.ir(duda, quieto ? 5.3 : 0); }
  function pregunta(n) {
    if (n === duda) return; var b = filas[n].firstElementChild, antesY = b.getBoundingClientRect().top; duda = n;
    filas.forEach(function (f, k) { f.classList.toggle('on', k === n); f.firstElementChild.setAttribute('aria-expanded', k === n); }); resps.forEach(function (r, k) { r.classList.toggle('on', k === n); });
    ponTarjeta(); if (con3do) ponPieza();
    var mov = b.getBoundingClientRect().top - antesY; if (Math.abs(mov) > 1) scrollBy({ top: mov, behavior: 'instant' }); // que la pregunta no se mueva del dedo
    if (vw < 901) requestAnimationFrame(function () { var y = scrollY + b.getBoundingClientRect().top - 92; if (lenis) lenis.scrollTo(y, { duration: .9, easing: function (t) { return 1 - Math.pow(1 - t, 4); } }); else scrollTo(0, y); }); // y luego sube para ver la respuesta completa
  }
  filas.forEach(function (f, k) { f.firstElementChild.addEventListener('click', function () { pregunta(k); }); f.firstElementChild.addEventListener('keydown', function (e) { var d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && filas[k + d]) { e.preventDefault(); e.stopPropagation(); filas[k + d].firstElementChild.focus({ preventScroll: true }); pregunta(k + d); } }); });
  addEventListener('resize', ponTarjeta); ponTarjeta();
  new IntersectionObserver(function (es) { var e = es[es.length - 1]; if (e.intersectionRatio > .17) tarjeta.classList.add('vista'); tarjeta.classList.toggle('viva', e.isIntersecting && !quieto); }, { threshold: [0, .18] }).observe(tarjeta); // solo se mueve cuando se ve

  // ---------- reserva
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], TIPO = Hotel.TIPOS.map(function (t) { return t.mensaje; });
  var hoy = new Date(); hoy.setHours(12, 0, 0, 0); var tope = new Date(hoy); tope.setFullYear(tope.getFullYear() + 1);
  var R = { ini: null, fin: null, gente: 2, tipo: -1 }, mesV = new Date(hoy.getFullYear(), hoy.getMonth(), 1, 12);
  var noches = function () { return R.ini && R.fin ? Math.round((R.fin - R.ini) / 864e5) : 0; };
  var fechaES = function (d) { return DIA[d.getDay()] + ' ' + d.getDate() + ' de ' + MES[d.getMonth()] + ' de ' + d.getFullYear(); };
  function fecha(d) { return tx ? conFecha(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : fechaES(d); }
  function cuantas(n) { if (!tx) return n + (n === 1 ? ' noche' : ' noches'); var f = tx['@noches'].split('|'), c = new Intl.PluralRules(LOC[lg]).select(n); return n + (lg === 'ja' || lg === 'ko' ? '' : ' ') + (f.length === 1 ? f[0] : c === 'one' ? f[0] : f.length === 2 ? f[1] : c === 'few' ? f[1] : f[2]); }
  function calendario(foco) {
    var h = ''; for (var k = 0; k < 2; k++) {
      var m = new Date(mesV.getFullYear(), mesV.getMonth() + k, 1, 12), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), v = (m.getDay() + 6) % 7;
      h += '<div class="mes"><b>' + (tx ? conFecha(m, { month: 'long', year: 'numeric' }) : MES[m.getMonth()] + ' ' + m.getFullYear()) + '</b><div class="dias">' + (tx ? [1, 2, 3, 4, 5, 6, 7].map(function (q) { return '<i>' + conFecha(new Date(2024, 0, q, 12), { weekday: 'narrow' }) + '</i>'; }).join('') : '<i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>');
      for (var i = 1; i <= n; i++) { var d = new Date(m.getFullYear(), m.getMonth(), i, 12), c = []; if (+d === +hoy) c.push('hoy'); if (R.ini && +d === +R.ini) c.push('fin', 'ini', R.fin ? 'con' : 'solo'); if (R.fin && +d === +R.fin) c.push('fin', 'sal'); if (R.ini && R.fin && d > R.ini && d < R.fin) c.push('en');
        h += '<button type="button" data-d="' + (+d) + '" class="' + c.join(' ') + '"' + (i === 1 ? ' style="grid-column-start:' + (v + 1) + '"' : '') + (d < hoy || d > tope ? ' disabled' : '') + ' aria-label="' + fecha(d) + '"' + (c.indexOf('fin') >= 0 ? ' aria-pressed="true"' : '') + '>' + i + '</button>'; }
      h += '</div></div>';
    }
    $('meses').innerHTML = h; $('mesa').disabled = mesV <= new Date(hoy.getFullYear(), hoy.getMonth(), 1, 12); $('mess').disabled = mesV >= new Date(tope.getFullYear(), tope.getMonth(), 1, 12);
    $('guia').textContent = !R.ini ? t_('Toca tu día de llegada') : !R.fin ? t_('Ahora toca tu día de salida') : cuantas(noches());
    if (foco) { var b = $('meses').querySelector('[data-d="' + foco + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  $('meses').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var d = new Date(+b.dataset.d); if (!R.ini || R.fin || d <= R.ini) { R.ini = d; R.fin = null; } else R.fin = d; calendario(b.dataset.d); mensaje(); });
  $('mesa').addEventListener('click', function () { mesV = new Date(mesV.getFullYear(), mesV.getMonth() - 1, 1, 12); calendario(); }); $('mess').addEventListener('click', function () { mesV = new Date(mesV.getFullYear(), mesV.getMonth() + 1, 1, 12); calendario(); });
  function gente(d) { R.gente = lim(R.gente + d, 1, 5); $('gente').textContent = R.gente === 5 ? '5+' : R.gente; $('menos').disabled = R.gente === 1; $('mas').disabled = R.gente === 5; mensaje(); }
  $('menos').addEventListener('click', function () { gente(-1); }); $('mas').addEventListener('click', function () { gente(1); });
  todos('[name=tipo]').forEach(function (r) { r.addEventListener('change', function () { R.tipo = +r.value; mensaje(); }); });
  function falta() { return t_(!R.ini ? 'Elige tu día de llegada en el calendario.' : !R.fin ? 'Elige tu día de salida en el calendario.' : R.tipo < 0 ? 'Elige qué habitación quieres.' : ''); }
  // lo que cambia en el mensaje se escribe letra por letra, y el total cuenta hasta el nuevo valor
  var dichos = [], totA = 0, totV = 0, vuelta = 0;
  function pasoTotal(a, b, t) { t = Math.max(0, Math.min(1, t)); return Math.round(a + (b - a) * (1 - Math.pow(1 - t, 3))); }
  function cuentaTotal(b) { var a = totV, t0 = performance.now(), v = ++vuelta; (function paso() { if (v !== vuelta) return; var t = (performance.now() - t0) / 650, c = $('cifra'); totV = pasoTotal(a, b, t); if (c) c.textContent = Hotel.dinero(totV); if (t < 1) requestAnimationFrame(paso); })(); }
  function escribe(s) { return Array.from(String(s)).map(function (c, i) { return '<i style="--i:' + i + '">' + c + '</i>'; }).join(''); }
  function mensaje() {
    var n = noches(), tot = Hotel.total(n, R.tipo), cuenta = tot && n + (n === 1 ? ' noche' : ' noches') + ' × ' + Hotel.dinero(Hotel.TIPOS[R.tipo].precio), g = R.gente === 5 ? '5 o más' : R.gente, L = [['Llegada: ', R.ini && fechaES(R.ini), t_('elige el día')], ['Salida: ', R.fin && fechaES(R.fin), t_('elige el día')], ['Noches: ', n || null, '…'], ['Huéspedes: ', g], ['Me interesa: ', R.tipo >= 0 && TIPO[R.tipo], t_('elige tu habitación')]], cola = '\n\n¿Tienen disponibilidad? Gracias.' + (tx ? '\n\n' + tx['@hablo'] : ''); if (tot) L.push(['Total estimado: ', (Hotel.TIPOS[R.tipo].desde ? 'desde ' : '') + Hotel.dinero(tot) + ' MXN (' + cuenta + ')']);
    $('total').hidden = !tot; $('total').innerHTML = tot ? '<span>' + t_('Total estimado' + (Hotel.TIPOS[R.tipo].desde ? ', desde' : '')) + '<small>' + cuantas(n) + ' × ' + Hotel.dinero(Hotel.TIPOS[R.tipo].precio) + '<br>' + t_('El hotel te confirma el precio final.') + '</small></span><b><span class="oculto">' + Hotel.dinero(tot) + '</span><span id="cifra" aria-hidden="true">' + Hotel.dinero(totA === tot ? totV : quieto ? tot : totV) + '</span></b>' : ''; if (tot !== totA) { totA = tot; if (tot && !quieto) cuentaTotal(tot); else { vuelta++; totV = tot; } } $('cabe').textContent = Hotel.aviso(R.tipo, R.gente, t_);

    $('nube').innerHTML = 'Hola, quiero reservar en el Hotel Tierra del Sol.\n\n' + L.map(function (l, i) { var nuevo = !quieto && dichos.length && l[1] && dichos[i] !== l[1]; return l[0] + (l[1] ? '<mark>' + (nuevo ? escribe(l[1]) : l[1]) + '</mark>' : '<span class="falta">' + l[2] + '</span>'); }).join('\n') + cola; dichos = L.map(function (l) { return l[1]; }); if (!tot) dichos.push(null);
    var ok = !falta(); if (ok) $('error').textContent = '';
    $('enviar').href = 'https://wa.me/529999238554' + (ok ? '?text=' + encodeURIComponent('Hola, quiero reservar en el Hotel Tierra del Sol.\n\n' + L.map(function (l) { return l[0] + l[1]; }).join('\n') + cola) : '');
  }
  $('enviar').addEventListener('click', function (e) { var f = falta(); if (f) { e.preventDefault(); $('error').textContent = f; } });
  $('forma').addEventListener('submit', function (e) { e.preventDefault(); });
  calendario(); gente(0);

  // recorre los textos una vez y guarda el original en español
  var letreros = [], atrs = [], lenguas = $('idiomas'), bi = $('idioma');
  (function () {
    var fuera = { SCRIPT: 1, STYLE: 1 }, solos = ['nube', 'meses', 'guia', 'ahora', 'error', 'porque', 'gente'].map($), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentElement; return !n.nodeValue.trim() || fuera[p.tagName] || p.closest('.t[data-p],.lenguas') || solos.some(function (s) { return s && s.contains(n); }) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), n;
    while ((n = w.nextNode())) letreros.push([n, n.nodeValue, n.nodeValue.trim()]);
    todos('[aria-label],[alt]').forEach(function (e) { ['aria-label', 'alt'].forEach(function (a) { var k = e.getAttribute(a); if (k && e !== bi) atrs.push([e, a, k]); }); });
  })();
  var tituloES = document.title, info = $('flota').querySelector('a[href*="text="]'), infoES = info && info.href;
  function traduce(l) {
    lg = l; tx = l === 'es' ? null : TEXTOS[l]; raiz.lang = { es: 'es-MX', pt: 'pt-BR', zh: 'zh-Hans' }[l] || l; document.title = t_(tituloES); letreros.forEach(function (q) { q[0].nodeValue = q[1].replace(q[2], function () { return t_(q[2]); }); }); atrs.forEach(function (q) { q[0].setAttribute(q[1], t_(q[2])); });
    todos('.t[data-p]').forEach(function (h) { parte(h, t_(h.dataset.es)); }); $('codigo').textContent = l.toUpperCase(); todos('button', lenguas).forEach(function (b) { if (b.dataset.l === l) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (info) info.href = infoES + (tx ? encodeURIComponent('\n\n' + tx['@hablo']) : ''); if (enFoto) retrato.querySelector('img').alt = enFoto.querySelector('img').alt; $('porque').hidden = !tx; $('porque').textContent = tx ? tx['@porque'] : ''; $('error').textContent = ''; hora(); calendario(); mensaje(); mide();
  }
  function idioma(l, recuerda) { // cada idioma se descarga solo cuando alguien lo elige
    if (!LOC[l]) return; function ya() { traduce(l); if (recuerda) try { localStorage.setItem('idioma', l); } catch (e) {} } if (l === 'es' || (window.TEXTOS && TEXTOS[l])) { ya(); return; } var s = document.createElement('script'); s.src = 'idiomas/' + l + '.js'; s.onload = ya; document.body.appendChild(s);
  }
  function abreLenguas(si, foco) { lenguas.hidden = !si; bi.setAttribute('aria-expanded', si); if (si) (lenguas.querySelector('[aria-current]') || lenguas.querySelector('button')).focus({ preventScroll: true }); else if (foco) bi.focus({ preventScroll: true }); }
  bi.addEventListener('click', function () { menu(false); abreLenguas(lenguas.hidden); }); lenguas.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { idioma(b.dataset.l, true); abreLenguas(false, true); } });
  document.addEventListener('pointerdown', function (e) { if (!lenguas.hidden && !e.target.closest('.lenguas')) abreLenguas(false); }); addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lenguas.hidden) abreLenguas(false, true); }); addEventListener('scroll', function () { if (!lenguas.hidden) abreLenguas(false); }, { passive: true });
  lenguas.querySelector('[data-l=es]').setAttribute('aria-current', 'true');
  (function () { var l = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1]; try { l = l || localStorage.getItem('idioma'); } catch (e) {} if (l && l !== 'es') idioma(l); })();

  // mapa de Google; en la vista previa de Claude no se permite y queda el croquis
  if (/^https?:$/.test(location.protocol) && location.origin !== 'null' && !/claude|localhost|127\.0/.test(location.hostname)) { var f = document.createElement('iframe'); f.title = 'Mapa: Hotel Tierra del Sol, Calle 69 núm. 570-B, Mérida'; f.loading = 'lazy'; f.src = 'https://maps.google.com/maps?q=Calle+69+570B+Centro+Merida+Yucatan&z=16&output=embed'; $('mapa').appendChild(f); }
})();
