// Precios y stock en el panel del cliente (1/12/2026, Hierros Walter; pedido de Matías y Budy).
// La lista vive en una planilla de Google que el cliente también edita (pestañas «Precios» y «Stock», por código).
// Esta pantalla la lee al abrir, deja cambiar precio y stock en la misma fila y guarda en la planilla.
// El servidor es plataforma-bots/servidor/lista-codigos.js (rutas /api/panel/lista y /api/panel/lista/guardar).
//   · Al lado de cada producto se ve qué va a contestar el Boti: cotiza, pasa la charla o dice que no hay.
//   · Si alguien cambió ese dato en la planilla mientras tanto, no se pisa: se avisa y se muestra lo nuevo.
//   · El vendedor la ve; el dueño y el encargado la cambian (el servidor lo controla igual).
// Regla de seguridad: todo lo que viene del servidor se pone como texto, nunca como HTML.
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const raiz = $('#s-precios'); const tab = $('#tab-precios');
  if (!raiz || !tab) return;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'precios.css?v=202612012300'; document.head.appendChild(css);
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
  const pesos = (n) => '$ ' + Number(n).toLocaleString('es-AR', { maximumFractionDigits: 2 });
  const sinTilde = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const aNumero = (v) => {
    if (typeof v === 'number') return v;
    let s = String(v ?? '').replace(/\$/g, '').replace(/\s/g, ''); if (!s) return null;
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d+,\d+$/.test(s)) s = s.replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  };
  const enCampo = (v) => (v === null || v === undefined || v === '' ? '' : String(v).replace('.', ','));
  const POR_PAGINA = 60;

  let D = null; let deCliente = null; let rol = null;
  let filtro = 'todos'; let busca = ''; let cuantos = POR_PAGINA;
  const cambios = new Map(); // «codigo|campo» → { codigo, campo, valor, antes }

  // ---------- Qué contesta el Boti con lo que hay ahora (con los cambios sin guardar) ----------
  function valorDe(p, campo) { const k = `${p.codigo}|${campo}`; return cambios.has(k) ? cambios.get(k).valor : p[campo]; }
  function queDice(p) {
    const precio = aNumero(valorDe(p, 'precio')); const stockV = valorDe(p, 'stock'); const stock = aNumero(stockV);
    const tocoStock = cambios.has(`${p.codigo}|stock`);
    const revisar = tocoStock ? '' : p.revisar;
    const quien = D.derivarA || 'una persona';
    const st = revisar || stock === null || Number.isNaN(stock) || stock < 0 ? 'confirmar' : stock > 0 ? 'hay' : 'sin';
    if (st === 'sin') return { tono: 'no', texto: 'Dice que no hay stock' };
    if (!(precio > 0)) return { tono: 'pasa', texto: `Pasa a ${quien}: sin precio` };
    if (st === 'confirmar') return { tono: 'pasa', texto: `Cotiza ${pesos(precio)}; el stock lo confirma ${quien}` };
    return { tono: 'si', texto: `Cotiza ${pesos(precio)} y dice que hay` };
  }
  const sinPrecio = (p) => !(aNumero(valorDe(p, 'precio')) > 0);
  const aRevisar = (p) => !!p.revisar && !cambios.has(`${p.codigo}|stock`);
  const sinStock = (p) => aNumero(valorDe(p, 'stock')) === 0;
  const FILTROS = [['todos', 'Todos', () => true], ['sin-precio', 'Sin precio', sinPrecio], ['revisar', 'Stock a revisar', aRevisar], ['sin-stock', 'Sin stock', sinStock]];

  // ---------- Cargar ----------
  async function cargar() {
    deCliente = P() && P().cliente(); if (!deCliente) return;
    try {
      const [d, yo] = await Promise.all([P().api('/api/panel/lista', {}), P().api('/api/panel/yo', {}).catch(() => ({}))]);
      if (deCliente !== P().cliente()) return;
      rol = yo.rol || 'dueno';
      tab.hidden = !d.disponible;
      if (!d.disponible) { D = null; if (!raiz.hidden) P().verSeccion('inicio'); return; }
      D = d; cambios.clear(); pintar();
    } catch (e) {
      if (!raiz.hidden) { vaciar(raiz); raiz.append(el('div', { class: 'tarjeta' }, el('p', { class: 'error', role: 'alert' }, e.message), el('button', { type: 'button', class: 'btn-chico', onclick: cargar }, 'Probar de nuevo'))); }
    }
  }
  const puedeCambiar = () => rol === 'dueno' || rol === 'encargado';

  // ---------- Dibujar ----------
  let lista = null; let barra = null; let cuentaFiltros = null;
  function pintar() {
    vaciar(raiz);
    const total = D.productos.length; const nSin = D.productos.filter(sinPrecio).length;
    const cab = el('div', { class: 'pr-cab' },
      el('div', null, el('h2', { class: 'titulo' }, 'Precios y stock'),
        el('p', { class: 'chica' }, `${total.toLocaleString('es-AR')} productos de tu planilla de Google. ${nSin ? `${nSin} todavía no tienen precio: el Boti no los cotiza y le pasa la charla a ${D.derivarA || 'una persona'}.` : 'Todos tienen precio.'} Del stock, el Boti sólo dice si hay o no: la cantidad la confirman ustedes.`)),
      el('a', { class: 'btn-chico', href: D.url, target: '_blank', rel: 'noopener' }, 'Abrir la planilla'));
    const buscador = el('input', { type: 'search', class: 'pr-busca', placeholder: 'Buscar por nombre, medida, rubro o código', 'aria-label': 'Buscar producto', value: busca,
      oninput: (e) => { busca = e.target.value; cuantos = POR_PAGINA; pintarLista(); } });
    cuentaFiltros = el('div', { class: 'filtros pr-filtros', role: 'group', 'aria-label': 'Qué productos ver' });
    lista = el('div', { class: 'pr-lista' });
    barra = el('div', { class: 'pr-barra', hidden: true, role: 'region', 'aria-label': 'Cambios sin guardar' });
    raiz.append(el('div', { class: 'tarjeta pr-caja' }, cab, !puedeCambiar() ? el('p', { class: 'aviso' }, 'Podés ver la lista. Los precios y el stock los cambian el dueño o el encargado.') : null, buscador, cuentaFiltros, lista), barra);
    pintarLista();
  }
  function pintarFiltros() {
    vaciar(cuentaFiltros);
    for (const [k, t, f] of FILTROS) {
      const n = k === 'todos' ? D.productos.length : D.productos.filter(f).length;
      cuentaFiltros.append(el('button', { type: 'button', class: 'filtro', 'aria-pressed': k === filtro ? 'true' : 'false', onclick: () => { filtro = k; cuantos = POR_PAGINA; pintarLista(); } }, t, ' ', el('span', { class: 'pr-n' }, n.toLocaleString('es-AR'))));
    }
  }
  function visibles() {
    const f = FILTROS.find((x) => x[0] === filtro)[2];
    const qs = sinTilde(busca).split(/\s+/).filter(Boolean);
    return D.productos.filter((p) => f(p) && qs.every((q) => sinTilde(`${p.descripcion} ${p.rubro} ${p.marca} ${p.codigo}`).includes(q)));
  }
  function pintarLista() {
    pintarFiltros(); vaciar(lista);
    const vs = visibles();
    if (!vs.length) { lista.append(el('p', { class: 'chica pr-vacio' }, busca ? `Ningún producto coincide con «${busca}». Probá con otra palabra o una medida.` : 'No hay productos en este grupo.')); pintarBarra(); return; }
    lista.append(el('div', { class: 'pr-fila pr-titulos', 'aria-hidden': 'true' }, el('span', null, 'Producto'), el('span', null, 'Precio final con IVA'), el('span', null, 'Stock'), el('span', null, 'Qué contesta el Boti')));
    for (const p of vs.slice(0, cuantos)) lista.append(fila(p));
    if (vs.length > cuantos) lista.append(el('button', { type: 'button', class: 'btn-chico pr-mas', onclick: () => { cuantos += POR_PAGINA * 2; pintarLista(); } }, `Ver ${Math.min(POR_PAGINA * 2, vs.length - cuantos)} más (quedan ${vs.length - cuantos})`));
    pintarBarra();
  }
  function fila(p) {
    const dice = el('span', { class: 'pr-boti' });
    const ponerDice = () => { const q = queDice(p); dice.className = 'pr-boti ' + q.tono; dice.textContent = q.texto; };
    const f = el('div', { class: 'pr-fila', 'data-codigo': p.codigo });
    const campo = (nombre, etiqueta, ayuda) => {
      const k = `${p.codigo}|${nombre}`;
      const deshabilitado = !puedeCambiar() || (nombre === 'precio' ? !p.enPrecios : !p.enStock);
      const inp = el('input', { inputmode: nombre === 'precio' ? 'decimal' : 'numeric', autocomplete: 'off', class: 'pr-in' + (cambios.has(k) ? ' cambiado' : ''), 'aria-label': `${etiqueta} de ${p.descripcion}`, placeholder: nombre === 'precio' ? 'Sin precio' : '—', value: enCampo(valorDe(p, nombre)), disabled: deshabilitado,
        onchange: (e) => {
          const v = e.target.value.trim(); const n = aNumero(v);
          if (v && (Number.isNaN(n) || n < 0 || (nombre === 'stock' && !Number.isInteger(n)))) { P().tostada(nombre === 'precio' ? 'El precio va en números, por ejemplo 12.500 o 1207,50.' : 'El stock va en números enteros.', true); e.target.value = enCampo(valorDe(p, nombre)); return; }
          const igual = (v === '' && (p[nombre] === null || p[nombre] === '')) || (v !== '' && n === p[nombre]);
          if (igual) cambios.delete(k); else cambios.set(k, { codigo: p.codigo, campo: nombre, valor: v, antes: p[nombre] === null ? '' : p[nombre] });
          inp.classList.toggle('cambiado', cambios.has(k)); f.classList.toggle('con-cambios', [...cambios.keys()].some((x) => x.startsWith(p.codigo + '|')));
          ponerDice(); pintarBarra(); pintarFiltros();
        } });
      return el('label', { class: 'pr-campo' }, el('span', { class: 'pr-etq' }, etiqueta), inp, ayuda);
    };
    const marca = p.revisar && !cambios.has(`${p.codigo}|stock`) ? el('small', { class: 'pr-revisar' }, `Revisar: ${p.revisar}`) : null;
    f.append(
      el('div', { class: 'pr-prod' }, el('b', null, p.descripcion || '(sin nombre)'), el('small', null, [`Código ${p.codigo}`, p.rubro, p.marca].filter(Boolean).join(', '))),
      campo('precio', 'Precio', null), campo('stock', 'Stock', marca), dice);
    if ([...cambios.keys()].some((x) => x.startsWith(p.codigo + '|'))) f.classList.add('con-cambios');
    ponerDice();
    return f;
  }
  let guardando = false;
  function pintarBarra() {
    if (!barra) return;
    vaciar(barra); barra.hidden = !cambios.size;
    if (!cambios.size) return;
    const n = cambios.size;
    barra.append(el('span', null, `${n} ${n === 1 ? 'cambio sin guardar' : 'cambios sin guardar'}`),
      el('div', { class: 'fila-btns' },
        el('button', { type: 'button', class: 'btn-chico', disabled: guardando, onclick: () => { cambios.clear(); pintarLista(); } }, 'Descartar'),
        el('button', { type: 'button', class: 'btn', disabled: guardando, onclick: guardar }, guardando ? 'Guardando…' : 'Guardar en la planilla')));
  }
  async function guardar() {
    if (!cambios.size || guardando) return;
    guardando = true; pintarBarra();
    try {
      const r = await P().api('/api/panel/lista/guardar', { cambios: [...cambios.values()] });
      cambios.clear();
      if (r.productos) D.productos = r.productos;
      // Lo que no entró (alguien lo cambió en la planilla, un número mal escrito) vuelve como cambio para revisar.
      const malos = r.rechazados || [];
      if (malos.length) {
        P().tostada(`Se guardaron ${r.guardados}. ${malos.length === 1 ? 'Un dato no se guardó' : `${malos.length} datos no se guardaron`}: ${malos[0].motivo}`, true);
      } else P().tostada(`Guardado en la planilla. El Boti ya contesta con ${r.guardados === 1 ? 'este cambio' : 'estos cambios'}.`);
      guardando = false; pintarLista();
      for (const m of malos) { const n = lista.querySelector(`[data-codigo="${CSS.escape(m.codigo)}"]`); if (n) { n.classList.add('rechazada'); n.append(el('p', { class: 'pr-motivo', role: 'alert' }, m.motivo + (m.ahora !== undefined && m.ahora !== '' ? ` Ahora dice: ${m.ahora}.` : ''))); } }
    } catch (e) { guardando = false; pintarBarra(); P().tostada(e.message, true); }
  }

  // No perder cambios al cerrar la pestaña del navegador.
  window.addEventListener('beforeunload', (e) => { if (cambios.size) { e.preventDefault(); e.returnValue = ''; } });
  const espera = setInterval(() => { if (P() && P().cliente()) { clearInterval(espera); cargar(); } }, 400);
  window.addEventListener('panel-seccion', (e) => {
    const otro = deCliente !== (P() && P().cliente());
    if (otro) { cambios.clear(); cargar(); return; }
    if (e.detail === 'precios' && !cambios.size) cargar(); // relee la planilla al entrar
  });
  window.addEventListener('panel-negocio', () => { if (deCliente !== (P() && P().cliente())) { cambios.clear(); cargar(); } }); // cambió el negocio elegido (3/12/2026)
})();
