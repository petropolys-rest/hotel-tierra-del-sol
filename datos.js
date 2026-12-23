/* Precios, capacidades y teléfonos en un solo lugar.
   Al cambiar un precio aquí, cámbialo también en index.html (tarjetas y opciones de la reserva).
   "desde: true" significa que el precio puede subir (por ejemplo, con más personas).
   "cabe: null" significa que el hotel todavía no confirma cuántas personas caben. */
(function (raiz) {
  var TIPOS = [
    { nombre: '1 cama', mensaje: 'una habitación de 1 cama', precio: 450, desde: true, cabe: 2, para: '1 o 2 personas' },
    { nombre: 'King Size', mensaje: 'una habitación King Size', precio: 550, desde: false, cabe: null },
    { nombre: '2 camas', mensaje: 'una habitación de 2 camas', precio: 600, desde: true, cabe: 4, para: '2 a 4 personas' },
    { nombre: 'Suite', mensaje: 'una suite', precio: 900, desde: false, cabe: null }
  ];
  var DIA = { nombre: 'día', tel: '529992249678' }, NOCHE = { nombre: 'noche', tel: '529995463816' }; // turnos de Petropolys
  function total(noches, tipo) { return TIPOS[tipo] && noches > 0 ? noches * TIPOS[tipo].precio : 0; }
  function dinero(n) { return '$' + String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function aviso(tipo, gente, t_) { // t_ traduce cada frase; sin él, sale en español
    var t = TIPOS[tipo]; t_ = t_ || function (s) { return s; }; if (!t) return '';
    if (t.cabe == null) return gente > 2 ? t_('Confirma con el hotel cuántas personas caben en esta habitación.') : '';
    if (gente <= t.cabe) return '';
    return t_('Esta habitación es para ' + t.para + '.') + ' ' + (gente <= 4 ? t_('Para {n}, elige 2 camas.').replace('{n}', gente) : t_('Puedes pedir más de una o preguntar por la suite.'));
  }
  function turno(hora) { return hora >= 6 && hora < 18 ? DIA : NOCHE; }
  var H = { TIPOS: TIPOS, total: total, dinero: dinero, aviso: aviso, turno: turno };
  if (typeof module !== 'undefined' && module.exports) module.exports = H; else raiz.Hotel = H;
})(this);
