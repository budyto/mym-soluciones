/* Panel del afiliado con menú lateral (2/12/2026, pedido de Budy con las referencias de Hidrolit).
   Lo de siempre (link, comisiones, interesados, cobros) lo pinta el script de index.html con los mismos id.
   Acá va lo nuevo: las vistas del menú, los primeros pasos, los números, la simulación, qué vender y la ayuda.
   Los precios salen de ../precios.js (los mismos de la web). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var SOPORTE = '5491133662080'; // el WhatsApp de MyM Soluciones que ya figura en el panel
  var VISTAS = ['inicio', 'clientes', 'cobros', 'vender', 'material', 'ayuda'];
  var yo = { nombre: '', codigo: '' };

  // ---------- vistas del menú (el link queda en la dirección: #cobros, #clientes…) ----------
  function mostrar(v) {
    if (VISTAS.indexOf(v) < 0) v = 'inicio';
    document.querySelectorAll('[data-v]').forEach(function (s) { s.hidden = s.getAttribute('data-v') !== v; });
    document.querySelectorAll('[data-vista]').forEach(function (a) {
      if (a.getAttribute('data-vista') === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', function () { mostrar(location.hash.slice(1)); window.scrollTo(0, 0); });

  // ---------- simulación y qué vender (con los precios de la web) ----------
  var OPCIONES = [['promo', 'Promo Redes + WhatsApp'], ['paquete', 'Paquete completo'], ['bot', 'Bot de WhatsApp'], ['seguimiento', 'Seguimiento de clientes'],
    ['llamadasInicial', 'Bot de llamadas Inicial'], ['landing', 'Landing de ventas'], ['web', 'Página web (desde)'], ['redesEsencial', 'Redes en automático Esencial'],
    ['redesProfesional', 'Redes en automático Profesional'], ['redesPremium', 'Redes en automático Premium'], ['orquestador', 'Orquestador (desde)']];
  var n = 2;
  function simular() {
    var A = window.AFI, s = A.P[$('sProd').value];
    $('sN').textContent = n; $('sTxt').textContent = n === 1 ? 'venta' : 'ventas';
    $('s1').textContent = A.pesos(n * (A.gana(s.instalacion || 0) + A.gana(s.mes || 0)));
    $('s2').textContent = A.pesos(n * A.gana(s.mes || 0));
  }
  var FICHAS = [['promo', 'promo', 'Promo Redes + WhatsApp', 'La más elegida: contenido, publicidad en Meta y Bot de WhatsApp, todo junto.'],
    ['bot', 'bot', 'Bot de WhatsApp y Seguimiento', 'Contesta al instante, agenda y le vuelve a escribir al que no compró.'],
    ['llamadas', 'llamadas', 'Bot de llamadas de WhatsApp', 'Atiende con voz las llamadas de WhatsApp y deja el resumen.'],
    ['landing', 'landing', 'Landing de ventas', 'Una página para un producto o una campaña, con botón a WhatsApp.'],
    ['web', 'web', 'Página web institucional', 'La empresa en internet, conectada a su WhatsApp.'],
    ['orquestador', 'automatizaciones', 'Sistema de automatizaciones', 'Agentes de inteligencia artificial que proponen y el dueño aprueba.'],
    ['redesEsencial', 'redes', 'Redes en automático', 'Contenido del mes hecho y publicado. Tres planes, sin instalación.']];
  function queVender() {
    var A = window.AFI;
    $('vProds').innerHTML = FICHAS.map(function (f) {
      var s = A.P[f[0]], desde = s.desde || f[0] === 'redesEsencial' ? 'desde ' : '';
      var precio = (s.instalacion ? A.pesos(s.instalacion) + ' + ' : '') + A.pesos(s.mes);
      var gana = (s.instalacion ? A.pesos(A.gana(s.instalacion)) + ' + ' : '') + A.pesos(A.gana(s.mes));
      return '<a class="prod" href="../productos/#' + f[1] + '"><div><h3>' + f[2] + '</h3><p>' + f[3] + '</p></div><div class="val">' + desde + precio
        + '<small>' + (s.instalacion ? 'instalación y por mes' : 'por mes') + '</small><span class="gan">Ganás ' + desde + gana + (s.mes ? ' por mes' : '') + '</span></div></a>';
    }).join('');
  }

  // ---------- ayuda: el tema elegido arma el mensaje de WhatsApp con su código ----------
  var TEMAS = ['Un cliente no me aparece', 'Comisiones y porcentajes', 'Cobros y factura', 'Mi link o mi código', 'Productos y precios', 'Otra consulta'];
  function ayuda() {
    $('temas').innerHTML = TEMAS.map(function (t) { return '<a class="tema" target="_blank" rel="noopener" data-tema="' + t + '">' + t + '</a>'; }).join('');
    pintarTemas();
  }
  function pintarTemas() {
    document.querySelectorAll('[data-tema]').forEach(function (a) {
      var txt = 'Hola, soy ' + (yo.nombre || 'afiliado') + (yo.codigo ? ', código ' + yo.codigo : '') + '. Tengo una consulta sobre: ' + a.getAttribute('data-tema') + '.';
      a.href = 'https://wa.me/' + SOPORTE + '?text=' + encodeURIComponent(txt);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('sProd') || !window.AFI) return;
    $('sProd').innerHTML = OPCIONES.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');
    $('sProd').onchange = simular;
    $('sMenos').onclick = function () { if (n > 1) { n--; simular(); } };
    $('sMas').onclick = function () { if (n < 50) { n++; simular(); } };
    simular(); queVender(); ayuda(); mostrar(location.hash.slice(1));
  });

  // ---------- lo que depende de sus datos: lo llama pintar() del panel ----------
  window.PANEL_EXTRA = function (f, ventas, ints, liqs, h) {
    yo = { nombre: String(f.nombre || '').split(' ')[0], codigo: f.codigo || '' };
    pintarTemas();
    var link = 'https://mymsoluciones.online/?a=' + f.codigo;
    $('waLink').href = 'https://wa.me/?text=' + encodeURIComponent('Te paso lo que hace MyM Soluciones para negocios: atienden el WhatsApp, arman webs y manejan las redes. Miralo acá: ' + link);
    // Primeros pasos: contrato, compartir (se cuenta hecho cuando ya hay un interesado o una venta) y primera venta.
    var vivas = ventas.filter(function (v) { return v.estado !== 'anulada'; });
    var hechos = [f.contrato === 'firmado', ints.length > 0 || vivas.length > 0, vivas.length > 0], actual = hechos.indexOf(false);
    ['av1', 'av2', 'av3'].forEach(function (id, k) {
      var li = $(id); li.classList.toggle('hecho', hechos[k]);
      if (k === actual) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    // Números
    var mes = new Date().toISOString().slice(0, 7);
    $('nInt').textContent = ints.length;
    $('nCli').textContent = ints.filter(function (i) { return i.estado === 'cliente'; }).length;
    $('nMes').textContent = h.pesos(vivas.filter(function (v) { return String(v.fecha || '').slice(0, 7) === mes; }).reduce(function (s, v) { return s + h.comision(v); }, 0));
    $('nTot').textContent = h.pesos(liqs.reduce(function (s, l) { return s + (Number(l.monto) || 0); }, 0));
  };
})();
