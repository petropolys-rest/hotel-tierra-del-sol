/* =============================================================================
   HOTEL TIERRA DEL SOL · DATOS QUE SE PUEDEN CAMBIAR
   -----------------------------------------------------------------------------
   Este es el único archivo que hay que abrir para cambiar:
     1. El tipo de cambio del dólar
     2. Los precios de las habitaciones
     3. Las respuestas del hotel: mascotas, pagos, cambios de fecha, factura y zona
     4. La calificación y las reseñas de Google Maps

   Cambia solo lo que está entre comillas '...'.
   Cuando un texto ya no lleva corchetes [ ], la página deja de marcarlo como pendiente.
   Si lo dejas vacío '', no se muestra.
   ============================================================================= */


// 1. TIPO DE CAMBIO: cuántos pesos vale 1 dólar. De aquí salen todos los precios en USD.
//    Cámbialo cuando suba o baje. (Banxico, 22 de diciembre de 2026: 19.96)
const TIPO_CAMBIO_USD = 20;


// 2. HABITACIONES: precio por noche en pesos mexicanos, según cuántas personas sean.
//    tarifas: el primer número es el precio para 1 persona, el segundo para 2, el tercero para 3...
//             La cantidad de números es cuántas personas caben.
//    Si cambias un precio aquí, cámbialo también en index.html (tarjetas y datos para Google).
const HABITACIONES = [
  { nombre: '1 cama',    mensaje: 'una habitación de 1 cama',  tarifas: [450, 500] },
  { nombre: 'King Size', mensaje: 'una habitación King Size',  tarifas: [550, 550, 550], adultos: 2 }, // máximo 2 adultos y 1 menor
  { nombre: '2 camas',   mensaje: 'una habitación de 2 camas', tarifas: [600, 600, 800, 800], ninos: true }, // los muy pequeños no pagan, hasta 2
  { nombre: 'Suite',     mensaje: 'una suite',                 tarifas: [900, 900, 900, 900, 1000, 1100] } // persona adicional: 100, máximo 2
];


// 3. RESPUESTAS DEL HOTEL (confirmadas por el hotel el 29 de diciembre de 2026): cada una en español (es), inglés (en) y francés (fr).
//    Si algo queda por confirmar, escríbelo entre corchetes [así] y la página lo marca.
const RESPUESTAS = {

  // Servicios: precio de llevar mascota
  mascotas: { es: 'De $50 a $100 MXN, según la mascota.', en: '$50 to $100 MXN, depending on the pet.', fr: 'De 50 à 100 $ MXN, selon l’animal.' },

  // Preguntas frecuentes. "corta" es la respuesta grande; "detalle", la línea de abajo.

  // ¿Qué métodos de pago aceptan?
  pago: {
    es: { corta: 'Efectivo, tarjeta y transferencia.',
          detalle: 'Todas las tarjetas de crédito y débito, nacionales y extranjeras. Para apartar se paga la primera noche; el resto, al llegar. Antes de transferir, confirma que haya lugar, y de preferencia hazlo un día antes.' },
    en: { corta: 'Cash, card and bank transfer.',
          detalle: 'All credit and debit cards, Mexican and foreign. To hold the room you pay the first night; the rest when you arrive. Before you transfer, check that the room is available, and preferably do it a day ahead.' },
    fr: { corta: 'Espèces, carte et virement.',
          detalle: 'Toutes les cartes de crédit et de débit, mexicaines et étrangères. Pour réserver, on paie la première nuit ; le reste à l’arrivée. Avant un virement, vérifiez qu’il y a de la place et faites-le de préférence un jour avant.' }
  },

  // ¿Cuál es la política de cancelación o cambio de fecha?
  cancelacion: {
    es: { corta: 'Cambia la fecha sin costo, con 24 horas de aviso.',
          detalle: 'Una vez hecho el pago no se aceptan cancelaciones.' },
    en: { corta: 'Change your dates for free with 24 hours’ notice.',
          detalle: 'Once you have paid, cancellations are not accepted.' },
    fr: { corta: 'Changez de date sans frais, en prévenant 24 h avant.',
          detalle: 'Une fois le paiement effectué, les annulations ne sont pas acceptées.' }
  },

  // ¿Pueden emitir factura?
  factura: {
    es: { corta: 'Sí, facturamos.',
          detalle: 'Necesitamos tu RFC, razón social, código postal, régimen fiscal y un correo para enviártela.' },
    en: { corta: 'Yes, we do.',
          detalle: 'We need your RFC (Mexican tax ID), registered name, postal code, tax regime and an email address to send it to.' },
    fr: { corta: 'Oui, bien sûr.',
          detalle: 'Il nous faut votre RFC (identifiant fiscal mexicain), raison sociale, code postal, régime fiscal et un e-mail pour vous l’envoyer.' }
  },

  // ¿Es tranquila y segura la zona por la noche?
  zona: {
    es: { corta: 'Sí, es muy tranquila y familiar.',
          detalle: 'Contamos con vigilancia y cámaras, y la recepción está abierta las 24 horas.' },
    en: { corta: 'Yes, it’s very quiet and family-friendly.',
          detalle: 'We have security and cameras, and the front desk is open 24 hours.' },
    fr: { corta: 'Oui, il est très calme et familial.',
          detalle: 'Nous avons une surveillance et des caméras, et la réception est ouverte 24 h/24.' }
  }
};


