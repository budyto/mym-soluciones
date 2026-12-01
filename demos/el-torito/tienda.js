// Tienda de El Torito (1/12/2026, armada sobre la de Niky): carta, promos, horarios y pedido por WhatsApp, según el panel.
(function () {
  'use strict';
  var N = window.TORITO, C = null;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var DIAS = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
  var NOMBRE_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var plata = function (n) { return '$' + Math.round(n).toLocaleString('es-AR'); };
  var ICON_MAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>';
  var ICON_MENOS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>';
  var ICON_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/></svg>';

  // ---------- Configuración ----------
  function cargar() {
    var base = JSON.parse(JSON.stringify(N.DEFAULT));
    if (LOCAL) {
      try { var l = localStorage.getItem('torito-config'); if (l) return Promise.resolve(JSON.parse(l)); } catch (e) {}
    }
    var url = 'https://firestore.googleapis.com/v1/projects/' + N.PROYECTO + '/databases/(default)/documents/demos/' + N.DOC;
    return fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var t = j && j.fields && j.fields.config && j.fields.config.stringValue;
      return t ? JSON.parse(t) : base;
    }).catch(function () { return base; });
  }

  // ---------- Horario (Argentina) ----------
  function ahoraAR() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' })); }
  function aMin(h) { var p = h.split(':'); return +p[0] * 60 + +p[1]; }
  function hhmm(m) { m = m % 1440; return (m < 600 ? '0' : '') + Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); }
  function turnos(fecha) { return (C.horarios[DIAS[fecha.getDay()]] || []).map(function (t) { return [aMin(t[0]), aMin(t[1])]; }); }
  function abiertoAhora() {
    var a = ahoraAR(), m = a.getHours() * 60 + a.getMinutes();
    return turnos(a).some(function (t) { return m >= t[0] && m < t[1]; });
  }
  function proximaApertura() {
    var a = ahoraAR(), m = a.getHours() * 60 + a.getMinutes();
    for (var i = 0; i < 8; i++) {
      var d = new Date(a); d.setDate(a.getDate() + i);
      var t = turnos(d).filter(function (x) { return i > 0 || x[0] > m; })[0];
      if (t) return (i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + NOMBRE_DIA[d.getDay()]) + ' a las ' + hhmm(t[0]);
    }
    return '';
  }
  function cierreActual() {
    var a = ahoraAR(), m = a.getHours() * 60 + a.getMinutes();
    var t = turnos(a).filter(function (x) { return m >= x[0] && m < x[1]; })[0];
    return t ? hhmm(t[1]) : '';
  }
  // Horarios para programar: desde la demora mínima de ahora, cada «cadaMin», dentro de los turnos.
  function diasProgramables() {
    var a = ahoraAR(), m = a.getHours() * 60 + a.getMinutes(), margen = parseInt(C.negocio.demora, 10) || 30, paso = C.programar.cadaMin || 30;
    var out = [];
    for (var i = 0; i <= (C.programar.dias || 3); i++) {
      var d = new Date(a); d.setDate(a.getDate() + i);
      var horas = [];
      turnos(d).forEach(function (t) {
        for (var x = t[0] + paso; x <= t[1]; x += paso) if (i > 0 || x >= m + margen) horas.push(x);
      });
      if (horas.length) out.push({ i: i, txt: i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : NOMBRE_DIA[d.getDay()].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + d.getDate(), horas: horas });
    }
    return out;
  }

  // Envío: costoEnvio null quiere decir que se confirma por WhatsApp según la zona.
  function envioTxt(v, minus) { if (C.negocio.costoEnvio == null) return minus ? 'a confirmar según la zona' : 'A confirmar'; return v ? plata(v) : (minus ? 'gratis' : 'Gratis'); }

  // ---------- Promos ----------
  function precioUnidad(p) {
    if (!p.promo) return p.precio;
    if (p.promo.tipo === 'descuento') return p.precio * (1 - p.promo.valor / 100);
    if (p.promo.tipo === 'oferta') return p.promo.valor;
    return p.precio;
  }
  function precioLinea(p, q) {
    var t = p.promo && p.promo.tipo;
    if (t === '2x1') return p.precio * (q - Math.floor(q / 2));
    if (t === '3x2') return p.precio * (q - Math.floor(q / 3));
    return precioUnidad(p) * q;
  }
  function textoPromo(p) {
    var t = p.promo && p.promo.tipo;
    if (t === '2x1') return '2x1';
    if (t === '3x2') return '3x2';
    if (t === 'descuento') return p.promo.valor + '% off';
    if (t === 'oferta') return 'Oferta';
    return '';
  }
  function explicaPromo(p) {
    var t = p.promo && p.promo.tipo;
    if (t === '2x1') return 'Llevás 2 y pagás 1. Sumá de a dos para aprovecharlo.';
    if (t === '3x2') return 'Llevás 3 y pagás 2.';
    if (t === 'descuento') return p.promo.valor + '% de descuento sobre el precio de lista.';
    if (t === 'oferta') return 'Precio especial por tiempo limitado.';
    return '';
  }

  // ---------- Opciones de cada comida (agregar, sacar, elegir) ----------
  // Grupo: { id, titulo, tipo: 'uno' | 'varios' | 'cantidad', obligatorio, max (varios) o total (cantidad), items: [{ nombre, precio }] }
  // Selección: { idGrupo: { índiceItem: cantidad } }
  function gruposDe(p) { return p.opciones || []; }
  function extrasDe(p, sel) {
    var t = 0;
    gruposDe(p).forEach(function (g) { var s = (sel || {})[g.id] || {}; Object.keys(s).forEach(function (i) { var it = g.items[i]; if (it) t += (it.precio || 0) * s[i]; }); });
    return t;
  }
  function textoSel(p, sel) {
    return gruposDe(p).map(function (g) {
      var s = (sel || {})[g.id] || {}, xs = Object.keys(s).filter(function (i) { return s[i] > 0 && g.items[i]; }).map(function (i) { return (g.tipo === 'cantidad' ? s[i] + ' ' : '') + g.items[i].nombre; });
      return xs.length ? g.titulo + ': ' + xs.join(', ') : '';
    }).filter(Boolean).join(' · ');
  }
  function sumaSel(s) { return Object.keys(s || {}).reduce(function (a, i) { return a + s[i]; }, 0); }
  function faltaOpcion(p, sel) {
    var gs = gruposDe(p);
    for (var k = 0; k < gs.length; k++) {
      var g = gs[k], n = sumaSel((sel || {})[g.id]);
      if (g.tipo === 'cantidad' && n !== g.total) return 'Elegí ' + g.total + ' en «' + g.titulo + '» (llevás ' + n + ')';
      if (g.obligatorio && !n) return 'Elegí una opción en «' + g.titulo + '»';
    }
    return '';
  }
  function lineaTotal(l) { var p = porId[l.id]; return p ? precioLinea(p, l.cant) + extrasDe(p, l.sel) * l.cant : 0; }

  // ---------- Estado ----------
  var porId = {}, carrito = [], form = { modo: 'envio', cuando: 'ya', dia: 0, hora: null, zona: '', direccion: '', referencia: '', ubic: '', pago: '', nombre: '', tel: '' };
  try { var g = JSON.parse(sessionStorage.getItem('torito-pedido') || 'null'); if (g) { carrito = g.carrito || []; Object.assign(form, g.form || {}); } } catch (e) {}
  function guardar() { try { sessionStorage.setItem('torito-pedido', JSON.stringify({ carrito: carrito, form: form })); } catch (e) {} }

  // ---------- Pintar la tienda ----------
  function pintarNegocio() {
    var n = C.negocio;
    $$('[data-n]').forEach(function (el) { el.textContent = n[el.dataset.n] || ''; });
    document.title = n.nombre + ' · Pedí online';
    $('#dato-demora').textContent = n.demora + ' min';
    $('#dato-minimo').textContent = n.minimo ? 'Mínimo ' + plata(n.minimo) : 'Sin pedido mínimo';
    $('#dato-envio').textContent = n.costoEnvio == null ? 'Envío según tu zona' : n.costoEnvio ? 'Envío ' + plata(n.costoEnvio) : 'Envío gratis';
    $('#entrada-demora').textContent = 'Llega en ' + n.demora + ' min';
    $('#entrada-retiro').textContent = 'Listo en ' + n.demoraRetiro + ' min';
    if (!form.zona) form.zona = n.zonas[0] || '';
    if (!form.pago) form.pago = n.pagos[0] || '';
    if (!n.retiro) form.modo = 'envio';
    if (!n.envio) form.modo = 'retiro';
    $$('[data-modo="retiro"]').forEach(function (b) { b.hidden = !n.retiro; });
    $$('[data-modo="envio"]').forEach(function (b) { b.hidden = !n.envio; });
    var est = $('#estado'), abierto = abiertoAhora();
    est.className = 'estado ' + (abierto ? 'abierto' : 'cerrado');
    est.querySelector('span').innerHTML = abierto ? 'Abierto<span class="largo"> hasta las ' + cierreActual() + '</span>' : 'Cerrado<span class="largo"> · abre ' + esc(proximaApertura()) + '</span>';
  }

  function categoriasVisibles() {
    var promos = [];
    C.categorias.forEach(function (c) { c.productos.forEach(function (p) { if (p.promo && p.disponible !== false) promos.push(p); }); });
    var lista = C.categorias.filter(function (c) { return c.productos.length; });
    return promos.length ? [{ id: 'promos', nombre: 'Promociones', productos: promos }].concat(lista) : lista;
  }

  function tarjeta(p) {
    var antes = (p.promo && (p.promo.tipo === 'descuento' || p.promo.tipo === 'oferta')) ? '<span class="antes">' + plata(p.precio) + '</span>' : '';
    var sello = (p.etiqueta ? '<span class="sello destacado">' + esc(p.etiqueta) + '</span> ' : '') + (textoPromo(p) ? '<span class="sello">' + textoPromo(p) + '</span>' : '');
    var agotado = p.disponible === false;
    return '<button type="button" class="prod' + (agotado ? ' agotado' : '') + '" data-prod="' + esc(p.id) + '"' + (agotado ? ' aria-disabled="true"' : '') + '>' +
      '<div>' + sello + '<h3>' + esc(p.nombre) + '</h3><p>' + esc(p.desc) + '</p>' +
      '<div class="precios"><span class="precio">' + (agotado ? 'Sin stock por hoy' : plata(precioUnidad(p))) + '</span>' + (agotado ? '' : antes) + '</div></div>' +
      '<div class="prod-img">' + (p.foto ? '<img src="' + esc(p.foto) + '" alt="" loading="lazy" width="112" height="112">' : '') +
      (agotado ? '' : '<span class="mas" data-mas="' + esc(p.id) + '">' + ICON_MAS + '</span>') + '</div></button>';
  }

  function pintarCarta(filtro) {
    var cats = categoriasVisibles(), html = '', q = (filtro || '').trim().toLowerCase();
    porId = {};
    C.categorias.forEach(function (c) { c.productos.forEach(function (p) { porId[p.id] = p; }); });
    cats.forEach(function (c) {
      var ps = q ? c.productos.filter(function (p) { return (p.nombre + ' ' + p.desc).toLowerCase().indexOf(q) > -1; }) : c.productos;
      if (q && c.id === 'promos') return;
      if (!ps.length) return;
      html += '<section class="cat" id="cat-' + c.id + '" aria-labelledby="h-' + c.id + '"><h2 id="h-' + c.id + '">' + esc(c.nombre) + '</h2><div class="prods">' + ps.map(tarjeta).join('') + '</div></section>';
    });
    $('#carta').innerHTML = html || '<p class="vacio-busqueda">No encontramos «' + esc(filtro) + '». Probá con otra palabra.</p>';
    $('#menu-tabs').innerHTML = cats.map(function (c) { return '<button type="button" class="tab" data-ir="' + c.id + '">' + esc(c.nombre) + '</button>'; }).join('');
    $('#lista-cat').innerHTML = cats.map(function (c) { return '<li><button type="button" data-ir="' + c.id + '">' + esc(c.nombre) + '<small>' + c.productos.length + '</small></button></li>'; }).join('');
    marcarCantidades();
    espiar();
  }

  function marcarCantidades() {
    var cant = {};
    carrito.forEach(function (l) { cant[l.id] = (cant[l.id] || 0) + l.cant; });
    $$('[data-mas]').forEach(function (m) { if (cant[m.dataset.mas]) m.setAttribute('data-n', cant[m.dataset.mas]); else m.removeAttribute('data-n'); });
  }

  // Ir a una categoría: calcula la posición final (descontando la barra y el menú fijos) y pausa el espía mientras baja.
  var yendo = 0;
  function irA(id) {
    var s = $('#cat-' + id); if (!s) return;
    $$('.tab').forEach(function (t) { t.classList.toggle('activa', t.dataset.ir === id); });
    var act = $('.tab.activa'), barra = $('#menu-tabs');
    if (act) barra.scrollTo({ left: act.offsetLeft - barra.clientWidth / 2 + act.clientWidth / 2, behavior: 'smooth' });
    var arriba = $('.barra').offsetHeight + $('#menu').offsetHeight + 8;
    yendo = Date.now();
    window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - arriba, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  // Pestaña activa según lo que se ve
  var obs = null;
  function espiar() {
    if (obs) obs.disconnect();
    if (!('IntersectionObserver' in window)) return;
    obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || Date.now() - yendo < 900) return;
        var id = e.target.id.replace('cat-', '');
        $$('.tab').forEach(function (t) { t.classList.toggle('activa', t.dataset.ir === id); });
        var act = $('.tab.activa'), barra = $('#menu-tabs');
        if (act) barra.scrollTo({ left: act.offsetLeft - barra.clientWidth / 2 + act.clientWidth / 2, behavior: 'smooth' });
      });
    }, { rootMargin: '-140px 0px -60% 0px' });
    $$('.cat').forEach(function (s) { obs.observe(s); });
  }

  // ---------- Pedido ----------
  function totales() {
    var sub = 0, lista = 0;
    carrito.forEach(function (l) { var p = porId[l.id]; if (!p) return; sub += lineaTotal(l); lista += (p.precio + extrasDe(p, l.sel)) * l.cant; });
    var envio = form.modo === 'envio' ? (C.negocio.costoEnvio || 0) : 0;
    return { sub: sub, ahorro: lista - sub, envio: envio, total: sub + envio, unidades: carrito.reduce(function (a, l) { return a + l.cant; }, 0) };
  }

  function pedidoHTML() {
    var n = C.negocio, t = totales(), abierto = abiertoAhora();
    if (!carrito.length) return '<p class="ped-vacio">Todavía no sumaste nada. Tocá una comida para agregarla.</p>';
    var h = '<ul class="ped-lista">' + carrito.map(function (l, i) {
      var p = porId[l.id]; if (!p) return '';
      return '<li class="ped-item"><div><b>' + esc(p.nombre) + '</b>' + (textoPromo(p) ? ' <span class="sello">' + textoPromo(p) + '</span>' : '') +
        '<div class="mini-paso"><button type="button" data-linea="' + i + '" data-d="-1" aria-label="Uno menos de ' + esc(p.nombre) + '">' + ICON_MENOS + '</button><output>' + l.cant + '</output>' +
        '<button type="button" data-linea="' + i + '" data-d="1" aria-label="Uno más de ' + esc(p.nombre) + '">' + ICON_MAS + '</button></div></div>' +
        '<span class="precio">' + plata(lineaTotal(l)) + '</span>' + (textoSel(p, l.sel) ? '<small>' + esc(textoSel(p, l.sel)) + '</small>' : '') + (l.nota ? '<small>Nota: ' + esc(l.nota) + '</small>' : '') + '</li>';
    }).join('') + '</ul>';
    h += '<div class="totales"><div><span>Subtotal</span><span>' + plata(t.sub) + '</span></div>' +
      (t.ahorro > 0 ? '<div class="ahorro"><span>Ahorrás con las promos</span><span>' + plata(t.ahorro) + '</span></div>' : '') +
      (form.modo === 'envio' ? '<div><span>Envío</span><span>' + envioTxt(t.envio) + '</span></div>' : '') +
      '<div class="total"><span>Total</span><span>' + plata(t.total) + '</span></div></div>';
    if (n.minimo && t.sub < n.minimo) h += '<p class="cerrado-aviso">El pedido mínimo es ' + plata(n.minimo) + '. Te faltan ' + plata(n.minimo - t.sub) + '.</p>';

    var modos = [];
    if (n.envio) modos.push(['envio', 'Delivery']);
    if (n.retiro) modos.push(['retiro', 'Retiro en el local']);
    if (modos.length > 1) h += '<div class="grupo"><span>¿Cómo lo querés?</span><div class="chips" role="radiogroup" aria-label="Cómo lo querés">' + modos.map(function (m) { return '<button type="button" role="radio" class="chip" data-f="modo" data-v="' + m[0] + '" aria-checked="' + (form.modo === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div></div>';

    // Cuándo
    var dias = C.programar.activo ? diasProgramables() : [];
    if (!abierto && dias.length) form.cuando = 'prog';
    h += '<div class="grupo"><span>¿Para cuándo?</span>';
    if (!abierto) h += '<p class="cerrado-aviso">Ahora estamos cerrados' + (dias.length ? '. Programalo y lo preparamos para ese horario.' : ' y no hay horarios para programar.') + '</p>';
    h += '<div class="chips" role="radiogroup" aria-label="Para cuándo">' +
      (abierto ? '<button type="button" role="radio" class="chip" data-f="cuando" data-v="ya" aria-checked="' + (form.cuando === 'ya') + '">Lo antes posible</button>' : '') +
      (dias.length ? '<button type="button" role="radio" class="chip" data-f="cuando" data-v="prog" aria-checked="' + (form.cuando === 'prog') + '">Programar pedido</button>' : '') + '</div>';
    if (form.cuando === 'prog' && dias.length) {
      var dia = dias.filter(function (d) { return d.i === +form.dia; })[0] || dias[0];
      form.dia = dia.i;
      if (dia.horas.indexOf(form.hora) < 0) form.hora = dia.horas[0];
      h += '<div class="dos-sel"><select data-f="dia" aria-label="Día">' + dias.map(function (d) { return '<option value="' + d.i + '"' + (d.i === dia.i ? ' selected' : '') + '>' + d.txt + '</option>'; }).join('') + '</select>' +
        '<select data-f="hora" aria-label="Horario">' + dia.horas.map(function (x) { return '<option value="' + x + '"' + (x === +form.hora ? ' selected' : '') + '>' + hhmm(x) + ' h</option>'; }).join('') + '</select></div>';
    }
    h += '</div>';

    if (form.modo === 'envio') {
      h += '<div class="grupo"><span>¿Adónde te lo llevamos?</span>' +
        '<button type="button" class="dir-btn' + (form.direccion ? ' lista' : '') + '" data-abrir-mapa>' + ICON_PIN +
        '<span>' + (form.direccion ? esc(form.direccion) + (form.referencia ? '<small>' + esc(form.referencia) + '</small>' : '') + '<small>Tocá para cambiarla</small>' : 'Agregar dirección<small>Te ayudamos a marcarla en el mapa</small>') + '</span></button>';
      if (n.zonas.length) h += '<label class="campo"><span>Barrio</span><select data-f="zona">' + n.zonas.map(function (z) { return '<option' + (z === form.zona ? ' selected' : '') + '>' + esc(z) + '</option>'; }).join('') + '</select></label>';
      h += '</div>';
    } else {
      h += '<div class="grupo"><span>Lo retirás en</span><p style="margin:0">' + esc(n.direccion) + '</p></div>';
    }
    h += '<div class="grupo"><span>¿Cómo pagás?</span><div class="chips" role="radiogroup" aria-label="Cómo pagás">' + n.pagos.map(function (p) { return '<button type="button" role="radio" class="chip" data-f="pago" data-v="' + esc(p) + '" aria-checked="' + (form.pago === p) + '">' + esc(p) + '</button>'; }).join('') + '</div></div>';
    if (!cuenta) h += '<div class="ingresa-caja"><p>Para pedir, ingresá con tu cuenta.</p><button type="button" class="btn sec ancho" data-ingresar>Ingresar</button></div>';
    else h += '<div class="quien"><span class="avatar">' + (cuenta.foto ? '<img src="' + esc(cuenta.foto) + '" alt="">' : esc((cuenta.nombre || '?').charAt(0))) + '</span><span><b>' + esc(cuenta.nombre || 'Sin nombre') + '</b><small>WhatsApp ' + esc(cuenta.tel || 'sin cargar') + '</small></span><button type="button" class="cambiar" data-abrir-cuenta>Cambiar</button></div>';
    var falta = faltante();
    h += '<button type="button" class="btn prim ancho" style="margin-top:18px" data-enviar' + (falta ? ' aria-disabled="true"' : '') + '>Revisar pedido · ' + plata(t.total) + '</button>';
    if (falta) h += '<p class="nota" style="margin-top:8px;text-align:center">' + falta + '</p>';
    return h;
  }

  function faltante() {
    var n = C.negocio, t = totales();
    if (n.minimo && t.sub < n.minimo) return 'Falta llegar al pedido mínimo.';
    if (!abiertoAhora() && form.cuando !== 'prog') return 'Elegí un horario para programarlo.';
    if (form.modo === 'envio' && !form.direccion) return 'Falta la dirección de entrega.';
    if (!cuenta) return 'Ingresá para pedir.';
    form.nombre = cuenta.nombre || ''; form.tel = cuenta.tel || '';
    if (!form.nombre.trim()) return 'Falta tu nombre.';
    if ((form.tel || '').replace(/\D/g, '').length < 8) return 'Falta tu WhatsApp (con código de área).';
    return '';
  }

  function linkWhatsApp() {
    var t = totales(), L = ['Hola ' + C.negocio.nombre + ', soy ' + form.nombre.trim() + ' (WhatsApp ' + (form.tel || '').trim() + '). Quiero hacer este pedido:', ''];
    carrito.forEach(function (l) { var p = porId[l.id]; if (!p) return; L.push('- ' + l.cant + ' x ' + p.nombre + (textoPromo(p) ? ' (' + textoPromo(p) + ')' : '') + ': ' + plata(lineaTotal(l))); if (textoSel(p, l.sel)) L.push('   ' + textoSel(p, l.sel)); if (l.nota) L.push('   Nota: ' + l.nota); });
    L.push('', 'Subtotal: ' + plata(t.sub));
    if (t.ahorro > 0) L.push('Ahorro por promos: ' + plata(t.ahorro));
    if (form.modo === 'envio') L.push('Envío: ' + envioTxt(t.envio, true));
    L.push('Total: ' + plata(t.total), '');
    if (form.cuando === 'prog') { var d = diasProgramables().filter(function (x) { return x.i === +form.dia; })[0]; L.push('Programado para ' + (d ? d.txt.toLowerCase() : '') + ' a las ' + hhmm(+form.hora) + '.'); }
    else L.push('Lo antes posible.');
    if (form.modo === 'envio') {
      L.push('Delivery a: ' + form.direccion + (form.referencia ? ' (' + form.referencia + ')' : '') + (form.zona ? ', ' + form.zona : '') + '.');
      if (form.ubic) L.push('Ubicación: https://maps.google.com/?q=' + form.ubic);
    } else L.push('Lo retiro en el local.');
    L.push('Pago con ' + form.pago.toLowerCase() + '.');
    return 'https://wa.me/' + C.negocio.whatsapp + '?text=' + encodeURIComponent(L.join('\n'));
  }

  function pintarPedido() {
    var t = totales(), html = pedidoHTML();
    $('#pedido-lateral').innerHTML = '<h2>Tu pedido</h2>' + html;
    if (!$('#hoja-pedido').hidden) $('#pedido-movil').innerHTML = html;
    var cc = $('#carrito-cant'); cc.textContent = t.unidades; if (t.unidades) cc.removeAttribute('data-cero'); else cc.setAttribute('data-cero', '');
    $('#barra-pedido').hidden = !t.unidades;
    document.body.classList.toggle('con-barra', !!t.unidades);
    $('#barra-cant').textContent = t.unidades + (t.unidades === 1 ? ' producto' : ' productos');
    $('#barra-total').textContent = plata(t.total);
    $$('.modo-op').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.modo === form.modo); });
    marcarCantidades();
    guardar();
  }
  // Al escribir el nombre no se repinta todo (perdería el foco): solo el botón de enviar.
  function actualizarEnvio() {
    $$('[data-enviar]').forEach(function (a) {
      var falta = faltante();
      if (falta) a.setAttribute('aria-disabled', 'true'); else a.removeAttribute('aria-disabled');
      var nota = a.nextElementSibling;
      if (nota && nota.classList.contains('nota')) { nota.textContent = falta; nota.hidden = !falta; }
    });
    guardar();
  }

  function agregar(id, cant, nota, sel) {
    var clave = JSON.stringify(sel || {});
    var l = carrito.filter(function (x) { return x.id === id && (x.nota || '') === (nota || '') && JSON.stringify(x.sel || {}) === clave; })[0];
    if (l) l.cant += cant; else carrito.push({ id: id, cant: cant, nota: nota || '', sel: sel || {} });
    pintarPedido();
    toast('Agregado: ' + cant + ' × ' + porId[id].nombre);
  }

  // ---------- Confirmación ----------
  // Paso 1: resumen para revisar. Paso 2: pedido confirmado, con número, horario, pago y seguimiento.
  function cuandoTexto() {
    if (form.cuando === 'prog') { var d = diasProgramables().filter(function (x) { return x.i === +form.dia; })[0]; return (d ? d.txt : '') + ' a las ' + hhmm(+form.hora) + ' h'; }
    var a = ahoraAR(), m = a.getHours() * 60 + a.getMinutes(), r = (form.modo === 'envio' ? C.negocio.demora : C.negocio.demoraRetiro).match(/\d+/g) || [30, 45];
    return 'Hoy, entre las ' + hhmm(m + +r[0]) + ' y las ' + hhmm(m + +(r[1] || r[0])) + ' h';
  }
  function revisar() {
    var t = totales(), n = C.negocio;
    $('#revisar-cuerpo').innerHTML =
      '<ul class="ped-lista">' + carrito.map(function (l) { var p = porId[l.id]; return p ? '<li class="ped-item"><div><b>' + l.cant + ' × ' + esc(p.nombre) + '</b></div><span class="precio">' + plata(lineaTotal(l)) + '</span>' + (textoSel(p, l.sel) ? '<small>' + esc(textoSel(p, l.sel)) + '</small>' : '') + (l.nota ? '<small>Nota: ' + esc(l.nota) + '</small>' : '') + '</li>' : ''; }).join('') + '</ul>' +
      '<dl class="resumen">' +
        '<div><dt>' + (form.modo === 'envio' ? 'Delivery a' : 'Retirás en') + '</dt><dd>' + esc(form.modo === 'envio' ? form.direccion + (form.referencia ? ' (' + form.referencia + ')' : '') + (form.zona ? ', ' + form.zona : '') : n.direccion) + '</dd>' + (form.modo === 'envio' ? '<button type="button" class="cambiar" data-cambiar="dir">Cambiar</button>' : '') + '</div>' +
        '<div><dt>Cuándo</dt><dd>' + esc(cuandoTexto()) + '</dd><button type="button" class="cambiar" data-cambiar="pedido">Cambiar</button></div>' +
        '<div><dt>Pago</dt><dd>' + esc(form.pago) + '</dd><button type="button" class="cambiar" data-cambiar="pedido">Cambiar</button></div>' +
        '<div><dt>A nombre de</dt><dd>' + esc(form.nombre) + ' · WhatsApp ' + esc(form.tel) + '</dd><button type="button" class="cambiar" data-cambiar="pedido">Cambiar</button></div>' +
      '</dl>' +
      '<div class="totales"><div><span>Subtotal</span><span>' + plata(t.sub) + '</span></div>' + (t.ahorro > 0 ? '<div class="ahorro"><span>Ahorrás</span><span>' + plata(t.ahorro) + '</span></div>' : '') + (form.modo === 'envio' ? '<div><span>Envío</span><span>' + envioTxt(t.envio) + '</span></div>' : '') + '<div class="total"><span>Total</span><span>' + plata(t.total) + '</span></div></div>';
    $('#confirmar-total').textContent = plata(t.total);
    abrir('hoja-revisar');
  }
  function confirmarPedido() {
    var t = totales(), n = C.negocio, num = String(Math.floor(1000 + Math.random() * 9000)), wa = linkWhatsApp().replace('?text=', '?text=' + encodeURIComponent('Pedido #' + num + '\n'));
    var pago = '';
    if (form.pago === 'Mercado Pago') pago = '<div class="pago-caja"><b>Pagá con Mercado Pago</b><p>Total ' + plata(t.total) + '. Al terminar el pago, ' + esc(n.nombre) + ' lo ve al instante.</p>' + (n.linkPago ? '<a class="btn mp ancho" href="' + esc(n.linkPago) + '" target="_blank" rel="noopener">Pagar ' + plata(t.total) + ' con Mercado Pago</a>' : '<p class="nota">El link de pago se configura en el panel.</p>') + '</div>';
    else if (form.pago === 'Transferencia') pago = '<div class="pago-caja"><b>Transferí ' + plata(t.total) + '</b><p>Alias <b class="alias">' + esc(n.alias || '') + '</b> <button type="button" class="cambiar" data-copiar="' + esc(n.alias || '') + '">Copiar</button></p><p class="nota">Mandá el comprobante por WhatsApp.</p></div>';
    else pago = '<div class="pago-caja"><b>Pagás en efectivo</b><p>Total ' + plata(t.total) + (form.modo === 'envio' ? '. Si necesitás cambio, avisanos por WhatsApp.' : '.') + '</p></div>';
    $('#listo-cuerpo').innerHTML =
      '<div class="listo-cab"><svg class="tilde" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="m15 27 7 7 15-16"/></svg>' +
      '<h2 id="t-listo">¡Pedido confirmado!</h2><p>Pedido <b>#' + num + '</b> · ' + esc(cuandoTexto()) + '</p></div>' +
      (C.negocio.seguimiento ? '<ol class="seguimiento"><li class="hecho">Recibido</li><li>En preparación</li><li>' + (form.modo === 'envio' ? 'En camino' : 'Listo para retirar') + '</li><li>' + (form.modo === 'envio' ? 'Entregado' : 'Retirado') + '</li></ol>' : '') +
      pago +
      '<a class="btn wa ancho" href="' + wa + '" target="_blank" rel="noopener">Mandarle el pedido a ' + esc(n.nombre) + ' por WhatsApp</a>' +
      '<p class="nota" style="text-align:center">Así ' + esc(n.nombre) + ' lo recibe con todo el detalle.</p>';
    try { var mp = JSON.parse(localStorage.getItem('torito-mis-pedidos') || '[]'); mp.unshift({ num: num, fecha: Date.now(), total: t.total, cuando: cuandoTexto(), items: carrito.map(function (l) { return l.cant + ' × ' + (porId[l.id] ? porId[l.id].nombre : ''); }).join(', ') }); localStorage.setItem('torito-mis-pedidos', JSON.stringify(mp.slice(0, 20))); } catch (x) {}
    carrito = []; guardar();
    while (abiertas.length) cerrarArriba(); pintarPedido(); abiertas.push('hoja-listo'); $('#hoja-listo').hidden = false; $('#hoja-fondo').hidden = false; history.replaceState({ hoja: 'hoja-listo' }, '');
  }

  // ---------- Hojas ----------
  var abiertas = [], vuelveA = null;
  function abrir(id) {
    if (pendientes) { cola.push(id); return; }
    var h = $('#' + id); if (!h) return;
    if (!abiertas.length) vuelveA = document.activeElement;
    abiertas.push(id); h.hidden = false; $('#hoja-fondo').hidden = false;
    if (!desdeAtras) history.pushState({ hoja: id }, '');
    document.body.style.overflow = 'hidden';
    var f = h.querySelector('button, input, select, textarea, a[href]'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 30);
  }
  var desdeAtras = false;
  // Cerrar con la X, el fondo o Escape vuelve un paso en el historial; el atrás del navegador cierra la de arriba.
  var pendientes = 0, cola = [];
  function cerrar() { if (!abiertas.length) return; pendientes++; history.back(); }
  window.addEventListener('popstate', function () {
    if (pendientes) pendientes--;
    if (abiertas.length) cerrarArriba();
    if (!pendientes && cola.length) abrir(cola.shift());
  });
  function cerrarArriba() {
    var id = abiertas.pop(); if (!id) return;
    $('#' + id).hidden = true;
    if (!abiertas.length) { $('#hoja-fondo').hidden = true; document.body.style.overflow = ''; if (vuelveA) vuelveA.focus({ preventScroll: true }); }
  }
  function cerrarTodo() { var n = abiertas.length; while (abiertas.length) cerrarArriba(); if (n) history.go(-n); }

  var tt = null;
  function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.add('ver'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('ver'); }, 1800); }

  // ---------- Producto (ficha como las apps de pedidos) ----------
  var actual = null, cantActual = 1, selActual = {}, plegados = {};
  var ICON_FLECHA = '<svg class="flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';
  function abrirProducto(id) {
    var p = porId[id]; if (!p || p.disponible === false) return;
    actual = p; cantActual = p.promo && p.promo.tipo === '2x1' ? 2 : p.promo && p.promo.tipo === '3x2' ? 3 : 1;
    selActual = {}; plegados = {};
    gruposDe(p).forEach(function (g) { if (!g.obligatorio && g.tipo !== 'cantidad') plegados[g.id] = true; });
    $('#prod-img').src = p.foto || '';
    $('#hoja-producto .prod-foto').style.setProperty('--foto', p.foto ? 'url("' + p.foto + '")' : 'none');
    $('#t-prod').textContent = p.nombre; $('#ficha-top-titulo').textContent = p.nombre; $('#prod-desc').textContent = p.desc;
    $('#ficha-sobre').textContent = p.etiqueta || '';
    var antes = p.promo && (p.promo.tipo === 'descuento' || p.promo.tipo === 'oferta');
    var off = p.promo && p.promo.tipo === 'descuento' ? p.promo.valor + '% OFF' : p.promo && p.promo.tipo === 'oferta' ? Math.round((1 - p.promo.valor / p.precio) * 100) + '% OFF' : textoPromo(p);
    $('#ficha-sellos').innerHTML = off ? '<span class="sello-off">' + off + '</span>' : '';
    $('#ficha-precio').textContent = plata(precioUnidad(p)); $('#ficha-antes').textContent = antes ? plata(p.precio) : '';
    $('#prod-nota').value = '';
    pintarCombina(); pintarOpciones(); pintarProd();
    $('#ficha-scroll').scrollTop = 0; $('#ficha-top').classList.remove('con-titulo');
    abrir('hoja-producto');
  }
  function bajadaDe(g) {
    var n = sumaSel(selActual[g.id]);
    if (g.tipo === 'cantidad') return 'Elegí ' + g.total + ' · ' + n + ' de ' + g.total;
    if (g.tipo === 'uno') return 'Elegí 1 opción';
    return g.max ? 'Elegí hasta ' + g.max + (g.max === 1 ? ' opción' : ' opciones') : 'Elegí las que quieras';
  }
  function pintarOpciones() {
    var p = actual;
    $('#prod-opciones').innerHTML = gruposDe(p).map(function (g) {
      var s = selActual[g.id] || {}, req = g.obligatorio || g.tipo === 'cantidad', cerrado = plegados[g.id];
      return '<section class="grupo-op' + (cerrado ? ' plegado' : '') + '" data-g="' + esc(g.id) + '">' +
        '<button type="button" class="grupo-cab" aria-expanded="' + !cerrado + '"><span><b>' + esc(g.titulo) + '</b><small>' + bajadaDe(g) + '</small></span>' +
        (req ? '<span class="req">Requerido</span>' : '') + ICON_FLECHA + '</button>' +
        '<div class="grupo-items">' + g.items.map(function (it, i) {
          var precio = it.precio ? '<span class="op-precio">+ ' + plata(it.precio) + '</span>' : '';
          var pop = it.popular ? '<small class="pop">Más popular</small>' : '';
          if (g.tipo === 'cantidad') return '<div class="op op-cant"><span>' + pop + esc(it.nombre) + '</span>' + precio + '<span class="mini-paso"><button type="button" data-opc="' + i + '" data-d="-1" aria-label="Uno menos de ' + esc(it.nombre) + '">' + ICON_MENOS + '</button><output>' + (s[i] || 0) + '</output><button type="button" data-opc="' + i + '" data-d="1" aria-label="Uno más de ' + esc(it.nombre) + '">' + ICON_MAS + '</button></span></div>';
          return '<label class="op"><span>' + pop + esc(it.nombre) + '</span>' + precio + '<input type="' + (g.tipo === 'uno' ? 'radio' : 'checkbox') + '" name="op-' + esc(g.id) + '" data-opi="' + i + '"' + (s[i] ? ' checked' : '') + '></label>';
        }).join('') + '</div></section>';
    }).join('');
  }
  function pintarCombina() {
    var cats = ['bebidas', 'papas', 'picar'], lista = [];
    C.categorias.forEach(function (c) {
      if (cats.indexOf(c.id) < 0 || c.productos.indexOf(actual) > -1) return;
      c.productos.forEach(function (x) { if (x.disponible !== false && x.foto) lista.push(x); });
    });
    lista = lista.filter(function (x) { return !(x.opciones || []).some(function (g) { return g.obligatorio || g.tipo === 'cantidad'; }); }).slice(0, 3);
    $('#prod-combina').hidden = !lista.length;
    $('#combina-lista').innerHTML = lista.map(function (x) {
      return '<li><img src="' + esc(x.foto) + '" alt="" loading="lazy"><span><b>' + esc(x.nombre) + '</b><span class="precio">' + plata(precioUnidad(x)) + '</span></span><button type="button" class="mas-chico" data-combina="' + esc(x.id) + '" aria-label="Sumar ' + esc(x.nombre) + ' al pedido">' + ICON_MAS + '</button></li>';
    }).join('');
  }
  function pintarProd() {
    var unidad = extrasDe(actual, selActual), total = precioLinea(actual, cantActual) + unidad * cantActual, lista = (actual.precio + unidad) * cantActual;
    $('#prod-cant').textContent = cantActual;
    $('#prod-total').textContent = plata(total);
    $('#prod-total-antes').textContent = lista > total ? plata(lista) : '';
    $('#prod-menos').disabled = cantActual <= 1;
    gruposDe(actual).forEach(function (g) { var b = $('#prod-opciones [data-g="' + g.id + '"] .grupo-cab small'); if (b) b.textContent = bajadaDe(g); });
  }
  // ---------- Ubicación ----------
  var mapa = null, buscando = 0;
  function textoPermitir() {
    $('#txt-permitir').textContent = 'Permitir';
  }
  function abrirUbicacion() {
    $('#ubic-pre').hidden = false; $('#ubic-mapa').hidden = true; $('#ubic-error').hidden = true;
    textoPermitir(); abrir('hoja-mapa');
    if (form.ubic) mostrarMapa(form.ubic.split(',').map(Number), false);
  }
  function mostrarMapa(centro, buscarDir) {
    $('#ubic-pre').hidden = true; $('#ubic-mapa').hidden = false;
    if (!mapa) {
      mapa = L.map('mapa', { zoomControl: true }).setView(centro, 17);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(mapa);
      mapa.zoomControl.setPosition('bottomright');
      mapa.on('moveend', function () { direccionDe(mapa.getCenter()); });
    } else mapa.setView(centro, 17);
    setTimeout(function () { mapa.invalidateSize(); }, 60);
    $('#mapa-dir').value = form.direccion || ''; $('#mapa-ref').value = form.referencia || '';
    if (buscarDir) direccionDe({ lat: centro[0], lng: centro[1] });
  }
  function direccionDe(ll) {
    var n = ++buscando, inp = $('#mapa-dir');
    inp.placeholder = 'Buscando la dirección…';
    fetch('https://nominatim.openstreetmap.org/reverse?format=json&zoom=18&accept-language=es&lat=' + ll.lat + '&lon=' + ll.lng)
      .then(function (r) { return r.json(); }).then(function (j) {
        if (n !== buscando) return; var a = j.address || {};
        var d = [a.road, a.house_number].filter(Boolean).join(' ');
        if (d) inp.value = d; inp.placeholder = 'Calle y número';
      }).catch(function () { inp.placeholder = 'Calle y número'; });
  }
  function pedirUbicacion() {
    var err = $('#ubic-error'), b = $('#ubic-si');
    if (!navigator.geolocation) { err.textContent = 'Este navegador no comparte la ubicación. Escribí la dirección a mano.'; err.hidden = false; return; }
    b.textContent = 'Buscando dónde estás…'; b.setAttribute('aria-disabled', 'true');
    navigator.geolocation.getCurrentPosition(function (p) {
      b.textContent = 'Usar mi ubicación'; b.removeAttribute('aria-disabled');
      mostrarMapa([p.coords.latitude, p.coords.longitude], true);
    }, function (e) {
      b.textContent = 'Usar mi ubicación'; b.removeAttribute('aria-disabled');
      err.textContent = e.code === 1
        ? 'El navegador no nos dejó ver tu ubicación. Para activarla, tocá el candado al lado de la dirección de la página y permití «Ubicación». O escribí la dirección a mano.'
        : 'No pudimos encontrar tu ubicación ahora. Probá de nuevo o escribí la dirección a mano.';
      err.hidden = false;
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }

  // ---------- Eventos ----------
  function eventos() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-prod]'); if (t) { abrirProducto(t.dataset.prod); return; }
      t = e.target.closest('[data-ir]');
      if (t) { cerrarTodo(); irA(t.dataset.ir); return; }
      t = e.target.closest('[data-linea]');
      if (t) { var l = carrito[+t.dataset.linea]; l.cant += +t.dataset.d; if (l.cant <= 0) carrito.splice(+t.dataset.linea, 1); pintarPedido(); return; }
      t = e.target.closest('.chip[data-f]');
      if (t) { form[t.dataset.f] = t.dataset.v; pintarPedido(); return; }
      t = e.target.closest('[data-abrir-mapa]'); if (t) { abrirUbicacion(); return; }
      t = e.target.closest('[data-enviar]'); if (t) { var fl = faltante(); if (!cuenta || (cuenta && (!cuenta.nombre || !cuenta.tel))) { abrirIngreso(); return; } if (fl) toast(fl); else revisar(); return; }
      t = e.target.closest('[data-ingresar]'); if (t) { abrirIngreso(); return; }
      t = e.target.closest('[data-abrir-cuenta]'); if (t) { abrirCuenta(); return; }
      t = e.target.closest('[data-salir]'); if (t) { salir(); return; }
      t = e.target.closest('[data-cambiar]'); if (t) { cerrar(); if (t.dataset.cambiar === 'dir') abrirUbicacion(); return; }
      t = e.target.closest('[data-cerrar]'); if (t) { cerrar(); return; }
      t = e.target.closest('[data-modo]');
      if (t) { form.modo = t.dataset.modo; pintarPedido(); if ($('#hoja-entrada').contains(t)) { try { sessionStorage.setItem('torito-entrada', '1'); } catch (x) {} cerrar(); } return; }
    });
    document.addEventListener('change', function (e) {
      var f = e.target.dataset && e.target.dataset.f; if (!f || e.target.tagName !== 'SELECT') return;
      form[f] = f === 'dia' || f === 'hora' ? +e.target.value : e.target.value;
      if (f === 'dia') form.hora = null;
      pintarPedido();
    });
    document.addEventListener('input', function (e) {
      var ff = e.target.dataset && e.target.dataset.f;
      if (ff === 'nombre' || ff === 'tel') { form[ff] = e.target.value; $$('input[data-f="' + ff + '"]').forEach(function (i) { if (i !== e.target) i.value = form[ff]; }); actualizarEnvio(); }
    });
    $('#hoja-fondo').addEventListener('click', function () { if (abiertas[abiertas.length - 1] !== 'hoja-entrada') cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && abiertas.length) cerrar(); });
    $('#menu-todo').addEventListener('click', function () { abrir('hoja-categorias'); });
    $('#menu-buscar').addEventListener('click', function () { var b = $('#buscador'); b.hidden = !b.hidden; if (!b.hidden) $('#buscar').focus(); else { $('#buscar').value = ''; pintarCarta(''); } });
    $('#buscar').addEventListener('input', function () { pintarCarta(this.value); });
    $('#abrir-carrito').addEventListener('click', function () { if (matchMedia('(min-width: 1100px)').matches) { $('#pedido-lateral').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; } abrirPedido(); });
    $('#ver-pedido').addEventListener('click', abrirPedido);
    $('#prod-menos').addEventListener('click', function () { if (cantActual > 1) { cantActual--; pintarProd(); } });
    $('#prod-mas').addEventListener('click', function () { cantActual++; pintarProd(); });
    $('#prod-sumar').addEventListener('click', function () {
      var falta = faltaOpcion(actual, selActual);
      if (falta) {
        var g = gruposDe(actual).filter(function (x) { var n = sumaSel(selActual[x.id]); return (x.tipo === 'cantidad' && n !== x.total) || (x.obligatorio && !n); })[0];
        var el = $('#prod-opciones [data-g="' + g.id + '"]');
        plegados[g.id] = false; el.classList.remove('plegado'); el.classList.add('falta');
        el.scrollIntoView({ block: 'start', behavior: 'smooth' }); toast(falta);
        setTimeout(function () { el.classList.remove('falta'); }, 1600);
        return;
      }
      agregar(actual.id, cantActual, $('#prod-nota').value.trim(), JSON.parse(JSON.stringify(selActual))); cerrar();
    });
    $('#prod-opciones').addEventListener('change', function (e) {
      var inp = e.target; if (!inp.dataset.opi) return;
      var gid = inp.closest('[data-g]').dataset.g, g = gruposDe(actual).filter(function (x) { return x.id === gid; })[0], i = inp.dataset.opi;
      if (g.tipo === 'uno') selActual[gid] = {};
      selActual[gid] = selActual[gid] || {};
      if (inp.checked) {
        if (g.tipo === 'varios' && g.max && sumaSel(selActual[gid]) >= g.max) { inp.checked = false; toast('Hasta ' + g.max + ' en «' + g.titulo + '»'); return; }
        selActual[gid][i] = 1;
      } else delete selActual[gid][i];
      pintarProd();
    });
    $('#prod-opciones').addEventListener('click', function (e) {
      var cab = e.target.closest('.grupo-cab');
      if (cab) { var sec = cab.parentNode, id = sec.dataset.g; plegados[id] = !plegados[id]; sec.classList.toggle('plegado', plegados[id]); cab.setAttribute('aria-expanded', !plegados[id]); return; }
      var b = e.target.closest('[data-opc]'); if (!b) return;
      var gid = b.closest('[data-g]').dataset.g, g = gruposDe(actual).filter(function (x) { return x.id === gid; })[0], i = b.dataset.opc, s = selActual[gid] = selActual[gid] || {};
      var d = +b.dataset.d;
      if (d > 0 && sumaSel(s) >= g.total) { toast('Ya elegiste ' + g.total); return; }
      s[i] = Math.max(0, (s[i] || 0) + d); if (!s[i]) delete s[i];
      b.parentNode.querySelector('output').textContent = s[i] || 0;
      pintarProd();
    });
    $('#combina-lista').addEventListener('click', function (e) {
      var b = e.target.closest('[data-combina]'); if (!b) return;
      agregar(b.dataset.combina, 1, '', {}); b.classList.add('sumado'); setTimeout(function () { b.classList.remove('sumado'); }, 900);
    });
    // Al bajar en la ficha aparece el nombre arriba, como en las apps.
    $('#ficha-scroll').addEventListener('scroll', function () { $('#ficha-top').classList.toggle('con-titulo', this.scrollTop > 220); }, { passive: true });
    $('#ubic-si').addEventListener('click', pedirUbicacion);
    $('#confirmar').addEventListener('click', confirmarPedido);
    document.addEventListener('click', function (e) { var c = e.target.closest('[data-copiar]'); if (!c) return; try { navigator.clipboard.writeText(c.dataset.copiar); toast('Alias copiado'); } catch (x) {} });
    $('#ubic-no').addEventListener('click', function () { mostrarMapa(C.negocio.centro, false); $('#mapa-dir').focus(); });
    $('#mapa-ok').addEventListener('click', function () {
      var d = $('#mapa-dir').value.trim();
      if (!d) { $('#mapa-dir').focus(); toast('Escribí la calle y el número'); return; }
      var c = mapa.getCenter();
      form.direccion = d; form.referencia = $('#mapa-ref').value.trim(); form.ubic = c.lat.toFixed(6) + ',' + c.lng.toFixed(6);
      cerrar(); pintarPedido(); toast('¡Llegamos a tu dirección!');
    });
  }
  function abrirPedido() { $('#pedido-movil').innerHTML = pedidoHTML(); abrir('hoja-pedido'); }

  // Portada (30/11): hasta 5 platos recomendados, con la foto entera de la carta. Salen de los que el panel marca
  // para la portada: primero los que tienen cartel o promo (hasta 2 por categoría), después uno de cada categoría.
  // Pasan solos cada 6 s hasta que la persona elige uno; se frenan con el mouse encima o la pestaña oculta,
  // y no se mueven si la persona pidió menos movimiento. En el celular también se pasan deslizando la foto.
  var QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function vitrina() {
    var todos = [];
    C.categorias.forEach(function (c) {
      c.productos.forEach(function (p) { if (p.disco && p.foto && p.disponible !== false) todos.push({ cat: c.nombre, p: p, dest: !!(p.etiqueta || p.promo) }); });
    });
    var porCat = {}, platos = [];
    function sumar(x, tope) { if (platos.length < 5 && platos.indexOf(x) < 0 && (porCat[x.cat] || 0) < tope) { porCat[x.cat] = (porCat[x.cat] || 0) + 1; platos.push(x); } }
    todos.forEach(function (x) { if (x.dest) sumar(x, 2); });   // con cartel o promo: hasta 2 por categoría
    todos.forEach(function (x) { sumar(x, 1); });               // después, uno de cada categoría que falte
    todos.forEach(function (x) { sumar(x, 2); });               // si todavía hay lugar
    if (!platos.length) { $('#vitrina').hidden = true; $('#vitrina-lista').hidden = true; return; }
    // Se muestran en el orden de la carta, así quedan agrupados por categoría.
    platos.sort(function (a, b) { return todos.indexOf(a) - todos.indexOf(b); });
    var foto = $('#vitrina-foto'), lista = $('#vitrina-platos'), i = -1, reloj = null, elegido = false;
    foto.innerHTML = platos.map(function (x, k) {
      return '<img src="' + esc(x.p.foto) + '" alt="' + esc(x.p.nombre) + '" width="800" height="800"' + (k ? ' loading="lazy"' : ' fetchpriority="high"') + '>';
    }).join('');
    lista.innerHTML = platos.map(function (x) {
      return '<button type="button" role="tab" aria-selected="false" aria-label="' + esc(x.p.nombre) + '"><img src="' + esc(x.p.foto) + '" alt="" width="58" height="58" loading="lazy">' +
        '<span class="vp-txt"><b>' + esc(x.p.nombre) + '</b><span>' + plata(precioUnidad(x.p)) + (textoPromo(x.p) ? ' · ' + textoPromo(x.p) : '') + '</span></span></button>';
    }).join('');
    $('#vitrina-lista').hidden = platos.length < 2;
    var imgs = $$('img', foto), bots = $$('button', lista);
    function mostrar(k) {
      if (k === i) return;
      imgs.forEach(function (im, j) { im.classList.toggle('ver', j === k); });
      bots.forEach(function (b, j) { b.setAttribute('aria-selected', j === k); });
      var x = platos[k], unidad = precioUnidad(x.p);
      $('#vit-cat').textContent = x.cat; $('#vit-nombre').textContent = x.p.nombre;
      $('#vit-precio').textContent = plata(unidad);
      $('#vit-antes').textContent = unidad < x.p.precio ? plata(x.p.precio) : '';
      $('#vit-promo').textContent = textoPromo(x.p);
      $('#vitrina-pedir').setAttribute('aria-label', 'Pedir ' + x.p.nombre);
      i = k;
    }
    function seguir() { parar(); if (!QUIETO && !elegido && platos.length > 1) reloj = setInterval(function () { if (!document.hidden) mostrar((i + 1) % platos.length); }, 6000); }
    function parar() { clearInterval(reloj); }
    function elegir(k) { elegido = true; parar(); mostrar((k + platos.length) % platos.length); }
    bots.forEach(function (b, k) {
      b.addEventListener('click', function () { elegir(k); });
      b.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); elegir(k + d); bots[i].focus(); }
      });
    });
    function pedir() { abrirProducto(platos[i].p.id); }
    $('#vitrina-pedir').addEventListener('click', pedir);
    var x0 = null, y0 = 0, movio = false;
    foto.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; movio = false; }, { passive: true });
    foto.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { movio = true; elegir(i + (dx < 0 ? 1 : -1)); }
    });
    foto.addEventListener('click', function () { if (!movio) pedir(); movio = false; });
    var portada = $('.portada');
    portada.addEventListener('mouseenter', parar); portada.addEventListener('mouseleave', seguir);
    portada.addEventListener('focusin', parar);
    mostrar(0); seguir();
  }

  // ---------- Cuenta: Google o código por WhatsApp ----------
  // Google entra con Firebase (base del Grupo MyM). El código por WhatsApp, en la demo, llega como notificación en la
  // pantalla; con el número del local conectado lo manda la plataforma de bots. Los datos quedan en este dispositivo.
  var cuenta = null, codigo = '', telIngreso = '';
  try { cuenta = JSON.parse(localStorage.getItem('torito-cuenta') || 'null'); } catch (e) {}
  function guardarCuenta() { try { if (cuenta) localStorage.setItem('torito-cuenta', JSON.stringify(cuenta)); else localStorage.removeItem('torito-cuenta'); } catch (e) {} pintarCuentaBtn(); }
  function pintarCuentaBtn() {
    var b = $('#cuenta-btn'); b.classList.toggle('con', !!cuenta);
    $('#cuenta-ini').textContent = cuenta ? (cuenta.nombre || '?').charAt(0).toUpperCase() : 'Ingresar';
  }
  function pasoIngreso(id) { ['ing-inicio', 'ing-tel-form', 'ing-cod-form', 'ing-datos-form'].forEach(function (x) { $('#' + x).hidden = x !== id; }); }
  function abrirIngreso() {
    $('#ing-error').hidden = true;
    if (cuenta && (!cuenta.nombre || !cuenta.tel)) { datosFaltantes(); abrir('hoja-ingreso'); return; }
    pasoIngreso('ing-inicio'); abrir('hoja-ingreso');
  }
  function datosFaltantes() {
    $('#t-ingreso').textContent = 'Tus datos';
    $('#ing-nombre').value = cuenta.nombre || ''; $('#ing-tel2').value = cuenta.tel || '';
    $('#ing-datos-tel').hidden = cuenta.tipo === 'wa';
    pasoIngreso('ing-datos-form');
  }
  function listo() {
    guardarCuenta();
    if (!cuenta.nombre || !cuenta.tel) { datosFaltantes(); return; }
    toast('¡Hola, ' + cuenta.nombre.split(' ')[0] + '!'); cerrar(); pintarPedido();
  }
  var fb = null;
  function firebaseAuth() {
    if (fb) return fb;
    if (!window.firebase) return null;
    var app = firebase.apps.length ? firebase.app() : firebase.initializeApp({ apiKey: 'AIzaSyDTLcVzYxFdz5AOzq40zaMDHhvaKC0SW-I', authDomain: 'grupo-mym-73b8d.firebaseapp.com', projectId: 'grupo-mym-73b8d', appId: '1:966952304229:web:99501761762dfd290cd08c' });
    fb = app.auth(); return fb;
  }
  $('#ing-google').addEventListener('click', function () {
    var a = firebaseAuth(), err = $('#ing-error');
    if (!a) { err.textContent = 'No se pudo cargar el ingreso con Google. Probá con el código por WhatsApp.'; err.hidden = false; return; }
    a.signInWithPopup(new firebase.auth.GoogleAuthProvider()).then(function (r) {
      var u = r.user;
      cuenta = { tipo: 'google', uid: u.uid, nombre: u.displayName || '', email: u.email || '', foto: u.photoURL || '', tel: (cuenta && cuenta.uid === u.uid && cuenta.tel) || '' };
      listo();
    }).catch(function (e) {
      if (e && e.code === 'auth/popup-closed-by-user') return;
      err.textContent = e && e.code === 'auth/unauthorized-domain' ? 'El ingreso con Google se habilita al publicar la demo. Mientras, usá el código por WhatsApp.' : 'No se pudo ingresar con Google. Probá de nuevo o usá el código por WhatsApp.';
      err.hidden = false;
    });
  });
  $('#ing-wa').addEventListener('click', function () { $('#t-ingreso').textContent = 'Ingresá con WhatsApp'; pasoIngreso('ing-tel-form'); setTimeout(function () { $('#ing-tel').focus(); }, 50); });
  $('#ing-tel-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = $('#ing-tel').value.trim();
    if (t.replace(/\D/g, '').length < 8) { toast('Poné tu número con código de área'); return; }
    telIngreso = t; codigo = String(Math.floor(100000 + Math.random() * 900000));
    $('#ing-tel-ver').textContent = t; pasoIngreso('ing-cod-form'); $('#ing-cod').value = '';
    var n = $('#noti-wa'); $('#noti-txt').textContent = 'Tu código para ingresar es ' + codigo + '. No lo compartas.'; n.hidden = false;
    clearTimeout(n.t); n.t = setTimeout(function () { n.hidden = true; }, 9000);
    setTimeout(function () { $('#ing-cod').focus(); }, 50);
  });
  $('#ing-cod-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('#ing-cod').value.trim() !== codigo) { toast('El código no coincide'); return; }
    $('#noti-wa').hidden = true;
    var previa = cuenta && cuenta.tel === telIngreso ? cuenta : null;
    cuenta = { tipo: 'wa', tel: telIngreso, nombre: previa ? previa.nombre : '' };
    listo();
  });
  $('#ing-otro').addEventListener('click', function () { pasoIngreso('ing-tel-form'); });
  $('#ing-datos-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var nom = $('#ing-nombre').value.trim(), tel = cuenta.tipo === 'wa' ? cuenta.tel : $('#ing-tel2').value.trim();
    if (!nom) { toast('Falta tu nombre'); return; }
    if (tel.replace(/\D/g, '').length < 8) { toast('Falta tu WhatsApp con código de área'); return; }
    cuenta.nombre = nom; cuenta.tel = tel; guardarCuenta(); $('#t-ingreso').textContent = 'Ingresá para pedir';
    toast('Datos guardados'); cerrar(); pintarPedido();
  });
  function abrirCuenta() {
    if (!cuenta) { abrirIngreso(); return; }
    var mp = []; try { mp = JSON.parse(localStorage.getItem('torito-mis-pedidos') || '[]'); } catch (e) {}
    $('#cuenta-cuerpo').innerHTML =
      '<div class="quien" style="margin-top:0"><span class="avatar">' + (cuenta.foto ? '<img src="' + esc(cuenta.foto) + '" alt="">' : esc((cuenta.nombre || '?').charAt(0))) + '</span><span><b>' + esc(cuenta.nombre || '') + '</b><small>' + esc(cuenta.email || (cuenta.tipo === 'wa' ? 'Ingresaste con WhatsApp' : '')) + '</small></span></div>' +
      '<label class="campo"><span>Tu nombre</span><input type="text" id="cu-nombre" value="' + esc(cuenta.nombre || '') + '"></label>' +
      '<label class="campo"><span>Tu WhatsApp</span><input type="tel" id="cu-tel" inputmode="tel" value="' + esc(cuenta.tel || '') + '"' + (cuenta.tipo === 'wa' ? ' readonly' : '') + '></label>' +
      '<button type="button" class="btn prim ancho" style="margin-top:14px" id="cu-guardar">Guardar</button>' +
      '<h3 style="margin-top:24px;font-size:20px">Mis pedidos</h3>' +
      (mp.length ? '<ul class="mis-pedidos">' + mp.map(function (p) { return '<li><b>Pedido #' + esc(p.num) + ' · ' + plata(p.total) + '</b><small>' + new Date(p.fecha).toLocaleDateString('es-AR') + ' · ' + esc(p.cuando) + '</small><small>' + esc(p.items) + '</small></li>'; }).join('') + '</ul>' : '<p class="nota">Todavía no hiciste pedidos.</p>') +
      '<button type="button" class="btn sec ancho" style="margin-top:20px" data-salir>Cerrar sesión</button>';
    abrir('hoja-cuenta');
    $('#cu-guardar').addEventListener('click', function () {
      var nom = $('#cu-nombre').value.trim(), tel = $('#cu-tel').value.trim();
      if (!nom || tel.replace(/\D/g, '').length < 8) { toast('Completá nombre y WhatsApp'); return; }
      cuenta.nombre = nom; cuenta.tel = tel; guardarCuenta(); toast('Datos guardados'); cerrar(); pintarPedido();
    });
  }
  function salir() {
    var a = firebaseAuth(); if (a && cuenta && cuenta.tipo === 'google') a.signOut().catch(function () {});
    cuenta = null; guardarCuenta(); cerrar(); pintarPedido(); toast('Cerraste sesión');
  }
  $('#cuenta-btn').addEventListener('click', function () { if (cuenta) abrirCuenta(); else abrirIngreso(); });
  pintarCuentaBtn();

  // ---------- Chat con el asistente (IA real) ----------
  var CHAT_API = (LOCAL ? 'http://localhost:8090' : 'https://plataforma-bots-332174980527.southamerica-east1.run.app') + '/api/demo-tienda';
  var charla = [];
  try { charla = JSON.parse(sessionStorage.getItem('torito-chat') || '[]'); } catch (e) {}
  function horaChat(d) { d = d ? new Date(d) : new Date(); return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  function formatoWA(t) { return esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/_([^_\n]+)_/g, '<i>$1</i>'); }
  function pintarChat() {
    var m = $('#chat-msgs');
    m.innerHTML = charla.map(function (x) { return '<div class="burbuja ' + (x.de === 'bot' ? 'bot' : 'yo') + (x.pedido ? ' pedido' : '') + '">' + formatoWA(x.texto) + '<time>' + horaChat(x.t) + '</time></div>'; }).join('');
    m.scrollTop = m.scrollHeight;
    $('#chat-sug').innerHTML = charla.length > 2 ? '' : ['¿Qué promos hay?', '¿Hasta qué hora abren?', 'Quiero hacer un pedido', '¿Llegan a San Justo?'].map(function (s) { return '<button type="button" data-sug>' + s + '</button>'; }).join('');
  }
  function abrirChat() {
    $('#chat').hidden = false; $('#chat-btn').hidden = true;
    $('#chat-nombre').textContent = C.negocio.nombre; $('.chat-avatar').textContent = C.negocio.nombre.charAt(0);
    if (!charla.length) charla.push({ de: 'bot', texto: 'Hola, soy el asistente de *' + C.negocio.nombre + '*. Te paso la carta, las promos o te tomo el pedido acá mismo. ¿Qué se te antoja?', t: Date.now() });
    pintarChat(); setTimeout(function () { $('#chat-texto').focus(); }, 50);
  }
  function cerrarChat() { $('#chat').hidden = true; $('#chat-btn').hidden = false; }
  var esperando = false;
  function mandar(texto) {
    texto = texto.trim(); if (!texto || esperando) return;
    var historial = charla.slice(-16).map(function (x) { return { de: x.de, texto: x.texto }; });
    charla.push({ de: 'yo', texto: texto, t: Date.now() }); pintarChat();
    esperando = true; $('#chat-estado').textContent = 'escribiendo…';
    var m = $('#chat-msgs'); m.insertAdjacentHTML('beforeend', '<div class="escribiendo" id="escribiendo"><i></i><i></i><i></i></div>'); m.scrollTop = m.scrollHeight;
    fetch(CHAT_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ doc: N.DOC, config: C, historial: historial, texto: texto }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) { charla.push({ de: 'bot', texto: x.ok ? x.j.respuesta : (x.j.error || 'No pude contestar ahora. Probá de nuevo.'), t: Date.now(), pedido: x.ok && x.j.confirmado }); })
      .catch(function () { charla.push({ de: 'bot', texto: 'Se cortó la conexión. Probá de nuevo en un momento.', t: Date.now() }); })
      .then(function () { esperando = false; $('#chat-estado').textContent = 'en línea'; try { sessionStorage.setItem('torito-chat', JSON.stringify(charla.slice(-40))); } catch (e) {} pintarChat(); });
  }
  $('#chat-btn').addEventListener('click', abrirChat);
  $('#chat-cerrar').addEventListener('click', cerrarChat);
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); var i = $('#chat-texto'); mandar(i.value); i.value = ''; });
  $('#chat-sug').addEventListener('click', function (e) { var b = e.target.closest('[data-sug]'); if (b) mandar(b.textContent); });

  // ---------- Arranque ----------
  var inicio = Date.now();
  eventos();
  cargar().then(function (cfg) {
    C = cfg;
    pintarNegocio(); pintarCarta(''); pintarPedido(); vitrina();
    setTimeout(function () {
      $('#carga').classList.add('fuera');
      var visto = false; try { visto = sessionStorage.getItem('torito-entrada'); } catch (e) {}
      if (!visto && C.negocio.envio && C.negocio.retiro) abrir('hoja-entrada');
    }, Math.max(0, 700 - (Date.now() - inicio)));
    setInterval(pintarNegocio, 60000);
  });
})();
