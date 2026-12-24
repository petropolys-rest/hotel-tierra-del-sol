/* =============================================================================
   HOTEL TIERRA DEL SOL · DATOS QUE SE PUEDEN CAMBIAR
   -----------------------------------------------------------------------------
   Este es el único archivo que hay que abrir para cambiar:
     1. El tipo de cambio del dólar
     2. Los precios de las habitaciones
     3. Todo lo que en la página sale entre corchetes: [CONFIRMAR], [desde $X aprox.]
     4. La calificación y las reseñas de Google Maps

   Cambia solo lo que está entre comillas '...'.
   Cuando un texto ya no lleva corchetes [ ], la página deja de marcarlo como pendiente.
   Si lo dejas vacío '', no se muestra.
   ============================================================================= */


// 1. TIPO DE CAMBIO: cuántos pesos vale 1 dólar. De aquí salen todos los precios en USD.
//    Cámbialo cuando suba o baje. (Banxico, 22 de diciembre de 2026: 19.96)
const TIPO_CAMBIO_USD = 20;


// 2. HABITACIONES: precio por noche en pesos mexicanos.
//    desde: true  = el precio puede subir, por eso dice "Desde".
//    cabe:  null  = el hotel todavía no confirma cuántas personas caben.
//    Si cambias un precio aquí, cámbialo también en index.html (tarjetas y datos para Google).
const HABITACIONES = [
  { nombre: '1 cama',    mensaje: 'una habitación de 1 cama',  precio: 450, desde: true,  cabe: 2, para: '1 o 2 personas' },
  { nombre: 'King Size', mensaje: 'una habitación King Size',  precio: 550, desde: false, cabe: null },
  { nombre: '2 camas',   mensaje: 'una habitación de 2 camas', precio: 600, desde: true,  cabe: 4, para: '2 a 4 personas' },
  { nombre: 'Suite',     mensaje: 'una suite',                 precio: 900, desde: false, cabe: null }
];


// 3. DATOS POR CONFIRMAR: cada uno en español (es), inglés (en) y francés (fr).
const POR_CONFIRMAR = {

  // [CONFIRMAR] Debajo de los precios que dicen "Desde" (1 cama y 2 camas)
  precioDesde: {
    es: '[Aclarar si varía por temporada o número de personas]',
    en: '[To clarify: does it change by season or number of guests?]',
    fr: '[À préciser : selon la saison ou le nombre de personnes ?]'
  },

  // [CONFIRMAR] Servicios: precio de llevar mascota
  mascotas: { es: '[desde $X aprox.]', en: '[from about $X]', fr: '[dès $X environ]' },

  // [CONFIRMAR] Servicios: precio del traslado al aeropuerto
  traslado: { es: '[desde $X aprox.]', en: '[from about $X]', fr: '[dès $X environ]' },

  // Preguntas frecuentes. "corta" es la respuesta grande; "detalle", la línea de abajo.

  // [CONFIRMAR] ¿Qué métodos de pago aceptan?
  pago: {
    es: { corta: '[CONFIRMAR: efectivo, tarjeta, transferencia]',
          detalle: '[CONFIRMAR: si piden anticipo para apartar y de cuánto]' },
    en: { corta: '[CONFIRMAR: cash, card, bank transfer]',
          detalle: '[CONFIRMAR: whether a deposit is needed to hold the room, and how much]' },
    fr: { corta: '[CONFIRMAR : espèces, carte, virement]',
          detalle: '[CONFIRMAR : si un acompte est demandé pour réserver, et de combien]' }
  },

  // [CONFIRMAR] ¿Cuál es la política de cancelación o cambio de fecha?
  cancelacion: {
    es: { corta: '[CONFIRMAR: hasta cuándo se puede cancelar o cambiar]',
          detalle: '[CONFIRMAR: si tiene algún cargo y si se devuelve el anticipo]' },
    en: { corta: '[CONFIRMAR: how late guests can cancel or change dates]',
          detalle: '[CONFIRMAR: any fee, and whether the deposit is refunded]' },
    fr: { corta: '[CONFIRMAR : jusqu’à quand on peut annuler ou modifier]',
          detalle: '[CONFIRMAR : frais éventuels et remboursement de l’acompte]' }
  },

  // [CONFIRMAR] ¿Pueden emitir factura?
  factura: {
    es: { corta: '[CONFIRMAR: sí o no]',
          detalle: '[CONFIRMAR: qué datos se necesitan y hasta cuándo pedirla]' },
    en: { corta: '[CONFIRMAR: yes or no]',
          detalle: '[CONFIRMAR: what details are needed and the deadline to request it]' },
    fr: { corta: '[CONFIRMAR : oui ou non]',
          detalle: '[CONFIRMAR : informations à fournir et délai pour la demander]' }
  },

  // [CONFIRMAR] ¿Es tranquila y segura la zona por la noche?
  zona: {
    es: { corta: '[CONFIRMAR: cómo es la zona de noche]',
          detalle: 'La recepción está abierta las 24 horas. [CONFIRMAR: vigilancia, iluminación o cámaras]' },
    en: { corta: '[CONFIRMAR: what the area is like at night]',
          detalle: 'The front desk is open 24 hours. [CONFIRMAR: security guard, lighting or cameras]' },
    fr: { corta: '[CONFIRMAR : comment est le quartier la nuit]',
          detalle: 'La réception est ouverte 24 h/24. [CONFIRMAR : gardien, éclairage ou caméras]' }
  }
};


