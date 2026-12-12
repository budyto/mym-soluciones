// Tablero de pautas (12/12/2026, pedido de Budy, hoja de ruta del cliente, prioridad 2): qué ventas trajo cada anuncio.
// Lo arma el servidor de la plataforma (plataforma-bots/servidor/pautas.js): gasto, CPM y conversaciones de Meta (sólo
// lectura, con caché de 3 horas) cruzados con las ventas que anotó el Boti en las charlas que entraron por ese anuncio.
// Este archivo dibuja. Lo usan dos lugares:
//   · el panel del cliente, sección «Anuncios» (sólo lo suyo, con palabras de dueño);
//   · admin/pautas.html (todas las cuentas, con «qué enseñó» editable): window.PautasMyM.pintar(caja, datos, opciones).
// Reglas: si falta un dato va «sin datos», nunca un cero; todo lo que viene del servidor se pone como texto.
(function () {
  'use strict';
  const TZ = 'America/Argentina/Buenos_Aires';
  const pesos = (n) => '$ ' + Math.round(n).toLocaleString('es-AR');
  const SIN = 'sin datos';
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
  // «Mensajes a WhatsApp · Decomar · diciembre · reel 1» → «reel 1»: lo que distingue al anuncio va al final.
  const corto = (n) => { const t = String(n || '').split('·').map((x) => x.trim()).filter(Boolean); return t.length > 1 ? t[t.length - 1] : String(n || ''); };
  const dia = (iso) => { const [a, m, d] = String(iso).split('-'); return a && m && d ? `${Number(d)}/${Number(m)}` : ''; };
  const hace = (iso) => {
    const min = Math.round((Date.now() - Date.parse(iso)) / 60000);
    if (!Number.isFinite(min)) return '';
    if (min < 2) return 'recién';
    if (min < 60) return `hace ${min} minutos`;
    const h = Math.round(min / 60); return `hace ${h} ${h === 1 ? 'hora' : 'horas'}`;
  };
  // Un número de plata o «sin datos». `vacio` es lo que se dice cuando el dato existe pero no aplica (por ejemplo,
  // costo por venta sin ventas).
  const plata = (n, vacio) => (n == null ? el('span', { class: 'pt-sin' }, vacio || SIN) : pesos(n));
  const cuenta = (n) => (n == null ? el('span', { class: 'pt-sin' }, SIN) : n.toLocaleString('es-AR'));

  // Palabras: las de MyM (admin) y las del dueño (panel).
  const PAL = {
    admin: {
      juez: { apagar: 'Apagar', mantener: 'Mantener', escalar: 'Pasar a escala', apagado: 'Ya apagado', 'sin datos': 'Sin datos' },
      cols: ['Anuncio', 'Juez', 'Gasto', 'CPM', 'Conversaciones', 'Costo por conversación', 'Ventas', 'Costo por venta', 'Qué enseñó'],
      ventas: 'Ventas atribuidas', costoVenta: 'Costo por venta', gasto: 'Gasto', conv: 'Conversaciones', costoConv: 'Costo por conversación', cpm: 'CPM',
    },
    dueno: {
      juez: { apagar: 'Conviene apagarlo', mantener: 'Dejarlo andar', escalar: 'Ponerle más plata', apagado: 'Ya está apagado', 'sin datos': 'Sin datos' },
      cols: ['Anuncio', 'Qué recomendamos', 'Gastaste', 'Cada 1.000 vistas', 'Te escribieron', 'Cada mensaje te costó', 'Ventas', 'Cada venta te costó', 'Qué aprendimos'],
      // El motivo del juez lo escribe el servidor con palabras de MyM: acá se dice como lo dice el dueño.
      motivo: (m) => m.replace(/conversaciones/g, 'mensajes').replace(/conversación/g, 'mensaje').replace(/cada una/g, 'cada uno').replace(/el promedio de la cuenta/g, 'tu promedio').replace(/todavía junta datos/g, 'todavía es pronto para juzgarlo').replace(/el tope/g, 'el límite').replace(/se apaga si llega/g, 'conviene apagarlo si llega'),
      ventas: 'Ventas que trajeron tus anuncios', costoVenta: 'Cada venta te costó', gasto: 'Gastaste en anuncios', conv: 'Te escribieron', costoConv: 'Cada mensaje te costó', cpm: 'Cada 1.000 vistas',
    },
  };
  const ICONO = {
    apagar: 'M6 6l12 12M18 6L6 18',
    mantener: 'M5 12h14',
    escalar: 'M12 19V5M6 11l6-6 6 6',
    apagado: 'M8 12h8',
    'sin datos': 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01',
  };
  function chip(decision, pal) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONO[decision] || ICONO['sin datos']); svg.append(p);
    return el('span', { class: 'pt-chip pt-' + decision.replace(' ', '-') }, svg, pal.juez[decision] || decision);
  }

  // El número principal: ventas y costo por venta del mes; abajo, lo que costó traerlas.
  function cabecera(d, pal, modo) {
    const m = d.mes || {};
    let ventas;
    if (m.ventas == null) ventas = el('b', { class: 'pt-grande pt-sin' }, SIN);
    else ventas = el('b', { class: 'pt-grande' }, String(m.ventas), el('small', null, m.ventas === 1 ? ' venta' : ' ventas'));
    const porVenta = m.ventas ? plata(m.costoVenta) : el('span', { class: 'pt-sin' }, m.ventas === 0 ? 'sin ventas todavía' : SIN);
    const desde = d.periodo ? `${dia(d.periodo.mes)} al ${dia(d.periodo.hasta)}` : '';
    const notas = [];
    if (m.monto) notas.push(`Vendieron ${pesos(m.monto)} en total${m.ventasSinMonto ? ` (${m.ventasSinMonto} sin monto anotado)` : ''}.`);
    if (m.ventasSinAnuncio) notas.push(modo === 'dueno' ? `Además hubo ${m.ventasSinAnuncio} ${m.ventasSinAnuncio === 1 ? 'venta' : 'ventas'} de gente que escribió sin pasar por un anuncio.` : `${m.ventasSinAnuncio} ${m.ventasSinAnuncio === 1 ? 'venta' : 'ventas'} del mes sin anuncio de origen (escribieron directo).`);
    if (d.ventasEnOtroLado) notas.push(d.ventasEnOtroLado);
    if (m.ventas == null && !d.ventasEnOtroLado) notas.push(modo === 'dueno' ? 'Las ventas salen de las charlas del Boti: sin Boti no las podemos contar.' : 'Sin Boti en este negocio: no hay charlas para cruzar con los anuncios.');
    return el('section', { class: 'pt-cabeza', 'aria-label': `Este mes, ${desde}` },
      el('div', { class: 'pt-hero' },
        el('p', { class: 'pt-rotulo' }, `${pal.ventas}, del ${desde}`),
        ventas,
        el('p', { class: 'pt-porventa' }, el('span', null, pal.costoVenta + ': '), el('b', null, porVenta)),
        notas.length ? el('p', { class: 'pt-nota' }, notas.join(' ')) : null),
      el('dl', { class: 'pt-datos' },
        el('div', null, el('dt', null, pal.gasto), el('dd', null, plata(m.gasto))),
        el('div', null, el('dt', null, pal.conv), el('dd', null, cuenta(m.conversaciones))),
        el('div', null, el('dt', null, pal.costoConv), el('dd', null, m.conversaciones === 0 ? el('span', { class: 'pt-sin' }, 'sin mensajes') : plata(m.costoConversacion))),
        el('div', null, el('dt', null, pal.cpm), el('dd', null, plata(m.cpm)))));
  }

  // Qué enseñó: gancho y ángulo, escritos a mano. En el admin se editan.
  function celdaNota(a, opciones, pal) {
    const n = a.nota;
    const td = el('td', { class: 'pt-ensenio', 'data-etiqueta': pal.cols[8] });
    const ver = () => {
      vaciar(td);
      if (n && (n.gancho || n.angulo || n.texto)) {
        td.append(el('div', { class: 'pt-nota-txt' },
          n.gancho ? el('p', null, el('b', null, 'Gancho: '), n.gancho) : null,
          n.angulo ? el('p', null, el('b', null, 'Ángulo: '), n.angulo) : null,
          n.texto ? el('p', null, n.texto) : null));
      } else td.append(el('span', { class: 'pt-sin' }, opciones.alAnotar ? 'sin anotar' : 'todavía nada'));
      if (opciones.alAnotar) td.append(el('button', { type: 'button', class: 'pt-anotar', onclick: editar }, n ? 'Cambiar' : 'Anotar'));
    };
    const editar = () => {
      vaciar(td);
      const g = el('input', { maxlength: 160, placeholder: 'Gancho: qué dice en el primer segundo', 'aria-label': 'Gancho' }); g.value = (n && n.gancho) || '';
      const an = el('input', { maxlength: 160, placeholder: 'Ángulo: a quién le habla y con qué idea', 'aria-label': 'Ángulo' }); an.value = (n && n.angulo) || '';
      const t = el('textarea', { maxlength: 600, rows: 2, placeholder: 'Qué enseñó (por qué anduvo o no)', 'aria-label': 'Qué enseñó' }); t.value = (n && n.texto) || '';
      const f = el('form', { class: 'pt-form', onsubmit: async (e) => {
        e.preventDefault();
        try { a.nota = await opciones.alAnotar(a, { gancho: g.value, angulo: an.value, texto: t.value }); td.replaceWith(celdaNota(a, opciones, pal)); } catch (x) { f.append(el('p', { class: 'pt-error', role: 'alert' }, x.message)); }
      } }, g, an, t, el('div', { class: 'pt-form-btns' }, el('button', { type: 'submit', class: 'pt-anotar' }, 'Guardar'), el('button', { type: 'button', class: 'pt-anotar sec', onclick: ver }, 'Cancelar')));
      td.append(f); g.focus();
    };
    ver();
    return td;
  }

  function tabla(d, pal, opciones) {
    const filas = d.anuncios || [];
    const c = pal.cols;
    const tb = el('tbody');
    for (const a of filas) {
      const conv = a.estado === 'apagado' && !a.conversaciones ? 0 : a.conversaciones;
      tb.append(el('tr', { class: 'pt-fila pt-f-' + a.juez.decision.replace(' ', '-') },
        el('th', { scope: 'row', class: 'pt-nombre', 'data-etiqueta': c[0] }, el('b', null, corto(a.nombre) || `Anuncio ${a.id}`), corto(a.nombre) !== a.nombre ? el('small', null, a.nombre) : null),
        el('td', { class: 'pt-juez', 'data-etiqueta': c[1] }, chip(a.juez.decision, pal), el('small', null, pal.motivo ? pal.motivo(a.juez.motivo) : a.juez.motivo)),
        el('td', { class: 'pt-num', 'data-etiqueta': c[2] }, plata(a.gasto)),
        el('td', { class: 'pt-num', 'data-etiqueta': c[3] }, plata(a.cpm)),
        el('td', { class: 'pt-num', 'data-etiqueta': c[4] }, cuenta(conv)),
        el('td', { class: 'pt-num', 'data-etiqueta': c[5] }, a.conversaciones ? plata(a.costoConversacion) : el('span', { class: 'pt-sin' }, 'sin mensajes')),
        el('td', { class: 'pt-num', 'data-etiqueta': c[6] }, a.ventas == null ? el('span', { class: 'pt-sin' }, SIN) : String(a.ventas), a.charlasBoti ? el('small', null, `${a.charlasBoti} ${a.charlasBoti === 1 ? 'charla' : 'charlas'} en el Boti`) : null),
        el('td', { class: 'pt-num', 'data-etiqueta': c[7] }, a.ventas == null ? el('span', { class: 'pt-sin' }, SIN) : a.ventas ? plata(a.costoVenta) : el('span', { class: 'pt-sin' }, 'sin ventas')),
        celdaNota(a, opciones, pal)));
    }
    return el('table', { class: 'pt-tabla' },
      el('caption', { class: 'oculto' }, 'Anuncios de los últimos 30 días'),
      el('thead', null, el('tr', null, ...c.map((h, i) => el('th', { scope: 'col', class: i >= 2 && i <= 7 ? 'pt-num' : null }, h)))), tb);
  }

  // Cuántos anuncios hay en cada decisión del juez, arriba de la tabla.
  function resumenJuez(d, pal) {
    const n = {}; for (const a of d.anuncios || []) n[a.juez.decision] = (n[a.juez.decision] || 0) + 1;
    const orden = ['apagar', 'escalar', 'mantener', 'sin datos', 'apagado'].filter((k) => n[k]);
    if (!orden.length) return null;
    return el('ul', { class: 'pt-semaforo', 'aria-label': 'Resumen del juez' }, ...orden.map((k) => el('li', null, chip(k, pal), el('b', null, String(n[k])))));
  }

  function pintar(caja, d, opciones) {
    opciones = opciones || {};
    const modo = opciones.modo === 'admin' ? 'admin' : 'dueno';
    const pal = PAL[modo];
    vaciar(caja);
    caja.classList.add('pt');
    if (d.error) { caja.append(el('p', { class: 'pt-aviso' }, d.error)); return; }
    caja.append(cabecera(d, pal, modo));
    const per = d.periodo ? `del ${dia(d.periodo.desde)} al ${dia(d.periodo.hasta)}` : '';
    caja.append(el('div', { class: 'pt-tit-fila' },
      el('h3', { class: 'pt-tit' }, modo === 'dueno' ? `Cada anuncio, ${per}` : `Por anuncio, ${per}`),
      d.actualizado ? el('p', { class: 'pt-hora' }, `Datos de Meta de ${hace(d.actualizado)}`, opciones.alActualizar ? el('button', { type: 'button', class: 'pt-anotar', onclick: opciones.alActualizar }, 'Actualizar') : null) : null));
    caja.append(el('p', { class: 'pt-regla' }, modo === 'dueno'
      ? `Recomendamos apagar un anuncio cuando gastó ${d.tope != null ? pesos(d.tope) : 'lo que suelen costar tres mensajes'} sin que nadie te escriba, y ponerle más plata al que trae mensajes a buen precio. Es una recomendación: los cambios los hacemos nosotros con tu OK.`
      : `Juez: ${d.regla || ''} Escala: 2 o más conversaciones a costo igual o mejor que el promedio${d.costoReferencia != null ? ` (${pesos(d.costoReferencia)})` : ''}, o con ventas. Sólo aconseja: se cambia en el Administrador de anuncios con el OK de Budy.`));
    if (!(d.anuncios || []).length) { caja.append(el('p', { class: 'pt-aviso' }, modo === 'dueno' ? 'No hubo anuncios andando en los últimos 30 días.' : 'Sin anuncios prendidos ni apagados con gasto en 30 días.')); return; }
    const s = resumenJuez(d, pal); if (s) caja.append(s);
    caja.append(el('div', { class: 'pt-scroll' }, tabla(d, pal, opciones)));
    if (d.mes && d.mes.charlasBoti != null && d.mes.conversaciones) {
      caja.append(el('p', { class: 'pt-pie' }, modo === 'dueno'
        ? `Meta contó ${d.mes.conversaciones} mensajes este mes y el Boti reconoció ${d.mes.charlasBoti} charlas que vinieron de un anuncio. La diferencia es gente que ya te había escrito antes o que escribió desde otro lado.`
        : `Meta contó ${d.mes.conversaciones} conversaciones en el mes; el Boti marcó ${d.mes.charlasBoti} charlas con anuncio de origen. Sólo las segundas pueden atribuir ventas (el resto ya tenía charla abierta o no trajo el referral).`));
    }
  }
  window.PautasMyM = { pintar };

  // ---------- En el panel del cliente ----------
  const css = document.createElement('link'); css.rel = 'stylesheet';
  css.href = document.currentScript && document.currentScript.src ? new URL('pautas.css?v=202612121900', document.currentScript.src).href : 'pautas.css?v=202612121900';
  document.head.appendChild(css);
  const raiz = document.querySelector('#s-anuncios'); const tab = document.querySelector('#tab-anuncios');
  if (!raiz || !tab) return; // en el admin sólo se usa pintar
  const P = () => window.PanelMyM;
  let deCliente = null; let ultimo = null;
  async function revisarPestana() {
    if (!P() || !P().cliente()) return;
    deCliente = P().cliente();
    try { ultimo = await P().api('/api/panel/pautas', {}); tab.hidden = !!ultimo.error && !ultimo.anuncios; } catch (e) { tab.hidden = true; ultimo = null; }
  }
  async function cargar(refrescar) {
    const caja = raiz.querySelector('.pt-caja');
    raiz.setAttribute('aria-busy', 'true');
    try {
      const d = refrescar || !ultimo || deCliente !== P().cliente() ? await P().api('/api/panel/pautas', { refrescar: !!refrescar }) : ultimo;
      ultimo = d; deCliente = P().cliente();
      pintar(caja, d, { modo: 'dueno', alActualizar: () => cargar(true) });
    } catch (e) { P().tostada(e.message || 'No se pudieron cargar tus anuncios.', true); }
    raiz.removeAttribute('aria-busy');
  }
  const espera = setInterval(() => { if (P() && P().cliente()) { clearInterval(espera); revisarPestana(); } }, 400);
  window.addEventListener('panel-negocio', () => { tab.hidden = true; ultimo = null; revisarPestana(); });
  window.addEventListener('panel-seccion', (e) => { if (P() && deCliente !== P().cliente()) revisarPestana(); if (e.detail === 'anuncios') cargar(false); });
})();
