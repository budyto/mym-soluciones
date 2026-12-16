// Central de urgencias · Cerrajería Puán
// Regla de la casa: toda tarjeta, solapa o línea que resume algo se toca y muestra el detalle de lo que resume.
'use strict';
let S = null;                 // datos del servidor
const UI = { tab: 'inicio', filtroU: 'abiertas', buscar: '', periodo: 'mes', dim: 'canal' };
let ACC = [];                 // acciones de los elementos tocables del render actual
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plata = (n) => (n < 0 ? '−$ ' : '$ ') + Math.round(Math.abs(n || 0)).toLocaleString('es-AR');
const pct = (a, b) => (b ? (a / b * 100).toFixed(1).replace('.', ',') + '%' : '—');
const on = (fn) => { ACC.push(fn); return ' data-a="' + (ACC.length - 1) + '" '; };
const hora = (iso) => iso ? new Date(iso).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const minutos = (a, b) => (a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 6e4) : null);
const hace = (iso) => { const m = Math.round((Date.now() - Date.parse(iso)) / 6e4); return m < 60 ? 'hace ' + m + ' min' : m < 1440 ? 'hace ' + Math.round(m / 60) + ' h' : 'hace ' + Math.round(m / 1440) + ' d'; };
const ESTADOS = { cola: 'En cola', ofrecida: 'Ofrecida', asignada: 'Asignada', en_camino: 'En camino', en_lugar: 'En el lugar', presupuestada: 'Presupuestada', cerrada: 'Cerrada', cancelada: 'Cancelada' };
const METODOS = { efectivo: 'Efectivo', transferencia: 'Transferencia', mercadopago: 'Mercado Pago', tarjeta: 'Tarjeta' };
const est = (e) => '<span class="est e-' + e + '">' + ESTADOS[e] + '</span>';
const tecN = (id) => (S.tecnicos.find((t) => t.id === id) || {}).nombre || '—';
const tipoN = (id) => (S.config.tipos.find((t) => t.id === id) || {}).nombre || id;
const ABIERTOS = ['cola', 'ofrecida', 'asignada', 'en_camino', 'en_lugar', 'presupuestada'];

// ---------- Servidor ----------
const API = (window.PUAN && PUAN.api) || '', BASE = (window.PUAN && PUAN.base) || '';
const SES = () => localStorage.getItem('puan_sesion') || '';
async function api(ruta, cuerpo) {
  const h = SES() ? { Authorization: 'Bearer ' + SES() } : {};
  const r = await fetch(API + ruta, cuerpo ? { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: JSON.stringify(cuerpo) } : { headers: h });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && !ruta.includes('login')) { S = null; localStorage.removeItem('puan_sesion'); login(); throw new Error('sesión'); }
  if (!r.ok) { toast(d.error || 'No se pudo'); throw new Error(d.error); }
  return d;
}
async function refrescar() { S = await api('/api/estado'); render(); }
async function hacer(ruta, cuerpo, msg) { S = await api(ruta, cuerpo); if (msg) toast(msg); render(); }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

function login() {
  $('#app').innerHTML = '<div class="login"><form id="fl"><h2>Central de urgencias</h2><div class="muted">Cerrajería Puán</div><label>Clave<input type="password" id="clave" autocomplete="current-password" required></label><button class="btn">Entrar</button></form></div>';
  $('#fl').onsubmit = async (e) => { e.preventDefault(); try { const d = await api('/api/login', { clave: $('#clave').value }); if (d.sesion) localStorage.setItem('puan_sesion', d.sesion); refrescar(); } catch (_) {} };
}

// ---------- Rangos y cuentas ----------
function rango(p) {
  const n = new Date(), d0 = (d) => { d.setHours(0, 0, 0, 0); return d; };
  if (p === 'hoy') return [d0(new Date()), n, 'Hoy'];
  if (p === '7d') return [d0(new Date(Date.now() - 6 * 864e5)), n, 'Últimos 7 días'];
  if (p === 'mes') return [new Date(n.getFullYear(), n.getMonth(), 1), n, 'Este mes'];
  if (p === 'mesant') return [new Date(n.getFullYear(), n.getMonth() - 1, 1), new Date(n.getFullYear(), n.getMonth(), 1) - 1, 'Mes anterior'];
  if (p === '90d') return [d0(new Date(Date.now() - 89 * 864e5)), n, 'Últimos 90 días'];
  return [new Date(2000, 0, 1), n, 'Todo'];
}
const enRango = (iso, [a, b]) => { const t = Date.parse(iso); return t >= +a && t <= +b; };
const cerradas = (r) => S.urgencias.filter((u) => u.estado === 'cerrada' && enRango(u.cerrada_en, r));
const entradas = (r) => S.urgencias.filter((u) => enRango(u.creada, r));
const gastos = (r, tipo) => S.gastos.filter((g) => g.tipo === tipo && enRango(g.fecha + 'T12:00:00', r));
const suma = (xs, f) => xs.reduce((s, x) => s + (f(x) || 0), 0);
const cierre = (us) => pct(us.filter((u) => u.estado === 'cerrada').length, us.length);   // sobre las mismas consultas
function pyl(r) {
  const us = cerradas(r), c = (k) => suma(us, (u) => u.cuentas[k]);
  const o = { us, ventas: c('precio'), impuestos: c('impuestos'), comisiones: c('comision'), material: c('material'), tecnicos: c('parte_tecnico'), empresa: c('empresa'), pub: suma(gastos(r, 'publicidad'), (g) => g.monto), estr: suma(gastos(r, 'estructura'), (g) => g.monto) };
  o.neto = o.ventas - o.impuestos - o.comisiones - o.material;
  o.resultado = o.empresa - o.pub - o.estr;
  return o;
}
function porDim(r, dim) {
  const key = { canal: (u) => u.canal, zona: (u) => u.zona, tecnico: (u) => tecN(u.tecnico), tipo: (u) => tipoN(u.tipo), metodo: (u) => METODOS[u.metodo] }[dim];
  const grupos = {};
  entradas(r).forEach((u) => { if (dim === 'tecnico' || dim === 'metodo') return; const k = key(u); const g = (grupos[k] = grupos[k] || { k, entradas: 0, ent: [], us: [] }); g.entradas++; g.ent.push(u); });
  cerradas(r).forEach((u) => { const k = key(u); (grupos[k] = grupos[k] || { k, entradas: 0, ent: [], us: [] }).us.push(u); });
  const pub = gastos(r, 'publicidad');
  return Object.values(grupos).map((g) => {
    const ventas = suma(g.us, (u) => u.cuentas.precio), margen = suma(g.us, (u) => u.cuentas.empresa);
    const p = dim === 'canal' ? suma(pub.filter((x) => x.canal === g.k), (x) => x.monto) : 0;
    return { k: g.k, us: g.us, entradas: g.entradas, cierre: cierre(g.ent), trabajos: g.us.length, ventas, margen, pub: p, resultado: margen - p, ticket: g.us.length ? ventas / g.us.length : 0 };
  }).sort((a, b) => b.ventas - a.ventas);
}
function alertas() {
  const a = [], now = Date.now();
  S.urgencias.forEach((u) => {
    const min = (now - Date.parse(u.creada)) / 6e4;
    if (u.revisar_zona && ABIERTOS.includes(u.estado)) a.push({ g: 3, u, t: 'Entró por el Boti y no se reconoció la zona: elegila para despacharla' });
    if (u.estado === 'cola' && min > 10) a.push({ g: 3, u, t: 'En cola hace ' + Math.round(min) + ' min' + (u.sin_tecnico ? ': no hay técnicos libres en ' + u.zona : '') });
    if (['asignada', 'en_camino', 'en_lugar', 'presupuestada'].includes(u.estado) && min > 180) a.push({ g: 2, u, t: 'Abierta hace más de 3 horas sin cerrar (' + tecN(u.tecnico) + ')' });
    if (u.estado === 'presupuestada' && u.fuera_de_rango && !u.precio_aprobado) a.push({ g: 3, u, t: 'Presupuesto fuera de la lista: falta tu OK' });
    if (u.estado === 'cerrada' && u.cuentas && u.cuentas.efectivo_en_mano && !u.liquidacion && now - Date.parse(u.cerrada_en) > 7 * 864e5) a.push({ g: 2, u, t: 'Efectivo sin rendir hace más de 7 días (' + tecN(u.tecnico) + ', ' + plata(u.cuentas.efectivo_en_mano) + ')' });
    if (u.estado === 'cerrada' && !u.titularidad) a.push({ g: 2, u, t: 'Cerrada sin verificar titularidad' });
  });
  S.tecnicos.filter((t) => t.activo && (t.rechazos || 0) + (t.vencidas || 0) >= 5).forEach((t) => a.push({ g: 1, t: t.nombre + ': ' + ((t.rechazos || 0) + (t.vencidas || 0)) + ' urgencias rechazadas o sin contestar', tec: t }));
  const r = rango('mes'); porDim(r, 'canal').filter((c) => c.pub > 0 && c.resultado < 0).forEach((c) => a.push({ g: 1, t: c.k + ' gastó ' + plata(c.pub) + ' en publicidad este mes y dejó ' + plata(c.margen) + ': pierde plata', canal: c.k }));
  S.config.zonas.forEach((z) => { if (!S.tecnicos.some((t) => t.activo && t.zona === z)) a.push({ g: 1, t: 'Zona sin técnicos: ' + z }); });
  return a.sort((x, y) => y.g - x.g);
}

