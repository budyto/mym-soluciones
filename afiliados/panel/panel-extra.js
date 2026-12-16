/* Panel del afiliado como el de Hidrolit que pasó Budy (2/12/2026), con la marca de MyM Soluciones.
   Lo de siempre (link, comisiones, interesados, cobros) lo pinta el script de index.html con los mismos id.
   Acá va lo nuevo: el menú, la barra de arriba, la bienvenida, los primeros pasos, la simulación, los números por período,
   productos con foto, contenido para descargar, el calendario de cobro, el perfil y la ayuda por WhatsApp.
   Los precios salen de ../precios.js (los mismos de la web). Las fotos son las portadas de ../portadas (una por producto, sin precios).
   «Ver la ficha y el mensaje listo» abre la ficha de ../productos en un modal, sin salir del panel (Budy, 2/12/2026).
   15/12/2026 (Budy): Mis Créditos se suma al programa. Sus planes van en Productos con el link miscreditos.app/?a=CÓDIGO;
   no tienen portadas ni videos en Contenido (el material es el de @miscreditos.app). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var SOPORTE = '5491133662080'; // el WhatsApp de MyM Soluciones que ya figura en el panel
  var WEB = 'https://mymsoluciones.online', WEB_MC = 'https://miscreditos.app';
  var FOTOS = '../portadas/';
  var TITULOS = { inicio: 'Inicio', clientes: 'Tus clientes', encuesta: 'Encuesta en el local', productos: 'Productos y comisiones', material: 'Contenido para publicar', cobros: 'Comisiones y cobros', perfil: 'Mi perfil', ayuda: 'Ayuda' };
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
    { k: 'bot', ficha: 'bot', n: 'Bot de WhatsApp', d: 'Contesta al instante con sus precios y horarios, y agenda.' },
    { k: 'seguimiento', ficha: 'bot', n: 'Seguimiento de clientes', d: 'Le vuelve a escribir al que preguntó y no compró.' },
    { k: 'paquete', ficha: 'bot', n: 'Paquete completo', d: 'Landing, Bot de WhatsApp y Seguimiento, conectados.' },
    { k: 'atencion', ficha: 'atencion', n: 'Combo Atención total', d: 'Bot de WhatsApp, Bot de llamadas y Seguimiento: atiende mensajes y llamadas, y le escribe al que no compró. 14 días de prueba.' },
    { k: 'llamadas', ficha: 'llamadas', n: 'Bot de llamadas de WhatsApp', d: 'Atiende con voz las llamadas de WhatsApp y deja el resumen.' },
    { k: 'landing', ficha: 'landing', n: 'Landing de ventas', d: 'Una página para un producto o una campaña, con botón a WhatsApp.' },
    { k: 'web', ficha: 'web', n: 'Página web institucional', d: 'La empresa en internet, conectada a su WhatsApp.' },
    { k: 'orquestador', ficha: 'automatizaciones', n: 'Orquestador', d: 'Agentes de inteligencia artificial que proponen y el dueño aprueba.' },
    { k: 'empresa', ficha: 'automatizaciones', n: 'Empresa en automático', d: 'El Orquestador y el Paquete completo, conectados.' },
    { k: 'redesEsencial', ficha: 'redes', n: 'Redes en automático Esencial', d: '4 reels, 4 carruseles y 20 historias por mes.' },
    { k: 'redesProfesional', ficha: 'redes', n: 'Redes en automático Profesional', d: '8 reels, 10 carruseles y 30 historias por mes.' },
    { k: 'redesPremium', ficha: 'redes', n: 'Redes en automático Premium', d: '12 reels, 14 carruseles, 40 historias y publicidad en Meta.' },
    // Mis Créditos (15/12/2026): sistema de gestión para financieras y prestamistas. mc: el link va a miscreditos.app.
    { k: 'mcEsencial', ficha: 'mis-creditos', mc: true, n: 'Mis Créditos Esencial', d: 'Para financieras y prestamistas: cartera, cobradores por zona, caja y rendiciones.' },
    { k: 'mcProfesional', ficha: 'mis-creditos', mc: true, n: 'Mis Créditos Profesional', d: 'Para financieras: lo del Esencial, asistente de WhatsApp, Mercado Pago automático, factura ARCA y consultas BCRA.' },
    { k: 'mcCorporativo', ficha: 'mis-creditos', mc: true, n: 'Mis Créditos Corporativo', d: 'Para financieras que crecen: lo del Profesional y un orquestador que revisa la operación.' }
  ];
  var SOL_PRODUCTOS = PRODUCTOS.filter(function (p) { return !p.mc; }); // los que tienen portada y video en Contenido
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // Mis Créditos: abono por mes más la implementación, que es un pago único.
  var IMPL = function () { return window.AFI.P.mcImplementacion.instalacion; };
  function precioTxt(s) { var A = window.AFI, d = s.desde ? 'desde ' : ''; if (s.empresa === 'Mis Créditos') return A.pesos(s.mes) + ' por mes + ' + A.pesos(IMPL()) + ' de implementación'; return s.instalacion ? d + A.pesos(s.instalacion) + ' de instalación + ' + A.pesos(s.mes) + ' por mes' : A.pesos(s.mes) + ' por mes'; }
  function ganaTxt(s) { var A = window.AFI, d = s.desde ? 'desde ' : ''; if (s.empresa === 'Mis Créditos') return A.pesos(A.gana(IMPL())) + ' + ' + A.pesos(A.gana(s.mes)) + '/mes'; return s.instalacion ? d + A.pesos(A.gana(s.instalacion)) + ' + ' + A.pesos(A.gana(s.mes)) + '/mes' : A.pesos(A.gana(s.mes)) + ' por mes'; }
  SOL_PRODUCTOS.forEach(function (p) { p.foto = p.k + '.jpg'; });
  function foto(p) {
    // Mis Créditos no tiene portada de Soluciones: una placa con su marca (negro y dorado, como miscreditos.app).
    if (p.mc) return '<span class="mc-placa"><small>Mis Créditos</small><b>' + esc(p.n.replace('Mis Créditos ', '')) + '</b><em>Para financieras y prestamistas</em></span>';
    return p.foto ? '<img src="' + FOTOS + p.foto + '" alt="" loading="lazy">' : '<span>' + esc(p.n) + '</span>';
  }
  function pintarProductos() {
    var q = String(($('pBuscar') || {}).value || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    var A = window.AFI;
    $('vProds').innerHTML = PRODUCTOS.filter(function (p) { return !q || (p.n + ' ' + p.d).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(q) >= 0; }).map(function (p) {
      var s = A.P[p.k];
      return '<article class="prod-card"><div class="foto">' + foto(p) + '</div><h3>' + esc(p.n) + '</h3><p class="precio">' + esc(precioTxt(s)) + '</p>'
        + '<div class="gana-box"><small>Por venta ganás</small><b>' + esc(ganaTxt(s)) + '</b></div>'
        + '<div class="acc"><button class="btn" type="button" data-copia-texto="' + esc(linkDe(p)) + '"><span>Copiar mi link</span></button><a class="ver" href="../productos/#' + p.ficha + '" data-ficha="' + p.ficha + '" data-prod="' + p.k + '">Ver la ficha y el mensaje listo</a></div></article>';
    }).join('') || '<p class="vacio">No hay productos con ese nombre.</p>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copia-texto]'); if (!b) return;
    var s = b.querySelector('span'), antes = s.textContent, ok = function () { s.textContent = 'Copiado'; setTimeout(function () { s.textContent = antes; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-copia-texto')).then(ok, ok); else ok();
  });
  function linkDe(p) { return (p && p.mc ? WEB_MC : WEB) + '/?a=' + (yo.codigo || 'TU-CODIGO'); }

  // ---------- la ficha y el mensaje listo, en un modal ----------
  // Se trae la ficha de ../productos (la misma que ve cualquiera), así hay un solo texto que mantener.
  var RUTA_FICHAS = new URL('../productos/', location.href).pathname, fichas = null;
  function traerFichas() {
    if (!fichas) fichas = fetch('../productos/', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); })
      .catch(function (e) { fichas = null; throw e; });
    return fichas;
  }
  function abrirFicha(id, k) {
    var dlg = $('dlgFicha'), cuerpo = $('dfCuerpo'), p = PRODUCTOS.filter(function (x) { return x.k === k; })[0];
    if (!dlg || !dlg.showModal) return false;
    $('dfFoto').src = FOTOS + (p && p.foto ? p.foto : 'promo.jpg'); $('dfFoto').hidden = !!(p && p.mc);
    $('dfLink').setAttribute('data-copia-texto', linkDe(p));
    cuerpo.innerHTML = '<p class="df-cargando">Cargando la ficha…</p>';
    dlg.showModal(); dlg.scrollTop = 0;
    traerFichas().then(function (doc) {
      doc.querySelectorAll('.msj').forEach(function (m, i) { m.setAttribute('data-i', i); }); // mismo lugar que en la página de fichas: comparten lo que cambió
      var f = doc.getElementById(id);
      if (!f) throw new Error('sin ficha ' + id);
      f = document.importNode(f, true); f.removeAttribute('id');
      cuerpo.innerHTML = ''; cuerpo.appendChild(f);
      $('dfTitulo').textContent = f.querySelector('h2') ? f.querySelector('h2').textContent : (p ? p.n : 'Ficha');
      window.AFI.pintar(cuerpo);
      if (window.AFI_MENSAJES) window.AFI_MENSAJES(cuerpo, RUTA_FICHAS);
    }).catch(function () {
      cuerpo.innerHTML = '<p class="df-cargando">No se pudo cargar la ficha. <a href="../productos/#' + id + '">Abrila en otra página</a>.</p>';
    });
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-ficha]');
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && abrirFicha(a.getAttribute('data-ficha'), a.getAttribute('data-prod'))) e.preventDefault();
  });
  (function () {
    var dlg = $('dlgFicha'); if (!dlg) return;
    $('dfCerrar').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); // tocar afuera cierra
  })();

  // ---------- contenido para publicar, como el de Hidrolit (Budy, 2/12/2026) ----------
  // Por producto: la portada (../portadas) y, si tiene, el video del plan (../../propuesta/videos, los mismos de la propuesta).
  // Filtros Todo / Fotos / Videos, buscador (atajo «/»), «Elegir producto» y un visor con anterior, siguiente y descarga.
  var VIDEOS = '../../propuesta/videos/';
  var VIDEO_DE = { bot: 'bot-de-whatsapp', seguimiento: 'seguimiento-de-clientes', paquete: 'paquete-completo', orquestador: 'orquestador', empresa: 'empresa-en-automatico', redesEsencial: 'redes-esencial', redesProfesional: 'redes-profesional', redesPremium: 'redes-premium' };
  var slug = function (t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var PIEZAS = [];
  SOL_PRODUCTOS.forEach(function (p) {
    PIEZAS.push({ g: p, tipo: 'foto', n: 'Portada para historias', url: FOTOS + p.k + '.jpg', ext: 'JPG', baja: 'mym-soluciones-' + slug(p.n) + '-portada.jpg' });
    if (VIDEO_DE[p.k]) PIEZAS.push({ g: p, tipo: 'video', n: 'Video del producto', url: VIDEOS + VIDEO_DE[p.k] + '.mp4', poster: VIDEOS + VIDEO_DE[p.k] + '.jpg', ext: 'MP4', baja: 'mym-soluciones-' + slug(p.n) + '-video.mp4' });
  });
  var mat = { tipo: 'todo', q: '', prod: '', vistas: [] };
  function peso(b) { return b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.round(b / 1024) + ' KB'; }
  function medir() { // el tamaño real de cada archivo, sin bajarlo
    PIEZAS.forEach(function (x, k) {
      fetch(x.url, { method: 'HEAD' }).then(function (r) {
        var b = +r.headers.get('content-length'); if (!b) return;
        x.peso = peso(b);
        document.querySelectorAll('[data-peso="' + k + '"]').forEach(function (e) { e.textContent = x.ext + ' · ' + x.peso; });
      }).catch(function () {});
    });
  }
  var ICO_FOTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>';
  var ICO_VIDEO = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  function cuenta(f, v) { return [f ? f + (f === 1 ? ' foto' : ' fotos') : '', v ? v + (v === 1 ? ' video' : ' videos') : ''].filter(Boolean).join(' · '); }
  function pintarPlacas() {
    if (!$('mGrupos')) return;
    var q = slug(mat.q).replace(/-/g, ' ');
    var pasa = function (x) { return (!mat.prod || x.g.k === mat.prod) && (!q || slug(x.g.n + ' ' + x.g.d).replace(/-/g, ' ').indexOf(q) >= 0); };
    var base = PIEZAS.filter(pasa);
    $('nTodo').textContent = base.length;
    $('nFoto').textContent = base.filter(function (x) { return x.tipo === 'foto'; }).length;
    $('nVideo').textContent = base.filter(function (x) { return x.tipo === 'video'; }).length;
    mat.vistas = base.filter(function (x) { return mat.tipo === 'todo' || x.tipo === mat.tipo; });
    var html = '';
    SOL_PRODUCTOS.forEach(function (p) {
      var del = mat.vistas.filter(function (x) { return x.g === p; }); if (!del.length) return;
      var f = PIEZAS.filter(function (x) { return x.g === p && x.tipo === 'foto'; }).length, v = PIEZAS.filter(function (x) { return x.g === p && x.tipo === 'video'; }).length;
      html += '<section class="mat-grupo" id="c-' + p.k + '"><header><img src="' + FOTOS + p.k + '.jpg" alt="" width="84" height="84" loading="lazy"><div><h2>' + esc(p.n) + '</h2><span>' + cuenta(f, v) + '</span></div></header>'
        + '<div class="mat-sub"><span>' + (mat.tipo === 'foto' ? 'Fotos' : mat.tipo === 'video' ? 'Videos' : 'Fotos y videos') + '</span><i></i><b>' + del.length + '</b></div><div class="mat-grilla">'
        + del.map(function (x) {
          var n = mat.vistas.indexOf(x), k = PIEZAS.indexOf(x);
          return '<button class="mat-pieza" type="button" data-pieza="' + n + '" aria-label="Ver ' + esc(x.n + ' de ' + p.n) + '"><span class="mat-tipo">' + (x.tipo === 'video' ? ICO_VIDEO + 'Video' : ICO_FOTO + 'Foto') + '</span>'
            + '<span class="mat-img"><img src="' + (x.poster || x.url) + '" alt="" loading="lazy">' + (x.tipo === 'video' ? '<span class="mat-play">' + ICO_VIDEO + '</span>' : '') + '</span>'
            + '<span class="mat-pie"><b>' + esc(x.n) + '</b><small data-peso="' + k + '">' + x.ext + (x.peso ? ' · ' + x.peso : '') + '</small></span></button>';
        }).join('') + '</div></section>';
    });
    $('mGrupos').innerHTML = html;
    $('mVacio').hidden = !!html;
  }
  function pintarMenu() {
    $('mMenu').innerHTML = '<button type="button" data-prod="">Todos los productos</button>' + SOL_PRODUCTOS.map(function (p) {
      return '<button type="button" data-prod="' + p.k + '"><img src="' + FOTOS + p.k + '.jpg" alt="" width="32" height="32" loading="lazy">' + esc(p.n) + '</button>';
    }).join('');
  }
  function menu(abrir) { $('mMenu').hidden = !abrir; $('mElegir').setAttribute('aria-expanded', abrir ? 'true' : 'false'); }
  // el visor
  var actual = 0;
  function ver(n) {
    var x = mat.vistas[n], dlg = $('dlgPieza'); if (!x || !dlg) return;
    actual = n;
    $('dpTitulo').textContent = x.n;
    $('dpMeta').textContent = x.g.n + ' · ' + (x.tipo === 'video' ? 'Video' : 'Foto') + ' · ' + x.ext + (x.peso ? ' · ' + x.peso : '');
    $('dpCuenta').textContent = (n + 1) + ' de ' + mat.vistas.length;
    $('dpMedio').innerHTML = (x.tipo === 'video'
      ? '<video src="' + x.url + '" poster="' + x.poster + '" controls playsinline preload="metadata"></video>'
      : '<img src="' + x.url + '" alt="' + esc(x.n + ' de ' + x.g.n) + '">')
      + '<a class="dp-abrir" href="' + x.url + '" target="_blank" rel="noopener" aria-label="Abrir en otra pestaña"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>';
    $('dpBajar').href = x.url; $('dpBajar').setAttribute('download', x.baja);
    $('dpAnt').disabled = n === 0; $('dpSig').disabled = n === mat.vistas.length - 1;
    if (!dlg.open) dlg.showModal();
  }
  function iniciarMaterial() {
    if (!$('mGrupos')) return;
    pintarMenu(); medir();
    $('mBuscar').addEventListener('input', function () { mat.q = this.value; pintarPlacas(); });
    document.querySelectorAll('.mat-tipos button').forEach(function (b) {
      b.addEventListener('click', function () {
        mat.tipo = b.getAttribute('data-tipo');
        document.querySelectorAll('.mat-tipos button').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        pintarPlacas();
      });
    });
    $('mElegir').addEventListener('click', function (e) { e.stopPropagation(); menu($('mMenu').hidden); });
    $('mMenu').addEventListener('click', function (e) {
      var b = e.target.closest('[data-prod]'); if (!b) return;
      mat.prod = b.getAttribute('data-prod'); menu(false);
      var p = PRODUCTOS.filter(function (x) { return x.k === mat.prod; })[0];
      $('mElegirTxt').textContent = p ? p.n : 'Elegir producto';
      $('mElegir').classList.toggle('activo', !!p);
      pintarPlacas();
    });
    document.addEventListener('click', function (e) { if (!$('mMenu').hidden && !e.target.closest('.mat-elegir')) menu(false); });
    $('mGrupos').addEventListener('click', function (e) { var b = e.target.closest('[data-pieza]'); if (b) ver(+b.getAttribute('data-pieza')); });
    $('dpAnt').addEventListener('click', function () { ver(actual - 1); });
    $('dpSig').addEventListener('click', function () { ver(actual + 1); });
    $('dpCerrar').addEventListener('click', function () { $('dlgPieza').close(); });
    $('dlgPieza').addEventListener('click', function (e) { if (e.target === this) this.close(); });
    $('dlgPieza').addEventListener('close', function () { $('dpMedio').innerHTML = ''; }); // así el video deja de sonar
    document.addEventListener('keydown', function (e) {
      if ($('dlgPieza').open) {
        if (e.key === 'ArrowLeft' && actual > 0) ver(actual - 1);
        if (e.key === 'ArrowRight' && actual < mat.vistas.length - 1) ver(actual + 1);
        return;
      }
      if (e.key === 'Escape' && !$('mMenu').hidden) return menu(false);
      var a = document.activeElement, escribiendo = a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
      if (e.key === '/' && !escribiendo && !document.querySelector('[data-v="material"]').hidden) { e.preventDefault(); $('mBuscar').focus(); }
    });
  }


  // ---------- simulación ----------
  var n = 2;
  function simular() {
    var A = window.AFI, p = PRODUCTOS.filter(function (x) { return x.k === $('sProd').value; })[0], s = A.P[p.k];
    $('sN').textContent = n; $('sTxt').textContent = n === 1 ? 'venta' : 'ventas';
    var primero = A.gana(s.empresa === 'Mis Créditos' ? IMPL() : s.instalacion || 0) + A.gana(s.mes || 0);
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
    var clics = (window.VISITAS || []).filter(en);
    $('nClics').textContent = clics.length;
    $('nInt').textContent = ints.length; $('nCli').textContent = cli.length; $('nMes').textContent = h.pesos(com);
    $('nVend').textContent = 'En el período · vendido ' + h.pesos(vend);
    $('nConv').textContent = (clics.length ? Math.round(100 * cli.length / clics.length) : 0) + ' % de conversión (clientes cada 100 clics)';
    var tc = datos.ints.filter(function (i) { return i.estado === 'cliente'; }).length, tv = (window.VISITAS || []).length;
    $('nDesde').innerHTML = 'Desde que empezaste: <b>' + tv + '</b> clics · <b>' + datos.ints.length + '</b> interesados · <b>' + tc + '</b> clientes · <b>' + h.pesos(datos.vivas.reduce(function (s, v) { return s + h.comision(v); }, 0)) + '</b> en comisiones';
    if (window.PANEL_GRAFICOS) window.PANEL_GRAFICOS(r, en, ints);
  }
  window.PANEL_NUMEROS = function () { pintarNumeros(); };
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
    // los números abajo, como en Hidrolit: 1, 5, 10, el último día de cobro y el último del mes
    var marcas = [1, 5, 10, fin, dias], nums = '';
    for (var n = 1; n <= dias; n++) nums += '<span>' + (marcas.indexOf(n) >= 0 ? n : '') + '</span>';
    if ($('cNums')) { $('cNums').style.gridTemplateColumns = 'repeat(' + dias + ',1fr)'; $('cNums').innerHTML = nums; }
    // la etapa de hoy, marcada «Ahora»
    var dh = hoy.getDate(), fase = dh < 10 ? '1' : dh === 10 ? '2' : dh <= fin ? '3' : '';
    document.querySelectorAll('.fases [data-fase]').forEach(function (f) { f.classList.toggle('ahora', f.getAttribute('data-fase') === fase); });
    var ant = new Date(y, m - 1, 1);
    if ($('qfConcepto')) $('qfConcepto').textContent = '«Comisiones por recomendación de clientes, programa de afiliados de MyM Soluciones y Mis Créditos. Período ' + String(ant.getMonth() + 1).padStart(2, '0') + '/' + ant.getFullYear() + '»';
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
    ayudaRapida(tema);
  });
  // la ayuda rápida de cada motivo, con la solución y a dónde ir (Budy, 2/12/2026: como la de Hidrolit)
  var AYUDA = {
    'Un cliente no me aparece': ['Un negocio queda a tu nombre si entró por tu link en los últimos 30 días o si lo cargaste vos en «Tus clientes» con su WhatsApp. Si ya hablaba con nosotros antes o entró por el link de otra persona, no cuenta como tuyo. Los que cargás aparecen apenas los guardás; la venta, cuando el equipo la confirma.', '#clientes', 'Ir a Tus clientes'],
    'Comisiones y porcentajes': ['Ganás el 10 % del precio final con IVA que paga el cliente, en MyM Soluciones y en Mis Créditos: de la instalación o implementación y de cada mes, mientras siga con nosotros; si paga el plan anual, el 10 % de lo que paga, de una vez. Las ventas que se dan de baja dentro de los 10 días de arrepentimiento no generan comisión.', '#productos', 'Ver cuánto ganás por producto'],
    'Pagos y cobros': ['Del 1 al 9 confirmamos las ventas del mes anterior. El día 10 te mandamos el detalle, nos facturás y te transferimos dentro de los 5 días hábiles. Se cobra desde $ 100.000: si no llegás, se acumula para el mes siguiente.', '#cobros', 'Ver tu calendario de cobro'],
    'Datos de cobro y factura': ['La cuenta tiene que estar a tu nombre, con el mismo CUIT que factura. Al escribir tu CUIT lo verificamos con ARCA y completamos tu razón social, tu condición de IVA y tu domicilio. La factura va a Electro MyM S.R.L., CUIT 30-71918694-3.', '#cobros', 'Cargar mis datos de cobro'],
    'Mi link o mi código': ['Tu link es mymsoluciones.online/?a= y tu código; para financieras y prestamistas, miscreditos.app/?a= y tu código. El negocio que entra por ahí queda a tu nombre durante 30 días. Para saber qué publicación te trae más gente, armá un link con etiqueta para cada una.', '#inicio', 'Armar un link con etiqueta'],
    'Productos y precios': ['Los precios son los finales con IVA, los mismos de mymsoluciones.online y de miscreditos.app. En cada producto tenés la ficha con lo que incluye, qué contestar cuando dudan y un mensaje listo para mandar.', '#productos', 'Ver los productos'],
    'Mi cuenta y mis datos': ['Tu WhatsApp y tus redes se cambian en Mi perfil. Si no te llegó el mail para confirmar la cuenta, revisá el correo no deseado o pedilo de nuevo desde Inicio. Nunca te vamos a pedir tu contraseña.', '#perfil', 'Ir a Mi perfil'],
    'Material para publicar': ['En Contenido tenés las portadas y los videos oficiales de cada producto, para bajar en máxima calidad. Publicalos siempre con tu link. Si necesitás otra pieza, pedila desde ahí mismo.', '#material', 'Ver el contenido'],
    'Otra consulta': ['Contanos abajo qué necesitás, con el mayor detalle que puedas, y te respondemos por WhatsApp.', '', '']
  };
  function ayudaRapida(t) {
    var a = AYUDA[t], caja = $('aRapida'); if (!caja) return;
    if (!a) { caja.hidden = true; return; }
    $('aRapidaTxt').textContent = a[0];
    $('aRapidaLink').hidden = !a[1]; $('aRapidaLink').href = a[1] || '#ayuda'; $('aRapidaLink').textContent = a[2];
    caja.hidden = false;
  }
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
    simular(); pintarProductos(); iniciarMaterial(); pintarPlacas(); pintarCalendario(); mostrar(location.hash.slice(1));
  });

  // ---------- lo que depende de sus datos: lo llama pintar() del panel ----------
  window.PANEL_EXTRA = function (f, ventas, ints, liqs, ayudas) {
    h = ayudas;
    var nombre = String(f.nombre || ''), primero = nombre.split(' ')[0], inicial = (primero.charAt(0) || 'A').toUpperCase();
    yo = { nombre: primero, codigo: f.codigo || '' };
    ['vAvatar', 'vAvatar2', 'vAvatar3'].forEach(function (id) { $(id).textContent = inicial; });
    $('vNombre').textContent = nombre;
    var link = linkDe(), firmado = f.contrato === 'firmado' || f.contrato === 'aceptado'; // aceptado: términos aceptados desde el panel (2/12)
    // bienvenida y estado de la cuenta
    if (firmado) $('avisoContrato').innerHTML = '<b>¡Bienvenido a bordo, ' + esc(primero) + '! Tu cuenta está activa.</b> Acá abajo está tu link de afiliado, listo para compartir. Para volver a entrar: mymsoluciones.online/afiliados/panel, con tu mail.';
    var chip = $('chipCuenta'); chip.classList.toggle('falta', !firmado);
    chip.lastChild.textContent = firmado ? 'Tu cuenta está activa' : 'Falta aceptar los términos';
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
    $('pContrato').innerHTML = firmado ? '<span class="estado ok">' + (f.contrato === 'aceptado' ? 'Términos aceptados' : 'Firmado') + (f.contratoFecha ? ' el ' + new Date(f.contratoFecha + 'T12:00:00').toLocaleDateString('es-AR') : '') + '</span>' : '<span class="estado no">Falta aceptar los términos</span>';
    var alta = f.alta ? new Date(String(f.alta).slice(0, 10) + 'T12:00:00') : null;
    $('pDesde').textContent = alta && !isNaN(alta) ? alta.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }) : '—';
    if ($('pWa')) $('pWa').textContent = f.whatsapp || 'Sin cargar';
  };
})();

/* ---------- 2/12/2026, decisiones de Budy: alta al instante, términos en el panel, 30 días, cobro desde $ 100.000,
   «que se pueda medir todo» y los datos de cobro y de factura en el panel, como en Hidrolit ---------- */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var VERSION_TERMINOS = '2026-12-15', MINIMO = 100000, WEB = 'https://mymsoluciones.online', WEB_MC = 'https://miscreditos.app'; // 15/12: los términos suman Mis Créditos
  var RED = { instagram: 'Instagram', facebook: 'Facebook', whatsapp: 'WhatsApp', tiktok: 'TikTok', google: 'Google', youtube: 'YouTube', linkedin: 'LinkedIn', directo: 'Directo', otro: 'Otro' };
  var ficha = null, h = null, ref = null, datosInts = [];
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var digitos = function (t) { return String(t || '').replace(/\D/g, ''); };
  var ms = function (x) { var f = x.creado || x.fecha; if (!f) return 0; if (f.seconds) return f.seconds * 1000; if (f.toDate) return f.toDate().getTime(); var d = new Date(String(f).length === 10 ? f + 'T12:00:00' : f); return isNaN(d) ? 0 : d.getTime(); };
  function aviso(id, t, tipo) { var a = $(id); if (!a) return; a.textContent = t; a.className = 'aviso ' + (tipo || ''); }
  function guardar(datos) { return h.prueba ? Promise.resolve() : ref.update(datos); }

  // ---------- visitas por link ----------
  function cargarVisitas() {
    if (h.prueba) {
      var redes = ['instagram', 'instagram', 'whatsapp', 'directo', 'facebook', 'instagram', 'tiktok'], etq = ['historia-lunes', '', 'bio-instagram', '', 'historia-lunes'];
      window.VISITAS = Array.from({ length: 46 }, function (_, i) { return { codigo: ficha.codigo, red: redes[i % redes.length], etiqueta: etq[i % etq.length], pagina: i % 4 ? '/' : '/alta/', creado: { seconds: (Date.now() - (i * 15.3) * 3600e3) / 1000 } }; });
      return Promise.resolve();
    }
    return h.db.collection('empresas').doc('red-afiliados').collection('visitas').where('codigo', '==', ficha.codigo).get()
      .then(function (q) { window.VISITAS = q.docs.map(function (d) { return d.data(); }); }, function () { window.VISITAS = []; });
  }
  window.PANEL_GRAFICOS = function (r, en, ints) {
    var vis = (window.VISITAS || []).filter(en);
    // visitas y clientes nuevos por día: los últimos 30 días del período (o el período, si es más corto)
    var fin = Math.min(r[1], Date.now()), ini = Math.max(r[0], fin - 30 * 864e5), dias = Math.max(1, Math.ceil((fin - ini) / 864e5));
    var cuenta = new Array(dias).fill(0), clientes = new Array(dias).fill(0);
    vis.forEach(function (v) { var k = Math.floor((ms(v) - ini) / 864e5); if (k >= 0 && k < dias) cuenta[k]++; });
    ints.filter(function (i) { return i.estado === 'cliente'; }).forEach(function (i) { var k = Math.floor((ms(i) - ini) / 864e5); if (k >= 0 && k < dias) clientes[k]++; });
    var max = Math.max.apply(null, cuenta.concat([1]));
    $('gSub').textContent = 'Últimos ' + dias + ' días, por día';
    $('gDias').innerHTML = vis.length ? cuenta.map(function (n, k) {
      var d = new Date(ini + k * 864e5).toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric' });
      return '<span class="col" title="' + d + ': ' + n + ' visitas' + (clientes[k] ? ', ' + clientes[k] + ' clientes' : '') + '"><i style="height:' + Math.round(100 * n / max) + '%"></i>' + (clientes[k] ? '<b></b>' : '') + '</span>';
    }).join('') : '<p class="vacio">Todavía no hay visitas en este período. Cuando compartas tu link, vas a ver acá tus clics de cada día.</p>';
    // de dónde vienen
    var porRed = {}; vis.forEach(function (v) { porRed[v.red] = (porRed[v.red] || 0) + 1; });
    var orden = Object.keys(porRed).sort(function (a, b) { return porRed[b] - porRed[a]; });
    $('gRedes').innerHTML = orden.length ? orden.map(function (k) {
      var p = Math.round(100 * porRed[k] / vis.length);
      return '<div class="red-fila"><span>' + esc(RED[k] || k) + '</span><div class="red-barra"><i style="width:' + p + '%"></i></div><b>' + porRed[k] + '</b></div>';
    }).join('') : '<p class="vacio">Sin visitas en el período. Cuando entren a tu link vas a ver desde qué red llegan.</p>';
    // links con etiqueta: clics, interesados y clientes de cada uno
    var e = {};
    (window.VISITAS || []).forEach(function (v) { if (!v.etiqueta) return; (e[v.etiqueta] = e[v.etiqueta] || { c: 0, i: 0, k: 0 }).c++; });
    datosInts.forEach(function (i) { if (!i.etiqueta) return; var x = (e[i.etiqueta] = e[i.etiqueta] || { c: 0, i: 0, k: 0 }); x.i++; if (i.estado === 'cliente') x.k++; });
    var ks = Object.keys(e).sort(function (a, b) { return e[b].c - e[a].c; });
    $('tEtq').innerHTML = ks.map(function (k) { var x = e[k]; return '<tr><td><code>' + esc(k) + '</code></td><td class="n">' + x.c + '</td><td class="n">' + x.i + '</td><td class="n">' + x.k + '</td><td class="n">' + (x.c ? Math.round(100 * x.k / x.c) : 0) + ' %</td></tr>'; }).join('');
    $('etqVacio').hidden = ks.length > 0;
    // últimos clics
    var ult = (window.VISITAS || []).slice().sort(function (a, b) { return ms(b) - ms(a); }).slice(0, 12);
    $('tClics').innerHTML = ult.map(function (v) {
      return '<tr><td>' + new Date(ms(v)).toLocaleString('es-AR', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) + '</td><td>' + esc(RED[v.red] || v.red) + '</td><td>' + (v.etiqueta ? '<code>' + esc(v.etiqueta) + '</code>' : '—') + '</td><td>' + esc(v.pagina) + '</td></tr>';
    }).join('');
    $('clicsVacio').hidden = ult.length > 0;
  };

  // ---------- links con etiqueta ----------
  function linkEtiquetado() {
    var etq = String($('eNombre').value || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    var d = (document.querySelector('input[name="eDestino"]:checked') || {}).value || '';
    var mc = d.indexOf('mc:') === 0; if (mc) d = d.slice(3); // mc: el destino es miscreditos.app (15/12/2026)
    var ruta = d.charAt(0) === '#' ? '' : d, ancla = d.charAt(0) === '#' ? d : ''; // #promo va después del ?a=, así la web guarda el código y baja a la sección
    return { etq: etq, link: (mc ? WEB_MC : WEB) + '/' + ruta + '?a=' + (ficha ? ficha.codigo : 'TU-CODIGO') + (etq ? '&s=' + etq : '') + ancla };
  }
  function mostrarLinkEtq() { // el link se ve mientras lo armás
    var x = linkEtiquetado(); $('eLinkTxt').textContent = x.link.replace(/^https:\/\//, '');
    $('eLink').classList.toggle('sin-etq', !x.etq);
  }

  // ---------- mail sin confirmar y términos ----------
  function pintarCuenta() {
    var u = h.auth && h.auth.currentUser, sinConfirmar = !h.prueba && u && !u.emailVerified;
    $('avisoMail').hidden = !sinConfirmar; if (u) $('mailAConfirmar').textContent = u.email;
    // 15/12/2026: los términos suman Mis Créditos. El que aceptó una versión anterior desde el panel los vuelve a aceptar
    // (punto 15 de los términos: «si cambian, te avisamos y los volvés a aceptar para seguir cobrando»).
    var viejos = ficha.contrato === 'aceptado' && !(ficha.terminos && ficha.terminos.version === VERSION_TERMINOS);
    $('cardTerminos').hidden = !viejos && (ficha.contrato === 'firmado' || ficha.contrato === 'aceptado');
    if (viejos) {
      $('cardTerminos').querySelector('h2').textContent = 'Actualizamos los términos del programa';
      $('cardTerminos').querySelector('.sub').textContent = 'Desde el 15/12/2026 también podés recomendar Mis Créditos, el sistema para financieras y prestamistas, con la misma comisión. Leelos y aceptalos de nuevo para seguir cobrando.';
    }
    $('tAceptar').disabled = false;
  }
  function confirmarMail() {
    var u = h.auth.currentUser; if (!u) return Promise.resolve(false);
    return u.reload().then(function () { return h.auth.currentUser.emailVerified ? h.auth.currentUser.getIdToken(true).then(function () { return true; }) : false; });
  }

  // ---------- CUIT y CBU de verdad (Budy, 2/12/2026: «que no acepte cuit de fantasía») ----------
  // CUIT: 11 números, un prefijo que existe y el dígito verificador de ARCA (módulo 11). CBU o CVU: los dos dígitos
  // verificadores del BCRA. No dice si el CUIT está activo (eso lo va a decir el padrón de ARCA), pero frena los inventados.
  var PREFIJOS = ['20', '23', '24', '25', '26', '27', '30', '33', '34'];
  function cuitValido(c) {
    c = String(c || '').replace(/\D/g, '');
    if (c.length !== 11 || PREFIJOS.indexOf(c.slice(0, 2)) < 0 || /^\d\d(\d)\1{7}/.test(c)) return false;
    var p = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2], s = 0;
    for (var i = 0; i < 10; i++) s += +c[i] * p[i];
    var dv = 11 - (s % 11); dv = dv === 11 ? 0 : dv;
    return dv !== 10 && dv === +c[10];
  }
  function cbuValido(c) {
    c = String(c || '').replace(/\D/g, '');
    if (c.length !== 22 || /^0+$/.test(c)) return false;
    var dv = function (txt, pesos) { var s = 0; for (var i = 0; i < txt.length; i++) s += +txt[i] * pesos[i % pesos.length]; return (10 - s % 10) % 10; };
    return dv(c.slice(0, 7), [7, 1, 3, 9]) === +c[7] && dv(c.slice(8, 21), [3, 9, 7, 1]) === +c[21];
  }
  function formatoCuit(c) { c = String(c || '').replace(/\D/g, '').slice(0, 11); return c.length > 10 ? c.slice(0, 2) + '-' + c.slice(2, 10) + '-' + c.slice(10) : c; }
  function revisarCuit(input) { // mientras escribe: formato 20-12345678-9 y aviso si no es un CUIT posible
    var c = input.value.replace(/\D/g, ''), ok = cuitValido(c), lleno = c.length === 11;
    if (lleno) input.value = formatoCuit(c);
    input.classList.toggle('dato-mal', lleno && !ok); input.classList.toggle('dato-bien', ok);
    var n = input.parentNode.querySelector('.dato-nota') || input.parentNode.appendChild(document.createElement('small'));
    n.className = 'dato-nota' + (lleno && !ok ? ' mal' : ok ? ' bien' : '');
    n.textContent = !lleno ? '' : ok ? 'CUIT válido' : 'Ese CUIT no existe: revisá los números (el último es un dígito de control)';
  }
  function revisarCbu(input) {
    var c = input.value.replace(/\D/g, ''), ok = cbuValido(c), lleno = c.length === 22;
    input.classList.toggle('dato-mal', lleno && !ok); input.classList.toggle('dato-bien', ok);
    var n = input.parentNode.querySelector('.dato-nota') || input.parentNode.appendChild(document.createElement('small'));
    n.className = 'dato-nota' + (lleno && !ok ? ' mal' : ok ? ' bien' : '');
    n.textContent = !lleno ? '' : ok ? 'CBU o CVU válido' : 'Ese CBU o CVU no es válido: revisá los 22 números';
  }

  // ---------- padrón de ARCA (2/12/2026): con el CUIT bien escrito, ARCA completa la razón social, el IVA y el domicilio ----------
  var API_PADRON = 'https://plataforma-bots-332174980527.southamerica-east1.run.app/api/afiliados/cuit';
  var IVA_DE = { 'Monotributo': 'monotributo', 'Responsable Inscripto': 'responsable-inscripto', 'Exento': 'exento' };
  var arca = { cuit: '', r: null }; // la última respuesta, para no dejar guardar un CUIT que ARCA no tiene o está inactivo
  function consultarArca(cuit) {
    if (h && h.prueba) return new Promise(function (ok) { setTimeout(function () { ok({ ok: true, razonSocial: 'PERSONA DE EJEMPLO', estado: 'ACTIVO', condicionIva: 'Monotributo', domicilio: 'AV. CORRIENTES 1234, CIUDAD AUTONOMA BUENOS AIRES' }); }, 500); });
    var u = h && h.auth && h.auth.currentUser; if (!u) return Promise.resolve({ ok: false, error: 'sin sesión' });
    return u.getIdToken().then(function (token) {
      return fetch(API_PADRON, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cuit: cuit, token: token }) }).then(function (r) { return r.json(); });
    });
  }
  function notaDe(input) { return input.parentNode.querySelector('.dato-nota') || input.parentNode.appendChild(document.createElement('small')); }
  function verificarConArca() {
    var input = $('fCuit'), c = input.value.replace(/\D/g, '');
    var n = notaDe(input);
    if (arca.cuit === c && arca.nota) { n.className = arca.nota[0]; n.textContent = arca.nota[1]; input.classList.toggle('dato-mal', /mal/.test(arca.nota[0])); input.classList.toggle('dato-bien', !/mal/.test(arca.nota[0])); return; }
    if (!cuitValido(c) || arca.cuit === c) return;
    arca = { cuit: c, r: null };
    n.className = 'dato-nota'; n.textContent = 'Consultando en ARCA…';
    var poner = function (clase, texto) { n.className = clase; n.textContent = texto; arca.nota = [clase, texto]; };
    consultarArca(c).then(function (r) {
      if (arca.cuit !== c) return; arca.r = r;
      if (r.noExiste) { input.classList.add('dato-mal'); input.classList.remove('dato-bien'); poner('dato-nota mal', 'ARCA no tiene ese CUIT: revisá los números.'); return; }
      if (!r.ok) { poner('dato-nota', 'CUIT válido. ARCA no respondió ahora: completá los datos a mano.'); return; }
      if (r.estado && r.estado !== 'ACTIVO') { input.classList.add('dato-mal'); input.classList.remove('dato-bien'); poner('dato-nota mal', 'ARCA tiene ese CUIT como ' + r.estado.toLowerCase() + ': así no se puede facturar.'); return; }
      if (r.razonSocial) $('fRazon').value = r.razonSocial;
      if (IVA_DE[r.condicionIva]) $('fIva').value = IVA_DE[r.condicionIva];
      if (r.domicilio) $('fDomicilio').value = r.domicilio;
      poner('dato-nota bien', 'Verificado con ARCA: ' + r.razonSocial + (r.condicionIva ? ' · ' + r.condicionIva : '') + '. Completamos tus datos.');
    }, function () { if (arca.cuit === c) { poner('dato-nota', 'CUIT válido. ARCA no respondió ahora: completá los datos a mano.'); } });
  }

  // ---------- cobros: mínimo y datos ----------
  function chip(id, ok) { var c = $(id); c.textContent = ok ? 'Cargado' : 'Falta cargar'; c.classList.toggle('falta', !ok); }
  function pintarCobro(ventas) {
    var conf = ventas.filter(function (v) { return v.estado === 'confirmada' && !v.liquidacionId; }).reduce(function (s, v) { return s + h.comision(v); }, 0);
    $('mBarra').style.width = Math.min(100, Math.round(100 * conf / MINIMO)) + '%';
    $('mFalta').textContent = conf >= MINIMO ? 'Llegaste al mínimo: entra en la próxima liquidación' : 'Te faltan ' + h.pesos(MINIMO - conf) + ' para cobrar';
    var c = ficha.cobro || {}, f = ficha.factura || {};
    $('bTitular').value = c.titular || ficha.nombre || ''; $('bCuit').value = formatoCuit(c.cuit); $('bBanco').value = c.banco || ''; $('bAlias').value = c.alias || ''; $('bCbu').value = c.cbu || '';
    $('fRazon').value = f.razonSocial || ''; $('fCuit').value = formatoCuit(f.cuit); $('fIva').value = f.condicionIva || ''; $('fDomicilio').value = f.domicilio || '';
    chip('chipBanco', c.cbu || c.alias); chip('chipFactura', f.cuit && f.condicionIva);
  }

  // ---------- perfil ----------
  function pintarPerfil() {
    var r = ficha.redes || {};
    $('pWaIn').value = ficha.whatsapp || ''; $('rInstagram').value = r.instagram || ''; $('rTiktok').value = r.tiktok || ''; $('rFacebook').value = r.facebook || ''; $('rYoutube').value = r.youtube || ''; $('rLinkedin').value = r.linkedin || '';
    $('pNovedades').checked = ficha.novedades !== false;
  }

  var previo = window.PANEL_EXTRA;
  window.PANEL_EXTRA = function (f, ventas, ints, liqs, ayudas) {
    ficha = f; h = ayudas; datosInts = ints;
    ref = h.prueba ? null : h.db.collection('empresas').doc('red-afiliados').collection('afiliados').doc(f.id);
    if (previo) previo(f, ventas, ints, liqs, ayudas);
    if (/[?&]bienvenida=1/.test(location.search)) {
      var c = $('avisoContrato'); c.className = 'bienvenida';
      c.innerHTML = '<b>¡Bienvenido a bordo, ' + esc(String(f.nombre || '').split(' ')[0]) + '! Tu cuenta está activa.</b> Ya podés compartir tu link.' + (f.contrato === 'aceptado' || f.contrato === 'firmado' ? ' Ya aceptaste los términos: cargá tu cuenta en Cobros para cobrar.' : ' Antes de tu primer cobro, aceptá los términos acá abajo.');
    }
    pintarCuenta(); pintarCobro(ventas); pintarPerfil();
    cargarVisitas().then(function () { if (window.PANEL_NUMEROS) window.PANEL_NUMEROS(); });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('formEtq')) return;
    $('formEtq').addEventListener('submit', function (e) {
      e.preventDefault(); if (!ficha) return;
      var x = linkEtiquetado(), b = this.querySelector('button span');
      if (!x.etq) { $('eNombre').focus(); $('eNombre').placeholder = 'Escribí una etiqueta, por ejemplo historia-lunes'; return; }
      mostrarLinkEtq();
      var ok = function () { b.textContent = 'Copiado'; setTimeout(function () { b.textContent = 'Crear y copiar'; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(x.link).then(ok, ok); else ok();
    });
    $('formEtq').addEventListener('input', mostrarLinkEtq);
    $('formEtq').addEventListener('change', mostrarLinkEtq);
    $('formEtq').addEventListener('click', function (e) {
      var b = e.target.closest('[data-etq]'); if (!b) return;
      $('eNombre').value = b.getAttribute('data-etq'); mostrarLinkEtq(); $('eNombre').focus();
    });
    mostrarLinkEtq();
    $('reenviar').addEventListener('click', function () {
      var u = h && h.auth && h.auth.currentUser; if (!u) return;
      u.sendEmailVerification({ url: location.origin + location.pathname }).then(function () { $('reenviar').textContent = 'Te lo mandamos de nuevo'; }, function () { $('reenviar').textContent = 'Esperá un rato y probá de nuevo'; });
    });
    $('yaConfirme').addEventListener('click', function () { confirmarMail().then(function (ok) { if (ok) pintarCuenta(); else $('yaConfirme').textContent = 'Todavía no figura: tocá el link del mail'; }); });
    $('tAceptar').addEventListener('click', function () {
      if (!$('tAcepto').checked) return aviso('tAviso', 'Tildá que leíste y aceptás los términos.', 'error');
      $('tAceptar').disabled = true; aviso('tAviso', 'Guardando…', 'ok');
      var hoy = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
      (h.prueba ? Promise.resolve(true) : confirmarMail()).then(function (ok) {
        if (!ok) { $('tAceptar').disabled = false; return aviso('tAviso', 'Primero confirmá tu mail: tocá el link que te mandamos y volvé a apretar «Aceptar».', 'error'); }
        return guardar({ terminos: { version: VERSION_TERMINOS, aceptado: h.prueba ? null : firebase.firestore.FieldValue.serverTimestamp() }, contrato: 'aceptado', contratoFecha: hoy }).then(function () {
          ficha.contrato = 'aceptado'; ficha.terminos = { version: VERSION_TERMINOS }; aviso('tAviso', 'Listo: aceptaste los términos. Ya podés cobrar tus comisiones.', 'ok');
          setTimeout(function () { if (h.recargar && !h.prueba) h.recargar(); else pintarCuenta(); }, 900);
        });
      }).catch(function () { $('tAceptar').disabled = false; aviso('tAviso', 'No se pudo guardar. Probá de nuevo en un rato.', 'error'); });
    });
    $('formBanco').addEventListener('submit', function (e) {
      e.preventDefault();
      var c = { titular: $('bTitular').value.trim().slice(0, 100), cuit: digitos($('bCuit').value), banco: $('bBanco').value.trim().slice(0, 60), alias: $('bAlias').value.trim().slice(0, 40), cbu: digitos($('bCbu').value) };
      if (c.titular.length < 3) return aviso('bAviso', 'Escribí el titular de la cuenta.', 'error');
      if (!cuitValido(c.cuit)) return aviso('bAviso', 'El CUIT o CUIL del titular no es válido: revisá los 11 números.', 'error');
      if (!c.cbu && !c.alias) return aviso('bAviso', 'Cargá el CBU o CVU, o el alias.', 'error');
      if (c.cbu && !cbuValido(c.cbu)) return aviso('bAviso', 'El CBU o CVU no es válido: revisá los 22 números.', 'error');
      if (ficha.factura && ficha.factura.cuit && ficha.factura.cuit !== c.cuit) return aviso('bAviso', 'La cuenta tiene que estar a nombre del mismo CUIT que factura (' + formatoCuit(ficha.factura.cuit) + ').', 'error');
      guardar({ cobro: c }).then(function () { ficha.cobro = c; chip('chipBanco', true); aviso('bAviso', 'Guardado. Te transferimos a esta cuenta.', 'ok'); }, function () { aviso('bAviso', 'No se pudo guardar. Revisá los datos y probá de nuevo.', 'error'); });
    });
    $('bCuit').addEventListener('input', function () { revisarCuit(this); });
    $('fCuit').addEventListener('input', function () { revisarCuit(this); verificarConArca(); });
    $('bCbu').addEventListener('input', function () { revisarCbu(this); });
    $('formFactura').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = { razonSocial: $('fRazon').value.trim().slice(0, 120), cuit: digitos($('fCuit').value), condicionIva: $('fIva').value, domicilio: $('fDomicilio').value.trim().slice(0, 160) };
      if (f.razonSocial.length < 3) return aviso('fAviso', 'Escribí tu razón social o tu nombre.', 'error');
      if (!cuitValido(f.cuit)) return aviso('fAviso', 'Ese CUIT no existe: revisá los 11 números.', 'error');
      if (arca.cuit === f.cuit && arca.r && arca.r.noExiste) return aviso('fAviso', 'ARCA no tiene ese CUIT: revisá los números.', 'error');
      if (arca.cuit === f.cuit && arca.r && arca.r.ok && arca.r.estado && arca.r.estado !== 'ACTIVO') return aviso('fAviso', 'ARCA tiene ese CUIT como ' + arca.r.estado.toLowerCase() + ': así no se puede facturar.', 'error');
      if (ficha.cobro && ficha.cobro.cuit && ficha.cobro.cuit !== f.cuit) return aviso('fAviso', 'Tiene que ser el mismo CUIT de la cuenta bancaria (' + formatoCuit(ficha.cobro.cuit) + '): te transferimos a quien factura.', 'error');
      if (!f.condicionIva) return aviso('fAviso', 'Elegí tu condición frente al IVA.', 'error');
      guardar({ factura: f }).then(function () { ficha.factura = f; chip('chipFactura', true); aviso('fAviso', 'Guardado.', 'ok'); }, function () { aviso('fAviso', 'No se pudo guardar. Revisá los datos y probá de nuevo.', 'error'); });
    });
    $('formPerfil').addEventListener('submit', function (e) {
      e.preventDefault();
      var limpio = function (id) { return $(id).value.trim().replace(/^https?:\/\/(www\.)?/i, '').slice(0, 120); };
      var wa = $('pWaIn').value.replace(/[^\d+ -]/g, '').slice(0, 30);
      if (digitos(wa).length < 8) return aviso('pAviso', 'Revisá el WhatsApp: tiene que tener al menos 8 números.', 'error');
      var r = {}; [['instagram', 'rInstagram'], ['tiktok', 'rTiktok'], ['facebook', 'rFacebook'], ['youtube', 'rYoutube'], ['linkedin', 'rLinkedin']].forEach(function (x) { var v = limpio(x[1]); if (v) r[x[0]] = v; });
      guardar({ whatsapp: wa, redes: r, novedades: $('pNovedades').checked }).then(function () { ficha.whatsapp = wa; ficha.redes = r; aviso('pAviso', 'Guardado.', 'ok'); }, function () { aviso('pAviso', 'No se pudo guardar. Probá de nuevo.', 'error'); });
    });
  });
})();
