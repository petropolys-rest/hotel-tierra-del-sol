/* Imán en los botones de la portada: cuando el mouse se acerca (a unos 60 px),
   el botón se mueve un poquito hacia el cursor. Al alejarse, regresa a su lugar.
   Solo con mouse (no en celular) y si el visitante no pidió "reducir movimiento".
   Para quitarlo: borrar este archivo y su <script> en index.html. */
(function () {
  "use strict";
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var btns = Array.prototype.slice.call(document.querySelectorAll(".h-copy .pill, .top .pill"));
  if (!btns.length) return;
  var RADIO = 60, MAX_X = 10, MAX_Y = 8;
  function reset(b) { b.style.removeProperty("--mx"); b.style.removeProperty("--my"); }
  document.addEventListener("pointermove", function (e) {
    btns.forEach(function (b) {
      var r = b.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      var dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      if (Math.hypot(dx, dy) > RADIO) return reset(b);
      var nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (r.width / 2 + RADIO / 2)));
      var ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (r.height / 2 + RADIO / 2)));
      b.style.setProperty("--mx", (nx * MAX_X).toFixed(1) + "px");
      b.style.setProperty("--my", (ny * MAX_Y).toFixed(1) + "px");
    });
  });
  document.addEventListener("pointerleave", function () { btns.forEach(reset); });
  window.addEventListener("blur", function () { btns.forEach(reset); });
})();