// ---------- Piezas ----------
function card(l, v, s, fn, color) { return '<button class="card"' + on(fn) + (color ? ' style="border-top-color:' + color + '"' : '') + '><div class="l">' + esc(l) + '</div><div class="v">' + v + '</div>' + (s ? '<div class="s">' + s + '</div>' : '') + '<div class="ir">Ver detalle ›</div></button>'; }
function tablaUrg(us, cols) {
  if (!us.length) return '<div class="muted">No hay nada acá.</div>';
  cols = cols || ['id', 'estado', 'tipo', 'zona', 'canal', 'tecnico', 'precio', 'cuando'];
  const H = { id: 'N°', estado: 'Estado', tipo: 'Trabajo', zona: 'Zona', canal: 'Canal', tecnico: 'Técnico', precio: 'Cobrado', cuando: 'Entró', cliente: 'Cliente', parte: 'Parte técnico', empresa: 'Empresa', metodo: 'Pago' };
  const V = { id: (u) => '<b>' + u.id + '</b>', estado: (u) => est(u.estado), tipo: (u) => esc(tipoN(u.tipo)), zona: (u) => esc(u.zona), canal: (u) => esc(u.canal), tecnico: (u) => esc(tecN(u.tecnico || u.ofrecida_a)), precio: (u) => u.precio ? plata(u.precio) : '', cuando: (u) => hora(u.creada), cliente: (u) => esc(u.cliente.nombre), parte: (u) => u.cuentas ? plata(u.cuentas.parte_tecnico) : '', empresa: (u) => u.cuentas ? plata(u.cuentas.empresa) : '', metodo: (u) => esc(METODOS[u.metodo] || '') };
  const num = ['precio', 'parte', 'empresa'];
  return '<div class="scroll"><table><thead><tr>' + cols.map((c) => '<th' + (num.includes(c) ? ' class="num"' : '') + '>' + H[c] + '</th>').join('') + '</tr></thead><tbody>' +
    us.map((u) => '<tr class="click"' + on(() => verUrg(u.id)) + '>' + cols.map((c) => '<td' + (num.includes(c) ? ' class="num"' : '') + '>' + V[c](u) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
function modal(titulo, html, despues) {
  cerrarModal();
  const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal';
  m.innerHTML = '<div class="in" role="dialog" aria-label="' + esc(titulo) + '"><div class="fila entre"><h2>' + esc(titulo) + '</h2><button class="x" aria-label="Cerrar" id="mx">×</button></div>' + html + '</div>';
  m.addEventListener('click', (e) => { if (e.target === m) cerrarModal(); });
  document.body.appendChild(m); $('#mx').onclick = cerrarModal;
  if (despues) despues(m);
}
function cerrarModal() { const m = $('#modal'); if (m) m.remove(); }
function listaModal(titulo, us, cols, pie) { modal(titulo, '<div class="muted">' + us.length + ' urgencias' + (pie ? ' · ' + pie : '') + '</div>' + tablaUrg(us, cols)); }

// ---------- Solapas ----------
const TABS = [['inicio', 'Inicio'], ['urgencias', 'Urgencias'], ['tecnicos', 'Técnicos'], ['canales', 'Canales'], ['resultados', 'Estado de resultados'], ['crecimiento', 'Crecimiento'], ['liquidaciones', 'Liquidaciones'], ['gastos', 'Gastos'], ['vigilante', 'Vigilante'], ['config', 'Configuración']];
function render() {
  if (!S) return;
  ACC = [];
  const al = alertas().filter((x) => x.g >= 2).length, cola = S.urgencias.filter((u) => ['cola', 'ofrecida'].includes(u.estado)).length;
  const badge = { urgencias: cola, vigilante: al };
  const nav = '<nav class="top"><span class="marca">Puán · Urgencias 24 h</span>' + TABS.map(([k, l]) => '<button class="tab' + (UI.tab === k ? ' on' : '') + '"' + on(() => ir(k)) + '>' + l + (badge[k] ? '<span class="n">' + badge[k] + '</span>' : '') + '</button>').join('') + '<button class="tab" style="margin-left:auto"' + on(async () => { await api('/api/logout', {}).catch(() => {}); localStorage.removeItem('puan_sesion'); login(); }) + '>Salir</button></nav>';
  const cuerpo = { inicio, urgencias, tecnicos, canales, resultados, crecimiento, liquidaciones, gastosTab, vigilante, config }[UI.tab === 'gastos' ? 'gastosTab' : UI.tab]();
  const y = window.scrollY;
  $('#app').innerHTML = nav + '<div class="wrap">' + cuerpo + '</div>';
  window.scrollTo(0, y);
  if (UI.despues) { UI.despues(); UI.despues = null; }
}
function ir(tab, extra) { UI.tab = tab; Object.assign(UI, extra || {}); window.scrollTo(0, 0); render(); }

function inicio() {
  const hoy = rango('hoy'), mes = rango('mes'), P = pyl(mes), H = pyl(hoy);
  const espera = S.urgencias.filter((u) => ['cola', 'ofrecida'].includes(u.estado)), curso = S.urgencias.filter((u) => ['asignada', 'en_camino', 'en_lugar', 'presupuestada'].includes(u.estado));
  const libres = S.tecnicos.filter((t) => t.activo && t.disponible && !S.urgencias.some((u) => (u.tecnico === t.id && ['asignada', 'en_camino', 'en_lugar', 'presupuestada'].includes(u.estado)) || u.ofrecida_a === t.id));
  const efectivo = S.urgencias.filter((u) => u.estado === 'cerrada' && !u.liquidacion && u.cuentas.efectivo_en_mano);
  const al = alertas();
  const llegadas = cerradas(mes).map((u) => minutos(u.creada, u.llego_en)).filter((x) => x != null);
  return '<div class="fila entre"><h1>Hoy</h1><button class="btn"' + on(nuevaUrg) + '>+ Nueva urgencia</button></div>' +
    '<div class="cards">' +
    card('Esperando técnico', espera.length, 'En cola u ofrecidas ahora', () => ir('urgencias', { filtroU: 'espera' }), '#a24a00') +
    card('En curso', curso.length, 'Asignadas, en camino o trabajando', () => ir('urgencias', { filtroU: 'curso' }), '#1d4ed8') +
    card('Técnicos libres', libres.length + ' de ' + S.tecnicos.filter((t) => t.activo).length, 'Disponibles y sin trabajo', () => ir('tecnicos')) +
    card('Cerradas hoy', H.us.length, 'Cobrado hoy: ' + plata(H.ventas), () => listaModal('Cerradas hoy', H.us, ['id', 'tipo', 'tecnico', 'metodo', 'precio', 'parte', 'empresa'])) +
    card('Ventas del mes', plata(P.ventas), P.us.length + ' trabajos · ticket ' + plata(P.us.length ? P.ventas / P.us.length : 0), () => ir('resultados', { periodo: 'mes' }), '#c9a227') +
    card('Resultado del mes', '<span class="' + (P.resultado >= 0 ? 'pos' : 'neg') + '">' + plata(P.resultado) + '</span>', pct(P.resultado, P.ventas) + ' de las ventas, después de todo', () => ir('resultados', { periodo: 'mes' }), '#c9a227') +
    card('Efectivo en la calle', plata(suma(efectivo, (u) => u.cuentas.efectivo_en_mano)), 'Cobrado por técnicos, sin liquidar', () => ir('liquidaciones')) +
    card('Llegada promedio', llegadas.length ? Math.round(suma(llegadas, (x) => x) / llegadas.length) + ' min' : '—', 'Del mensaje a la puerta, este mes', () => listaModal('Tiempos de llegada del mes', cerradas(mes), ['id', 'tipo', 'zona', 'tecnico', 'cuando'])) +
    card('Alertas del Vigilante', al.length, al.filter((x) => x.g >= 2).length + ' urgentes', () => ir('vigilante'), al.length ? '#b42318' : null) +
    '</div><div class="caja"><div class="fila entre"><h2>Urgencias abiertas</h2><button class="btn b"' + on(() => ir('urgencias', { filtroU: 'abiertas' })) + '>Ver todas</button></div>' + tablaUrg(S.urgencias.filter((u) => ABIERTOS.includes(u.estado)).reverse(), ['id', 'estado', 'tipo', 'zona', 'canal', 'tecnico', 'cuando']) + '</div>';
}

function urgencias() {
  const F = { abiertas: ['Abiertas', (u) => ABIERTOS.includes(u.estado)], espera: ['Esperando técnico', (u) => ['cola', 'ofrecida'].includes(u.estado)], curso: ['En curso', (u) => ['asignada', 'en_camino', 'en_lugar', 'presupuestada'].includes(u.estado)], cerrada: ['Cerradas', (u) => u.estado === 'cerrada'], cancelada: ['Canceladas', (u) => u.estado === 'cancelada'], todas: ['Todas', () => true] };
  const q = UI.buscar.toLowerCase();
  const us = S.urgencias.filter(F[UI.filtroU][1]).filter((u) => !q || JSON.stringify([u.id, u.cliente, u.direccion, u.zona, tecN(u.tecnico), u.canal]).toLowerCase().includes(q)).reverse();
  return '<div class="fila entre"><h1>Urgencias</h1><button class="btn"' + on(nuevaUrg) + '>+ Nueva urgencia</button></div>' +
    '<div class="fila">' + Object.entries(F).map(([k, [l, f]]) => '<button class="chip' + (UI.filtroU === k ? ' on' : '') + '"' + on(() => ir('urgencias', { filtroU: k })) + '>' + l + ' (' + S.urgencias.filter(f).length + ')</button>').join('') +
    '<input id="buscar" placeholder="Buscar cliente, dirección, técnico…" style="max-width:280px" value="' + esc(UI.buscar) + '"></div>' +
    '<div class="caja">' + tablaUrg(us.slice(0, 300), ['id', 'estado', 'tipo', 'cliente', 'zona', 'canal', 'tecnico', 'precio', 'cuando']) + '</div>';
}
document.addEventListener('input', (e) => { if (e.target.id === 'buscar') { UI.buscar = e.target.value; const pos = e.target.selectionStart; render(); const b = $('#buscar'); b.focus(); b.setSelectionRange(pos, pos); } });

function nuevaUrg() {
  const c = S.config, opt = (xs, f) => xs.map((x) => '<option value="' + esc(f ? f(x)[0] : x) + '">' + esc(f ? f(x)[1] : x) + '</option>').join('');
  modal('Nueva urgencia', '<form id="fn" class="grid2"><label>Nombre del cliente<input name="nombre" required></label><label>Teléfono<input name="telefono" inputmode="tel"></label><label>Dirección<input name="direccion" required></label><label>Zona<select name="zona">' + opt(c.zonas) + '</select></label><label>Trabajo<select name="tipo">' + opt(c.tipos, (t) => [t.id, t.nombre]) + '</select></label><label>Entró por<select name="canal">' + opt(c.canales) + '</select></label><label style="grid-column:1/-1">Qué pasó<textarea name="detalle" rows="2"></textarea></label><div class="fila"><button class="btn">Cargar y despachar</button><span class="muted">' + (c.despacho_auto ? (c.cualquier_zona ? 'Se ofrece sola al técnico libre de la zona o, si no hay, a cualquiera.' : 'Se ofrece sola al técnico libre de la zona.') : 'Despacho automático apagado: asignala vos.') + '</span></div></form>', (m) => {
    m.querySelector('#fn').onsubmit = async (e) => { e.preventDefault(); await hacer('/api/urgencias', Object.fromEntries(new FormData(e.target)), 'Urgencia cargada'); cerrarModal(); };
  });
}

function verUrg(id) {
  const u = S.urgencias.find((x) => x.id === id); if (!u) return;
  const c = u.cuentas, tecs = S.tecnicos.filter((t) => t.activo);
  const segLink = location.origin + BASE + '/s/' + u.id + '/' + u.clave_seg;
  const acc = (a, extra, msg) => hacer('/api/urgencias/' + u.id, Object.assign({ accion: a }, extra || {}), msg).then(() => verUrg(id));
  let h = '<div class="fila">' + est(u.estado) + '<b>' + esc(tipoN(u.tipo)) + '</b><span class="muted">' + esc(u.zona) + ' · entró por ' + esc(u.canal) + ' · ' + hora(u.creada) + '</span></div>' +
    '<div class="grid2"><div><div class="muted">Cliente</div>' + esc(u.cliente.nombre) + ' ' + esc(u.cliente.telefono) + '</div><div><div class="muted">Dirección</div>' + esc(u.direccion) + '</div><div><div class="muted">Qué pasó</div>' + esc(u.detalle) + '</div><div><div class="muted">Técnico</div>' + esc(tecN(u.tecnico || u.ofrecida_a)) + (u.llega_aprox && u.estado === 'en_camino' ? ' · llega ' + hora(u.llega_aprox).slice(-5) + ' (' + u.eta_min + ' min)' : '') + (u.estado === 'ofrecida' ? ' (esperando que acepte)' : '') + '</div>' +
    '<div><div class="muted">Titularidad</div>' + (u.titularidad ? 'Verificada' : 'Sin verificar') + '</div><div><div class="muted">Presupuesto</div>' + (u.presupuesto ? plata(u.presupuesto) + (u.fuera_de_rango ? ' · <b class="neg">fuera de la lista</b>' : '') : '—') + '</div></div>';
  if (c) h += '<div class="caja" style="background:#fafafa"><b>La plata de este trabajo</b><div class="grid2">' + [['Cobrado (' + (METODOS[u.metodo] || '') + ')', c.precio], ['Impuestos', -c.impuestos], ['Comisión de cobro', -c.comision], ['Material', -c.material], ['Técnico (' + c.pct + '% del neto)', c.parte_tecnico], ['Empresa', c.empresa]].map(([l, v]) => '<div><div class="muted">' + l + '</div><b>' + plata(v) + '</b></div>').join('') + '</div><div class="muted">' + (c.efectivo_en_mano ? 'El técnico tiene ' + plata(c.efectivo_en_mano) + ' en efectivo: se descuenta en su liquidación.' : 'Lo cobró la empresa: al técnico se le paga su parte en la liquidación.') + (u.liquidacion ? ' Ya está liquidado.' : '') + '</div></div>';
  if (ABIERTOS.includes(u.estado) && u.revisar_zona) h += '<div class="caja" style="border-color:#c9a227"><b>¿De qué zona es?</b><div class="muted">El Boti no reconoció la zona en la dirección. Elegila y se ofrece sola al técnico libre de esa zona.</div><div class="fila"><select id="selZ" style="max-width:220px">' + S.config.zonas.map((z) => '<option>' + esc(z) + '</option>').join('') + '</select><button class="btn" id="bZ">Guardar zona y despachar</button></div></div>';
  if (ABIERTOS.includes(u.estado)) {
    h += '<div class="caja"><b>Asignar o reasignar</b><div class="fila"><select id="selT" style="max-width:280px">' + tecs.map((t) => '<option value="' + t.id + '"' + (t.zona === u.zona ? '' : '') + '>' + esc(t.nombre) + ' · ' + esc(t.zona) + (t.disponible ? '' : ' (no disponible)') + '</option>').join('') + '</select><button class="btn n" id="bA">Asignar</button><button class="btn b" id="bR">Ofrecer automático</button>' + (u.fuera_de_rango && !u.precio_aprobado ? '<button class="btn" id="bOK">Aprobar precio</button>' : '') + '</div></div>' +
      '<div class="caja"><b>Cerrar el trabajo</b><form id="fc" class="grid2"><label>Precio cobrado<input name="precio" inputmode="numeric" value="' + (u.presupuesto || '') + '" required></label><label>Material<input name="material" inputmode="numeric" value="0"></label><label>Cómo pagó<select name="metodo">' + Object.entries(METODOS).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('') + '</select></label><label style="flex-direction:row;align-items:center;gap:8px;min-height:44px"><input type="checkbox" name="material_tecnico" style="width:20px"> El material lo compró el técnico</label><div class="fila"><button class="btn">Cerrar y cobrar</button></div></form></div>' +
      '<div class="fila"><button class="btn r" id="bC">Cancelar urgencia</button></div>';
  }
  h += '<div class="caja"><b>Seguimiento para el cliente</b><code>' + esc(segLink) + '</code><div class="muted">' + (u.contacto_boti ? 'El Boti se lo manda por WhatsApp cuando el técnico acepta, con los minutos que dijo.' : 'Entró sin Boti: mandáselo vos.') + ' Ve quién va y en qué está, y después califica al técnico.</div></div>';
  if (u.fotos.length) h += '<div class="caja"><b>Fotos</b><div class="fila">' + u.fotos.map((f) => '<a href="' + API + '/fotos/' + esc(f.archivo) + '?k=' + encodeURIComponent(SES()) + '" target="_blank"><img src="' + API + '/fotos/' + esc(f.archivo) + '?k=' + encodeURIComponent(SES()) + '" alt="' + esc(f.que) + '" style="height:110px;border-radius:8px"></a>').join('') + '</div></div>';
  h += '<div class="caja"><b>Historial</b><form id="fnota" class="fila"><input name="texto" placeholder="Agregar una nota" style="flex:1"><button class="btn b">Anotar</button></form>' + (u.historial || []).slice().reverse().map((x) => '<div class="muted">' + hora(x.t) + ' · <b>' + esc(x.quien) + '</b>: ' + esc(x.texto) + '</div>').join('') + '</div>';
  modal(u.id + ' · ' + tipoN(u.tipo), h, (m) => {
    const q = (s) => m.querySelector(s);
    if (q('#bA')) q('#bA').onclick = () => acc('asignar', { tecnico: q('#selT').value }, 'Asignada');
    if (q('#bZ')) q('#bZ').onclick = () => acc('zona', { zona: q('#selZ').value }, 'Zona guardada');
    if (q('#bR')) q('#bR').onclick = () => acc('redespachar', {}, 'Ofrecida al técnico libre de la zona');
    if (q('#bOK')) q('#bOK').onclick = () => acc('aprobar_precio', {}, 'Precio aprobado');
    if (q('#bC')) q('#bC').onclick = () => { const motivo = prompt('¿Por qué se cancela?'); if (motivo !== null) acc('cancelar', { motivo }, 'Cancelada'); };
    if (q('#fc')) q('#fc').onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.material_tecnico = !!d.material_tecnico; acc('cerrar', d, 'Trabajo cerrado'); };
    q('#fnota').onsubmit = (e) => { e.preventDefault(); const t = e.target.texto.value.trim(); if (t) acc('nota', { texto: t }); };
  });
}

function tecnicos() {
  const r = rango('mes');
  const filas = S.tecnicos.map((t) => {
    const us = cerradas(r).filter((u) => u.tecnico === t.id), abierta = S.urgencias.find((u) => (u.tecnico === t.id && ['asignada', 'en_camino', 'en_lugar', 'presupuestada'].includes(u.estado)) || u.ofrecida_a === t.id);
    const estado = !t.activo ? 'De baja' : abierta ? 'En ' + abierta.id : t.disponible ? 'Libre' : 'No disponible';
    return '<tr class="click"' + on(() => verTec(t.id)) + '><td><b>' + esc(t.nombre) + '</b></td><td>' + esc(t.zona) + '</td><td>' + estado + '</td><td class="num">' + us.length + '</td><td class="num">' + plata(suma(us, (u) => u.cuentas.precio)) + '</td><td class="num">' + plata(suma(us, (u) => u.cuentas.parte_tecnico)) + '</td><td class="num">' + plata(suma(us, (u) => u.cuentas.empresa)) + '</td><td class="num">' + (t.cal_n ? (t.cal_sum / t.cal_n).toFixed(1).replace('.', ',') : '—') + '</td><td class="num">' + ((t.rechazos || 0) + (t.vencidas || 0)) + '</td></tr>';
  }).join('');
  return '<div class="fila entre"><h1>Técnicos</h1><button class="btn"' + on(() => verTec(null)) + '>+ Sumar técnico</button></div><div class="caja"><div class="muted">Este mes. Tocá un técnico para ver sus trabajos, editarlo o copiar su link.</div><div class="scroll"><table><thead><tr><th>Técnico</th><th>Zona</th><th>Ahora</th><th class="num">Trabajos</th><th class="num">Facturó</th><th class="num">Su parte</th><th class="num">Dejó a la empresa</th><th class="num">Calificación</th><th class="num">Rechazos</th></tr></thead><tbody>' + filas + '</tbody></table></div></div>';
}
function verTec(id) {
  const t = S.tecnicos.find((x) => x.id === id) || { nombre: '', telefono: '', zona: S.config.zonas[0], parte_pct: 0, activo: true, disponible: true };
  const link = t.token ? location.origin + BASE + '/t/' + t.token : '';
  const us = S.urgencias.filter((u) => u.tecnico === t.id && u.estado === 'cerrada').reverse();
  modal(id ? t.nombre : 'Sumar técnico', '<form id="ft" class="grid2"><label>Nombre<input name="nombre" value="' + esc(t.nombre) + '" required></label><label>Teléfono<input name="telefono" value="' + esc(t.telefono) + '"></label><label>Zona<select name="zona">' + S.config.zonas.map((z) => '<option' + (z === t.zona ? ' selected' : '') + '>' + esc(z) + '</option>').join('') + '</select></label><label>Su parte (% del neto; 0 = la general, ' + S.config.parte_tecnico_pct + '%)<input name="parte_pct" inputmode="numeric" value="' + (t.parte_pct || 0) + '"></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="activo" style="width:20px"' + (t.activo ? ' checked' : '') + '> Activo</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="disponible" style="width:20px"' + (t.disponible ? ' checked' : '') + '> Disponible ahora</label><div class="fila"><button class="btn">Guardar</button></div></form>' +
    (link ? '<div class="caja"><b>Su app (link personal)</b><code>' + esc(link) + '</code><div class="fila"><button class="btn b" id="cp">Copiar link</button><button class="btn r" id="nl">Cambiar link</button></div><div class="muted">Lo abre en el celular y lo guarda en la pantalla de inicio. Si lo pierde o se va, cambiás el link y el viejo deja de andar.</div></div><h3>Sus trabajos cerrados (' + us.length + ')</h3>' + tablaUrg(us.slice(0, 100), ['id', 'tipo', 'zona', 'metodo', 'precio', 'parte', 'empresa', 'cuando']) : ''), (m) => {
    m.querySelector('#ft').onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.activo = !!d.activo; d.disponible = !!d.disponible; d.id = id; await hacer('/api/tecnicos', d, 'Técnico guardado'); cerrarModal(); };
    if (link) { m.querySelector('#cp').onclick = () => { navigator.clipboard.writeText(link); toast('Link copiado'); }; m.querySelector('#nl').onclick = async () => { if (confirm('El link viejo deja de andar. ¿Seguro?')) { await hacer('/api/tecnicos', { id, nuevo_link: true }, 'Link nuevo'); verTec(id); } }; }
  });
}

function periodos() { return '<div class="fila">' + [['hoy', 'Hoy'], ['7d', '7 días'], ['mes', 'Este mes'], ['mesant', 'Mes anterior'], ['90d', '90 días'], ['todo', 'Todo']].map(([k, l]) => '<button class="chip' + (UI.periodo === k ? ' on' : '') + '"' + on(() => { UI.periodo = k; render(); }) + '>' + l + '</button>').join('') + '</div>'; }

function canales() {
  const r = rango(UI.periodo), filas = porDim(r, 'canal');
  const wa = S.config.whatsapp;
  const linkCanal = (cod) => wa ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Hola, necesito un cerrajero (ref ' + cod + ')') : '';
  return '<h1>Canales de venta</h1>' + periodos() +
    '<div class="caja"><h2>¿Qué canal trae plata y cuál la come?</h2><div class="scroll"><table><thead><tr><th>Canal</th><th class="num">Consultas</th><th class="num">Trabajos</th><th class="num">Cierre</th><th class="num">Ventas</th><th class="num">Ticket</th><th class="num">Margen empresa</th><th class="num">Publicidad</th><th class="num">Costo por trabajo</th><th class="num">Retorno</th><th class="num">Resultado</th></tr></thead><tbody>' +
    filas.map((f) => '<tr class="click"' + on(() => listaModal('Canal ' + f.k + ' · ' + rango(UI.periodo)[2], f.us, ['id', 'tipo', 'zona', 'tecnico', 'precio', 'empresa', 'cuando'], 'margen empresa ' + plata(f.margen) + ', publicidad ' + plata(f.pub))) + '><td><b>' + esc(f.k) + '</b></td><td class="num">' + f.entradas + '</td><td class="num">' + f.trabajos + '</td><td class="num">' + f.cierre + '</td><td class="num">' + plata(f.ventas) + '</td><td class="num">' + plata(f.ticket) + '</td><td class="num">' + plata(f.margen) + '</td><td class="num">' + plata(f.pub) + '</td><td class="num">' + (f.pub && f.trabajos ? plata(f.pub / f.trabajos) : '—') + '</td><td class="num">' + (f.pub ? (f.ventas / f.pub).toFixed(1).replace('.', ',') + 'x' : '—') + '</td><td class="num ' + (f.resultado >= 0 ? 'pos' : 'neg') + '"><b>' + plata(f.resultado) + '</b></td></tr>').join('') +
    '</tbody></table></div><div class="muted">Retorno = ventas ÷ publicidad. Resultado = lo que le queda a la empresa del canal menos lo que se gastó en él. La publicidad se carga en Gastos.</div></div>' +
    '<div class="caja"><h2>Conexión de cada canal</h2><div class="muted">Todos los canales entran al mismo WhatsApp del Boti. Cada uno lleva su código en el primer mensaje, así cada consulta queda marcada con su origen.</div>' +
    (wa ? '' : '<div class="aviso">Falta cargar el número de WhatsApp del Boti en Configuración para armar los links.</div>') +
    '<div class="scroll"><table><thead><tr><th>Canal</th><th>Código</th><th>Dónde va el link</th><th>Link de entrada</th></tr></thead><tbody>' +
    Object.entries(S.config.codigos).map(([cod, canal]) => { const l = linkCanal(cod); return '<tr><td><b>' + esc(canal) + '</b></td><td>' + cod + '</td><td>' + ({ Google: 'Perfil de Google (botón WhatsApp) y anuncios', Instagram: 'Bio, historias destacadas y anuncios', Facebook: 'Botón de la página y anuncios', Web: 'Botón de la web cerrajeria-puan.com', Llamada: 'Lo carga el Boti de llamadas', Recomendación: 'El link que le mandamos al cliente para recomendar' }[canal] || '') + '</td><td>' + (l ? '<button class="btn b"' + on(() => { navigator.clipboard.writeText(l); toast('Link de ' + canal + ' copiado'); }) + '>Copiar link</button>' : '—') + '</td></tr>'; }).join('') +
    '</tbody></table></div><div class="muted">Entrada del Boti: <code>POST ' + esc(API || location.origin) + '/api/boti/urgencias</code> con el token de Configuración. Manda nombre, teléfono, dirección, zona, tipo, detalle y el primer mensaje.</div></div>';
}

function resultados() {
  const r = rango(UI.periodo), P = pyl(r);
  const linea = (l, v, clase, fn) => '<div class="r' + (clase ? ' ' + clase : '') + '"' + on(fn) + '><span>' + l + '</span><span>' + plata(v) + ' <span class="muted">' + pct(Math.abs(v), P.ventas) + '</span></span></div>';
  const lista = (t, cols) => () => listaModal(t + ' · ' + r[2], P.us, cols);
  const gl = (tipo) => () => { const gs = gastos(r, tipo); modal((tipo === 'publicidad' ? 'Publicidad' : 'Estructura') + ' · ' + r[2], '<div class="scroll"><table><thead><tr><th>Fecha</th><th>Canal</th><th>Detalle</th><th class="num">Monto</th></tr></thead><tbody>' + gs.map((g) => '<tr><td>' + g.fecha + '</td><td>' + esc(g.canal) + '</td><td>' + esc(g.detalle) + '</td><td class="num">' + plata(g.monto) + '</td></tr>').join('') + '</tbody></table></div>'); };
  const D = porDim(r, UI.dim), max = Math.max(1, ...D.map((d) => Math.abs(d.margen)));
  const k = (l, v, s, fn) => card(l, v, s, fn);
  const ent = entradas(r).length;
  return '<h1>Estado de resultados</h1>' + periodos() +
    '<div class="cards">' + k('Trabajos', P.us.length, ent + ' consultas · ' + cierre(entradas(r)) + ' terminó en trabajo', lista('Trabajos', ['id', 'tipo', 'canal', 'tecnico', 'metodo', 'precio', 'empresa', 'cuando'])) +
    k('Ticket promedio', plata(P.us.length ? P.ventas / P.us.length : 0), 'Precio final cobrado', lista('Tickets', ['id', 'tipo', 'precio', 'cuando'])) +
    k('Margen por trabajo', plata(P.us.length ? P.empresa / P.us.length : 0), 'Lo que queda a la empresa, antes de gastos', lista('Margen por trabajo', ['id', 'tipo', 'precio', 'parte', 'empresa'])) +
    k('Costo de conseguir un trabajo', plata(P.us.length ? P.pub / P.us.length : 0), 'Publicidad ÷ trabajos', () => ir('canales')) +
    k('Punto de equilibrio', P.us.length && P.empresa ? Math.ceil((P.pub + P.estr) / (P.empresa / P.us.length)) + ' trabajos' : '—', 'Para cubrir publicidad y estructura', () => modal('Punto de equilibrio', '<p>Con un margen promedio de <b>' + plata(P.us.length ? P.empresa / P.us.length : 0) + '</b> por trabajo, para pagar <b>' + plata(P.pub + P.estr) + '</b> de publicidad y estructura hacen falta <b>' + (P.us.length && P.empresa ? Math.ceil((P.pub + P.estr) / (P.empresa / P.us.length)) : '—') + '</b> trabajos en el período. Se hicieron <b>' + P.us.length + '</b>.</p>')) + '</div>' +
    '<div class="fila" style="align-items:flex-start">' +
    '<div class="caja pyl" style="flex:1 1 380px"><h2>De la venta a la ganancia</h2><div class="muted">Tocá cualquier línea para ver de dónde sale.</div>' +
    linea('Ventas (cobrado a clientes)', P.ventas, 't', lista('Ventas', ['id', 'tipo', 'canal', 'metodo', 'precio', 'cuando'])) +
    linea('− Impuestos (' + S.config.impuestos_pct + '%)', -P.impuestos, '', lista('Impuestos', ['id', 'precio', 'cuando'])) +
    linea('− Comisiones de cobro', -P.comisiones, '', () => { const m = {}; P.us.forEach((u) => { m[u.metodo] = m[u.metodo] || [0, 0, 0]; m[u.metodo][0]++; m[u.metodo][1] += u.cuentas.precio; m[u.metodo][2] += u.cuentas.comision; }); modal('Comisiones por medio de pago · ' + r[2], '<table><thead><tr><th>Medio</th><th class="num">Cobros</th><th class="num">Cobrado</th><th class="num">Comisión %</th><th class="num">Comisión</th></tr></thead><tbody>' + Object.entries(m).map(([k, v]) => '<tr><td>' + METODOS[k] + '</td><td class="num">' + v[0] + '</td><td class="num">' + plata(v[1]) + '</td><td class="num">' + S.config.comision_pct[k] + '%</td><td class="num">' + plata(v[2]) + '</td></tr>').join('') + '</tbody></table>'); }) +
    linea('− Material', -P.material, '', lista('Material', ['id', 'tipo', 'precio', 'cuando'])) +
    linea('Ingreso neto', P.neto, 't', lista('Ingreso neto', ['id', 'precio', 'parte', 'empresa'])) +
    linea('− Pago a técnicos', -P.tecnicos, '', () => ir('tecnicos')) +
    linea('Margen de la empresa', P.empresa, 't', lista('Margen de la empresa', ['id', 'tecnico', 'precio', 'empresa'])) +
    linea('− Publicidad', -P.pub, '', gl('publicidad')) +
    linea('− Estructura (sistema, central, alquiler)', -P.estr, '', gl('estructura')) +
    linea('Resultado operativo', P.resultado, 'f', () => modal('Resultado operativo · ' + r[2], '<p>Ventas ' + plata(P.ventas) + ' − impuestos, comisiones y material ' + plata(P.impuestos + P.comisiones + P.material) + ' − técnicos ' + plata(P.tecnicos) + ' − publicidad ' + plata(P.pub) + ' − estructura ' + plata(P.estr) + ' = <b>' + plata(P.resultado) + '</b> (' + pct(P.resultado, P.ventas) + ' de las ventas).</p>')) +
    '</div>' +
    '<div class="caja" style="flex:2 1 560px"><div class="fila entre"><h2>¿Dónde se gana?</h2><div class="fila">' + [['canal', 'Canal'], ['zona', 'Zona'], ['tecnico', 'Técnico'], ['tipo', 'Trabajo'], ['metodo', 'Medio de pago']].map(([k, l]) => '<button class="chip' + (UI.dim === k ? ' on' : '') + '"' + on(() => { UI.dim = k; render(); }) + '>' + l + '</button>').join('') + '</div></div>' +
    '<div class="scroll"><table><thead><tr><th>' + { canal: 'Canal', zona: 'Zona', tecnico: 'Técnico', tipo: 'Trabajo', metodo: 'Medio' }[UI.dim] + '</th><th class="num">Trabajos</th><th class="num">Ventas</th><th class="num">Ticket</th><th class="num">Margen empresa</th>' + (UI.dim === 'canal' ? '<th class="num">Publicidad</th><th class="num">Resultado</th>' : '') + '<th></th></tr></thead><tbody>' +
    D.map((d) => '<tr class="click"' + on(() => listaModal(d.k + ' · ' + r[2], d.us, ['id', 'tipo', 'canal', 'tecnico', 'precio', 'parte', 'empresa'])) + '><td><b>' + esc(d.k) + '</b></td><td class="num">' + d.trabajos + '</td><td class="num">' + plata(d.ventas) + '</td><td class="num">' + plata(d.ticket) + '</td><td class="num">' + plata(d.margen) + '</td>' + (UI.dim === 'canal' ? '<td class="num">' + plata(d.pub) + '</td><td class="num ' + (d.resultado >= 0 ? 'pos' : 'neg') + '"><b>' + plata(d.resultado) + '</b></td>' : '') + '<td style="width:120px"><div class="barra" style="width:' + Math.max(2, Math.abs(d.margen) / max * 110) + 'px"></div></td></tr>').join('') +
    '</tbody></table></div></div></div>';
}

function crecimiento() {
  const n = new Date(), meses = [];
  for (let i = 5; i >= 0; i--) { const a = new Date(n.getFullYear(), n.getMonth() - i, 1), b = new Date(n.getFullYear(), n.getMonth() - i + 1, 1) - 1; const P = pyl([a, new Date(b), '']); P.entradas = entradas([a, new Date(b)]).length; P.nombre = a.toLocaleString('es-AR', { month: 'long', year: 'numeric' }); P.r = [a, new Date(b)]; meses.push(P); }
  const act = meses[5], ant = meses[4];
  const vs = (a, b) => b ? ((a - b) / Math.abs(b) * 100) : null;
  const flecha = (v) => v == null ? '' : '<span class="' + (v >= 0 ? 'pos' : 'neg') + '">' + (v >= 0 ? '▲ ' : '▼ ') + Math.abs(v).toFixed(0) + '% vs mes anterior</span>';
  const maxV = Math.max(1, ...meses.map((m) => m.ventas));
  // Proyección del mes: ritmo diario × días del mes
  const dia = n.getDate(), dm = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(), proy = act.ventas / dia * dm;
  return '<h1>Crecimiento</h1><div class="cards">' +
    card('Ventas del mes', plata(act.ventas), flecha(vs(act.ventas, ant.ventas)), () => listaModal('Ventas de ' + act.nombre, act.us, ['id', 'tipo', 'canal', 'precio', 'cuando'])) +
    card('Proyección a fin de mes', plata(proy), 'A este ritmo (' + dia + ' de ' + dm + ' días)', () => modal('Proyección', '<p>Van ' + plata(act.ventas) + ' en ' + dia + ' días: ' + plata(act.ventas / dia) + ' por día. Si sigue igual, el mes cierra en <b>' + plata(proy) + '</b>. El mes anterior cerró en ' + plata(ant.ventas) + '.</p>')) +
    card('Trabajos del mes', act.us.length, flecha(vs(act.us.length, ant.us.length)), () => listaModal('Trabajos de ' + act.nombre, act.us)) +
    card('Resultado del mes', plata(act.resultado), flecha(vs(act.resultado, ant.resultado)), () => ir('resultados', { periodo: 'mes' })) +
    card('Consultas del mes', act.entradas, 'Cierre ' + cierre(entradas(act.r)) + ' · antes ' + cierre(entradas(ant.r)), () => listaModal('Consultas de ' + act.nombre, entradas(act.r), ['id', 'estado', 'tipo', 'canal', 'cuando'])) +
    card('Técnicos activos', S.tecnicos.filter((t) => t.activo).length, S.config.zonas.length + ' zonas', () => ir('tecnicos')) +
    '</div><div class="caja"><h2>Mes a mes</h2><div class="muted">Tocá un mes para ver sus trabajos.</div><div class="scroll"><table><thead><tr><th>Mes</th><th class="num">Consultas</th><th class="num">Trabajos</th><th class="num">Cierre</th><th class="num">Ventas</th><th></th><th class="num">Ticket</th><th class="num">Publicidad</th><th class="num">Resultado</th><th class="num">Margen</th></tr></thead><tbody>' +
    meses.map((m) => '<tr class="click"' + on(() => listaModal(m.nombre, m.us, ['id', 'tipo', 'canal', 'tecnico', 'precio', 'empresa', 'cuando'])) + '><td><b>' + m.nombre + '</b></td><td class="num">' + m.entradas + '</td><td class="num">' + m.us.length + '</td><td class="num">' + cierre(entradas(m.r)) + '</td><td class="num">' + plata(m.ventas) + '</td><td style="width:160px"><div class="barra" style="width:' + Math.max(2, m.ventas / maxV * 150) + 'px"></div></td><td class="num">' + plata(m.us.length ? m.ventas / m.us.length : 0) + '</td><td class="num">' + plata(m.pub) + '</td><td class="num ' + (m.resultado >= 0 ? 'pos' : 'neg') + '"><b>' + plata(m.resultado) + '</b></td><td class="num">' + pct(m.resultado, m.ventas) + '</td></tr>').join('') +
    '</tbody></table></div></div>';
}

function liquidaciones() {
  const pend = {};
  S.urgencias.filter((u) => u.estado === 'cerrada' && !u.liquidacion).forEach((u) => { (pend[u.tecnico] = pend[u.tecnico] || []).push(u); });
  const ls = S.liquidaciones.slice().reverse();
  return '<div class="fila entre"><h1>Liquidaciones</h1><button class="btn"' + on(async () => { if (confirm('Se arma la liquidación de cada técnico con todo lo cerrado hasta hoy. ¿Seguimos?')) await hacer('/api/liquidaciones/generar', {}, 'Liquidaciones armadas'); }) + '>Liquidar hasta hoy</button></div>' +
    '<div class="caja"><h2>Lo que se va acumulando</h2><div class="muted">Saldo positivo: la empresa le paga. Negativo: el técnico tiene que rendir efectivo.</div><div class="cards">' +
    Object.entries(pend).map(([tid, us]) => { const s = suma(us, (u) => u.cuentas.a_favor_tecnico); return card(tecN(tid), '<span class="' + (s >= 0 ? 'pos' : 'neg') + '">' + plata(s) + '</span>', us.length + ' trabajos · efectivo en mano ' + plata(suma(us, (u) => u.cuentas.efectivo_en_mano)), () => listaModal('Sin liquidar · ' + tecN(tid), us, ['id', 'tipo', 'metodo', 'precio', 'parte', 'empresa', 'cuando'], (s >= 0 ? 'le pagamos ' : 'tiene que rendir ') + plata(Math.abs(s)))); }).join('') +
    (Object.keys(pend).length ? '' : '<div class="muted">Todo liquidado.</div>') + '</div></div>' +
    '<div class="caja"><h2>Liquidaciones armadas</h2><div class="scroll"><table><thead><tr><th>Técnico</th><th>Hasta</th><th class="num">Trabajos</th><th class="num">Cobrado</th><th class="num">Su parte</th><th class="num">Material</th><th class="num">Efectivo en mano</th><th class="num">Saldo</th><th>Estado</th></tr></thead><tbody>' +
    ls.map((l) => '<tr class="click"' + on(() => verLiq(l.id)) + '><td><b>' + esc(tecN(l.tecnico)) + '</b></td><td>' + hora(l.hasta) + '</td><td class="num">' + l.trabajos.length + '</td><td class="num">' + plata(l.cobrado) + '</td><td class="num">' + plata(l.parte) + '</td><td class="num">' + plata(l.material) + '</td><td class="num">' + plata(l.efectivo) + '</td><td class="num ' + (l.saldo >= 0 ? 'pos' : 'neg') + '"><b>' + plata(l.saldo) + '</b></td><td>' + (l.estado === 'saldada' ? '<span class="est e-cerrada">Saldada</span>' : '<span class="est e-cola">' + (l.saldo >= 0 ? 'A pagar' : 'A rendir') + '</span>') + '</td></tr>').join('') +
    '</tbody></table></div>' + (ls.length ? '' : '<div class="muted">Todavía no hay liquidaciones armadas.</div>') + '</div>';
}
function verLiq(id) {
  const l = S.liquidaciones.find((x) => x.id === id), us = S.urgencias.filter((u) => l.trabajos.includes(u.id));
  modal('Liquidación de ' + tecN(l.tecnico), '<div class="grid2">' + [['Cobrado a clientes', l.cobrado], ['Su parte', l.parte], ['Material que puso él', l.material], ['Efectivo que ya tiene', -l.efectivo], [l.saldo >= 0 ? 'Le pagamos' : 'Tiene que rendir', Math.abs(l.saldo)]].map(([a, b]) => '<div><div class="muted">' + a + '</div><b>' + plata(b) + '</b></div>').join('') + '</div>' + (l.estado !== 'saldada' ? '<div class="fila"><button class="btn n" id="bs">Marcar como ' + (l.saldo >= 0 ? 'pagada' : 'rendida') + '</button></div>' : '<div class="muted">Saldada el ' + hora(l.saldada_en) + '</div>') + tablaUrg(us, ['id', 'tipo', 'metodo', 'precio', 'parte', 'empresa', 'cuando']), (m) => {
    const b = m.querySelector('#bs'); if (b) b.onclick = async () => { await hacer('/api/liquidaciones/' + id, {}, 'Liquidación saldada'); cerrarModal(); };
  });
}

function gastosTab() {
  const gs = S.gastos.slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
  const r = rango('mes');
  UI.despues = () => { const f = $('#fg'); if (f) f.onsubmit = (e) => { e.preventDefault(); hacer('/api/gastos', Object.fromEntries(new FormData(e.target)), 'Gasto cargado'); }; };
  return '<h1>Gastos</h1><div class="cards">' + card('Publicidad del mes', plata(suma(gastos(r, 'publicidad'), (g) => g.monto)), 'Google, Meta y otros', () => ir('canales', { periodo: 'mes' })) + card('Estructura del mes', plata(suma(gastos(r, 'estructura'), (g) => g.monto)), 'Sistema, central, alquiler', () => ir('resultados', { periodo: 'mes' })) + '</div>' +
    '<div class="caja"><h2>Cargar gasto</h2><form id="fg" class="grid2"><label>Fecha<input type="date" name="fecha" value="' + new Date().toISOString().slice(0, 10) + '"></label><label>Tipo<select name="tipo"><option value="publicidad">Publicidad</option><option value="estructura">Estructura</option></select></label><label>Canal (si es publicidad)<select name="canal">' + S.config.canales.map((c) => '<option>' + esc(c) + '</option>').join('') + '</select></label><label>Monto<input name="monto" inputmode="numeric" required></label><label>Detalle<input name="detalle"></label><div class="fila"><button class="btn">Cargar</button></div></form></div>' +
    '<div class="caja"><div class="scroll"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Canal</th><th>Detalle</th><th class="num">Monto</th><th></th></tr></thead><tbody>' + gs.map((g) => '<tr><td>' + g.fecha + '</td><td>' + g.tipo + '</td><td>' + esc(g.canal) + '</td><td>' + esc(g.detalle) + '</td><td class="num">' + plata(g.monto) + '</td><td><button class="btn r"' + on(() => { if (confirm('¿Borrar este gasto?')) hacer('/api/gastos', { borrar: g.id }, 'Borrado'); }) + '>Borrar</button></td></tr>').join('') + '</tbody></table></div></div>';
}

function vigilante() {
  const a = alertas();
  return '<h1>Vigilante</h1><div class="muted">La plata que se pierde sin que nadie se entere. Tocá una alerta para ir a resolverla.</div><div class="caja">' +
    (a.length ? a.map((x) => '<button class="card"' + on(() => x.u ? verUrg(x.u.id) : x.tec ? verTec(x.tec.id) : x.canal ? ir('canales', { periodo: 'mes' }) : ir('config')) + ' style="border-top-color:' + (x.g >= 3 ? '#b42318' : x.g === 2 ? '#a24a00' : '#c9a227') + '"><div class="l">' + (x.g >= 3 ? 'Urgente' : x.g === 2 ? 'Importante' : 'Para mirar') + (x.u ? ' · ' + x.u.id : '') + '</div><div style="font-weight:600;margin-top:4px">' + esc(x.t) + '</div><div class="ir">Resolver ›</div></button>').join('') : '<div class="muted">Sin alertas. Todo en orden.</div>') + '</div>';
}

function config() {
  const c = S.config;
  UI.despues = () => {
    $('#fcfg').onsubmit = (e) => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      const tipos = c.tipos.map((t, i) => ({ id: t.id, nombre: f['tn' + i], min: f['tmin' + i], max: f['tmax' + i] }));
      if (f.tnuevo) tipos.push({ nombre: f.tnuevo, min: 0, max: 0 });
      hacer('/api/config', { impuestos_pct: f.impuestos_pct, parte_tecnico_pct: f.parte_tecnico_pct, oferta_seg: f.oferta_seg, despacho_auto: !!f.despacho_auto, cualquier_zona: !!f.cualquier_zona, avisar_cliente: !!f.avisar_cliente, whatsapp: f.whatsapp, comision_pct: { efectivo: f.c_efectivo, transferencia: f.c_transferencia, mercadopago: f.c_mercadopago, tarjeta: f.c_tarjeta }, zonas: f.zonas.split('\n'), tipos }, 'Configuración guardada');
    };
  };
  const demo = S.tecnicos.some((t) => t.demo);
  return '<h1>Configuración</h1>' + (demo ? '<div class="aviso fila entre"><span>Hay <b>datos de ejemplo</b> cargados para ver el sistema andando. Borralos antes de empezar a usarlo de verdad.</span><button class="btn r"' + on(async () => { if (confirm('Se borran los técnicos, urgencias y gastos de ejemplo. ¿Seguimos?')) await hacer('/api/demo/borrar', {}, 'Datos de ejemplo borrados'); }) + '>Borrar datos de ejemplo</button></div>' : '') +
    '<form id="fcfg" class="caja"><h2>Plata</h2><div class="grid2"><label>Impuestos sobre lo cobrado (IVA + IIBB) %<input name="impuestos_pct" value="' + c.impuestos_pct + '"></label><label>Parte del técnico (% del neto)<input name="parte_tecnico_pct" value="' + c.parte_tecnico_pct + '"></label>' + Object.keys(c.comision_pct).map((k) => '<label>Comisión ' + METODOS[k] + ' %<input name="c_' + k + '" value="' + c.comision_pct[k] + '"></label>').join('') + '</div>' +
    '<div class="muted">Neto = cobrado − impuestos − comisión del medio de pago − material. El técnico se lleva su % del neto; el resto es de la empresa. Los % los confirma el contador.</div>' +
    '<h2>Despacho</h2><div class="grid2"><label>Segundos para aceptar<input name="oferta_seg" value="' + c.oferta_seg + '"></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="despacho_auto" style="width:20px"' + (c.despacho_auto ? ' checked' : '') + '> Despacho automático</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="cualquier_zona" style="width:20px"' + (c.cualquier_zona ? ' checked' : '') + '> Si no hay técnico libre en la zona, se ofrece a cualquiera</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="avisar_cliente" style="width:20px"' + (c.avisar_cliente ? ' checked' : '') + '> El Boti le avisa al cliente cuando el técnico sale (con los minutos) y cuando llega</label><label>WhatsApp del Boti (con 549…)<input name="whatsapp" value="' + esc(c.whatsapp) + '" inputmode="tel"></label></div>' +
    '<h2>Zonas</h2><label>Una por renglón<textarea name="zonas" rows="5">' + esc(c.zonas.join('\n')) + '</textarea></label>' +
    '<h2>Trabajos y lista de precios</h2><div class="muted">Si el técnico presupuesta fuera del rango, te pide el OK. Con 0 no se controla.</div><div class="scroll"><table><thead><tr><th>Trabajo</th><th>Desde $</th><th>Hasta $</th></tr></thead><tbody>' + c.tipos.map((t, i) => '<tr><td><input name="tn' + i + '" value="' + esc(t.nombre) + '"></td><td><input name="tmin' + i + '" value="' + t.min + '" inputmode="numeric"></td><td><input name="tmax' + i + '" value="' + t.max + '" inputmode="numeric"></td></tr>').join('') + '<tr><td><input name="tnuevo" placeholder="Sumar un trabajo"></td><td></td><td></td></tr></tbody></table></div>' +
    '<div class="fila"><button class="btn">Guardar configuración</button></div></form>' +
    '<div class="caja"><h2>Conexión con el Boti</h2><div>Token: <code>' + esc(c.token_boti) + '</code></div><div class="muted">El Boti crea cada urgencia con <code>POST /api/boti/urgencias</code> y el encabezado <code>Authorization: Bearer &lt;token&gt;</code>, y consulta el estado con <code>GET /api/boti/urgencias/&lt;N°&gt;</code>.</div><div class="fila"><button class="btn r"' + on(async () => { if (confirm('El Boti deja de poder cargar urgencias hasta que le pongas el token nuevo. ¿Seguro?')) await hacer('/api/config', { nuevo_token_boti: true }, 'Token nuevo'); }) + '>Cambiar token</button></div></div>';
}

// ---------- Arranque ----------
document.addEventListener('click', (e) => { const el = e.target.closest('[data-a]'); if (!el) return; const fn = ACC[+el.dataset.a]; if (fn) fn(); });
refrescar().catch(() => {});
setInterval(() => { if (S && !document.getElementById('modal') && document.activeElement.tagName !== 'INPUT') refrescar().catch(() => {}); }, 15000);
