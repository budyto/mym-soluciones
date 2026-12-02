/* Panel del afiliado como el de Hidrolit que pasó Budy (2/12/2026), con la marca de MyM Soluciones.
   Lo de siempre (link, comisiones, interesados, cobros) lo pinta el script de index.html con los mismos id.
   Acá va lo nuevo: el menú, la barra de arriba, la bienvenida, los primeros pasos, la simulación, los números por período,
   productos con foto, contenido para descargar, el calendario de cobro, el perfil y la ayuda por WhatsApp.
   Los precios salen de ../precios.js (los mismos de la web). Las fotos, de las placas de propuesta/videos (sin precios). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var SOPORTE = '5491133662080'; // el WhatsApp de MyM Soluciones que ya figura en el panel
  var WEB = 'https://mymsoluciones.online';
  var FOTOS = '../../propuesta/videos/';
  var TITULOS = { inicio: 'Inicio', clientes: 'Tus clientes', productos: 'Productos y comisiones', material: 'Contenido para publicar', cobros: 'Comisiones y cobros', perfil: 'Mi perfil', ayuda: 'Ayuda' };
  var yo = { nombre: '', codigo: '' }, datos = null, h = null, periodo = '30';

  // ---------- vistas del menú (quedan en la dirección: #cobros, #productos…) ----------
  function mostrar(v) {
    if (!TITULOS[v]) v = 'inicio';
    document.querySelectorAll('[data-v]').forEach(function (s) { s.hidden = s.getAttribute('data-v') !== v; });
    document.querySelectorAll('[data-vista]').forEach(function (a) {
      if (a.getAttribute('data-vista') === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if ($('vTitulo')) $('vTitulo').textContent = TITULOS[v];
  }
  window.addEventListener('hashchange', function () { mostrar(location.hash.slice(1)); window.scrollTo(0, 0); });

  // ---------- copiar el link (los botones grandes) ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copia-link]'); if (!b) return;
    var t = ($(b.getAttribute('data-copia-link')) || {}).textContent || '', s = b.querySelector('span') || b, antes = s.textContent;
    var ok = function () { s.textContent = b.hasAttribute('data-ig') ? 'Copiado: pegalo en el sticker' : 'Copiado'; setTimeout(function () { s.textContent = antes; }, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, ok); else ok();
  });

  // ---------- productos (con los precios de la web) ----------
  var PRODUCTOS = [
    { k: 'promo', ficha: 'promo', n: 'Promo Redes + WhatsApp', d: 'La más elegida: contenido, publicidad en Meta y Bot de WhatsApp.' },
    { k: 'bot', ficha: 'bot', n: 'Bot de WhatsApp', d: 'Contesta al instante con sus precios y horarios, y agenda.', foto: 'bot-de-whatsapp.jpg' },
    { k: 'seguimiento', ficha: 'bot', n: 'Seguimiento de clientes', d: 'Le vuelve a escribir al que preguntó y no compró.', foto: 'seguimiento-de-clientes.jpg' },
    { k: 'paquete', ficha: 'bot', n: 'Paquete completo', d: 'Landing, Bot de WhatsApp y Seguimiento, conectados.', foto: 'paquete-completo.jpg' },
    { k: 'llamadas', ficha: 'llamadas', n: 'Bot de llamadas de WhatsApp', d: 'Atiende con voz las llamadas de WhatsApp y deja el resumen.' },
    { k: 'landing', ficha: 'landing', n: 'Landing de ventas', d: 'Una página para un producto o una campaña, con botón a WhatsApp.' },
    { k: 'web', ficha: 'web', n: 'Página web institucional', d: 'La empresa en internet, conectada a su WhatsApp.' },
    { k: 'orquestador', ficha: 'automatizaciones', n: 'Orquestador', d: 'Agentes de inteligencia artificial que proponen y el dueño aprueba.', foto: 'orquestador.jpg' },
    { k: 'empresa', ficha: 'automatizaciones', n: 'Empresa en automático', d: 'El Orquestador y el Paquete completo, conectados.', foto: 'empresa-en-automatico.jpg' },
    { k: 'redesEsencial', ficha: 'redes', n: 'Redes en automático Esencial', d: '4 reels, 4 carruseles y 20 historias por mes.', foto: 'redes-esencial.jpg' },
    { k: 'redesProfesional', ficha: 'redes', n: 'Redes en automático Profesional', d: '8 reels, 10 carruseles y 30 historias por mes.', foto: 'redes-profesional.jpg' },
    { k: 'redesPremium', ficha: 'redes', n: 'Redes en automático Premium', d: '12 reels, 14 carruseles, 40 historias y publicidad en Meta.', foto: 'redes-premium.jpg' }
  ];
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function precioTxt(s) { var A = window.AFI, d = s.desde ? 'desde ' : ''; return s.instalacion ? d + A.pesos(s.instalacion) + ' de instalación + ' + A.pesos(s.mes) + ' por mes' : A.pesos(s.mes) + ' por mes'; }
  function ganaTxt(s) { var A = window.AFI, d = s.desde ? 'desde ' : ''; return s.instalacion ? d + A.pesos(A.gana(s.instalacion)) + ' + ' + A.pesos(A.gana(s.mes)) + '/mes' : A.pesos(A.gana(s.mes)) + ' por mes'; }
  function foto(p) { return p.foto ? '<img src="' + FOTOS + p.foto + '" alt="" loading="lazy">' : '<span>' + esc(p.n) + '</span>'; }
  function pintarProductos() {
    var q = String(($('pBuscar') || {}).value || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    var A = window.AFI, link = linkDe();
    $('vProds').innerHTML = PRODUCTOS.filter(function (p) { return !q || (p.n + ' ' + p.d).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(q) >= 0; }).map(function (p) {
      var s = A.P[p.k];
      return '<article class="prod-card"><div class="foto">' + foto(p) + '</div><h3>' + esc(p.n) + '</h3><p class="precio">' + esc(precioTxt(s)) + '</p>'
        + '<div class="gana-box"><small>Por venta ganás</small><b>' + esc(ganaTxt(s)) + '</b></div>'
        + '<div class="acc"><button class="btn" type="button" data-copia-texto="' + esc(link) + '"><span>Copiar mi link</span></button><a class="ver" href="../productos/#' + p.ficha + '">Ver la ficha y el mensaje listo</a></div></article>';
    }).join('') || '<p class="vacio">No hay productos con ese nombre.</p>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copia-texto]'); if (!b) return;
    var s = b.querySelector('span'), antes = s.textContent, ok = function () { s.textContent = 'Copiado'; setTimeout(function () { s.textContent = antes; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-copia-texto')).then(ok, ok); else ok();
  });
  function linkDe() { return WEB + '/?a=' + (yo.codigo || 'TU-CODIGO'); }

  // ---------- contenido: las placas oficiales, para descargar ----------
  function pintarPlacas() {
    var vistas = {}, lista = PRODUCTOS.filter(function (p) { if (!p.foto || vistas[p.foto]) return false; vistas[p.foto] = 1; return true; });
    $('vPlacas').innerHTML = lista.map(function (p) {
      return '<a class="placa" href="' + FOTOS + p.foto + '" download><img src="' + FOTOS + p.foto + '" alt="Placa de ' + esc(p.n) + '" loading="lazy"><b>' + esc(p.n.replace(/ (Esencial|Profesional|Premium)$/, ' $1')) + '</b><span>Descargar la placa</span></a>';
    }).join('');
  }

  // ---------- simulación ----------
  var n = 2;
  function simular() {
    var A = window.AFI, p = PRODUCTOS.filter(function (x) { return x.k === $('sProd').value; })[0], s = A.P[p.k];
    $('sN').textContent = n; $('sTxt').textContent = n === 1 ? 'venta' : 'ventas';
    var primero = A.gana(s.instalacion || 0) + A.gana(s.mes || 0);
    $('s1').textContent = (s.desde ? 'desde ' : '') + A.pesos(n * primero);
    $('s2').textContent = (s.desde ? 'desde ' : '') + A.pesos(n * A.gana(s.mes || 0));
    $('sPor').textContent = 'Ganás ' + A.pesos(primero) + ' por venta el primer mes';
    var img = $('sImg'); if (p.foto) { img.src = FOTOS + p.foto; img.hidden = false; } else img.hidden = true;
    var d = proximoDia10(new Date(Date.now() + 10 * 864e5));
    $('sNota').textContent = 'Si las vendés hoy, se confirman en 10 días y entran en la liquidación del ' + d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long' }) + '. Es un ejemplo con los precios de la web, no una promesa de ingresos.';
  }
  function proximoDia10(desde) { return new Date(desde.getFullYear(), desde.getMonth() + (desde.getDate() > 10 ? 1 : 0), 10); }

  // ---------- números por período ----------
  function rango(p) {
    var hoy = new Date(), ini, fin = new Date(hoy.getTime() + 864e5);
    if (p === '7' || p === '30') ini = new Date(hoy.getTime() - Number(p) * 864e5);
    else if (p === 'mes') ini = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    else if (p === 'mesant') { ini = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1); fin = new Date(hoy.getFullYear(), hoy.getMonth(), 1); }
    else ini = new Date(2000, 0, 1);
    return [ini.getTime(), fin.getTime()];
  }
  function cuando(x) { var f = x.creado || x.fecha; if (!f) return 0; if (f.seconds) return f.seconds * 1000; if (f.toDate) return f.toDate().getTime(); var d = new Date(String(f).length === 10 ? f + 'T12:00:00' : f); return isNaN(d) ? 0 : d.getTime(); }
  function pintarNumeros() {
    if (!datos) return;
    var r = rango(periodo), en = function (x) { var t = cuando(x); return t >= r[0] && t < r[1]; };
    var ints = datos.ints.filter(en), cli = ints.filter(function (i) { return i.estado === 'cliente'; });
    var vtas = datos.vivas.filter(en), com = vtas.reduce(function (s, v) { return s + h.comision(v); }, 0), vend = vtas.reduce(function (s, v) { return s + (Number(v.monto) || 0); }, 0);
    $('nInt').textContent = ints.length; $('nCli').textContent = cli.length; $('nMes').textContent = h.pesos(com);
    $('nVend').textContent = 'En el período · vendido ' + h.pesos(vend);
    $('nConv').textContent = (ints.length ? Math.round(100 * cli.length / ints.length) : 0) + ' %';
    var tc = datos.ints.filter(function (i) { return i.estado === 'cliente'; }).length;
    $('nDesde').innerHTML = 'Desde que empezaste: <b>' + datos.ints.length + '</b> interesados · <b>' + tc + '</b> clientes · <b>' + h.pesos(datos.vivas.reduce(function (s, v) { return s + h.comision(v); }, 0)) + '</b> en comisiones';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-per]'); if (!b) return;
    periodo = b.getAttribute('data-per');
    document.querySelectorAll('[data-per]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    pintarNumeros();
  });

  // ---------- calendario de cobro del mes ----------
  function pintarCalendario() {
    var hoy = new Date(), y = hoy.getFullYear(), m = hoy.getMonth(), dias = new Date(y, m + 1, 0).getDate();
    // 5 días hábiles desde el 10 (sin sábados ni domingos; los feriados pueden correrlo)
    var fin = 10, habiles = 0; while (habiles < 5 && fin < dias) { fin++; var dw = new Date(y, m, fin).getDay(); if (dw !== 0 && dw !== 6) habiles++; }
    var html = '';
    for (var d = 1; d <= dias; d++) html += '<i class="' + (d < 10 ? 'f1' : d === 10 ? 'f2' : d <= fin ? 'f3' : '') + (d === hoy.getDate() ? ' hoy' : '') + '" title="' + d + '"></i>';
    $('cDias').style.gridTemplateColumns = 'repeat(' + dias + ',1fr)';
    $('cDias').innerHTML = html;
    $('cDias').insertAdjacentHTML('afterend', '');
    var mes = hoy.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
    $('cMes').textContent = 'Así funciona cada mes · ' + mes.charAt(0).toUpperCase() + mes.slice(1);
    $('cHoy').textContent = hoy.getDate() < 10 ? 'Hoy confirmamos ventas' : hoy.getDate() === 10 ? 'Hoy liquidamos' : hoy.getDate() <= fin ? 'Hoy facturás y cobrás' : 'Hoy sumás ventas';
    var p = proximoDia10(hoy);
    $('cProx').textContent = p.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, function (c) { return c.toUpperCase(); });
  }

  // ---------- ayuda: el motivo y el mensaje arman el WhatsApp con su código ----------
  var tema = '';
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tema]'); if (!b) return;
    tema = b.getAttribute('data-tema');
    document.querySelectorAll('[data-tema]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
  });
  function avisoAyuda(t, tipo) { var a = $('aAviso'); a.textContent = t; a.className = 'aviso ' + tipo; }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('sProd') || !window.AFI) return;
    $('sProd').innerHTML = PRODUCTOS.map(function (p) { return '<option value="' + p.k + '">' + esc(p.n) + (window.AFI.P[p.k].desde ? ' (desde)' : '') + '</option>'; }).join('');
    $('sProd').onchange = simular;
    $('sMenos').onclick = function () { if (n > 1) { n--; simular(); } };
    $('sMas').onclick = function () { if (n < 50) { n++; simular(); } };
    $('pBuscar').addEventListener('input', pintarProductos);
    $('formAyuda').addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = ($('aMsg').value || '').trim(), asunto = ($('aAsunto').value || '').trim();
      if (!tema) return avisoAyuda('Elegí el motivo de tu consulta.', 'error');
      if (msg.length < 5) return avisoAyuda('Contanos qué pasó en el mensaje.', 'error');
      var t = 'Hola, soy ' + (yo.nombre || 'afiliado') + (yo.codigo ? ', código ' + yo.codigo : '') + '.\nConsulta: ' + tema + (asunto ? ' · ' + asunto : '') + '\n\n' + msg;
      window.open('https://wa.me/' + SOPORTE + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
      avisoAyuda('Listo: se abrió WhatsApp con tu consulta. Mandala desde ahí y te respondemos por ese mismo chat.', 'ok');
    });
    simular(); pintarProductos(); pintarPlacas(); pintarCalendario(); mostrar(location.hash.slice(1));
  });

  // ---------- lo que depende de sus datos: lo llama pintar() del panel ----------
  window.PANEL_EXTRA = function (f, ventas, ints, liqs, ayudas) {
    h = ayudas;
    var nombre = String(f.nombre || ''), primero = nombre.split(' ')[0], inicial = (primero.charAt(0) || 'A').toUpperCase();
    yo = { nombre: primero, codigo: f.codigo || '' };
    ['vAvatar', 'vAvatar2', 'vAvatar3'].forEach(function (id) { $(id).textContent = inicial; });
    $('vNombre').textContent = nombre;
    var link = linkDe(), firmado = f.contrato === 'firmado';
    // bienvenida y estado de la cuenta
    if (firmado) $('avisoContrato').innerHTML = '<b>¡Bienvenido a bordo, ' + esc(primero) + '! Tu cuenta está activa.</b> Acá abajo está tu link de afiliado, listo para compartir. Para volver a entrar: mymsoluciones.online/afiliados/panel, con tu mail.';
    var chip = $('chipCuenta'); chip.classList.toggle('falta', !firmado);
    chip.lastChild.textContent = firmado ? 'Tu cuenta está activa' : 'Falta firmar tu contrato';
    $('waLink').href = 'https://wa.me/?text=' + encodeURIComponent('Te paso lo que hace MyM Soluciones para negocios: atienden el WhatsApp, arman webs y manejan las redes. Miralo acá: ' + link);
    // primeros pasos: contrato, compartir (hecho cuando ya hay un interesado o una venta) y primera venta
    var vivas = ventas.filter(function (v) { return v.estado !== 'anulada'; });
    var hechos = [firmado, ints.length > 0 || vivas.length > 0, vivas.length > 0], actual = hechos.indexOf(false);
    ['av1', 'av2', 'av3'].forEach(function (id, k) {
      var li = $(id); li.classList.toggle('hecho', hechos[k]);
      if (k === actual) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    datos = { ints: ints, vivas: vivas }; pintarNumeros(); pintarProductos();
    // perfil
    $('pNombre').textContent = nombre; $('pMail').textContent = f.email || ''; $('pLink').textContent = link;
    $('pCuenta').innerHTML = f.estado === 'baja' ? '<span class="estado no">De baja</span>' : '<span class="estado ok">Activa</span>';
    $('pContrato').innerHTML = firmado ? '<span class="estado ok">Firmado' + (f.contratoFecha ? ' el ' + new Date(f.contratoFecha + 'T12:00:00').toLocaleDateString('es-AR') : '') + '</span>' : '<span class="estado no">Falta firmar</span>';
    var alta = f.alta ? new Date(String(f.alta).slice(0, 10) + 'T12:00:00') : null;
    $('pDesde').textContent = alta && !isNaN(alta) ? alta.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }) : '—';
    $('pWa').textContent = f.whatsapp || 'Sin cargar';
  };
})();
