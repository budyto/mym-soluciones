// Campañas del Boti en el panel del cliente (1/12/2026, pedido y OK de Budy). Plan: grupo-mym,
// docs/soluciones/2026-12-01-Campanas-del-Boti-plan.md. El servidor es plataforma-bots/servidor/campanas.js.
// El dueño:
//   1. escribe una promo (texto y hasta 2 botones; el de «No quiero recibir más» va siempre). MyM la revisa y la
//      manda a Meta; el panel muestra en qué está;
//   2. marca sus contactos: etiquetas y de dónde salió el permiso para mandarles promos;
//   3. elige la promo aprobada, a quién (etiquetas y estado) y cuándo, ve cuánto cuesta en Meta y confirma;
//   4. ve cómo va cada campaña y puede cancelar la que todavía no terminó.
// Va en un archivo aparte, como aprendido.js: usa window.PanelMyM (pedidos con la sesión, avisos y confirmación).
// Regla de seguridad: todo lo que viene del servidor se pone como texto (nodos de texto), nunca como HTML.
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const raiz = $('#s-campanas'); const tab = $('#tab-campanas');
  if (!raiz || !tab) return;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'campanas.css?v=202612011500'; document.head.appendChild(css);
  const P = () => window.PanelMyM;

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
  // append sin los null de las partes que no van.
  const poner = (n, ...h) => n.append(...h.flat().filter((x) => x != null && x !== false));
  const TZ = 'America/Argentina/Buenos_Aires';
  const fecha = (iso) => { const d = new Date(iso); return iso && !isNaN(d) ? d.toLocaleString('es-AR', { timeZone: TZ, day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : ''; };
  const personas = (n) => `${n.toLocaleString('es-AR')} ${n === 1 ? 'persona' : 'personas'}`;
  const pesos = (n) => '$ ' + Math.round(n).toLocaleString('es-AR');
  const usd = (n) => 'USD ' + n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const NOMBRE_ESTADO_SEG = { 'en charla': 'En charla', esperando: 'En seguimiento', listo: 'Listo para avanzar', cerrado: 'Cerrado', perdido: 'Perdido', 'sin respuesta': 'Sin respuesta', 'no molestar': 'No quiere mensajes' };
  const ESTADO_CAMP = { programada: 'Programada', enviando: 'Enviando', terminada: 'Terminada', cancelada: 'Cancelada', frenada: 'Frenada' };

  let D = null; let deCliente = null;
  let editando = null; // id de la promo devuelta que se está corrigiendo
  const elegidos = new Set();
  let buscar = '';
  const filtro = { etiquetas: new Set(), estados: new Set() };

  async function cargar() {
    const P0 = P(); if (!P0) return;
    try {
      D = await P0.api('/api/panel/campanas', {}); deCliente = P0.cliente();
      tab.hidden = !D.incluido;
      pintar();
    } catch (e) { if (!raiz.hidden) { vaciar(raiz); raiz.append(el('div', { class: 'tarjeta' }, el('p', { class: 'error', role: 'alert' }, e.message))); } }
  }
  window.addEventListener('panel-seccion', (e) => { if (e.detail === 'campanas' || deCliente !== (P() && P().cliente())) cargar(); });
  window.addEventListener('panel-negocio', () => { if (deCliente !== (P() && P().cliente())) cargar(); }); // cambió el negocio elegido (3/12/2026)
  // Al entrar al panel se pregunta una vez, para saber si se muestra la pestaña.
  const espera = setInterval(() => { if (P() && P().cliente()) { clearInterval(espera); cargar(); } }, 400);

  function pintar() {
    vaciar(raiz);
    if (!D.incluido) {
      raiz.append(el('div', { class: 'tarjeta' }, el('h2', { class: 'titulo' }, 'Campañas'), el('p', { class: 'paso' }, 'Con Campañas mandás promociones por WhatsApp a tus clientes que te dieron permiso, con la API oficial. Escribinos al 11 3366-2080 si las querés sumar.')));
      return;
    }
    const t = D.tarifa;
    raiz.append(el('div', { class: 'tarjeta' },
      el('h2', { class: 'titulo' }, 'Campañas'),
      el('p', { class: 'paso' }, 'Mandá promociones por WhatsApp a los clientes que te dieron permiso. Primero escribís la promo, nosotros la revisamos y Meta la aprueba. Después elegís a quién y cuándo.'),
      el('div', { class: 'cmp-datos' },
        el('div', null, el('small', null, 'Hoy podés llegar a'), el('b', null, D.cuposHoy == null ? 'Sin límite' : `${D.cuposHoy.toLocaleString('es-AR')} personas`), el('small', null, D.tope ? `Tope de Meta: ${D.tope.toLocaleString('es-AR')} por día; dejamos un margen para tus avisos` : '')),
        el('div', null, el('small', null, 'Cada promo entregada'), el('b', null, `${usd(t.usd)}`), el('small', null, `Tarifa en pesos: $ ${t.ars.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} por mensaje. La paga tu cuenta de WhatsApp a Meta.`))),
      !D.conectado ? el('p', { class: 'aviso mal' }, 'Tu WhatsApp todavía no está conectado: hasta que lo esté, no se pueden mandar promos.') : null));
    raiz.append(tarjetaPromos(), tarjetaMandar(), tarjetaCampanas(), tarjetaContactos());
  }

  // ---------- 1. Promos ----------
  function tarjetaPromos() {
    const caja = el('div', { class: 'tarjeta' }, el('h3', { class: 'cmp-sub' }, 'Tus promos'));
    if (!D.plantillas.length) caja.append(el('p', { class: 'chica' }, 'Todavía no escribiste ninguna.'));
    const ul = el('ul', { class: 'cmp-promos' });
    for (const p of D.plantillas) {
      const li = el('li', null,
        el('div', { class: 'cmp-promo-cab' }, el('b', null, p.titulo), el('span', { class: 'cmp-chip ' + p.estado }, p.nombreEstado)),
        burbuja(p.vista, p.botones),
        p.estado === 'devuelta' && p.comentario ? el('p', { class: 'aviso' }, 'MyM te pide: ' + p.comentario) : null,
        p.estado === 'rechazada' || p.estado === 'error' ? el('p', { class: 'aviso mal' }, 'Meta no la aprobó' + (p.motivo ? ` (${p.motivo})` : '') + '. Armá una nueva con otro texto.') : null,
        p.estado === 'en_meta' ? el('p', { class: 'chica' }, 'Meta la está revisando. Suele tardar de minutos a unas horas.') : null,
        p.estado === 'revision_mym' ? el('p', { class: 'chica' }, 'La estamos revisando. Te avisamos si hay que cambiar algo.') : null,
        el('div', { class: 'fila-btns' },
          ['devuelta', 'revision_mym'].includes(p.estado) ? el('button', { type: 'button', class: 'btn-chico', onclick: () => abrirForm(p) }, 'Corregir') : null,
          p.estado === 'aprobada' ? el('button', { type: 'button', class: 'btn-chico', onclick: () => { $('#cmp-promo').value = p.id; $('#cmp-promo').dispatchEvent(new Event('change')); $('#cmp-mandar').scrollIntoView({ behavior: 'smooth' }); } }, 'Mandar esta promo') : null));
      ul.append(li);
    }
    caja.append(ul, el('button', { type: 'button', class: 'btn sec', id: 'cmp-nueva', onclick: () => abrirForm(null) }, 'Escribir una promo nueva'), formPromo());
    return caja;
  }
  function burbuja(texto, botones) {
    return el('div', { class: 'cmp-burbuja', 'aria-label': 'Así le llega' }, el('p', null, texto), el('div', { class: 'cmp-botones' }, ...[...(botones || []), 'No quiero recibir más'].map((b) => el('span', null, b))));
  }
  function formPromo() {
    const vista = el('div', { id: 'cmp-vista' });
    const actualizar = () => { vaciar(vista); vista.append(el('small', { class: 'rot' }, 'Así le llega a Lucía:'), burbuja(($('#cmp-texto').value || 'Tu mensaje').replace('{nombre}', 'Lucía'), [$('#cmp-b1').value, $('#cmp-b2').value].filter((x) => x.trim()))); };
    const f = el('form', { class: 'cmp-form', id: 'cmp-form', hidden: true, novalidate: true, onsubmit: async (e) => {
      e.preventDefault();
      const err = $('#cmp-form-error'); err.textContent = '';
      if (!$('#cmp-verdad').checked) { err.textContent = 'Confirmá que la promo es verdadera.'; return; }
      const b = e.submitter || $('#cmp-enviar'); b.disabled = true;
      try {
        await P().api('/api/panel/campanas/plantilla', { id: editando, titulo: $('#cmp-titulo').value, texto: $('#cmp-texto').value, botones: [$('#cmp-b1').value, $('#cmp-b2').value] });
        P().tostada('Listo: la revisamos y te avisamos.'); editando = null; await cargar();
      } catch (x) { err.textContent = x.message; } finally { b.disabled = false; }
    } },
      el('label', null, el('span', { class: 'rot' }, 'Nombre de la promo (sólo lo ves vos)'), el('input', { id: 'cmp-titulo', maxlength: 60, placeholder: 'Ej.: Taladros 20 % diciembre' })),
      el('label', null, el('span', { class: 'rot' }, 'Mensaje'), el('textarea', { id: 'cmp-texto', rows: 5, maxlength: 900, placeholder: 'Hola {nombre}, esta semana 20 % en taladros, hasta el sábado 6/12 o hasta agotar stock. ¿Te reservo uno?', oninput: () => actualizar() })),
      el('p', { class: 'nota' }, 'Escribí {nombre} donde quieras el nombre de la persona. Poné el precio final, hasta cuándo vale y si hay stock limitado.'),
      el('div', { class: 'cmp-dos' },
        el('label', null, el('span', { class: 'rot' }, 'Botón 1 (opcional)'), el('input', { id: 'cmp-b1', maxlength: 25, placeholder: 'Me interesa', oninput: () => actualizar() })),
        el('label', null, el('span', { class: 'rot' }, 'Botón 2 (opcional)'), el('input', { id: 'cmp-b2', maxlength: 25, placeholder: 'Quiero el precio', oninput: () => actualizar() }))),
      el('p', { class: 'nota' }, 'El botón «No quiero recibir más» va siempre: quien lo toca no recibe más promos tuyas.'),
      vista,
      el('label', { class: 'cmp-check' }, el('input', { type: 'checkbox', id: 'cmp-verdad' }), el('span', null, 'La promo es verdadera: el precio es final y la vigencia y el stock son reales.')),
      el('p', { class: 'error', id: 'cmp-form-error', role: 'alert' }),
      el('div', { class: 'fila-btns' }, el('button', { type: 'submit', class: 'btn', id: 'cmp-enviar' }, 'Mandar a revisar'), el('button', { type: 'button', class: 'btn sec', onclick: () => { editando = null; $('#cmp-form').hidden = true; $('#cmp-nueva').hidden = false; } }, 'Cancelar')));
    setTimeout(actualizar, 0);
    return f;
  }
  function abrirForm(p) {
    editando = p ? p.id : null;
    $('#cmp-titulo').value = p ? p.titulo : ''; $('#cmp-texto').value = p ? p.texto : '';
    $('#cmp-b1').value = (p && p.botones[0]) || ''; $('#cmp-b2').value = (p && p.botones[1]) || ''; $('#cmp-verdad').checked = false;
    $('#cmp-form').hidden = false; $('#cmp-nueva').hidden = true; $('#cmp-texto').dispatchEvent(new Event('input'));
    $('#cmp-titulo').focus();
  }

  // ---------- 2. Mandar ----------
  function tarjetaMandar() {
    const aprobadas = D.plantillas.filter((p) => p.estado === 'aprobada');
    const caja = el('div', { class: 'tarjeta', id: 'cmp-mandar' }, el('h3', { class: 'cmp-sub' }, 'Mandar una campaña'));
    if (!aprobadas.length) { caja.append(el('p', { class: 'chica' }, 'Cuando Meta apruebe una promo, la mandás desde acá.')); return caja; }
    const chips = (lista, set, nombre) => el('div', { class: 'filtros cmp-chips', role: 'group', 'aria-label': nombre }, ...lista.map(([valor, txt]) => {
      const b = el('button', { type: 'button', class: 'filtro', 'aria-pressed': set.has(valor) ? 'true' : 'false', onclick: () => { if (set.has(valor)) set.delete(valor); else set.add(valor); b.setAttribute('aria-pressed', set.has(valor) ? 'true' : 'false'); calcular(); } }, txt);
      return b;
    }));
    const ahora = new Date(Date.now() + 3600e3 - 3 * 3600e3).toISOString().slice(0, 16);
    caja.append(
      el('label', null, el('span', { class: 'rot' }, 'Promo'), el('select', { id: 'cmp-promo', onchange: calcular }, ...aprobadas.map((p) => el('option', { value: p.id }, p.titulo)))),
      el('span', { class: 'rot' }, 'A quién: con alguna de estas etiquetas (sin elegir, a todos)'),
      D.etiquetas.length ? chips(D.etiquetas.map((e) => [e.nombre, `${e.nombre} (${e.cantidad})`]), filtro.etiquetas, 'Etiquetas') : el('p', { class: 'chica' }, 'Todavía no pusiste etiquetas: se pone abajo, en Contactos.'),
      el('span', { class: 'rot' }, 'Y en este estado del seguimiento (sin elegir, cualquiera)'),
      chips(D.estados.filter((e) => e !== 'no molestar').map((e) => [e, NOMBRE_ESTADO_SEG[e] || e]), filtro.estados, 'Estados'),
      el('fieldset', { class: 'cmp-cuando' }, el('legend', { class: 'rot' }, 'Cuándo'),
        el('label', { class: 'cmp-check' }, el('input', { type: 'radio', name: 'cmp-cuando', value: 'ya', checked: true }), el('span', null, 'Ahora (de 9 a 21 h; si es de noche, sale a la mañana)')),
        el('label', { class: 'cmp-check' }, el('input', { type: 'radio', name: 'cmp-cuando', value: 'programar' }), el('span', null, 'Programar:'), el('input', { type: 'datetime-local', id: 'cmp-fecha', value: ahora, 'aria-label': 'Fecha y hora' }))),
      el('div', { class: 'cmp-cuenta', id: 'cmp-cuenta', 'aria-live': 'polite' }),
      el('p', { class: 'error', id: 'cmp-mandar-error', role: 'alert' }),
      el('button', { type: 'button', class: 'btn grande', id: 'cmp-ok', onclick: mandar }, 'Mandar'));
    setTimeout(calcular, 0);
    return caja;
  }
  const filtroActual = () => ({ etiquetas: [...filtro.etiquetas], estados: [...filtro.estados] });
  let ultimo = null;
  async function calcular() {
    const caja = $('#cmp-cuenta'); if (!caja) return;
    try {
      const r = ultimo = await P().api('/api/panel/campanas/publico', { filtro: filtroActual() });
      vaciar(caja);
      const fuera = Object.entries(r.fuera).map(([m, n]) => `${n} ${m}`).join(', ');
      poner(caja, el('p', null, el('b', null, `Le llega a ${r.van} de ${r.total}`), fuera ? ` · Quedan afuera: ${fuera}.` : '.'),
        el('p', null, `Costo estimado en Meta: ${pesos(r.costo.ars)} (${usd(r.costo.usd)}), por mensaje entregado.`),
        r.dias > 1 ? el('p', { class: 'aviso' }, `Por el tope de Meta, sale en ${r.dias} días: un poco cada día.`) : null);
      $('#cmp-ok').disabled = !r.van;
    } catch (e) { $('#cmp-mandar-error').textContent = e.message; }
  }
  async function mandar() {
    const err = $('#cmp-mandar-error'); err.textContent = '';
    const programar = document.querySelector('input[name="cmp-cuando"]:checked').value === 'programar';
    const cuando = programar ? $('#cmp-fecha').value : '';
    const sel = $('#cmp-promo'); const titulo = sel.options[sel.selectedIndex].textContent;
    if (!ultimo || !ultimo.van) { err.textContent = 'Con ese filtro no queda nadie con permiso.'; return; }
    const ok = await P().confirmar(`¿Mandar «${titulo}»?`, `Le llega a ${personas(ultimo.van)} ${programar ? 'el ' + fecha(cuando + ':00-03:00') : 'ahora'}. Costo estimado en Meta: ${pesos(ultimo.costo.ars)} (${usd(ultimo.costo.usd)}).`, 'Sí, mandar');
    if (!ok) return;
    const b = $('#cmp-ok'); b.disabled = true;
    try {
      const r = await P().api('/api/panel/campanas/programar', { plantilla: sel.value, filtro: filtroActual(), cuando, confirmo: true });
      P().tostada(programar ? `Listo: programada para ${personas(r.van)}.` : `Listo: sale para ${personas(r.van)}.`);
      await cargar();
    } catch (e) { err.textContent = e.message; b.disabled = false; }
  }

  // ---------- 3. Campañas ----------
  function tarjetaCampanas() {
    const caja = el('div', { class: 'tarjeta' }, el('h3', { class: 'cmp-sub' }, 'Tus campañas'));
    if (!D.campanas.length) { caja.append(el('p', { class: 'chica' }, 'Todavía no mandaste ninguna.')); return caja; }
    const tb = el('tbody');
    for (const c of D.campanas) {
      tb.append(el('tr', null,
        el('td', null, el('b', null, c.titulo), c.motivo ? el('small', { class: 'cmp-motivo' }, c.motivo) : null),
        el('td', null, fecha(c.cuando)),
        el('td', null, el('span', { class: 'cmp-chip c-' + c.estado }, ESTADO_CAMP[c.estado] || c.estado)),
        el('td', { class: 'num' }, `${c.enviados} de ${c.destinatarios}`, c.saltados ? el('small', null, ` · ${c.saltados} salteados`) : null, c.errores ? el('small', null, ` · ${c.errores} con error`) : null),
        el('td', { class: 'num' }, c.costo ? pesos(c.costo.ars) : ''),
        el('td', null, ['programada', 'enviando', 'frenada'].includes(c.estado) ? el('button', { type: 'button', class: 'btn-chico', onclick: async () => {
          if (!await P().confirmar('¿Cancelar la campaña?', `A los que todavía no les llegó (${c.pendientes}) no se les manda.`, 'Sí, cancelar')) return;
          try { await P().api('/api/panel/campanas/cancelar', { id: c.id }); P().tostada('Cancelada.'); cargar(); } catch (e) { P().tostada(e.message, true); }
        } }, 'Cancelar') : null)));
    }
    caja.append(el('div', { class: 'tabla-caja' }, el('table', { class: 'planilla' }, el('thead', null, el('tr', null, ...['Promo', 'Sale', 'Estado', 'Enviadas', 'Costo est.', ''].map((h) => el('th', null, h)))), tb)),
      el('p', { class: 'nota' }, 'Entregadas, leídas y respondidas se suman en la próxima entrega.'));
    return caja;
  }

  // ---------- 4. Contactos: etiquetas y permiso ----------
  function tarjetaContactos() {
    const caja = el('div', { class: 'tarjeta' }, el('h3', { class: 'cmp-sub' }, 'Contactos'),
      el('p', { class: 'chica' }, 'Sólo les llegan promos a los que te dieron permiso. Marcá de dónde salió: «se anotó en el local», «me dijo que sí por WhatsApp el 1/12». Si alguien se da de baja, no se lo puede volver a sumar: sólo vuelve si escribe «quiero recibir promos».'));
    const lista = el('tbody');
    const pintarFilas = () => {
      vaciar(lista);
      const q = buscar.trim().toLowerCase();
      for (const k of D.contactos.filter((x) => !q || `${x.nombre || ''} ${x.numero} ${x.etiquetas.join(' ')}`.toLowerCase().includes(q))) {
        const chk = el('input', { type: 'checkbox', 'aria-label': 'Elegir ' + (k.nombre || k.numero), onchange: (e) => { if (e.target.checked) elegidos.add(k.id); else elegidos.delete(k.id); contar(); } });
        chk.checked = elegidos.has(k.id);
        lista.append(el('tr', null, el('td', null, chk),
          el('td', null, el('b', null, k.nombre || 'Sin nombre'), el('small', { class: 'cmp-num' }, k.numero)),
          el('td', null, ...k.etiquetas.map((e) => el('span', { class: 'cmp-et' }, e))),
          el('td', null, k.baja ? el('span', { class: 'cmp-chip rechazada' }, 'Se dio de baja') : k.permiso ? el('span', { title: k.permiso.como }, el('span', { class: 'cmp-chip aprobada' }, 'Con permiso'), el('small', { class: 'cmp-num' }, k.permiso.como)) : el('span', { class: 'cmp-chip' }, 'Sin permiso')),
          el('td', null, NOMBRE_ESTADO_SEG[k.estado] || k.estado)));
      }
    };
    const cuantos = el('b', { id: 'cmp-elegidos' });
    const contar = () => { cuantos.textContent = elegidos.size ? `${elegidos.size} elegidos` : 'Elegí contactos de la lista'; };
    const accion = async (cuerpo, ok) => {
      if (!elegidos.size) { P().tostada('Elegí al menos un contacto.', true); return; }
      try { const r = await P().api('/api/panel/contactos/marcar', { contactos: [...elegidos], ...cuerpo }); P().tostada(ok + (r.sinPermiso ? ` (${r.sinPermiso} se habían dado de baja y no cambiaron)` : '')); elegidos.clear(); await cargar(); }
      catch (e) { P().tostada(e.message, true); }
    };
    contar();
    poner(caja,
      el('label', null, el('span', { class: 'oculto' }, 'Buscar'), el('input', { type: 'search', placeholder: 'Buscar por nombre, número o etiqueta', value: buscar, oninput: (e) => { buscar = e.target.value; pintarFilas(); } })),
      el('div', { class: 'cmp-acciones' }, cuantos,
        el('div', { class: 'cmp-accion' }, el('input', { id: 'cmp-et', maxlength: 30, placeholder: 'Etiqueta (ej.: compró)', 'aria-label': 'Etiqueta' }),
          el('button', { type: 'button', class: 'btn-chico', onclick: () => { const v = $('#cmp-et').value.trim(); if (v) accion({ agregar: [v] }, 'Etiqueta puesta.'); } }, 'Poner'),
          el('button', { type: 'button', class: 'btn-chico', onclick: () => { const v = $('#cmp-et').value.trim(); if (v) accion({ quitar: [v] }, 'Etiqueta sacada.'); } }, 'Sacar')),
        el('div', { class: 'cmp-accion' }, el('input', { id: 'cmp-origen', maxlength: 120, placeholder: '¿De dónde salió el permiso?', 'aria-label': 'De dónde salió el permiso' }),
          el('button', { type: 'button', class: 'btn-chico', onclick: () => { const v = $('#cmp-origen').value.trim(); if (!v) { P().tostada('Contanos de dónde salió el permiso.', true); return; } accion({ permiso: { origen: v } }, 'Permiso anotado.'); } }, 'Dio permiso'),
          el('button', { type: 'button', class: 'btn-chico', onclick: () => accion({ permiso: false }, 'Permiso sacado.') }, 'Sacar permiso'))),
      el('div', { class: 'tabla-caja' }, el('table', { class: 'planilla' }, el('thead', null, el('tr', null, ...['', 'Contacto', 'Etiquetas', 'Promos', 'Estado'].map((h) => el('th', null, h)))), lista)),
      D.contactos.length ? null : el('p', { class: 'lista-vacia' }, 'Cuando alguien le escriba a tu Boti, aparece acá.'));
    pintarFilas();
    return caja;
  }
})();