// 4. RESEÑAS: copia aquí las reseñas reales de Google Maps, tal como las escribió cada huésped.
const RESENAS = {
  calificacion: '4.0',
  // Cuántas reseñas tiene el hotel en Google Maps (eran 625 el 24 de diciembre de 2026). Cámbialo cuando pase de 700.
  total: { es: 'Basado en más de 600 reseñas', en: 'Based on more than 600 reviews', fr: 'D’après plus de 600 avis' },
  lista: [
    { nombre: 'Edwin Barrón', texto: 'El precio es acorde a las habitaciones, el servicio y el lujo del hotel, ya que sinceramente está muy padre.\nTiene alberca, wifi, venden alimentos.\nLas recamaras están limpias\nMuy cerca del ADO' },
    { nombre: 'Ldnahum', texto: 'Mi familia y un servidor nos hospedamos aquí hace menos de una semana y en verdad es un hotel bonito, limpio, con una excelente atención por parte de los dueños y de l@s camarer@s... Está a un excelente precio... Me gustó que tienen habitaciones para meter prácticamente a toda tu familia, por ejemplo la master suite que está super equipadísima.... Espero regresar y hospedarme aquí de nuevo...!\nP.D. La piscina es pequeña pero muy limpia.\nP.D.2.- La ubicación es buena, muy cerca del ADO y del Centro Histórico.' },
    { nombre: 'Marcos espinosa saucedo', texto: 'Excelente hotel con un buen servicio y buena localización, barato👌🏽...' }
  ]
};


/* ---------- De aquí para abajo son las cuentas. No hace falta cambiar nada. ---------- */
(function (raiz) {
  var TIPOS = HABITACIONES;
  var DIA = { nombre: 'día', tel: '529992249678' }, NOCHE = { nombre: 'noche', tel: '529995463816' }; // turnos de Petropolys
  // precio de una noche según cuántos son; en dólares se redondea al centavo. Si no caben, 0
  function noche(tipo, moneda, gente) { var t = TIPOS[tipo], p = t && t.tarifas[(gente || 1) - 1] || 0; return moneda === 'USD' ? Math.round(p / TIPO_CAMBIO_USD * 100) / 100 : p; }
  function total(noches, tipo, moneda, gente) { return TIPOS[tipo] && noches > 0 ? Math.round(noches * noche(tipo, moneda, gente) * 100) / 100 : 0; }
  // $1,350 o $67.50: los centavos solo salen cuando hay
  function dinero(n) { var c = Math.round(n * 100), e = Math.floor(c / 100), d = c % 100; return '$' + String(e).replace(/\B(?=(\d{3})+$)/g, ',') + (d ? '.' + (d < 10 ? '0' : '') + d : ''); }
  function cabe(tipo) { return TIPOS[tipo] ? TIPOS[tipo].tarifas.length : 0; }
  function aviso(tipo, gente, t_) { // t_ traduce cada frase; sin él, sale en español
    var t = TIPOS[tipo]; t_ = t_ || function (s) { return s; }; if (!t) return '';
    if (gente > cabe(tipo)) return (t.adultos ? t_('Aquí caben máximo 2 adultos y 1 menor.') : t_('Aquí caben hasta {n} personas.').replace('{n}', cabe(tipo))) + ' ' +
      (gente > 6 ? t_('Para más de 6, hay que rentar otra habitación.') : t_(gente > 4 ? 'Para {n}, elige la suite.' : 'Para {n}, elige 2 camas.').replace('{n}', gente));
    if (t.adultos && gente > t.adultos) return t_('Aquí caben máximo 2 adultos y 1 menor.') + ' ' + t_('Si son 3 adultos, elige 2 camas.');
    return t.ninos ? t_('Los niños muy pequeños no pagan, hasta 2 por habitación. Confírmalo con recepción.') : '';
  }
  function turno(hora) { return hora >= 6 && hora < 18 ? DIA : NOCHE; }
  // dato('pago.corta', 'en'), dato('mascotas', 'es'), dato('resena.calificacion'), dato('resena.0.texto')
  function dato(ruta, lengua) {
    var r = ruta.split('.'), d; if (r[0] === 'resena') return r[1] === 'total' ? RESENAS.total[lengua] || RESENAS.total.es : r[1] === 'calificacion' ? RESENAS.calificacion : (RESENAS.lista[+r[1]] || {})[r[2]] || '';
    d = RESPUESTAS[r[0]] || {}; d = d[lengua] == null ? d.es : d[lengua]; return (r[1] && d ? d[r[1]] : d) || '';
  }
  var H = { TIPOS: TIPOS, CAMBIO: TIPO_CAMBIO_USD, noche: noche, total: total, cabe: cabe, dinero: dinero, aviso: aviso, turno: turno, dato: dato };
  if (typeof module !== 'undefined' && module.exports) module.exports = H; else raiz.Hotel = H;
})(this);