// 4. RESEÑAS: copia aquí las reseñas reales de Google Maps, tal como las escribió cada huésped.
const RESENAS = {
  calificacion: '[Calificación, ej. 4.X]',
  lista: [
    { nombre: '[Nombre del huésped]', texto: '[Pegar reseña real de Google Maps]' },
    { nombre: '[Nombre del huésped]', texto: '[Pegar reseña real de Google Maps]' },
    { nombre: '[Nombre del huésped]', texto: '[Pegar reseña real de Google Maps]' }
  ]
};


/* ---------- De aquí para abajo son las cuentas. No hace falta cambiar nada. ---------- */
(function (raiz) {
  var TIPOS = HABITACIONES;
  var DIA = { nombre: 'día', tel: '529992249678' }, NOCHE = { nombre: 'noche', tel: '529995463816' }; // turnos de Petropolys
  // precio de una noche en la moneda elegida; en dólares se redondea al centavo
  function noche(tipo, moneda) { var t = TIPOS[tipo]; return !t ? 0 : moneda === 'USD' ? Math.round(t.precio / TIPO_CAMBIO_USD * 100) / 100 : t.precio; }
  function total(noches, tipo, moneda) { return TIPOS[tipo] && noches > 0 ? Math.round(noches * noche(tipo, moneda) * 100) / 100 : 0; }
  // $1,350 o $67.50: los centavos solo salen cuando hay
  function dinero(n) { var c = Math.round(n * 100), e = Math.floor(c / 100), d = c % 100; return '$' + String(e).replace(/\B(?=(\d{3})+$)/g, ',') + (d ? '.' + (d < 10 ? '0' : '') + d : ''); }
  function aviso(tipo, gente, t_) { // t_ traduce cada frase; sin él, sale en español
    var t = TIPOS[tipo]; t_ = t_ || function (s) { return s; }; if (!t) return '';
    if (t.cabe == null) return gente > 2 ? t_('Confirma con el hotel cuántas personas caben en esta habitación.') : '';
    if (gente <= t.cabe) return '';
    return t_('Esta habitación es para ' + t.para + '.') + ' ' + (gente <= 4 ? t_('Para {n}, elige 2 camas.').replace('{n}', gente) : t_('Puedes pedir más de una o preguntar por la suite.'));
  }
  function turno(hora) { return hora >= 6 && hora < 18 ? DIA : NOCHE; }
  // dato('pago.corta', 'en'), dato('mascotas', 'es'), dato('resena.calificacion'), dato('resena.0.texto')
  function dato(ruta, lengua) {
    var r = ruta.split('.'), d; if (r[0] === 'resena') return r[1] === 'calificacion' ? RESENAS.calificacion : (RESENAS.lista[+r[1]] || {})[r[2]] || '';
    d = POR_CONFIRMAR[r[0]] || {}; d = d[lengua] == null ? d.es : d[lengua]; return (r[1] && d ? d[r[1]] : d) || '';
  }
  var H = { TIPOS: TIPOS, CAMBIO: TIPO_CAMBIO_USD, noche: noche, total: total, dinero: dinero, aviso: aviso, turno: turno, dato: dato };
  if (typeof module !== 'undefined' && module.exports) module.exports = H; else raiz.Hotel = H;
})(this);
