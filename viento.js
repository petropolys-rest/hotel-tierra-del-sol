/* ==========================================================================
   Hotel Tierra del Sol — Viento de bienvenida
   Cintas de viento y vapor que cruzan la portada UNA vez al cargar la página.
   - Archivo independiente: no modifica ni depende de script.js.
   - Se activa solo si el visitante no pidió "reducir movimiento" y está al inicio de la página.
   - Se dibuja en un solo <canvas> y, al terminar, se elimina del DOM.
   Para quitar el efecto: borrar este archivo, su <script> en index.html y el
   bloque "Viento de bienvenida" del CSS.
   ========================================================================== */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function start() {
    if (window.scrollY > window.innerHeight * 0.4) return; // entró a media página: no estorbar
    var W = window.innerWidth,
      H = window.innerHeight,
      dpr = Math.min(window.devicePixelRatio || 1, 1.5),
      seed = 23;
    function rnd() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    var cv = document.createElement("canvas");
    cv.className = "viento";
    cv.setAttribute("aria-hidden", "true");
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    var ctx = cv.getContext("2d");
    if (!ctx) return;

    var vapor = document.createElement("div");
    vapor.className = "vapor";
    vapor.setAttribute("aria-hidden", "true");

    // Medidor de longitud de trazo (SVG oculto)
    var ns = "http://www.w3.org/2000/svg",
      probe = document.createElementNS(ns, "svg"),
      pp = document.createElementNS(ns, "path");
    probe.setAttribute("style", "position:absolute;width:0;height:0;visibility:hidden");
    probe.appendChild(pp);
    document.body.appendChild(probe);

    var N = W < 700 ? 22 : 36,
      cols = ["#ffffff", "#ffffff", "#fff4c9", "#ffd54a", "#ffb02e", "#ffffff", "#ff9a3c", "#ffffff"],
      rib = [],
      end = 0,
      i;
    for (i = 0; i < N; i++) {
      var L = i % 3, // 0 fondo, 1 medio, 2 frente
        wd = [1 + rnd() * 1.6, 2 + rnd() * 3, 4 + rnd() * 6][L],
        op = [0.25 + rnd() * 0.15, 0.4 + rnd() * 0.25, 0.6 + rnd() * 0.3][L],
        dur = [4.2 + rnd() * 0.8, 3.4 + rnd() * 0.8, 2.8 + rnd() * 0.8][L],
        dl = 0.55 + rnd() * 1.0 + (2 - L) * 0.05,
        amp = H * (0.07 + rnd() * 0.2) * (1 + L * 0.25),
        d = (rnd() - 0.5) * H * 0.08,
        diag = rnd() < 0.28,
        x = -90,
        y = diag ? H + 30 : H * (0.66 + (rnd() - 0.5) * 0.16),
        col = cols[Math.floor(rnd() * cols.length)],
        f = function (n) { return n.toFixed(0); },
        dd;
      if (diag) {
        dd = "M" + x + " " + f(y) + " C" + f(W * 0.18) + " " + f(y - H * 0.1) + " " + f(W * 0.3) + " " + f(H * 0.35 + d) + " " + f(W * 0.55) + " " + f(H * 0.42 - amp * 0.3) +
          " S" + f(W * 0.85) + " " + f(H * 0.5 + amp * 0.4) + " " + (W + 220) + " " + f(H * 0.1 - d);
      } else {
        dd = "M" + x + " " + f(y) + " C" + f(W * 0.22) + " " + f(y - amp * 1.1) + " " + f(W * 0.48) + " " + f(y + amp * 0.8 + d) + " " + f(W * 0.74) + " " + f(y - amp * 0.6) +
          " S" + f(W * 0.98) + " " + f(y - amp * 1.5) + " " + (W + 220) + " " + f(y - amp * 0.9 - H * 0.2 - d);
      }
      pp.setAttribute("d", dd);
      rib.push({ p: new Path2D(dd), len: pp.getTotalLength(), wd: wd, op: op, dur: dur, dl: dl, col: col });
      end = Math.max(end, dl + dur);
    }
    document.body.removeChild(probe);

    var sparks = [];
    for (i = 0; i < 16; i++)
      sparks.push({ x: W * (0.3 + rnd() * 0.68), y: H * (0.12 + rnd() * 0.7), s: 0.5 + rnd() * 1.1, w: 1.1 + rnd() * 2.6, c: i % 3 === 0 ? "#ffb300" : "#fff9ef" });
    end = Math.max(end, 3.7 + 1.6);
    var star = new Path2D("M0-9L2.2-2.2L9 0L2.2 2.2L0 9L-2.2 2.2L-9 0L-2.2-2.2Z");

    for (i = 0; i < 7; i++) {
      var sz = Math.round(Math.max(W, H) * (0.16 + rnd() * 0.16)),
        el = document.createElement("i");
      el.style.cssText = "width:" + sz + "px;height:" + sz + "px;left:" + Math.round(W * (-0.05 + rnd() * 0.55)) + "px;top:" + Math.round(H * (0.62 + rnd() * 0.3)) + "px";
      el.style.setProperty("--w", (0.6 + rnd() * 1.6).toFixed(2) + "s");
      el.style.setProperty("--t", (4.5 + rnd() * 2).toFixed(2) + "s");
      el.style.setProperty("--o", (0.18 + rnd() * 0.2).toFixed(2));
      el.style.setProperty("--dx", Math.round(W * (0.05 + rnd() * 0.25)) + "px");
      vapor.appendChild(el);
    }

    document.body.appendChild(vapor);
    document.body.appendChild(cv);

    function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
    var t0 = performance.now(), raf = 0;
    function finish() {
      cancelAnimationFrame(raf);
      if (cv.parentNode) cv.parentNode.removeChild(cv);
      if (vapor.parentNode) vapor.parentNode.removeChild(vapor);
    }
    function frame(now) {
      var t = (now - t0) / 1000, k;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";
      for (k = 0; k < rib.length; k++) {
        var q = rib[k], u = (t - q.dl) / q.dur;
        if (u <= 0 || u >= 1) continue;
        var a = u < 0.14 ? u / 0.14 : u > 0.72 ? (1 - u) / 0.28 : 1, e = ease(u);
        ctx.setLineDash([q.len * 0.5, q.len * 1.3]);
        ctx.lineDashOffset = (0.5 - 1.5 * e) * q.len;
        ctx.strokeStyle = q.col;
        ctx.globalAlpha = q.op * 0.22 * a; ctx.lineWidth = q.wd * 3.4; ctx.stroke(q.p); // brillo
        ctx.globalAlpha = q.op * a; ctx.lineWidth = q.wd; ctx.stroke(q.p);               // cinta
      }
      ctx.setLineDash([]);
      for (k = 0; k < sparks.length; k++) {
        var sp = sparks[k], v = (t - sp.w) / 1.6;
        if (v <= 0 || v >= 1) continue;
        var sa = v < 0.35 ? v / 0.35 : 1 - (v - 0.35) / 0.65,
          sc = sp.s * (v < 0.35 ? 0.2 + 0.95 * (v / 0.35) : 1.15 - 0.75 * ((v - 0.35) / 0.65));
        ctx.save(); ctx.translate(sp.x, sp.y); ctx.rotate(v * 1.2); ctx.scale(sc, sc);
        ctx.globalAlpha = 0.95 * sa; ctx.fillStyle = sp.c; ctx.fill(star); ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (t < end) raf = requestAnimationFrame(frame);
      else finish();
    }
    raf = requestAnimationFrame(frame);
    setTimeout(finish, (end + 1.5) * 1000); // seguro por si la pestaña estuvo oculta
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
