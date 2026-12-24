/* Camino a Petropolys: la línea se dibuja del hotel al restaurante mientras bajas.
   Ruta real a pie: 244 m por la Calle 69 y luego la 70 (OpenStreetMap). El dibujo es un croquis, no está a escala.
   Camino.iniciar(caja) y Camino.pon(k), con k de 0 a 1. */
window.Camino = (function () {
  var X = { 74: .05, 72: .37, 70: .68, 68: .955 }, Y = { 69: .34, 71: .88 }, HOTEL = .2, MESA = .64; // en partes del ancho y del alto; igual que en estilo.css
  var caja, svg, calles, guia, ruta, sol, largo = 0, ult = -1;
  function r1(v) { return Math.round(v * 10) / 10; }
  function puntos(w, h) { return [[r1(w * HOTEL), r1(h * Y[69])], [r1(w * X[70]), r1(h * Y[69])], [r1(w * X[70]), r1(h * MESA)]]; }
  function trazo(w, h) { var p = puntos(w, h), r = 22, x = p[1][0], y = p[1][1]; return 'M' + p[0][0] + ' ' + p[0][1] + 'H' + r1(x - r) + 'Q' + x + ' ' + y + ' ' + x + ' ' + r1(y + r) + 'V' + p[2][1]; }
  function mide() {
    var w = caja.clientWidth, h = caja.clientHeight, d = '', k; if (!w || !h) return; svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    for (k in Y) d += 'M0 ' + r1(h * Y[k]) + 'H' + w; for (k in X) d += 'M' + r1(w * X[k]) + ' 0V' + h; calles.setAttribute('d', d);
    d = trazo(w, h); guia.setAttribute('d', d); ruta.setAttribute('d', d); largo = ruta.getTotalLength(); ruta.style.strokeDasharray = largo; var u = ult; ult = -1; pon(u < 0 ? 0 : u);
  }
  function iniciar(c) { caja = c; svg = c.querySelector('svg'); calles = svg.querySelector('.calles'); guia = svg.querySelector('.guia'); ruta = svg.querySelector('.ruta'); sol = svg.querySelector('.paso'); new ResizeObserver(mide).observe(c); mide(); }
  function pon(k) {
    if (k === ult || !largo) return; ult = k; var a = Math.min(1, k / .88), p = ruta.getPointAtLength(largo * a);
    ruta.style.strokeDashoffset = (largo * (1 - a)).toFixed(1); sol.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')'); caja.classList.toggle('llego', k >= .9);
  }
  return { iniciar: iniciar, pon: pon, puntos: puntos, trazo: trazo };
})();
