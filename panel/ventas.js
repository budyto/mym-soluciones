// Ventas y equipo en el panel del cliente (1/12/2026, pedido de Budy a partir de Chatty). El servidor es
// plataforma-bots/servidor/ventas.js. Suma:
//   · en cada charla: de qué anuncio vino, calificación, productos, a quién está asignada, registrar una venta,
//     la respuesta que sugirió el Boti (mandar, cambiar o descartar), respuestas rápidas y, con la charla cerrada,
//     mandar una plantilla aprobada;
//   · la pestaña «Ventas»: tablero en columnas, ventas y anuncios (con los links con código para Google o TikTok),
//     equipo con roles y respuestas rápidas.
// Un vendedor ve sólo lo suyo: el panel esconde lo que no puede usar y el servidor lo rechaza igual (no alcanza con
// esconderlo). Regla de seguridad: todo lo que viene del servidor se pone como texto, nunca como HTML.
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const raiz = $('#s-ventas'); const extra = $('#c-extra');
  if (!raiz || !extra) return;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'ventas.css?v=202612121900'; document.head.appendChild(css);
  const P = () => window.PanelMyM;
  function el(etiqueta, attrs, ...hijos) {
    const e = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v);
    }
    for (const h of hijos.flat()) if (h != null && h !== false) e.append(h);
    return e;
  }
  const vaciar = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };
  const poner = (n, ...h) => n.append(...h.flat().filter((x) => x != null && x !== false));
  const TZ = 'America/Argentina/Buenos_Aires';
  const fecha = (iso) => { const d = new Date(iso); return iso && !isNaN(d) ? d.toLocaleString('es-AR', { timeZone: TZ, day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : ''; };
  const pesos = (n) => '$ ' + Number(n || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 });
  // Una venta que anotó el Boti sin monto en la charla (11/12/2026): se muestra así hasta que el dueño la corrige.
  const montoVenta = (n) => (n ? pesos(n) : 'Sin monto');
  const CAL = { caliente: 'Muy interesado', tibia: 'Interesado', fria: 'Poco interesado' };
  const ROL = { dueno: 'Dueño', encargado: 'Encargado', vendedor: 'Vendedor' };
  const CANAL = { meta: 'Anuncio de Meta', google: 'Google Ads', tiktok: 'TikTok Ads', otro: 'Link propio' };
  const api = (ruta, cuerpo) => P().api(ruta, cuerpo);
  const aviso = (t, mal) => P().tostada(t, mal);

  // ---------- Rol: qué pestañas ve ----------
  let rol = null; let deCliente = null;
  const PESTANAS = { vendedor: ['charlas', 'seguimiento', 'ventas', 'precios'], encargado: ['charlas', 'seguimiento', 'ventas', 'precios', 'consultas', 'anuncios'] };
  async function cargarRol() {
    try {
      rol = (await api('/api/panel/yo', {})).rol; deCliente = P().cliente();
      const permitidas = PESTANAS[rol];
      // Con una marca en el body (panel.js vuelve a mostrar las pestañas del bot cuando carga la cuenta).
      document.body.dataset.rol = rol;
      if (permitidas) { const actual = document.querySelector('.pestanas button[aria-current]'); if (actual && !permitidas.includes(actual.dataset.seccion)) P().verSeccion('charlas'); }
    } catch (e) { /* sin servidor nuevo: no cambia nada */ }
  }
  const espera = setInterval(() => { if (P() && P().cliente()) { clearInterval(espera); cargarRol(); } }, 400);
  window.addEventListener('panel-seccion', (e) => { if (P() && deCliente !== P().cliente()) cargarRol(); if (e.detail === 'ventas') pintarSeccion(); });
  window.addEventListener('panel-negocio', () => { if (P() && deCliente !== P().cliente()) cargarRol(); }); // cambió el negocio elegido (3/12/2026)

  // =====================================================================================
  // En cada charla
  // =====================================================================================
  let firma = ''; let charlaId = null; let datos = null;
  window.addEventListener('panel-charla', (e) => {
    const { id, datos: d } = e.detail || {};
    if (!d || !('rol' in d)) { vaciar(extra); return; }
    const f = JSON.stringify([id, d.origen, d.calificacion, d.productos, d.asignadoA, d.sugerencia, d.ventas, d.ventanaAbierta, d.sugerir, d.respuestas && d.respuestas.length]);
    // No se redibuja si no cambió nada o si la persona está escribiendo en un formulario de acá.
    if (f === firma && charlaId === id) return;
    if (charlaId === id && extra.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    firma = f; charlaId = id; datos = d; pintarExtra();
  });
  // Después de guardar algo se redibuja aunque el cursor haya quedado en un campo de acá.
  const recargar = () => { firma = ''; if (extra.contains(document.activeElement)) document.activeElement.blur(); P().refrescarCharla(); };
  async function cambiar(cuerpo, ok) {
    try { await api('/api/panel/contacto', { contacto: charlaId, ...cuerpo }); if (ok) aviso(ok); recargar(); } catch (e) { aviso(e.message, true); }
  }
  // Lo de la charla, pensado para el dueño (1/12/2026, Budy: «lo ve el cliente: tiene que ser fácil de entender»).
  // Cada cosa dice en palabras simples para qué sirve; lo que no aplica, no se muestra.
  function pintarExtra() {
    const d = datos; vaciar(extra);
    const caja = el('div', { class: 'vx-charla' });
    if (d.origen) caja.append(el('p', { class: 'vx-origen' }, `Llegó por ${d.origen.tipo === 'meta' ? 'el anuncio' : 'el link'} «${d.origen.titulo || CANAL[d.origen.tipo] || d.origen.tipo}»`));

    // ¿Qué tan interesado está? y ¿quién lo atiende?
    const cal = el('select', { id: 'vx-cal', class: 'vx-cal ' + d.calificacion.valor, onchange: (e) => cambiar({ calificacion: e.target.value }, 'Listo.') },
      el('option', { value: 'auto' }, `${CAL[d.calificacion.valor]} (lo estima el Boti)`), ...['caliente', 'tibia', 'fria'].map((v) => el('option', { value: v }, CAL[v])));
    cal.value = d.calificacion.por === 'a mano' ? d.calificacion.valor : 'auto';
    const campos = el('div', { class: 'vx-campos' }, el('label', { class: 'vx-campo', for: 'vx-cal' }, el('span', null, '¿Qué tan interesado está?'), cal));
    if (d.equipo.length > 1) {
      const asig = el('select', { id: 'vx-asig', onchange: (e) => cambiar({ asignadoA: e.target.value || null }, 'Listo.') },
        el('option', { value: '' }, 'Nadie en particular'), ...d.equipo.map((p) => el('option', { value: p.email }, p.rol === 'dueno' ? `${p.nombre || p.email} (vos)` : p.nombre || p.email)));
      asig.value = d.asignadoA || '';
      campos.append(el('label', { class: 'vx-campo', for: 'vx-asig' }, el('span', null, '¿Quién lo atiende?'), asig));
    }
    caja.append(campos);

    // Le interesa (sólo si hay productos para elegir o ya tiene alguno)
    const faltan = d.productosFicha.filter((p) => !d.productos.includes(p));
    if (d.productos.length || faltan.length) {
      caja.append(el('div', { class: 'vx-fila' }, el('span', { class: 'vx-rot' }, 'Le interesa:'),
        ...d.productos.map((p) => el('button', { type: 'button', class: 'vx-chip', title: 'Tocá para sacarlo', 'aria-label': `Sacar ${p}`, onclick: () => cambiar({ productos: d.productos.filter((x) => x !== p) }) }, p, ' ×')),
        faltan.length ? el('select', { 'aria-label': 'Agregar un producto que le interesa', onchange: (e) => { if (e.target.value) cambiar({ productos: [...d.productos, e.target.value] }); } }, el('option', { value: '' }, d.productos.length ? 'Agregar otro…' : 'Elegir un producto…'), ...faltan.map((p) => el('option', { value: p }, p))) : null));
    }

    // Respuesta que escribió el Boti y espera tu OK
    if (d.sugerencia) {
      const ta = el('textarea', { rows: 3, 'aria-label': 'Respuesta que escribió el Boti' }); ta.value = d.sugerencia.texto;
      caja.append(el('div', { class: 'vx-sug' }, el('b', null, 'El Boti escribió esta respuesta. Revisala, cambiala si querés y mandala:'), ta,
        el('div', { class: 'fila-btns' },
          el('button', { type: 'button', class: 'btn', disabled: !d.ventanaAbierta, onclick: async (e) => { e.target.disabled = true; try { const r = await api('/api/panel/sugerencia', { contacto: charlaId, accion: 'mandar', texto: ta.value }); aviso(r.cambiada ? 'Mandada con tus cambios.' : 'Mandada.'); recargar(); } catch (x) { aviso(x.message, true); e.target.disabled = false; } } }, 'Mandar'),
          el('button', { type: 'button', class: 'btn sec', onclick: async () => { try { await api('/api/panel/sugerencia', { contacto: charlaId, accion: 'descartar' }); recargar(); } catch (x) { aviso(x.message, true); } } }, 'No mandar'))));
    }
    if (d.sugerenciasNegocio === 'por charla') caja.append(el('label', { class: 'cmp-check vx-mini' }, el('input', { type: 'checkbox', checked: d.sugerir, onchange: (e) => cambiar({ sugerir: e.target.checked }, e.target.checked ? 'Listo: en esta charla vas a ver cada respuesta antes de que salga.' : 'Listo: el Boti vuelve a contestar solo.') }), el('span', null, 'Quiero revisar las respuestas del Boti en esta charla antes de que salgan')));

    if (d.turno) caja.append(el('p', { class: 'vx-origen' }, `Turno reservado: ${fecha(d.turno.inicio)}`));

    // Ventas a esta persona
    if (d.ventas.length) {
      const ventas = el('div', { class: 'vx-ventas' }, el('span', { class: 'vx-rot' }, 'Lo que te compró:'));
      for (const v of d.ventas) ventas.append(el('div', { class: 'vx-venta' + (v.auto ? ' vx-venta-boti' : '') }, el('b', null, montoVenta(v.monto)), ` ${v.producto || ''} · ${fecha(v.cuando)} `,
        v.auto ? el('small', { class: 'vx-venta-por' }, `La anotó el Boti${v.senales && v.senales.length ? `: ${v.senales.join(', ')}` : ''}${v.corregida ? ' (corregida)' : ''}`) : null,
        v.auto || !v.monto ? el('button', { type: 'button', class: 'btn-chico', onclick: (e) => corregirVenta(v, e.target) }, v.monto ? 'Corregir' : 'Poner el monto') : null,
        v.factura ? el('button', { type: 'button', class: 'btn-chico', onclick: () => verFactura(v.factura.id) }, v.factura.prueba ? 'Ver factura de prueba' : `Ver factura ${v.factura.letra}`)
          : d.integraciones && d.integraciones.factura ? el('button', { type: 'button', class: 'btn-chico', onclick: (e) => formFactura(v, e.target) }, d.integraciones.factura === 'real' ? 'Hacer factura' : 'Hacer factura de prueba') : null,
        el('button', { type: 'button', class: 'btn-chico', onclick: async () => { if (!await P().confirmar('¿Borrar esta venta?', `${montoVenta(v.monto)} del ${fecha(v.cuando)}. Deja de contar en tus ventas.`, 'Sí, borrar')) return; try { await api('/api/panel/venta', { contacto: charlaId, accion: 'anular', venta: v.id }); aviso('Borrada.'); recargar(); } catch (x) { aviso(x.message, true); } } }, 'Borrar')));
      caja.append(ventas);
    }
    // Una referencia por formulario: un doble clic no carga dos ventas (el servidor la usa como id).
    const ref = [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, '0')).join('');
    const monto = el('input', { inputmode: 'decimal', id: 'vx-monto', placeholder: 'Ej.: 35.000' });
    const prod = el('input', { id: 'vx-prod', placeholder: 'Ej.: destapación', list: 'vx-prods', maxlength: 80 });
    const dl = el('datalist', { id: 'vx-prods' }, ...d.productosFicha.map((p) => el('option', { value: p })));
    const form = el('form', { class: 'vx-form vx-caja-form', hidden: true, onsubmit: async (e) => { e.preventDefault(); try { const r = await api('/api/panel/venta', { contacto: charlaId, monto: monto.value, producto: prod.value, ref }); aviso(r.avisadaAMeta ? 'Venta anotada (y avisada a Meta para mejorar tus anuncios).' : 'Venta anotada.'); recargar(); } catch (x) { aviso(x.message, true); } } },
      el('label', { class: 'vx-campo', for: 'vx-monto' }, el('span', null, '¿Cuánto pagó? ($)'), monto),
      el('label', { class: 'vx-campo', for: 'vx-prod' }, el('span', null, '¿Qué compró? (opcional)'), prod), dl,
      el('button', { type: 'submit', class: 'btn' }, 'Anotar venta'));

    // Lo que podés hacer con esta persona
    caja.append(el('div', { class: 'vx-acciones' },
      el('button', { type: 'button', class: 'btn-chico', onclick: () => { form.hidden = !form.hidden; if (!form.hidden) monto.focus(); } }, 'Anotar una venta'),
      d.integraciones && d.integraciones.mp ? el('button', { type: 'button', class: 'btn-chico', onclick: linkPago }, 'Mandar link de pago') : null,
      d.integraciones && d.integraciones.turnos ? el('button', { type: 'button', class: 'btn-chico', onclick: turno }, d.turno ? 'Cambiar el turno' : 'Darle un turno') : null,
      !d.ventanaAbierta ? el('button', { type: 'button', class: 'btn-chico', title: 'Pasaron más de 24 horas: WhatsApp sólo deja mandar mensajes aprobados.', onclick: plantilla }, 'Volver a escribirle') : null,
      d.respuestas.length ? el('select', { 'aria-label': 'Usar una respuesta guardada', onchange: (e) => { const r = d.respuestas.find((x) => x.id === e.target.value); if (r) { const t = $('#texto'); t.value = t.value ? t.value + '\n' + r.texto : r.texto; t.dispatchEvent(new Event('input')); t.focus(); } e.target.value = ''; } }, el('option', { value: '' }, 'Usar una respuesta guardada…'), ...d.respuestas.map((r) => el('option', { value: r.id }, r.titulo))) : null), form);
    extra.append(caja);
  }
  async function plantilla() {
    try {
      const r = await api('/api/panel/plantilla-charla', { contacto: charlaId });
      if (!r.opciones.length) { aviso('No tenés plantillas aprobadas para mandar.', true); return; }
      const sel = el('select', { 'aria-label': 'Plantilla' }, ...r.opciones.map((o) => el('option', { value: o.id, disabled: !o.puede }, o.titulo + (o.puede ? '' : ` (no: ${o.motivo})`))));
      const caja = el('div', { class: 'vx-sug' }, el('b', null, 'Pasaron más de 24 horas desde su último mensaje: WhatsApp sólo deja mandarle uno de estos mensajes ya aprobados. Elegí cuál:'), sel,
        el('div', { class: 'fila-btns' }, el('button', { type: 'button', class: 'btn', onclick: async (e) => { e.target.disabled = true; try { await api('/api/panel/plantilla-charla', { contacto: charlaId, plantilla: sel.value }); aviso('Plantilla mandada.'); recargar(); } catch (x) { aviso(x.message, true); e.target.disabled = false; } } }, 'Mandar'), el('button', { type: 'button', class: 'btn sec', onclick: () => caja.remove() }, 'Cancelar')));
      extra.append(caja);
    } catch (e) { aviso(e.message, true); }
  }

  async function verFactura(id) {
    try { const b = await P().apiArchivo('/api/panel/factura-boti', { factura: id }); const u = URL.createObjectURL(b); const a = el('a', { href: u, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60e3); }
    catch (e) { aviso(e.message, true); }
  }
  function formFactura(v, boton) {
    const cond = el('select', { 'aria-label': 'Quién compra' }, el('option', { value: '5' }, 'Consumidor final'), el('option', { value: '6' }, 'Monotributista'), el('option', { value: '1' }, 'Responsable inscripto'), el('option', { value: '4' }, 'Exento'));
    const doc = el('input', { inputmode: 'numeric', placeholder: 'DNI o CUIT (opcional para consumidor final)', 'aria-label': 'DNI o CUIT', maxlength: 13 });
    const nombre = el('input', { placeholder: 'Nombre o razón social (opcional)', 'aria-label': 'Nombre', maxlength: 120 });
    const f = el('form', { class: 'vx-form', onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector('button'); b.disabled = true; try { const r = await api('/api/panel/facturar', { venta: v.id, receptor: { condIVA: cond.value, docNro: doc.value, nombre: nombre.value } }); aviso(r.prueba ? `Factura ${r.letra} de prueba lista (no tiene valor fiscal).` : `Factura ${r.letra} ${r.nro} emitida.`); recargar(); } catch (x) { aviso(x.message, true); b.disabled = false; } } },
      cond, doc, nombre, el('button', { type: 'submit', class: 'btn' }, 'Emitir'));
    boton.closest('.vx-venta').after(f); boton.disabled = true; doc.focus();
  }
  function linkPago() {
    const monto = el('input', { inputmode: 'decimal', placeholder: 'Monto ($)', 'aria-label': 'Monto' });
    const concepto = el('input', { placeholder: 'Qué paga', 'aria-label': 'Qué paga', maxlength: 120, list: 'vx-prods' });
    const sale = el('p', { class: 'chica', 'aria-live': 'polite' });
    const f = el('form', { class: 'vx-form', onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector('button'); b.disabled = true; try { const r = await api('/api/panel/link-pago', { contacto: charlaId, monto: monto.value, concepto: concepto.value, mandar: !!datos.ventanaAbierta }); sale.textContent = datos.ventanaAbierta ? 'Listo: le mandamos el link. Cuando pague, la venta se anota sola.' : `Link: ${r.link} (la charla está cerrada: pasáselo vos)`; recargar(); } catch (x) { aviso(x.message, true); b.disabled = false; } } },
      monto, concepto, el('button', { type: 'submit', class: 'btn' }, datos.ventanaAbierta ? 'Mandar link' : 'Crear link'), sale);
    extra.append(f); monto.focus();
  }
  async function turno() {
    try {
      const r = await api('/api/panel/turno', { contacto: charlaId });
      if (!r.libres.length) { aviso('No hay turnos libres en los próximos días.', true); return; }
      const sel = el('select', { 'aria-label': 'Turno' }, ...r.libres.map((x) => el('option', { value: x.iso }, x.texto)));
      const reservar = async (reemplazar) => { const t = await api('/api/panel/turno', { contacto: charlaId, inicio: sel.value, reemplazar }); aviso(`Turno reservado: ${t.texto}.`); recargar(); };
      const f = el('form', { class: 'vx-form', onsubmit: async (e) => { e.preventDefault(); try { await reservar(false); } catch (x) {
        if (x.datos && x.datos.yaTiene && await P().confirmar('¿Cambiarle el turno?', `${x.message} Si seguís, se libera ese y queda el nuevo.`, 'Sí, cambiarlo')) { try { await reservar(true); } catch (y) { aviso(y.message, true); } } else aviso(x.message, true);
      } } }, sel, el('button', { type: 'submit', class: 'btn' }, 'Reservar'));
      extra.append(f);
    } catch (e) { aviso(e.message, true); }
  }

  // =====================================================================================
  // Pestaña Ventas
  // =====================================================================================
  let vista = 'tablero'; let soloMias = false;
  function pintarSeccion() {
    vaciar(raiz);
    const opciones = [['tablero', 'Tablero'], ['ventas', 'Ventas y anuncios', ['dueno', 'encargado']], ['equipo', 'Equipo', ['dueno']], ['respuestas', 'Respuestas rápidas', ['dueno', 'encargado']], ['conexiones', 'Conexiones', ['dueno']]].filter((o) => !o[2] || o[2].includes(rol));
    if (!opciones.some((o) => o[0] === vista)) vista = 'tablero';
    raiz.append(el('div', { class: 'filtros vx-vistas', role: 'group', 'aria-label': 'Qué ver' }, ...opciones.map(([v, t]) => el('button', { type: 'button', class: 'filtro', 'aria-pressed': v === vista ? 'true' : 'false', onclick: () => { vista = v; pintarSeccion(); } }, t))));
    const caja = el('div', { class: 'tarjeta vx-caja' }, el('p', { class: 'chica' }, 'Cargando…'));
    raiz.append(caja);
    ({ tablero, ventas: ventasYAnuncios, equipo, respuestas, conexiones })[vista](caja).catch((e) => { vaciar(caja); caja.append(el('p', { class: 'error', role: 'alert' }, e.message)); });
  }

  async function tablero(caja) {
    const d = await api('/api/panel/tablero', { mias: soloMias });
    vaciar(caja);
    poner(caja, el('div', { class: 'vx-fila' }, el('h2', { class: 'titulo' }, 'Tablero'),
      el('label', { class: 'cmp-check vx-mini' }, el('input', { type: 'checkbox', checked: soloMias, onchange: (e) => { soloMias = e.target.checked; pintarSeccion(); } }), el('span', null, 'Sólo las asignadas a mí'))),
    el('p', { class: 'chica' }, 'Cada charla en la etapa en que está. Arrastrá la tarjeta a otra columna para moverla (en el celular, mantenela apretada un momento y después arrastrala). Tocá el nombre para abrir la charla.'));
    const cols = el('div', { class: 'vx-tablero' });
    // Mover una charla: el mismo guardado sirve para arrastrar y para «Pasar a…». Después se vuelve a pedir el
    // tablero sin borrar la pantalla y sin perder hasta dónde estaba corrido de costado.
    const mover = async (id, estado) => {
      const destino = d.columnas.find((c) => c.estado === estado);
      try { await api('/api/panel/seguimiento/estado', { contacto: id, estado }); aviso(destino ? `Movida a ${destino.nombre}.` : 'Movida.'); } catch (x) { aviso(x.message, true); }
      const corrido = caja.querySelector('.vx-scroll'); const x = corrido ? corrido.scrollLeft : 0;
      await tablero(caja).catch((e) => aviso(e.message, true));
      const nuevo = caja.querySelector('.vx-scroll'); if (nuevo) nuevo.scrollLeft = x;
    };
    for (const col of d.columnas) {
      cols.append(el('div', { class: 'vx-col', 'data-estado': col.estado, 'data-nombre': col.nombre }, el('h3', null, `${col.nombre} (${col.tarjetas.length})`),
        ...col.tarjetas.map((t) => el('article', { class: 'vx-tarjeta', 'data-id': t.id },
          el('button', { type: 'button', class: 'vx-nombre', onclick: () => P().abrirCharla(t.id) }, t.nombre || t.numero || 'Sin nombre'),
          el('div', { class: 'vx-fila' }, el('span', { class: 'vx-cal ' + t.calificacion }, CAL[t.calificacion]), t.esperaPersona ? el('span', { class: 'vx-chip roja' }, 'Te espera') : null, t.sugerencia ? el('span', { class: 'vx-chip' }, 'Sugerencia') : null),
          t.productos.length ? el('small', null, t.productos.join(', ')) : null,
          t.origen ? el('small', null, 'Vino de: ' + t.origen) : null,
          t.asignadoA ? el('small', null, 'Asignada a ' + t.asignadoA) : null,
          t.ventas && t.ventas.cantidad ? el('small', null, `Compró ${t.ventas.cantidad} ${t.ventas.cantidad === 1 ? 'vez' : 'veces'}: ${pesos(t.ventas.total)}`) : null,
          // «Pasar a…» queda chico, para quien usa el teclado o prefiere no arrastrar.
          el('select', { class: 'vx-pasar', 'aria-label': `Pasar ${t.nombre || t.numero || 'la charla'} a otra columna`, onchange: (e) => { if (e.target.value) mover(t.id, e.target.value); } },
            el('option', { value: '' }, 'Pasar a…'), ...d.columnas.filter((c) => c.estado !== col.estado).map((c) => el('option', { value: c.estado }, c.nombre)))))));
    }
    const corrido = el('div', { class: 'vx-scroll' }, cols);
    caja.append(corrido);
    arrastrar(cols, corrido, (tarjeta, col) => {
      // Se ve movida en el momento; si el servidor dice que no, al volver a pedir el tablero vuelve a su lugar.
      col.append(tarjeta);
      for (const c of cols.querySelectorAll('.vx-col')) c.querySelector('h3').textContent = `${c.dataset.nombre} (${c.querySelectorAll('.vx-tarjeta').length})`;
      mover(tarjeta.dataset.id, col.dataset.estado);
    });
  }

  // ---------- Arrastrar y soltar en el tablero (12/12/2026, pedido de Matías) ----------
  // Con eventos de puntero, que sirven igual para el mouse y para el dedo. Con el mouse arranca al moverlo unos
  // píxeles; con el dedo, al mantener apretada la tarjeta un momento, así deslizar sigue corriendo la pantalla.
  // Mientras se arrastra, la columna de destino se marca, y cerca de los bordes la pantalla se corre sola.
  let arr = null; // el arrastre en curso
  function arrastrar(cols, corrido, alSoltar) {
    const colBajo = (x, y) => { const e = document.elementFromPoint(x, y); const c = e && e.closest('.vx-col'); return c && cols.contains(c) ? c : null; };
    function seguir(x, y) {
      arr.x = x; arr.y = y;
      arr.fantasma.style.transform = `translate(${x - arr.dx}px,${y - arr.dy}px) rotate(2deg)`;
      const c = colBajo(x, y); const destino = c && c !== arr.origen ? c : null;
      if (destino !== arr.destino) { if (arr.destino) arr.destino.classList.remove('vx-destino'); if (destino) destino.classList.add('vx-destino'); arr.destino = destino; }
    }
    function correr() { // cerca de un borde, la pantalla se corre sola
      if (!arr || !arr.activo) return;
      const r = corrido.getBoundingClientRect(); const borde = 48; const paso = 14;
      let movio = false;
      if (arr.x < r.left + borde && corrido.scrollLeft > 0) { corrido.scrollLeft -= paso; movio = true; } else if (arr.x > r.right - borde && corrido.scrollLeft < corrido.scrollWidth - corrido.clientWidth) { corrido.scrollLeft += paso; movio = true; }
      if (arr.y < 70) { window.scrollBy(0, -paso); movio = true; } else if (arr.y > innerHeight - 70) { window.scrollBy(0, paso); movio = true; }
      if (movio) seguir(arr.x, arr.y);
      arr.bucle = requestAnimationFrame(correr);
    }
    function empezar() {
      arr.activo = true;
      const r = arr.tarjeta.getBoundingClientRect();
      arr.dx = arr.x0 - r.left; arr.dy = arr.y0 - r.top;
      arr.fantasma = arr.tarjeta.cloneNode(true);
      arr.fantasma.classList.add('vx-fantasma'); arr.fantasma.setAttribute('aria-hidden', 'true'); arr.fantasma.style.width = r.width + 'px';
      document.body.append(arr.fantasma);
      arr.tarjeta.classList.add('vx-levantada'); cols.classList.add('vx-arrastrando');
      if (arr.tactil && navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* sin vibración */ }
      seguir(arr.x, arr.y);
      arr.bucle = requestAnimationFrame(correr);
    }
    function terminar(soltar) {
      const a = arr; arr = null;
      if (!a) return;
      clearTimeout(a.reloj); cancelAnimationFrame(a.bucle);
      if (!a.activo) return;
      a.fantasma.remove(); a.tarjeta.classList.remove('vx-levantada'); cols.classList.remove('vx-arrastrando');
      if (a.destino) a.destino.classList.remove('vx-destino');
      a.cols.dataset.recienArrastrada = '1'; // el clic que llega al soltar no abre la charla
      setTimeout(() => { delete a.cols.dataset.recienArrastrada; }, 0);
      if (soltar && a.destino) alSoltar(a.tarjeta, a.destino);
    }
    cols.addEventListener('pointerdown', (e) => {
      if (arr || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const tarjeta = e.target.closest('.vx-tarjeta');
      if (!tarjeta || e.target.closest('select,input,textarea')) return;
      arr = { cols, tarjeta, origen: tarjeta.closest('.vx-col'), puntero: e.pointerId, tactil: e.pointerType !== 'mouse', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, activo: false, seguir, empezar, terminar };
      if (arr.tactil) arr.reloj = setTimeout(() => { if (arr) empezar(); }, 300);
    });
    // Con el dedo: una vez levantada la tarjeta, deslizar la mueve a ella y no a la pantalla.
    cols.addEventListener('touchmove', (e) => { if (arr && arr.activo) e.preventDefault(); }, { passive: false });
    cols.addEventListener('contextmenu', (e) => { if (arr && arr.tactil) e.preventDefault(); });
    cols.addEventListener('click', (e) => { if (cols.dataset.recienArrastrada) { e.preventDefault(); e.stopPropagation(); } }, true);
    instalarArrastreGlobal();
  }
  // Lo que se escucha en toda la página se pone una sola vez, aunque el tablero se dibuje muchas veces.
  let arrastreGlobal = false;
  function instalarArrastreGlobal() {
    if (arrastreGlobal) return; arrastreGlobal = true;
    window.addEventListener('pointermove', (e) => {
      if (!arr || e.pointerId !== arr.puntero) return;
      if (arr.activo) { e.preventDefault(); arr.seguir(e.clientX, e.clientY); return; }
      const lejos = Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0);
      if (arr.tactil) { if (lejos > 10) arr.terminar(false); } // deslizó antes de tiempo: quiere correr la pantalla
      else if (lejos > 5) { arr.x = e.clientX; arr.y = e.clientY; arr.empezar(); }
    }, { passive: false });
    window.addEventListener('pointerup', (e) => { if (arr && e.pointerId === arr.puntero) arr.terminar(true); });
    window.addEventListener('pointercancel', (e) => { if (arr && e.pointerId === arr.puntero) arr.terminar(false); });
    window.addEventListener('keydown', (e) => { if (arr && arr.activo && e.key === 'Escape') arr.terminar(false); });
    window.addEventListener('blur', () => { if (arr) arr.terminar(false); });
  }

  // Corregir una venta (sobre todo las que anotó el Boti): monto y producto.
  function corregirVenta(v, boton) {
    const fila = boton.closest('.vx-venta');
    const ya = fila.nextElementSibling;
    if (ya && ya.classList.contains('vx-corregir')) { ya.remove(); return; }
    const monto = el('input', { inputmode: 'decimal', placeholder: 'Ej.: 199.000', 'aria-label': 'Monto de la venta' }); if (v.monto) monto.value = String(v.monto).replace('.', ',');
    const prod = el('input', { placeholder: 'Qué compró (opcional)', maxlength: 80, 'aria-label': 'Qué compró' }); prod.value = v.producto || '';
    const f = el('form', { class: 'vx-form vx-corregir', onsubmit: async (e) => { e.preventDefault(); try { await api('/api/panel/venta', { contacto: charlaId, accion: 'corregir', venta: v.id, monto: monto.value, producto: prod.value }); aviso('Venta corregida.'); recargar(); } catch (x) { aviso(x.message, true); } } },
      monto, prod, el('button', { type: 'submit', class: 'btn' }, 'Guardar'));
    fila.after(f); monto.focus();
  }

  async function ventasYAnuncios(caja) {
    const [v, a] = await Promise.all([api('/api/panel/ventas', {}), api('/api/panel/anuncios', {})]);
    vaciar(caja);
    poner(caja, el('h2', { class: 'titulo' }, 'Ventas y anuncios'),
      el('div', { class: 'cmp-datos' }, el('div', null, el('small', null, 'Vendido este mes'), el('b', null, pesos(v.totalMes)), el('small', null, `${v.cantidadMes} ${v.cantidadMes === 1 ? 'venta' : 'ventas'} registradas`))),
      v.sinMonto ? el('p', { class: 'chica' }, `${v.sinMonto === 1 ? 'Una venta que anotó el Boti no tiene' : `${v.sinMonto} ventas que anotó el Boti no tienen`} monto: abrí la charla y tocá «Poner el monto».`) : null,
      el('h3', { class: 'cmp-sub' }, '¿De dónde vienen las ventas?'),
      el('p', { class: 'chica' }, 'Las charlas que empiezan en un anuncio de clic a WhatsApp se marcan solas. Para Google, TikTok u otros, usá un link con código (abajo).' + (a.capi ? ' Cada venta de un anuncio de Meta se le avisa a Meta para que mejore tus anuncios.' : '')),
      el('div', { class: 'tabla-caja' }, el('table', { class: 'planilla' }, el('thead', null, el('tr', null, ...['Origen', 'Charlas', 'Ventas', 'Monto'].map((h) => el('th', null, h)))),
        el('tbody', null, ...a.filas.map((f) => el('tr', null, el('td', null, el('b', null, f.titulo), f.anuncio ? el('small', { class: 'cmp-num' }, `Anuncio ${f.anuncio}`) : f.codigo ? el('small', { class: 'cmp-num' }, `Código ${f.codigo}`) : null), el('td', { class: 'num' }, String(f.charlas)), el('td', { class: 'num' }, String(f.ventas)), el('td', { class: 'num' }, pesos(f.monto))))))));
    if (rol === 'dueno') {
      const nombre = el('input', { placeholder: 'Ej.: Google, búsqueda «plomero urgente»', maxlength: 60, 'aria-label': 'Nombre del anuncio' });
      const canal = el('select', { 'aria-label': 'Dónde va el anuncio' }, ...Object.entries(a.canales).map(([k, t]) => el('option', { value: k }, t)));
      const saludo = el('input', { placeholder: 'Mensaje que escribe la persona (opcional)', maxlength: 120, 'aria-label': 'Mensaje inicial' });
      poner(caja, el('h3', { class: 'cmp-sub' }, 'Links con código para tus anuncios'),
        el('p', { class: 'chica' }, 'Poné este link en el anuncio. Cuando alguien escriba desde ahí, la charla queda marcada con ese anuncio.'),
        el('form', { class: 'vx-form', onsubmit: async (e) => { e.preventDefault(); try { await api('/api/panel/links-anuncio', { nombre: nombre.value, canal: canal.value, saludo: saludo.value }); aviso('Link creado.'); pintarSeccion(); } catch (x) { aviso(x.message, true); } } }, nombre, canal, saludo, el('button', { type: 'submit', class: 'btn' }, 'Crear link')),
        el('ul', { class: 'vx-links' }, ...a.links.map((l) => el('li', null, el('b', null, `${l.nombre} · ${l.canalNombre}`), el('code', null, l.link || 'Falta el número de WhatsApp'),
          el('div', { class: 'fila-btns' }, el('button', { type: 'button', class: 'btn-chico', onclick: () => navigator.clipboard.writeText(l.link).then(() => aviso('Copiado.')).catch(() => aviso('Copialo a mano.', true)) }, 'Copiar'),
            el('button', { type: 'button', class: 'btn-chico', onclick: async () => { if (!await P().confirmar('¿Borrar el link?', 'Las charlas que ya vinieron de ahí quedan marcadas.', 'Sí, borrar')) return; try { await api('/api/panel/links-anuncio', { accion: 'borrar', codigo: l.codigo }); pintarSeccion(); } catch (x) { aviso(x.message, true); } } }, 'Borrar'))))));
    }
    poner(caja, el('h3', { class: 'cmp-sub' }, 'Últimas ventas'),
      v.ventas.length ? el('div', { class: 'tabla-caja' }, el('table', { class: 'planilla' }, el('thead', null, el('tr', null, ...['Cliente', 'Monto', 'Producto', 'Origen', 'Fecha', 'Cargó'].map((h) => el('th', null, h)))),
        el('tbody', null, ...v.ventas.map((x) => el('tr', null, el('td', null, el('button', { type: 'button', class: 'vx-nombre', onclick: () => P().abrirCharla(x.contacto) }, x.nombre || 'Sin nombre')), el('td', { class: 'num' }, montoVenta(x.monto)), el('td', null, x.producto || ''), el('td', null, x.origen ? x.origen.titulo || CANAL[x.origen.tipo] || '' : ''), el('td', null, fecha(x.cuando)), el('td', null, x.por || '')))))) : el('p', { class: 'chica' }, 'Todavía no hay ventas. El Boti las anota solo cuando la persona confirma la compra, y también las podés cargar desde cada charla con «Anotar una venta».'));
  }

  async function equipo(caja) {
    const d = await api('/api/panel/equipo', {});
    vaciar(caja);
    const email = el('input', { type: 'email', placeholder: 'mail@ejemplo.com', 'aria-label': 'Mail', autocomplete: 'off' });
    const nombre = el('input', { placeholder: 'Nombre', maxlength: 60, 'aria-label': 'Nombre' });
    const rolSel = el('select', { 'aria-label': 'Rol' }, el('option', { value: 'vendedor' }, 'Vendedor'), el('option', { value: 'encargado' }, 'Encargado'));
    const modo = el('select', { 'aria-label': 'Cómo contesta el Boti', onchange: async (e) => { try { await api('/api/panel/modo-sugerencias', { modo: e.target.value }); aviso('Guardado.'); } catch (x) { aviso(x.message, true); } } },
      el('option', { value: 'por charla' }, 'Contesta solo (salvo en las charlas que marques)'), el('option', { value: 'siempre' }, 'Sugiere y una persona manda, en todas las charlas'), el('option', { value: 'nunca' }, 'Contesta solo siempre'));
    modo.value = d.sugerencias;
    poner(caja, el('h2', { class: 'titulo' }, 'Equipo'),
      el('p', { class: 'chica' }, 'Sumá a tus empleados. Les llega un link al mail para entrar. El vendedor ve las charlas, el seguimiento y el tablero, y carga ventas. El encargado ve además las ventas y los anuncios. Ninguno ve pagos, la ficha del Boti, las campañas ni el equipo.'),
      el('div', { class: 'tabla-caja' }, el('table', { class: 'planilla' }, el('thead', null, el('tr', null, ...['Persona', 'Rol', ''].map((h) => el('th', null, h)))),
        el('tbody', null, ...d.equipo.map((p) => el('tr', null, el('td', null, el('b', null, p.nombre || p.email), el('small', { class: 'cmp-num' }, p.email)),
          el('td', null, (() => { const s = el('select', { 'aria-label': 'Rol de ' + p.email, onchange: async (e) => { try { await api('/api/panel/equipo', { accion: 'rol', email: p.email, rol: e.target.value }); aviso('Rol cambiado.'); } catch (x) { aviso(x.message, true); } } }, el('option', { value: 'vendedor' }, 'Vendedor'), el('option', { value: 'encargado' }, 'Encargado')); s.value = p.rol; return s; })()),
          el('td', null, el('button', { type: 'button', class: 'btn-chico', onclick: async () => { if (!await P().confirmar(`¿Sacar a ${p.nombre || p.email}?`, 'Deja de entrar al panel en el momento y sus charlas quedan sin asignar.', 'Sí, sacar')) return; try { await api('/api/panel/equipo', { accion: 'quitar', email: p.email }); aviso('Listo.'); pintarSeccion(); } catch (x) { aviso(x.message, true); } } }, 'Sacar'))))))),
      d.equipo.length ? null : el('p', { class: 'chica' }, 'Todavía no sumaste a nadie.'),
      el('form', { class: 'vx-form', onsubmit: async (e) => { e.preventDefault(); try { await api('/api/panel/equipo', { accion: 'agregar', email: email.value, nombre: nombre.value, rol: rolSel.value }); aviso('Listo: le mandamos el link al mail.'); pintarSeccion(); } catch (x) { aviso(x.message, true); } } }, email, nombre, rolSel, el('button', { type: 'submit', class: 'btn' }, 'Sumar')),
      el('h3', { class: 'cmp-sub' }, '¿Cómo contesta el Boti?'),
      el('p', { class: 'chica' }, 'Con «sugiere», el Boti escribe la respuesta y ustedes la mandan tal cual, la cambian o la descartan. Sirve para los primeros días o para charlas delicadas.'), modo);
  }

  // Conexiones (1/12/2026): Google Sheets, turnos, Mercado Pago y factura de ARCA.
  async function conexiones(caja) {
    const d = await api('/api/panel/integraciones', {});
    vaciar(caja);
    const accion = (fn) => async (e) => { e.preventDefault(); const b = e.submitter || e.target; if (b) b.disabled = true; try { await fn(); pintarSeccion(); } catch (x) { aviso(x.message, true); if (b) b.disabled = false; } };
    const bloque = (titulo, ...h) => el('section', { class: 'vx-con' }, el('h3', { class: 'cmp-sub' }, titulo), ...h);
    // Sheets
    const sheets = bloque('Planillas de Google',
      el('p', { class: 'chica' }, 'La de precios y stock la cambiás vos y el Boti contesta con esos datos (tarda hasta 5 minutos). La de contactos y ventas se actualiza sola cada hora. Te llegan compartidas a tu mail.'),
      el('div', { class: 'fila-btns' },
        d.precios ? el('a', { class: 'btn-chico', href: d.precios.url, target: '_blank', rel: 'noopener' }, 'Abrir precios y stock') : el('button', { type: 'button', class: 'btn-chico', onclick: accion(async () => { const r = await api('/api/panel/integraciones/planilla', { cual: 'precios' }); aviso('Planilla creada: te llegó al mail.'); window.open(r.url, '_blank', 'noopener'); }) }, 'Crear planilla de precios y stock'),
        d.exportar ? el('a', { class: 'btn-chico', href: d.exportar.url, target: '_blank', rel: 'noopener' }, 'Abrir contactos y ventas') : el('button', { type: 'button', class: 'btn-chico', onclick: accion(async () => { await api('/api/panel/integraciones/planilla', { cual: 'exportar' }); aviso('Planilla creada: te llegó al mail.'); }) }, 'Crear planilla de contactos y ventas')),
      d.exportar && d.exportar.ultima ? el('small', { class: 'cmp-num' }, `Última actualización: ${fecha(d.exportar.ultima)}`) : null);
    // Turnos
    const h = (d.turnos && d.turnos.horario) || { dias: [1, 2, 3, 4, 5], desde: '09:00', hasta: '18:00', duracion: 60, anticipacion: 2 };
    const dias = [1, 2, 3, 4, 5, 6, 0].map((n) => { const cb = el('input', { type: 'checkbox', value: String(n), checked: h.dias.includes(n), 'aria-label': ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][n] }); return el('label', { class: 'cmp-check vx-mini' }, cb, el('span', null, ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][n])); });
    const desde = el('input', { type: 'time', value: h.desde, 'aria-label': 'Desde' }); const hasta = el('input', { type: 'time', value: h.hasta, 'aria-label': 'Hasta' });
    const dur = el('select', { 'aria-label': 'Duración' }, ...[15, 20, 30, 45, 60, 90, 120].map((m) => el('option', { value: String(m) }, `${m} minutos`))); dur.value = String(h.duracion);
    const ant = el('select', { 'aria-label': 'Anticipación' }, ...[0, 1, 2, 4, 12, 24, 48].map((x) => el('option', { value: String(x) }, x ? `Con ${x} h de anticipación` : 'Sin anticipación'))); ant.value = String(h.anticipacion || 0);
    const activo = el('input', { type: 'checkbox', checked: !d.turnos || d.turnos.activo });
    const turnos = bloque('Turnos (Google Calendar)',
      el('p', { class: 'chica' }, 'El Boti ofrece los horarios libres y reserva cuando la persona elige uno. Se anotan en el calendario «Turnos», que te llega compartido: ahí ves todo y podés bloquear horarios.'),
      el('form', { class: 'vx-form', onsubmit: accion(async () => { await api('/api/panel/integraciones/turnos', { horario: { dias: dias.map((l) => l.querySelector('input')).filter((x) => x.checked).map((x) => Number(x.value)), desde: desde.value, hasta: hasta.value, duracion: Number(dur.value), anticipacion: Number(ant.value) }, activo: activo.checked }); aviso('Turnos guardados.'); }) },
        el('div', { class: 'vx-fila' }, ...dias), el('label', { class: 'vx-mini' }, 'De ', desde, ' a ', hasta), dur, ant, el('label', { class: 'cmp-check vx-mini' }, activo, el('span', null, 'Turnos prendidos')), el('button', { type: 'submit', class: 'btn' }, 'Guardar')),
      d.turnos && d.turnos.url ? el('a', { class: 'btn-chico', href: d.turnos.url, target: '_blank', rel: 'noopener' }, 'Abrir el calendario') : null);
    // Mercado Pago
    const tok = el('input', { placeholder: 'APP_USR-…', 'aria-label': 'Access Token de producción', autocomplete: 'off', spellcheck: 'false' });
    const mpb = bloque('Mercado Pago',
      d.mp.conectado ? el('p', null, `Conectado${d.mp.cuenta ? ' con la cuenta ' + d.mp.cuenta : ''}. Los links de pago salen de tu cuenta y la plata te llega a vos.`) : el('p', { class: 'chica' }, 'Conectá tu cuenta para mandar links de pago desde la charla. Cuando te pagan, la venta se anota sola y el Boti le confirma a la persona.'),
      d.mp.conectado ? el('button', { type: 'button', class: 'btn-chico', onclick: accion(async () => { if (!await P().confirmar('¿Desconectar Mercado Pago?', 'Los links que ya mandaste siguen andando, pero no se anotan solos.', 'Sí, desconectar')) return; await api('/api/panel/integraciones/mp', { accion: 'desconectar' }); }) }, 'Desconectar')
        : el('div', { class: 'vx-con' },
          d.mp.conAutorizacion ? el('button', { type: 'button', class: 'btn', onclick: async () => { try { const r = await api('/api/panel/integraciones/mp', { accion: 'autorizar' }); location.href = r.url; } catch (x) { aviso(x.message, true); } } }, 'Conectar con Mercado Pago') : null,
          el('p', { class: 'chica' }, 'O pegá tu Access Token de producción: en Mercado Pago entrá a «Tus integraciones» → creá una aplicación → «Credenciales de producción». Queda guardado cifrado.'),
          el('form', { class: 'vx-form', onsubmit: accion(async () => { const r = await api('/api/panel/integraciones/mp', { token: tok.value }); aviso(`Conectado${r.cuenta ? ' con ' + r.cuenta : ''}.`); }) }, tok, el('button', { type: 'submit', class: 'btn' }, 'Conectar'))));
    // Factura de ARCA
    const fd = (d.factura && d.factura.datos) || {};
    const campo = (k, ph, extra = {}) => el('input', { placeholder: ph, 'aria-label': ph, value: fd[k] || '', ...extra });
    const cuit = campo('cuit', 'CUIT', { inputmode: 'numeric', maxlength: 13 }); const pv = campo('ptoVta', 'Punto de venta (web services)', { inputmode: 'numeric', maxlength: 5 });
    const condF = el('select', { 'aria-label': 'Condición frente al IVA' }, el('option', { value: 'monotributo' }, 'Monotributo (Factura C)'), el('option', { value: 'ri' }, 'Responsable inscripto (A o B)')); condF.value = fd.condicion || 'monotributo';
    const concF = el('select', { 'aria-label': 'Qué vende' }, el('option', { value: '1' }, 'Productos'), el('option', { value: '2' }, 'Servicios'), el('option', { value: '3' }, 'Productos y servicios')); concF.value = String(fd.concepto || 1);
    const rs = campo('razonSocial', 'Razón social'); const dom = campo('domicilio', 'Domicilio comercial'); const iibb = campo('iibb', 'Ingresos Brutos (opcional)'); const ini = campo('inicioActividades', 'Inicio de actividades (dd/mm/aaaa)');
    const fac = bloque('Factura de ARCA',
      el('p', { class: 'chica' }, `Para facturar desde la charla, en ARCA tenés que delegar el servicio «Facturación electrónica» al CUIT de MyM${d.cuitMyM ? ' (' + d.cuitMyM + ')' : ''}: Administrador de Relaciones de Clave Fiscal → Nueva relación. Y crear un punto de venta para «Web services». Mientras no lo pruebes, las facturas salen de PRUEBA (sin valor fiscal).`),
      el('form', { class: 'vx-form', onsubmit: accion(async () => { await api('/api/panel/integraciones/factura', { cuit: cuit.value, ptoVta: pv.value, condicion: condF.value, concepto: concF.value, razonSocial: rs.value, domicilio: dom.value, iibb: iibb.value, inicioActividades: ini.value }); aviso('Datos guardados.'); }) }, cuit, pv, condF, concF, rs, dom, iibb, ini, el('button', { type: 'submit', class: 'btn' }, 'Guardar datos')),
      d.factura ? el('div', { class: 'fila-btns' },
        el('button', { type: 'button', class: 'btn-chico', onclick: accion(async () => { const r = await api('/api/panel/integraciones/factura', { accion: 'verificar' }); aviso(`ARCA respondió bien: la última factura de ese punto de venta es la ${r.ultimo}.`); }) }, 'Probar la conexión con ARCA'),
        d.factura.modo === 'real' ? el('button', { type: 'button', class: 'btn-chico', onclick: accion(async () => { if (!await P().confirmar('¿Volver a modo prueba?', 'Las facturas dejan de salir con valor fiscal. Para volver a facturar de verdad, MyM lo tiene que habilitar de nuevo.', 'Sí, volver a prueba')) return; await api('/api/panel/integraciones/factura', { accion: 'modo', modo: 'prueba' }); }) }, 'Volver a modo prueba') : null) : null,
      d.factura && d.factura.modo !== 'real' ? el('p', { class: 'chica' }, 'Cuando la prueba de conexión salga bien, escribinos por WhatsApp al 11 3366-2080: revisamos la delegación y habilitamos las facturas con valor fiscal.') : null,
      d.factura ? el('small', { class: 'cmp-num' }, `Modo: ${d.factura.modo === 'real' ? 'REAL, con valor fiscal' : 'prueba'}${d.factura.verificada ? ' · conexión probada el ' + fecha(d.factura.verificada) : ' · conexión sin probar'}`) : null);
    poner(caja, el('h2', { class: 'titulo' }, 'Conexiones'), sheets, turnos, mpb, fac);
  }

  async function respuestas(caja) {
    const d = await api('/api/panel/respuestas', {});
    vaciar(caja);
    let editando = null;
    const titulo = el('input', { placeholder: 'Nombre corto (ej.: Horarios)', maxlength: 40, 'aria-label': 'Nombre de la respuesta' });
    const texto = el('textarea', { rows: 3, maxlength: 1500, placeholder: 'Atendemos de lunes a sábado de 8 a 18.', 'aria-label': 'Texto de la respuesta' });
    poner(caja, el('h2', { class: 'titulo' }, 'Respuestas rápidas'),
      el('p', { class: 'chica' }, 'Textos que usás seguido. En cada charla los elegís de la lista y se pegan en tu respuesta.'),
      el('ul', { class: 'vx-links' }, ...d.respuestas.map((r) => el('li', null, el('b', null, r.titulo), el('p', null, r.texto),
        el('div', { class: 'fila-btns' }, el('button', { type: 'button', class: 'btn-chico', onclick: () => { editando = r.id; titulo.value = r.titulo; texto.value = r.texto; titulo.focus(); } }, 'Cambiar'),
          el('button', { type: 'button', class: 'btn-chico', onclick: async () => { try { await api('/api/panel/respuestas', { accion: 'borrar', id: r.id }); pintarSeccion(); } catch (x) { aviso(x.message, true); } } }, 'Borrar'))))),
      el('form', { class: 'vx-form', onsubmit: async (e) => { e.preventDefault(); try { await api('/api/panel/respuestas', { accion: 'guardar', id: editando, titulo: titulo.value, texto: texto.value }); aviso('Guardada.'); pintarSeccion(); } catch (x) { aviso(x.message, true); } } }, titulo, texto, el('button', { type: 'submit', class: 'btn' }, 'Guardar')));
  }
})();
