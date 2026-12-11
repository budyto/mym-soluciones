// Consultas de los anuncios (10/12/2026, pedido de Budy para Electricidad Laino, que no quiere Boti): qué consultas
// llegaron de cada anuncio, cuáles se contestaron y en cuánto tiempo, y cuáles esperan respuesta. Sirve con o sin
// Boti: sin Boti, la respuesta es la que el dueño manda desde la app del celular. El servidor es
// plataforma-bots/servidor/ventas.js (/api/panel/consultas y /api/admin/consultas).
// La pestaña aparece sólo si ya entró alguna consulta de un anuncio en los últimos 30 días.
// El admin (admin/bots.html) usa el mismo dibujo con window.ConsultasMyM.pintar.
// Regla de seguridad: todo lo que viene del servidor se pone como texto, nunca como HTML.
(function () {
  'use strict';
  const TZ = 'America/Argentina/Buenos_Aires';
  function el(etiqueta, attrs, ...hijos) {
    const e = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    for (const h of hijos.flat()) if (h != null && h !== false) e.append(h);
    return e;
  }
  const vaciar = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };
  const fecha = (iso) => {
    const d = new Date(iso); if (!iso || isNaN(d)) return '';
    const dia = (x) => x.toLocaleDateString('es-AR', { timeZone: TZ });
    const hora = d.toLocaleTimeString('es-AR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
    if (dia(d) === dia(new Date())) return 'Hoy ' + hora;
    if (dia(d) === dia(new Date(Date.now() - 864e5))) return 'Ayer ' + hora;
    return d.toLocaleDateString('es-AR', { timeZone: TZ, day: 'numeric', month: 'numeric' }) + ' ' + hora;
  };
  function duracion(min) {
    if (min == null) return '—';
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60); const r = min % 60;
    if (h < 24) return r ? `${h} h ${r} min` : `${h} h`;
    const d = Math.floor(h / 24); return `${d} ${d === 1 ? 'día' : 'días'}${h % 24 ? ` ${h % 24} h` : ''}`;
  }
  const minutosDesde = (iso, ahora) => Math.max(0, Math.round((Date.parse(ahora || new Date().toISOString()) - Date.parse(iso)) / 60e3));
  const QUIEN = { bot: 'el Boti', dueno: 'vos', mym: 'MyM' };

  // Dibuja las consultas en `caja`. opciones: { esAdmin, filtro, alCambiarDias(d), alAbrir(id) }
  function pintar(caja, d, opciones = {}) {
    vaciar(caja);
    const r = d.resumen || {};
    const ahora = d.ahora;
    let filtro = opciones.filtro || 'todas';
    const quien = opciones.esAdmin ? QUIEN_ADMIN : QUIEN;

    const dias = el('div', { class: 'cq-dias', role: 'group', 'aria-label': 'Período' },
      [7, 30].map((n) => el('button', { type: 'button', class: 'filtro', 'aria-pressed': String(d.dias === n), onclick: () => opciones.alCambiarDias && opciones.alCambiarDias(n) }, `Últimos ${n} días`)));
    caja.append(el('div', { class: 'cq-cabeza' }, el('p', { class: 'cq-bajada' }, opciones.esAdmin
      ? 'Las consultas que llegaron de los anuncios, si las contestaron y en cuánto tiempo.'
      : 'Las consultas que te llegaron de tus anuncios, si las contestaste y en cuánto tiempo.'), dias));

    const tile = (titulo, valor, extra, clase) => el('div', { class: 'cq-dato' + (clase ? ' ' + clase : '') }, el('span', null, titulo), el('b', null, valor), extra ? el('small', null, extra) : null);
    caja.append(el('div', { class: 'cq-datos' },
      tile('Consultas', String(r.entraron || 0)),
      tile('Contestadas', String(r.contestadas || 0), r.entraron ? `de ${r.entraron}` : null),
      tile('Tarda en contestar', duracion(r.promedioMinutos), r.contestadas ? 'en promedio' : null),
      tile('Esperan respuesta', String(r.esperando || 0), null, r.esperando ? 'mal' : 'bien')));

    if (!r.entraron) {
      caja.append(el('div', { class: 'cq-vacio' }, el('b', null, 'Todavía no entraron consultas de anuncios en este período'),
        el('p', null, 'Cuando alguien escriba desde un anuncio, acá vas a ver qué anuncio fue, a qué hora llegó y si se contestó.')));
      return;
    }

    const lista = el('div', { class: 'cq-lista' });
    const chips = el('div', { class: 'cq-chips', role: 'group', 'aria-label': 'Mostrar' });
    const pintarLista = () => {
      vaciar(chips);
      chips.append(
        el('button', { type: 'button', class: 'filtro', 'aria-pressed': String(filtro === 'todas'), onclick: () => { filtro = 'todas'; pintarLista(); } }, `Todas (${r.entraron})`),
        el('button', { type: 'button', class: 'filtro cq-roja', 'aria-pressed': String(filtro === 'esperan'), onclick: () => { filtro = 'esperan'; pintarLista(); } }, `Sin contestar (${r.esperando || 0})`));
      vaciar(lista);
      const filas = (d.consultas || []).filter((f) => filtro === 'todas' || f.esperaDesde);
      if (!filas.length) lista.append(el('p', { class: 'cq-nada' }, 'No hay consultas esperando respuesta.'));
      for (const f of filas) {
        let estado;
        if (f.esperaDesde) estado = el('span', { class: 'cq-estado mal' }, `Espera hace ${duracion(minutosDesde(f.esperaDesde, ahora))}`);
        else if (f.contesto) estado = el('span', { class: 'cq-estado ' + (f.contesto.minutos > 120 ? 'tarde' : 'bien') }, `Contestó ${quien[f.contesto.quien] || ''} en ${duracion(f.contesto.minutos)}`.replace('  ', ' '));
        else estado = el('span', { class: 'cq-estado mal' }, 'Sin contestar');
        const extra = f.esperaDesde && f.contesto ? el('small', { class: 'cq-nota' }, `Contestó la primera en ${duracion(f.contesto.minutos)}; después volvió a escribir.`) : null;
        const fila = el('div', { class: 'cq-fila' + (f.esperaDesde ? ' espera' : '') },
          el('div', { class: 'cq-cuando' }, fecha(f.llego)),
          el('div', { class: 'cq-que' },
            el('span', { class: 'cq-anuncio' }, f.anuncio),
            el('p', null, f.ultimoSinRespuesta && f.esperaDesde ? f.ultimoSinRespuesta : (f.primerMensaje || 'Sin texto')),
            !opciones.esAdmin && f.nombre ? el('small', null, f.nombre) : null, extra),
          el('div', { class: 'cq-resp' }, estado));
        if (opciones.alAbrir) { fila.classList.add('abre'); fila.tabIndex = 0; fila.setAttribute('role', 'button'); fila.addEventListener('click', () => opciones.alAbrir(f.id)); fila.addEventListener('keydown', (e) => { if (e.key === 'Enter') opciones.alAbrir(f.id); }); }
        lista.append(fila);
      }
    };
    pintarLista();
    caja.append(chips, lista);

    const tabla = el('table', { class: 'cq-tabla' },
      el('thead', null, el('tr', null, el('th', null, 'Anuncio'), el('th', null, 'Entraron'), el('th', null, 'Contestadas'), el('th', null, 'Esperan'), el('th', null, 'Tarda'))),
      el('tbody', null, (d.porAnuncio || []).map((g) => el('tr', null, el('td', null, g.anuncio), el('td', null, String(g.entraron)), el('td', null, String(g.contesto)),
        el('td', { class: g.esperando ? 'mal' : null }, String(g.esperando)), el('td', null, duracion(g.promedioMinutos))))));
    caja.append(el('h3', { class: 'cq-titulo' }, 'Por anuncio'), el('div', { class: 'cq-scroll' }, tabla));
  }
  const QUIEN_ADMIN = { bot: 'el Boti', dueno: 'el dueño', mym: 'MyM' };
  window.ConsultasMyM = { pintar };

  // ---------- En el panel del cliente ----------
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = (document.currentScript && document.currentScript.src ? new URL('consultas.css?v=202612102000', document.currentScript.src).href : 'consultas.css?v=202612102000'); document.head.appendChild(css);
  const raiz = document.querySelector('#s-consultas'); const tab = document.querySelector('#tab-consultas');
  if (!raiz || !tab) return; // en el admin sólo se usa pintar
  const P = () => window.PanelMyM;
  let dias = 7; let deCliente = null; let filtro = 'todas';
  async function revisarPestana() {
    if (!P() || !P().cliente()) return;
    deCliente = P().cliente();
    try {
      const d = await P().api('/api/panel/consultas', { dias: 30 });
      tab.hidden = !(d.resumen && d.resumen.entraron);
      const g = document.querySelector('#globo-consultas');
      if (g) { g.hidden = !(d.resumen && d.resumen.esperando); g.textContent = String((d.resumen && d.resumen.esperando) || ''); }
    } catch (e) { tab.hidden = true; } // sin permiso (vendedor) o servidor viejo: no se muestra
  }
  async function cargar() {
    raiz.setAttribute('aria-busy', 'true');
    try {
      const d = await P().api('/api/panel/consultas', { dias });
      const caja = raiz.querySelector('.cq-caja');
      const sinBot = document.body.classList.contains('sin-bot');
      pintar(caja, d, { filtro, alCambiarDias: (n) => { dias = n; cargar(); }, alAbrir: sinBot ? null : (id) => P().abrirCharla(id) });
    } catch (e) { P().tostada(e.message || 'No se pudieron cargar las consultas.', true); }
    raiz.removeAttribute('aria-busy');
  }
  const espera = setInterval(() => { if (P() && P().cliente()) { clearInterval(espera); revisarPestana(); } }, 400);
  window.addEventListener('panel-negocio', () => { tab.hidden = true; revisarPestana(); });
  window.addEventListener('panel-seccion', (e) => { if (P() && deCliente !== P().cliente()) revisarPestana(); if (e.detail === 'consultas') cargar(); });
})();
