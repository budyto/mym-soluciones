// Central de urgencias · Cerrajería Puán
// Regla de la casa: toda tarjeta, solapa o línea que resume algo se toca y muestra el detalle de lo que resume.
'use strict';
let S = null;                 // datos del servidor
const UI = { tab: 'inicio', filtroU: 'abiertas', buscar: '', periodo: 'mes', dim: 'canal', carrito: [], buscarP: '', vendedor: '', metodoL: 'efectivo' };
let ACC = [];                 // acciones de los elementos tocables del render actual
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plata = (n) => (n < 0 ? '−$ ' : '$ ') + Math.round(Math.abs(n || 0)).toLocaleString('es-AR');
const pct = (a, b) => (b ? (a / b * 100).toFixed(1).replace('.', ',') + '%' : '—');
const on = (fn) => { ACC.push(fn); return ' data-a="' + (ACC.length - 1) + '" '; };
const hora = (iso) => iso ? new Date(iso).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) : '—';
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

// ---------- Entrar con Google (29/12/2026) ----------
// Usa el mismo acceso del panel de Soluciones (mismo sitio, config.js). Quién entra lo decide el servidor (acceso.js).
const HAY_GOOGLE = !!(BASE || window.SITE);
let cargaGoogle = null;
function cargarGoogle() {
  if (window.firebase && window.SITE) return Promise.resolve();
  const sumar = (src, sello) => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; if (sello) { s.integrity = sello; s.crossOrigin = 'anonymous'; } s.onload = ok; s.onerror = () => mal(new Error('No cargó ' + src)); document.head.appendChild(s); });
  const F = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
  if (!cargaGoogle) cargaGoogle = Promise.all([sumar('/config.js?v=20261222'), sumar(F + 'app-compat.js', 'sha384-AQ3POAMqIhwS81FrUH95ekxqBZHeP5tG2JfEL3+7GuTtfRLWnrRh32UxwzM+//A9').then(() => sumar(F + 'auth-compat.js', 'sha384-TnlRYaR4JYz/lpaGuaiU61PjNberSA4vjLjtF+oRC/IkohkJqnWxw5EmDSOt1vA1'))]).catch((e) => { cargaGoogle = null; throw e; });
  return cargaGoogle;
}
async function tokenGoogle() {
  try {
    await cargarGoogle();
    if (!firebase.apps.length) firebase.initializeApp(SITE.firebaseWeb);
    const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    return await (await firebase.auth().signInWithPopup(p)).user.getIdToken(true);
  } catch (e) {
    const c = e && e.code;
    if (c !== 'auth/popup-closed-by-user' && c !== 'auth/cancelled-popup-request') toast(c === 'auth/popup-blocked' ? 'El navegador bloqueó la ventana de Google: permitila y probá de nuevo' : 'No se pudo entrar con Google. Probá de nuevo.');
    throw e;
  }
}

function login() {
  $('#app').innerHTML = '<div class="login"><div class="lcab"><img src="' + LOGO + 'logo.webp" width="960" height="396" alt="Cerrajería Puán"></div><form id="fl"><h1>Central de urgencias</h1><label>Clave<input type="password" id="clave" autocomplete="current-password" required></label><button class="btn">Entrar</button>' +
    (HAY_GOOGLE ? '<div class="olvide">¿Te olvidaste la clave? Entrá con Google y poné una nueva en Configuración.</div><button type="button" class="btn b" id="cong">Entrar con Google</button>' : '') + '</form></div>';
  if (HAY_GOOGLE) {
    cargarGoogle().catch(() => {}); // antes del toque: si se carga al tocar, el navegador bloquea la ventana de Google
    $('#cong').onclick = async (e) => { const b = e.currentTarget; b.disabled = true; try { const d = await api('/api/login', { google: await tokenGoogle() }); localStorage.setItem('puan_sesion', d.sesion); refrescar(); } catch (_) {} b.disabled = false; };
  }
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
const ventasL = (r) => S.ventas.filter((v) => !v.anulada && enRango(v.fecha, r));
const entradas = (r) => S.urgencias.filter((u) => enRango(u.creada, r));
const gastos = (r, tipo) => S.gastos.filter((g) => g.tipo === tipo && enRango(g.fecha + 'T12:00:00', r));
const suma = (xs, f) => xs.reduce((s, x) => s + (f(x) || 0), 0);
const cierre = (us) => pct(us.filter((u) => u.estado === 'cerrada').length, us.length);   // sobre las mismas consultas
function pyl(r) {
  const us = cerradas(r), c = (k) => suma(us, (u) => u.cuentas[k]);
  // Urgencias (us) + local (vs). ventasU y empresa son sólo de urgencias (ticket, margen por trabajo); ventas es el total.
  const vs = ventasL(r), cv = (k) => suma(vs, (v) => v.cuentas[k]);
  const o = { us, vs, ventasU: c('precio'), ventasL: cv('total'), impuestos: c('impuestos') + cv('impuestos'), comisiones: c('comision') + cv('comision'), material: c('material'), mercaderia: cv('costo'), tecnicos: c('parte_tecnico'), empresa: c('empresa'), margenL: cv('margen'), pub: suma(gastos(r, 'publicidad'), (g) => g.monto), estr: suma(gastos(r, 'estructura'), (g) => g.monto) };
  o.ventas = o.ventasU + o.ventasL;
  o.neto = o.ventas - o.impuestos - o.comisiones - o.material - o.mercaderia;
  o.resultado = o.empresa + o.margenL - o.pub - o.estr;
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
  }).concat(dim === 'canal' && ventasL(r).length ? [localDim(r)] : []).sort((a, b) => b.ventas - a.ventas);
}
// El local como un canal más: cada venta cuenta como consulta y trabajo; sin publicidad propia.
function localDim(r) {
  const vs = ventasL(r), ventas = suma(vs, (v) => v.total), margen = suma(vs, (v) => v.cuentas.margen);
  return { k: 'Local (mostrador)', local: true, us: [], entradas: vs.length, cierre: '—', trabajos: vs.length, ventas, margen, pub: 0, resultado: margen, ticket: vs.length ? ventas / vs.length : 0 };
}
const abrirDim = (d, titulo, cols, pie) => (d.local ? () => ir('local') : () => listaModal(titulo, d.us, cols, pie));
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
  stockBajo().forEach((p) => a.push({ g: 2, prod: p, t: 'Stock bajo: ' + p.nombre + (p.stock > 0 ? ' (quedan ' + p.stock + ', mínimo ' + p.minimo + ')' : ' (no queda ninguno)') }));
  return a.sort((x, y) => y.g - x.g);
}

// ---------- Piezas ----------
function card(l, v, s, fn, color) { return '<button class="card' + (color === '#b42318' ? ' mal' : '') + '"' + on(fn) + '><div class="l">' + esc(l) + '</div><div class="v">' + v + '</div>' + (s ? '<div class="s">' + s + '</div>' : '') + '<div class="ir">Ver detalle ›</div></button>'; }
function tablaUrg(us, cols) {
  if (!us.length) return '<div class="muted">No hay nada acá.</div>';
  cols = cols || ['id', 'estado', 'tipo', 'zona', 'canal', 'tecnico', 'precio', 'cuando'];
  const H = { id: 'N°', estado: 'Estado', tipo: 'Trabajo', zona: 'Zona', canal: 'Canal', tecnico: 'Técnico', precio: 'Cobrado', cuando: 'Entró', cliente: 'Cliente', parte: 'Parte técnico', empresa: 'Empresa', metodo: 'Pago' };
  const V = { id: (u) => '<b>' + u.id + '</b>', estado: (u) => est(u.estado), tipo: (u) => esc(tipoN(u.tipo)), zona: (u) => esc(u.zona), canal: (u) => esc(u.canal), tecnico: (u) => esc(tecN(u.tecnico || u.ofrecida_a)), precio: (u) => u.precio ? plata(u.precio) : '', cuando: (u) => hora(u.creada), cliente: (u) => esc(u.cliente.nombre), parte: (u) => u.cuentas ? plata(u.cuentas.parte_tecnico) : '', empresa: (u) => u.cuentas ? plata(u.cuentas.empresa) : '', metodo: (u) => esc(METODOS[u.metodo] || '') };
  const num = ['precio', 'parte', 'empresa'];
  return '<div class="scroll"><table class="tu"><thead><tr>' + cols.map((c) => '<th' + (num.includes(c) ? ' class="num"' : '') + '>' + H[c] + '</th>').join('') + '</tr></thead><tbody>' +
    us.map((u) => '<tr class="click"' + on(() => verUrg(u.id)) + '>' + cols.map((c) => '<td class="c-' + c + (num.includes(c) ? ' num' : '') + '" data-l="' + H[c] + '">' + V[c](u) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
function modal(titulo, html, despues) {
  cerrarModal();
  const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal';
  m.innerHTML = '<div class="in" role="dialog" aria-label="' + esc(titulo) + '"><div class="mcab"><h2>' + esc(titulo) + '</h2><button class="x" aria-label="Cerrar" id="mx">×</button></div>' + html + '</div>';
  m.addEventListener('click', (e) => { if (e.target === m) cerrarModal(); });
  document.body.appendChild(m); $('#mx').onclick = cerrarModal; rotular();
  if (despues) despues(m);
}
function cerrarModal() { const m = $('#modal'); if (m) m.remove(); }
function listaModal(titulo, us, cols, pie) { modal(titulo, '<div class="muted">' + us.length + ' urgencias' + (pie ? ' · ' + pie : '') + '</div>' + tablaUrg(us, cols)); }

// ---------- Solapas ----------
const TABS = [['inicio', 'Inicio'], ['urgencias', 'Urgencias'], ['local', 'Local'], ['tecnicos', 'Técnicos'], ['canales', 'Canales'], ['resultados', 'Estado de resultados'], ['crecimiento', 'Crecimiento'], ['liquidaciones', 'Liquidaciones'], ['gastos', 'Gastos'], ['vigilante', 'Vigilante'], ['config', 'Configuración']];
const GRUPOS = [['Día a día', ['inicio', 'urgencias', 'local', 'tecnicos']], ['Plata', ['resultados', 'liquidaciones', 'gastos', 'canales', 'crecimiento']], ['Control', ['vigilante', 'config']]];
const PIE = [['inicio', 'Inicio'], ['urgencias', 'Urgencias'], ['local', 'Local'], ['tecnicos', 'Técnicos']];
const ico = (d) => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const ICONO = { inicio: ico('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'), urgencias: ico('<circle cx="7" cy="12" r="4"/><path d="M11 12h10v4M17 12v3"/>'), local: ico('<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5"/>'), tecnicos: ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>'), mas: ico('<path d="M4 6h16M4 12h16M4 18h16"/>') };
const LOGO = ((window.PUAN && PUAN.base) || '') + '/static/';
const MARCA = '<img class="logon" src="' + LOGO + 'logo-nombre.webp" width="720" height="126" alt="Cerrajería Puán">';
function render() {
  if (!S) return;
  ACC = [];
  const al = alertas().filter((x) => x.g >= 2).length, cola = S.urgencias.filter((u) => ['cola', 'ofrecida'].includes(u.estado)).length;
  const badge = { urgencias: cola, vigilante: al, local: stockBajo().length };
  const it = (k) => { const l = TABS.find((t) => t[0] === k)[1]; return '<button class="tab' + (UI.tab === k ? ' on' : '') + '"' + (UI.tab === k ? ' aria-current="page"' : '') + on(() => { cerrarModal(); ir(k); }) + '><span>' + l + '</span>' + (badge[k] ? '<span class="n">' + badge[k] + '</span>' : '') + '</button>'; };
  const salir = () => '<button class="tab"' + on(async () => { cerrarModal(); await api('/api/logout', {}).catch(() => {}); localStorage.removeItem('puan_sesion'); login(); }) + '><span>Salir</span></button>';
  const menu = (gs) => gs.map(([t, ks]) => '<div class="grupo"><div class="gt">' + t + '</div>' + ks.map(it).join('') + (t === 'Control' ? salir() : '') + '</div>').join('');
  const enMas = !PIE.some(([k]) => k === UI.tab);
  // En la compu el menú va al costado; en el celular, abajo, con el resto en «Más».
  const nav = '<header class="top">' + MARCA + '<button class="alerta' + (al ? ' hay' : '') + '"' + on(() => ir('vigilante')) + '>' + (al ? al + (al === 1 ? ' alerta' : ' alertas') : 'Sin alertas') + '</button></header>' +
    '<nav class="lado" aria-label="Secciones">' + MARCA + menu(GRUPOS) + '</nav>' +
    '<nav class="pie" aria-label="Secciones">' + PIE.map(([k, l]) => '<button class="' + (UI.tab === k ? 'on' : '') + '"' + on(() => ir(k)) + '>' + ICONO[k] + '<span>' + l + '</span>' + (badge[k] ? '<em>' + badge[k] + '</em>' : '') + '</button>').join('') +
    '<button class="' + (enMas ? 'on' : '') + '"' + on(() => modal('Más', '<div class="masmenu">' + menu(GRUPOS.slice(1)) + '</div>')) + '>' + ICONO.mas + '<span>Más</span></button></nav>';
  const cuerpo = { inicio, urgencias, local, tecnicos, canales, resultados, crecimiento, liquidaciones, gastosTab, vigilante, config }[UI.tab === 'gastos' ? 'gastosTab' : UI.tab]();
  const y = window.scrollY;
  $('#app').innerHTML = nav + '<div class="wrap">' + cuerpo + '</div>';
  window.scrollTo(0, y);
  rotular();
  if (UI.despues) { UI.despues(); UI.despues = null; }
}
// En el celular cada renglón de una tabla se lee como una ficha: cada dato lleva el título de su columna.
function rotular() {
  document.querySelectorAll('table:not(.tu):not(.fic)').forEach((t) => { const hs = [...t.querySelectorAll('thead th')].map((h) => h.textContent); t.classList.add('fic'); t.querySelectorAll('tbody tr').forEach((r) => [...r.children].forEach((c, i) => { c.dataset.l = hs[i] || ''; })); });
}
function ir(tab, extra) { UI.tab = tab; Object.assign(UI, extra || {}); window.scrollTo(0, 0); render(); }

// La llave: un diente por paso. Entró, tiene técnico, va en camino, está en el lugar, cobrada.
const PASO = { cola: 1, ofrecida: 1, asignada: 2, en_camino: 3, en_lugar: 4, presupuestada: 4, cerrada: 5 };
function llave(estado) {
  const n = PASO[estado] || 0;
  return '<svg class="llave" viewBox="0 0 150 26" role="img" aria-label="Paso ' + n + ' de 5"><circle class="si" cx="11" cy="11" r="8"/><path class="' + (n >= 5 ? 'si' : 'no') + '" d="M19 11H146"/><path class="si" d="M19 11H' + (24 + n * 24) + '"/>' +
    [1, 2, 3, 4, 5].map((i) => '<path class="' + (i <= n ? 'si' : 'no') + '" d="M' + (24 + i * 24 - 8) + ' 11v' + (i % 2 ? 10 : 7) + '"/>').join('') + '</svg>';
}
function fichaUrg(u) {
  const quien = u.estado === 'cola' ? (u.revisar_zona ? '<b class="neg">Falta elegir la zona</b>' : '<b class="neg">Sin técnico todavía</b>') : u.estado === 'ofrecida' ? 'Ofrecida a <b>' + esc(tecN(u.ofrecida_a)) + '</b>, falta que acepte' : '<b>' + esc(tecN(u.tecnico)) + '</b>' + (u.estado === 'en_camino' && u.llega_aprox ? ' llega ' + hora(u.llega_aprox).split(', ')[1] : '');
  return '<button class="urg' + (PASO[u.estado] === 1 ? ' espera' : '') + '"' + on(() => verUrg(u.id)) + '><span class="ut">' + esc(tipoN(u.tipo)) + '</span><span class="uh">' + hace(u.creada) + '</span><span class="ud">' + esc(u.direccion) + ', ' + esc(u.zona) + '</span><span class="uq">' + quien + '</span><span class="up">' + llave(u.estado) + est(u.estado) + '</span></button>';
}
const renglon = (l, v, s, fn) => '<button class="ren"' + on(fn) + '><span class="rl">' + l + (s ? '<small>' + s + '</small>' : '') + '</span><span class="rv">' + v + '</span></button>';
const abrirAlerta = (x) => (x.u ? verUrg(x.u.id) : x.prod ? verProd(x.prod.id) : x.tec ? verTec(x.tec.id) : x.canal ? ir('canales', { periodo: 'mes' }) : ir('config'));
function inicio() {
  const hoy = rango('hoy'), mes = rango('mes'), P = pyl(mes), H = pyl(hoy);
  const espera = S.urgencias.filter((u) => ['cola', 'ofrecida'].includes(u.estado)), curso = S.urgencias.filter((u) => ['asignada', 'en_camino', 'en_lugar', 'presupuestada'].includes(u.estado));
  const libres = S.tecnicos.filter((t) => t.activo && t.disponible && !S.urgencias.some((u) => (u.tecnico === t.id && ['asignada', 'en_camino', 'en_lugar', 'presupuestada'].includes(u.estado)) || u.ofrecida_a === t.id));
  const efectivo = S.urgencias.filter((u) => u.estado === 'cerrada' && !u.liquidacion && u.cuentas.efectivo_en_mano);
  const al = alertas();
  const llegadas = cerradas(mes).map((u) => minutos(u.creada, u.llego_en)).filter((x) => x != null);
  // Las alertas de efectivo sin rendir se juntan en un renglón; el resto va una por una.
  const efe = al.filter((x) => /^Efectivo sin rendir/.test(x.t)), otras = al.filter((x) => !efe.includes(x));
  const abiertas = S.urgencias.filter((u) => ABIERTOS.includes(u.estado)).sort((a, b) => PASO[a.estado] - PASO[b.estado] || Date.parse(a.creada) - Date.parse(b.creada));
  const cont = (n, l, fn, c) => '<button class="cont' + (c || '') + '"' + on(fn) + '><b>' + n + '</b><span>' + l + '</span></button>';
  return '<div class="fila entre"><h1>Hoy</h1><button class="btn"' + on(nuevaUrg) + '>Nueva urgencia</button></div>' +
    '<div class="tira">' + cont(espera.length, 'Esperando técnico', () => ir('urgencias', { filtroU: 'espera' }), espera.length ? ' ojo' : '') + cont(curso.length, 'En curso', () => ir('urgencias', { filtroU: 'curso' })) + cont(libres.length + '<small> de ' + S.tecnicos.filter((t) => t.activo).length + '</small>', 'Técnicos libres', () => ir('tecnicos')) + '</div>' +
    '<div class="dos"><div class="col"><section><div class="fila entre"><h2>Urgencias abiertas</h2><button class="lnk"' + on(() => ir('urgencias', { filtroU: 'abiertas' })) + '>Ver todas</button></div>' +
    (abiertas.length ? '<div class="urgs">' + abiertas.map(fichaUrg).join('') + '</div>' : '<div class="vacio">No hay urgencias abiertas. Cuando entre una por el Boti, aparece acá.</div>') + '</section>' +
    '<section><div class="fila entre"><h2>Para resolver</h2><button class="lnk"' + on(() => ir('vigilante')) + '>' + 'Ver todas' + '</button></div><div class="lista">' +
    (al.length ? '' : '<div class="ren"><span class="rl">Todo en orden.</span></div>') +
    otras.slice(0, 4).map((x) => '<button class="ren g' + x.g + '"' + on(() => abrirAlerta(x)) + '><span class="rl">' + esc(x.t) + (x.u ? '<small>' + x.u.id + '</small>' : '') + '</span></button>').join('') +
    (efe.length ? '<button class="ren g2"' + on(() => listaModal('Efectivo sin rendir hace más de 7 días', efe.map((x) => x.u), ['id', 'tipo', 'tecnico', 'precio', 'cuando'])) + '><span class="rl">Efectivo sin rendir hace más de 7 días<small>' + efe.length + (efe.length === 1 ? ' trabajo' : ' trabajos') + '</small></span><span class="rv">' + plata(suma(efe, (x) => x.u.cuentas.efectivo_en_mano)) + '</span></button>' : '') +
    '</div></section></div>' +
    '<div class="col"><section><h2>Plata de hoy</h2><div class="lista">' +
    renglon('Urgencias cobradas', plata(H.ventasU), H.us.length + (H.us.length === 1 ? ' cerrada' : ' cerradas'), () => listaModal('Cerradas hoy', H.us, ['id', 'tipo', 'tecnico', 'metodo', 'precio', 'parte', 'empresa'])) +
    renglon('Local', plata(H.ventasL), H.vs.length + (H.vs.length === 1 ? ' venta' : ' ventas') + ' de mostrador', () => ir('local')) + '</div></section>' +
    '<section><h2>Este mes</h2><div class="lista">' +
    renglon('Ventas', plata(P.ventas), P.us.length + ' urgencias y ' + P.vs.length + ' ventas del local', () => ir('resultados', { periodo: 'mes' })) +
    renglon('Resultado', '<span class="' + (P.resultado >= 0 ? 'pos' : 'neg') + '">' + plata(P.resultado) + '</span>', 'Lo que queda después de todo: ' + pct(P.resultado, P.ventas), () => ir('resultados', { periodo: 'mes' })) +
    renglon('Efectivo en la calle', plata(suma(efectivo, (u) => u.cuentas.efectivo_en_mano)), 'Lo tienen los técnicos, sin liquidar', () => ir('liquidaciones')) +
    renglon('Llegada promedio', llegadas.length ? Math.round(suma(llegadas, (x) => x) / llegadas.length) + ' min' : '—', 'Del mensaje a la puerta', () => listaModal('Tiempos de llegada del mes', cerradas(mes), ['id', 'tipo', 'zona', 'tecnico', 'cuando'])) +
    '</div></section></div></div>';
}

function urgencias() {
  const F = { abiertas: ['Abiertas', (u) => ABIERTOS.includes(u.estado)], espera: ['Esperando técnico', (u) => ['cola', 'ofrecida'].includes(u.estado)], curso: ['En curso', (u) => ['asignada', 'en_camino', 'en_lugar', 'presupuestada'].includes(u.estado)], cerrada: ['Cerradas', (u) => u.estado === 'cerrada'], cancelada: ['Canceladas', (u) => u.estado === 'cancelada'], todas: ['Todas', () => true] };
  const q = UI.buscar.toLowerCase();
  const us = S.urgencias.filter(F[UI.filtroU][1]).filter((u) => !q || JSON.stringify([u.id, u.cliente, u.direccion, u.zona, tecN(u.tecnico), u.canal]).toLowerCase().includes(q)).reverse();
  return '<div class="fila entre"><h1>Urgencias</h1><button class="btn"' + on(nuevaUrg) + '>Nueva urgencia</button></div>' +
    '<div class="fila chips">' + Object.entries(F).map(([k, [l, f]]) => '<button class="chip' + (UI.filtroU === k ? ' on' : '') + '"' + on(() => ir('urgencias', { filtroU: k })) + '>' + l + ' (' + S.urgencias.filter(f).length + ')</button>').join('') + '</div><div>' +
    '<input id="buscar" placeholder="Buscar cliente, dirección, técnico…" style="max-width:420px" value="' + esc(UI.buscar) + '"></div>' +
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
  let h = '<div class="fila">' + llave(u.estado) + est(u.estado) + '<span class="muted">' + esc(u.zona) + ', entró por ' + esc(u.canal) + ' el ' + hora(u.creada) + '</span></div>' +
    '<div class="grid2"><div><div class="muted">Cliente</div>' + esc(u.cliente.nombre) + ' ' + esc(u.cliente.telefono) + '</div><div><div class="muted">Dirección</div>' + esc(u.direccion) + '</div><div><div class="muted">Qué pasó</div>' + esc(u.detalle) + '</div><div><div class="muted">Técnico</div>' + esc(tecN(u.tecnico || u.ofrecida_a)) + (u.llega_aprox && u.estado === 'en_camino' ? ' · llega ' + hora(u.llega_aprox).slice(-5) + ' (' + u.eta_min + ' min)' : '') + (u.estado === 'ofrecida' ? ' (esperando que acepte)' : '') + '</div>' +
    '<div><div class="muted">Titularidad</div>' + (u.titularidad ? 'Verificada' : 'Sin verificar') + '</div><div><div class="muted">Presupuesto</div>' + (u.presupuesto ? plata(u.presupuesto) + (u.fuera_de_rango ? ' · <b class="neg">fuera de la lista</b>' : '') : '—') + '</div></div>';
  if (c) h += '<div class="caja" style="background:#fafafa"><b>La plata de este trabajo</b><div class="grid2">' + [['Cobrado (' + (METODOS[u.metodo] || '') + ')', c.precio], ['Impuestos', -c.impuestos], ['Comisión de cobro', -c.comision], ['Material' + (u.material_stock ? ' (' + u.material_stock.cant + ' × ' + u.material_stock.nombre + ' del stock)' : ''), -c.material], ['Técnico (' + c.pct + '% del neto)', c.parte_tecnico], ['Empresa', c.empresa]].map(([l, v]) => '<div><div class="muted">' + l + '</div><b>' + plata(v) + '</b></div>').join('') + '</div><div class="muted">' + (c.efectivo_en_mano ? 'El técnico tiene ' + plata(c.efectivo_en_mano) + ' en efectivo: se descuenta en su liquidación.' : 'Lo cobró la empresa: al técnico se le paga su parte en la liquidación.') + (u.liquidacion ? ' Ya está liquidado.' : '') + '</div></div>';
  if (ABIERTOS.includes(u.estado) && u.revisar_zona) h += '<div class="caja" style="border-color:#c9a227"><b>¿De qué zona es?</b><div class="muted">El Boti no reconoció la zona en la dirección. Elegila y se ofrece sola al técnico libre de esa zona.</div><div class="fila"><select id="selZ" style="max-width:220px">' + S.config.zonas.map((z) => '<option>' + esc(z) + '</option>').join('') + '</select><button class="btn" id="bZ">Guardar zona y despachar</button></div></div>';
  if (ABIERTOS.includes(u.estado)) h += '<div class="caja"' + (u.complicada ? ' style="border-color:#b42318"' : '') + '><div class="fila entre"><b>' + (u.complicada ? 'Zona complicada' + (u.zona_complicada ? ' (' + esc(u.zona_complicada) + ')' : '') + ': sólo técnicos que van' : 'Zona normal') + '</b><button class="btn b" id="bZC">' + (u.complicada ? 'No es complicada' : 'Marcar zona complicada') + '</button></div>' +
    '<div class="fila"><span class="muted">Trabajo</span><select id="selTp" style="max-width:260px">' + S.config.tipos.map((x) => '<option value="' + x.id + '"' + (x.id === u.tipo ? ' selected' : '') + '>' + esc(x.nombre) + '</option>').join('') + '</select><button class="btn b" id="bTp">Cambiar y volver a ofrecer</button></div>' +
    (u.fila ? '<div class="muted" style="margin-top:6px"><b>Fila de técnicos:</b> ' + (u.fila.ok.length ? u.fila.ok.map((x) => x.orden + '. ' + esc(x.nombre) + (x.fuerte ? ' (fuerte)' : '') + ' · prioridad ' + x.prioridad).join(' → ') : 'nadie disponible ahora') + (u.fila.fuera.length ? '<br>Afuera: ' + u.fila.fuera.map((x) => esc(x.nombre) + ' (' + esc(x.motivo) + ')').join(', ') : '') + '</div>' : '') + '</div>';
  if (ABIERTOS.includes(u.estado)) {
    h += '<div class="caja"><b>Asignar o reasignar</b><div class="fila"><select id="selT" style="max-width:280px">' + tecs.map((t) => '<option value="' + t.id + '"' + '>' + esc(t.nombre) + ' · ' + esc(fuerteEn(t)) + (t.disponible ? '' : ' (no disponible)') + '</option>').join('') + '</select><button class="btn n" id="bA">Asignar</button><button class="btn b" id="bR">Ofrecer automático</button>' + (u.fuera_de_rango && !u.precio_aprobado ? '<button class="btn" id="bOK">Aprobar precio</button>' : '') + '</div></div>' +
      '<div class="caja"><b>Cerrar el trabajo</b><form id="fc" class="grid2"><label>Precio cobrado<input name="precio" inputmode="numeric" value="' + (u.presupuesto || '') + '" required></label><label>Material del stock del local (opcional)<select name="stock_producto"><option value="">Ninguno</option>' + S.productos.filter((p) => p.tipo === 'producto' && p.activo !== false).map((p) => '<option value="' + p.id + '">' + esc(p.nombre) + ' · quedan ' + p.stock + ' · costo ' + plata(p.costo) + '</option>').join('') + '</select></label><label>Cuántos del stock<input name="stock_cant" inputmode="numeric" value="1"></label><label>Material comprado aparte ($)<input name="material" inputmode="numeric" value="0"></label><label>Cómo pagó<select name="metodo">' + Object.entries(METODOS).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('') + '</select></label><label style="flex-direction:row;align-items:center;gap:8px;min-height:44px"><input type="checkbox" name="material_tecnico"> El material lo compró el técnico</label><div class="fila"><button class="btn">Cerrar y cobrar</button></div></form></div>' +
      '<div class="fila"><button class="btn r" id="bC">Cancelar urgencia</button></div>';
  }
  h += '<div class="caja"><b>Seguimiento para el cliente</b><code>' + esc(segLink) + '</code><div class="muted">' + (u.contacto_boti ? 'El Boti se lo manda por WhatsApp cuando el técnico acepta, con los minutos que dijo.' : 'Entró sin Boti: mandáselo vos.') + ' Ve quién va y en qué está, y después califica al técnico.</div></div>';
  if (u.fotos.length) h += '<div class="caja"><b>Fotos</b><div class="fila">' + u.fotos.map((f) => '<a href="' + API + '/fotos/' + esc(f.archivo) + '?k=' + encodeURIComponent(SES()) + '" target="_blank"><img src="' + API + '/fotos/' + esc(f.archivo) + '?k=' + encodeURIComponent(SES()) + '" alt="' + esc(f.que) + '" style="height:110px;border-radius:8px"></a>').join('') + '</div></div>';
  h += '<div class="caja"><b>Historial</b><form id="fnota" class="fila"><input name="texto" placeholder="Agregar una nota" style="flex:1"><button class="btn b">Anotar</button></form>' + (u.historial || []).slice().reverse().map((x) => '<div class="muted">' + hora(x.t) + ' · <b>' + esc(x.quien) + '</b>: ' + esc(x.texto) + '</div>').join('') + '</div>';
  modal(u.id + ' · ' + tipoN(u.tipo), h, (m) => {
    const q = (s) => m.querySelector(s);
    if (q('#bA')) q('#bA').onclick = () => acc('asignar', { tecnico: q('#selT').value }, 'Asignada');
    if (q('#bZ')) q('#bZ').onclick = () => acc('zona', { zona: q('#selZ').value }, 'Zona guardada');
    if (q('#bZC')) q('#bZC').onclick = () => acc('complicada', { si: !u.complicada }, u.complicada ? 'Ya no es zona complicada' : 'Marcada como zona complicada');
    if (q('#bTp')) q('#bTp').onclick = () => acc('tipo', { tipo: q('#selTp').value }, 'Trabajo cambiado');
    if (q('#bR')) q('#bR').onclick = () => acc('redespachar', {}, 'Ofrecida al primero de la fila');
    if (q('#bOK')) q('#bOK').onclick = () => acc('aprobar_precio', {}, 'Precio aprobado');
    if (q('#bC')) q('#bC').onclick = () => { const motivo = prompt('¿Por qué se cancela?'); if (motivo !== null) acc('cancelar', { motivo }, 'Cancelada'); };
    if (q('#fc')) q('#fc').onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.material_tecnico = !!d.material_tecnico; acc('cerrar', d, 'Trabajo cerrado'); };
    q('#fnota').onsubmit = (e) => { e.preventDefault(); const t = e.target.texto.value.trim(); if (t) acc('nota', { texto: t }); };
  });
}

// ---------- Reparto: especialidad, prioridad, horario (18/12) ----------
const ESP = [['puerta', 'Aperturas'], ['cerradura', 'Cerraduras y hogar'], ['auto', 'Autos'], ['llave0', 'Llave de 0 con chip'], ['caja', 'Caja fuerte']];
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const nivelT = (t, k) => (t.especialidades && t.especialidades[k]) || 'hace';
const fuerteEn = (t) => ESP.filter(([k]) => nivelT(t, k) === 'fuerte').map(([, n]) => n).join(', ') || '—';
function horarioT(t) {
  const d = Array.isArray(t.dias) && t.dias.length && t.dias.length < 7 ? t.dias.slice().sort().map((x) => DIAS[x]).join(' ') : 'Todos los días';
  const de = t.desde ?? 0, ha = t.hasta ?? 24;
  return d + (de === 0 && ha === 24 ? ', 24 h' : ', ' + de + ' a ' + ha + ' h');
}
const aceptaT = (t) => (t.desempeno && t.desempeno.ofertas ? Math.round(t.desempeno.tasa * 100) + '% de ' + t.desempeno.ofertas : '—');

// ---------- Local: mostrador y stock ----------
const prodN = (id) => (S.productos.find((p) => p.id === id) || {}).nombre || '—';
const activos = () => S.productos.filter((p) => p.activo !== false);
const stockBajo = () => activos().filter((p) => p.tipo === 'producto' && p.stock <= p.minimo);
const queVendio = (v) => v.items.map((it) => (it.cant > 1 ? it.cant + ' × ' : '') + it.nombre.replace(/ \(ejemplo\)$/, '')).join(', ');
function tablaVentas(vs) {
  if (!vs.length) return '<div class="muted">No hay ventas acá.</div>';
  return '<div class="scroll"><table><thead><tr><th>N°</th><th>Cuándo</th><th>Qué</th><th>Vendió</th><th>Pago</th><th class="num">Total</th><th class="num">Margen</th></tr></thead><tbody>' +
    vs.map((v) => '<tr class="click"' + on(() => verVenta(v.id)) + '><td><b>' + v.id + '</b>' + (v.anulada ? ' <span class="est e-cancelada">Anulada</span>' : '') + '</td><td>' + hora(v.fecha) + '</td><td>' + esc(queVendio(v)) + '</td><td>' + esc(v.vendedor) + '</td><td>' + esc(METODOS[v.metodo]) + '</td><td class="num">' + plata(v.total) + '</td><td class="num">' + (v.cuentas ? plata(v.cuentas.margen) : '—') + '</td></tr>').join('') + '</tbody></table></div>';
}
function listaVentas(titulo, vs) { modal(titulo, '<div class="muted">' + vs.length + ' ventas · ' + plata(suma(vs, (v) => v.total)) + '</div>' + tablaVentas(vs.slice().reverse().slice(0, 400))); }
// Lo vendido agrupado por producto o servicio: cantidad, plata, costo y margen. Cada renglón abre el producto.
function tablaProductos(vs) {
  const g = {};
  vs.forEach((v) => v.items.forEach((it) => { const x = (g[it.producto] = g[it.producto] || { id: it.producto, nombre: it.nombre, cant: 0, total: 0, costo: 0 }); x.cant += it.cant; x.total += it.subtotal; x.costo += it.costo; }));
  const xs = Object.values(g).sort((a, b) => b.total - a.total);
  if (!xs.length) return '<div class="muted">No se vendió nada en el período.</div>';
  return '<div class="scroll"><table><thead><tr><th>Producto o servicio</th><th class="num">Cantidad</th><th class="num">Vendido</th><th class="num">Costo</th><th class="num">Ganancia bruta</th><th class="num">Margen</th></tr></thead><tbody>' +
    xs.map((x) => '<tr class="click"' + on(() => verProd(x.id)) + '><td><b>' + esc(x.nombre) + '</b></td><td class="num">' + x.cant + '</td><td class="num">' + plata(x.total) + '</td><td class="num">' + plata(x.costo) + '</td><td class="num">' + plata(x.total - x.costo) + '</td><td class="num">' + pct(x.total - x.costo, x.total) + '</td></tr>').join('') + '</tbody></table></div>';
}
function local() {
  const hoy = rango('hoy'), mes = rango('mes'), vh = ventasL(hoy), vm = ventasL(mes), bajos = stockBajo();
  const conStock = activos().filter((p) => p.tipo === 'producto'), valor = suma(conStock, (p) => p.stock * p.costo);
  if (!UI.vendedor || !S.config.vendedores.includes(UI.vendedor)) UI.vendedor = S.config.vendedores[0];
  const q = UI.buscarP.toLowerCase();
  const visibles = activos().filter((p) => !q || (p.nombre + ' ' + p.categoria).toLowerCase().includes(q)).sort((a, b) => (a.categoria || '').localeCompare(b.categoria || '') || a.nombre.localeCompare(b.nombre));
  const total = suma(UI.carrito, (x) => x.cant * x.precio);
  const disp = (p) => { const s = p.tipo === 'producto' ? p : p.consume ? S.productos.find((x) => x.id === p.consume) : null; return s ? s.stock : null; };
  UI.despues = () => {
    document.querySelectorAll('.pz').forEach((el) => { el.oninput = () => { UI.carrito[+el.dataset.i].precio = Math.max(0, Math.round(Number(el.value.replace(/\D/g, '')) || 0)); $('#totalC').textContent = plata(suma(UI.carrito, (x) => x.cant * x.precio)); }; });
    const cp = $('.cobrarpie'); if (cp) new IntersectionObserver((x) => { cp.hidden = x[0].isIntersecting; }).observe($('#carrito'));
    const sv = $('#selV'), sm = $('#selM'); if (sv) sv.onchange = () => { UI.vendedor = sv.value; }; if (sm) sm.onchange = () => { UI.metodoL = sm.value; };
  };
  return '<div class="fila entre"><h1>Local</h1><button class="btn b"' + on(() => verProd(null)) + '>+ Sumar producto o servicio</button></div>' +
    '<div class="fila" style="align-items:flex-start">' +
    '<div class="caja" style="flex:3 1 520px"><div class="fila entre"><h2>Venta rápida</h2><input id="buscarP" placeholder="Buscar llave, cilindro, copia…" style="max-width:260px" value="' + esc(UI.buscarP) + '"></div>' +
    '<div class="muted">Tocá lo que se lleva. Las copias descuentan solas la llave virgen.</div><div class="prods">' +
    visibles.map((p) => { const d = disp(p), sin = d != null && d <= 0; return '<button class="prod' + (sin ? ' sin' : '') + '"' + on(() => { if (sin) return toast('No queda stock de ' + (p.tipo === 'producto' ? p.nombre : prodN(p.consume))); const x = UI.carrito.find((c) => c.id === p.id); if (x) x.cant++; else UI.carrito.push({ id: p.id, nombre: p.nombre, cant: 1, precio: p.precio }); render(); }) + '><span class="pn">' + esc(p.nombre.replace(/ \(ejemplo\)$/, '')) + '</span><span class="pp">' + plata(p.precio) + '</span><span class="ps">' + (d == null ? 'Servicio' : sin ? 'Sin stock' : 'Quedan ' + d) + '</span></button>'; }).join('') +
    (visibles.length ? '' : '<div class="muted">No hay nada con ese nombre.</div>') + '</div></div>' +
    '<div class="caja carrito" id="carrito" style="flex:2 1 340px"><h2>Cobrar</h2>' +
    (UI.carrito.length ? UI.carrito.map((x, i) => '<div class="lin"><div style="flex:1"><b>' + esc(x.nombre.replace(/ \(ejemplo\)$/, '')) + '</b><div class="fila" style="gap:6px;margin-top:4px"><button class="mini"' + on(() => { x.cant--; if (!x.cant) UI.carrito.splice(i, 1); render(); }) + '>−</button><b>' + x.cant + '</b><button class="mini"' + on(() => { x.cant++; render(); }) + '>+</button><span class="muted">× $</span><input class="pz" data-i="' + i + '" value="' + x.precio + '" inputmode="numeric" style="width:100px"></div></div><button class="x"' + on(() => { UI.carrito.splice(i, 1); render(); }) + ' aria-label="Sacar">×</button></div>').join('') : '<div class="muted">Todavía no hay nada. Tocá un producto o servicio.</div>') +
    '<div class="fila entre tot"><span>Total</span><b id="totalC">' + plata(total) + '</b></div>' +
    '<div class="grid2"><label>Vendió<select id="selV">' + S.config.vendedores.map((v) => '<option' + (v === UI.vendedor ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select></label><label>Cómo pagó<select id="selM">' + Object.entries(METODOS).map(([k, v]) => '<option value="' + k + '"' + (k === UI.metodoL ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></label></div>' +
    '<button class="btn" style="min-height:52px;font-size:16px"' + on(cobrarLocal) + (UI.carrito.length ? '' : ' disabled') + '>Cobrar ' + plata(total) + '</button></div></div>' +
    '<div class="cards">' +
    card('Vendido hoy', plata(suma(vh, (v) => v.total)), vh.length + ' ventas · margen ' + plata(suma(vh, (v) => v.cuentas.margen)), () => listaVentas('Ventas de hoy', vh), '#c9a227') +
    card('Ventas del mes', plata(suma(vm, (v) => v.total)), vm.length + ' ventas · ticket ' + plata(vm.length ? suma(vm, (v) => v.total) / vm.length : 0), () => listaVentas('Ventas del mes', vm)) +
    card('Ganancia del mes', plata(suma(vm, (v) => v.cuentas.margen)), pct(suma(vm, (v) => v.cuentas.margen), suma(vm, (v) => v.total)) + ' después de costo, impuestos y comisiones', () => modal('Lo que más deja este mes', tablaProductos(vm))) +
    card('Stock bajo', bajos.length, bajos.length ? 'Hay que reponer' : 'Todo con stock', () => modal('Stock bajo', bajos.length ? tablaStock(bajos) : '<div class="muted">Nada por debajo del mínimo.</div>'), bajos.length ? '#b42318' : null) +
    card('Stock valorizado', plata(valor), conStock.length + ' productos, a precio de costo', () => modal('Stock valorizado', tablaStock(conStock))) +
    '</div>' +
    '<div class="caja"><div class="fila entre"><h2>Stock</h2><span class="muted">Tocá un producto para reponer, contar o cambiarle el precio.</span></div>' + tablaStock(activos()) + '</div>' +
    '<div class="caja"><div class="fila entre"><h2>Últimas ventas</h2><button class="btn b"' + on(() => listaVentas('Todas las ventas del local', S.ventas)) + '>Ver todas</button></div>' + tablaVentas(S.ventas.slice(-15).reverse()) + '</div>' +
    (UI.carrito.length ? '<button class="btn cobrarpie"' + on(() => $('#carrito').scrollIntoView({ block: 'center' })) + '>Ir a cobrar ' + plata(total) + '</button>' : '');
}
document.addEventListener('input', (e) => { if (e.target.id === 'buscarP') { UI.buscarP = e.target.value; const pos = e.target.selectionStart; render(); const b = $('#buscarP'); b.focus(); b.setSelectionRange(pos, pos); } });
async function cobrarLocal() {
  if (!UI.carrito.length) return;
  const total = suma(UI.carrito, (x) => x.cant * x.precio);
  const items = UI.carrito.map((x) => ({ producto: x.id, cant: x.cant, precio: x.precio }));
  await hacer('/api/ventas', { items, metodo: UI.metodoL, vendedor: UI.vendedor }, 'Cobrado ' + plata(total) + ' (' + METODOS[UI.metodoL] + ')');
  UI.carrito = []; render();
}
function tablaStock(ps) {
  const mes = ventasL(rango('mes')), vend = {};
  mes.forEach((v) => v.items.forEach((it) => { vend[it.producto] = (vend[it.producto] || 0) + it.cant; }));
  return '<div class="scroll"><table><thead><tr><th>Producto o servicio</th><th>Rubro</th><th class="num">Stock</th><th class="num">Mínimo</th><th class="num">Costo</th><th class="num">Precio</th><th class="num">Margen</th><th class="num">Vendidos en el mes</th></tr></thead><tbody>' +
    ps.slice().sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === 'producto' ? -1 : 1) || (a.categoria || '').localeCompare(b.categoria || '')).map((p) => {
      const costo = p.costo + (p.consume ? (S.productos.find((x) => x.id === p.consume) || {}).costo || 0 : 0);
      const bajo = p.tipo === 'producto' && p.stock <= p.minimo;
      return '<tr class="click"' + on(() => verProd(p.id)) + '><td><b>' + esc(p.nombre) + '</b>' + (p.consume ? '<div class="muted">Gasta: ' + esc(prodN(p.consume)) + '</div>' : '') + '</td><td>' + esc(p.categoria) + '</td><td class="num' + (bajo ? ' neg' : '') + '">' + (p.tipo === 'producto' ? '<b>' + p.stock + '</b>' : '—') + '</td><td class="num">' + (p.tipo === 'producto' ? p.minimo : '') + '</td><td class="num">' + plata(costo) + '</td><td class="num">' + plata(p.precio) + '</td><td class="num">' + pct(p.precio - costo, p.precio) + '</td><td class="num">' + (vend[p.id] || 0) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
}
function verProd(id) {
  const p = S.productos.find((x) => x.id === id) || { nombre: '', tipo: 'producto', categoria: '', costo: 0, precio: 0, stock: 0, minimo: 0, consume: null, activo: true };
  const prods = S.productos.filter((x) => x.tipo === 'producto' && x.id !== id && x.activo !== false);
  const movs = S.stock_mov.filter((m) => m.producto === id).slice().reverse().slice(0, 60);
  const vs = S.ventas.filter((v) => v.items.some((it) => it.producto === id)).slice().reverse();
  const vm = ventasL(rango('mes')).filter((v) => v.items.some((it) => it.producto === id));
  const usos = S.urgencias.filter((u) => u.material_stock && u.material_stock.producto === id);
  let h = '<form id="fp" class="grid2"><label>Nombre<input name="nombre" value="' + esc(p.nombre) + '" required></label><label>Es<select name="tipo" id="tipoP"><option value="producto"' + (p.tipo === 'producto' ? ' selected' : '') + '>Producto (tiene stock)</option><option value="servicio"' + (p.tipo === 'servicio' ? ' selected' : '') + '>Servicio (copia, codificación…)</option></select></label><label>Rubro<input name="categoria" value="' + esc(p.categoria) + '" placeholder="Llaves vírgenes, Cerraduras, Copias…"></label>' +
    '<label>Precio de venta ($)<input name="precio" inputmode="numeric" value="' + p.precio + '" required></label><label>Costo ($)' + '<input name="costo" inputmode="numeric" value="' + p.costo + '"></label>' +
    '<label class="soloP">Stock mínimo (avisa al bajar de acá)<input name="minimo" inputmode="numeric" value="' + p.minimo + '"></label>' + (id ? '' : '<label class="soloP">Stock inicial<input name="stock" inputmode="numeric" value="0"></label>') +
    '<label class="soloS">Gasta del stock (ej.: la copia gasta una llave virgen)<select name="consume"><option value="">Nada</option>' + prods.map((x) => '<option value="' + x.id + '"' + (x.id === p.consume ? ' selected' : '') + '>' + esc(x.nombre) + '</option>').join('') + '</select></label>' +
    '<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="activo"' + (p.activo !== false ? ' checked' : '') + '> A la venta</label><div class="fila"><button class="btn">Guardar</button></div></form>';
  if (id && p.tipo === 'producto') h += '<div class="caja" style="background:#fafafa"><div class="fila entre"><b>Stock: <span class="' + (p.stock <= p.minimo ? 'neg' : 'pos') + '">' + p.stock + '</span></b><span class="muted">Valorizado ' + plata(p.stock * p.costo) + ' · ' + vm.reduce((a, v) => a + v.items.filter((it) => it.producto === id).reduce((b, it) => b + it.cant, 0), 0) + ' vendidos este mes' + (usos.length ? ' · ' + usos.length + ' usados en urgencias' : '') + '</span></div>' +
    '<form id="frep" class="fila"><input name="cant" inputmode="numeric" placeholder="Cuántos entraron" style="max-width:160px"><input name="costo" inputmode="numeric" placeholder="Costo unitario nuevo (opcional)" style="max-width:240px"><input name="detalle" placeholder="Proveedor o detalle" style="max-width:220px"><button class="btn n">Reponer</button></form>' +
    '<form id="fcont" class="fila"><input name="contado" inputmode="numeric" placeholder="Conté y hay…" style="max-width:160px"><button class="btn b">Ajustar al conteo</button><span class="muted">Para el inventario: deja el stock en lo que contaste y anota la diferencia.</span></form></div>';
  if (movs.length) h += '<div class="caja"><b>Movimientos de stock</b><div class="scroll"><table><thead><tr><th>Cuándo</th><th>Qué pasó</th><th class="num">Cantidad</th><th class="num">Quedó</th></tr></thead><tbody>' + movs.map((m) => '<tr' + (m.ref ? ' class="click"' + on(() => (/^V-/.test(m.ref) ? verVenta(m.ref) : verUrg(m.ref))) : '') + '><td>' + hora(m.t) + '</td><td>' + esc(m.motivo) + (m.quien && m.quien !== 'central' ? ' · ' + esc(m.quien) : '') + '</td><td class="num ' + (m.cant < 0 ? 'neg' : 'pos') + '">' + (m.cant > 0 ? '+' : '') + m.cant + '</td><td class="num">' + m.queda + '</td></tr>').join('') + '</tbody></table></div></div>';
  if (id && vs.length) h += '<h3>Ventas (' + vs.length + ')</h3>' + tablaVentas(vs.slice(0, 50));
  modal(id ? p.nombre : 'Sumar producto o servicio', h, (m) => {
    const q = (s) => m.querySelector(s);
    const ver = () => { const pr = q('#tipoP').value === 'producto'; m.querySelectorAll('.soloP').forEach((e) => { e.style.display = pr ? '' : 'none'; }); m.querySelectorAll('.soloS').forEach((e) => { e.style.display = pr ? 'none' : ''; }); };
    q('#tipoP').onchange = ver; ver();
    q('#fp').onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.activo = !!d.activo; d.id = id; await hacer('/api/productos', d, 'Guardado'); id ? verProd(id) : cerrarModal(); };
    if (q('#frep')) q('#frep').onsubmit = async (e) => { e.preventDefault(); await hacer('/api/productos/' + id + '/stock', Object.fromEntries(new FormData(e.target)), 'Stock repuesto'); verProd(id); };
    if (q('#fcont')) q('#fcont').onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); if (d.contado === '') return toast('Poné cuántos contaste'); await hacer('/api/productos/' + id + '/stock', d, 'Stock ajustado'); verProd(id); };
  });
}
function verVenta(id) {
  const v = S.ventas.find((x) => x.id === id); if (!v) return;
  const c = v.cuentas;
  modal('Venta ' + v.id, '<div class="fila"><b>' + hora(v.fecha) + '</b><span class="muted">Vendió ' + esc(v.vendedor) + ' · ' + esc(METODOS[v.metodo]) + '</span>' + (v.anulada ? '<span class="est e-cancelada">Anulada ' + hora(v.anulada_en) + (v.motivo ? ': ' + esc(v.motivo) : '') + '</span>' : '') + '</div>' +
    '<div class="scroll"><table><thead><tr><th>Qué</th><th class="num">Cant.</th><th class="num">Precio</th><th class="num">Subtotal</th><th class="num">Costo</th></tr></thead><tbody>' + v.items.map((it) => '<tr class="click"' + on(() => verProd(it.producto)) + '><td><b>' + esc(it.nombre) + '</b></td><td class="num">' + it.cant + '</td><td class="num">' + plata(it.precio) + '</td><td class="num">' + plata(it.subtotal) + '</td><td class="num">' + plata(it.costo) + '</td></tr>').join('') + '</tbody></table></div>' +
    (c ? '<div class="caja" style="background:#fafafa"><b>La plata de esta venta</b><div class="grid2">' + [['Cobrado', c.total], ['Impuestos', -c.impuestos], ['Comisión de cobro', -c.comision], ['Costo de lo vendido', -c.costo], ['Ganancia', c.margen]].map(([l, x]) => '<div><div class="muted">' + l + '</div><b>' + plata(x) + '</b></div>').join('') + '</div></div>' : '') +
    (v.anulada ? '' : '<div class="fila"><button class="btn r" id="bAn">Anular venta</button><span class="muted">Devuelve al stock lo que se había descontado.</span></div>'), (m) => {
    const b = m.querySelector('#bAn'); if (b) b.onclick = async () => { const motivo = prompt('¿Por qué se anula?'); if (motivo === null) return; await hacer('/api/ventas/' + id + '/anular', { motivo }, 'Venta anulada'); verVenta(id); };
  });
}

function tecnicos() {
  const r = rango('mes');
  const filas = S.tecnicos.map((t) => {
    const us = cerradas(r).filter((u) => u.tecnico === t.id), abierta = S.urgencias.find((u) => (u.tecnico === t.id && ['asignada', 'en_camino', 'en_lugar', 'presupuestada'].includes(u.estado)) || u.ofrecida_a === t.id);
    const estado = !t.activo ? 'De baja' : abierta ? 'En ' + abierta.id : t.disponible ? 'Libre' : t.pausa_hasta ? 'En pausa hasta ' + hora(t.pausa_hasta) : 'No disponible';
    const d = t.desempeno, dato = (l, v) => '<span><small>' + l + '</small><b>' + v + '</b></span>';
    return '<button class="tecn"' + on(() => verTec(t.id)) + '><span class="tn">' + esc(t.nombre) + '</span><span class="est ' + (estado === 'Libre' && t.en_horario ? 'e-cerrada' : abierta ? 'e-en_camino' : 'e-cancelada') + '">' + (estado === 'Libre' && !t.en_horario ? 'Fuera de horario' : estado) + '</span>' +
      '<span class="tl"><b>Fuerte en:</b> ' + esc(fuerteEn(t)) + '<br><b>Horario:</b> ' + esc(horarioT(t)) + '<br><b>Zonas complicadas:</b> ' + (t.va_complicadas === false ? 'no va' : 'va') + '</span>' +
      '<span class="td">' + dato('Prioridad', (d ? d.efectiva : t.prioridad || 5) + (d && d.ajuste ? ' <small>' + (d.ajuste > 0 ? 'bajó' : 'subió') + '</small>' : '')) + dato('Acepta', aceptaT(t)) + dato('Rechazos', (t.rechazos || 0) + (t.vencidas || 0)) + dato('Calificación', t.cal_n ? (t.cal_sum / t.cal_n).toFixed(1).replace('.', ',') : '—') +
      dato('Trabajos', us.length) + dato('Facturó', plata(suma(us, (u) => u.cuentas.precio))) + dato('Su parte', plata(suma(us, (u) => u.cuentas.parte_tecnico))) + dato('A la empresa', plata(suma(us, (u) => u.cuentas.empresa))) + '</span></button>';
  }).join('');
  return '<div class="fila entre"><h1>Técnicos</h1><button class="btn"' + on(() => verTec(null)) + '>+ Sumar técnico</button></div><div class="muted" style="max-width:75ch">Cada urgencia se ofrece primero a los fuertes en ese trabajo, y entre ellos por prioridad (1 = primero). La prioridad se corrige sola: baja al que deja pasar urgencias y sube al que acepta rápido. Trabajos y plata: este mes. Tocá un técnico para editarlo o copiar su link.</div><div class="tecns">' + filas + '</div>';
}
function verTec(id) {
  const t = S.tecnicos.find((x) => x.id === id) || { nombre: '', telefono: '', zona: S.config.zonas[0], parte_pct: 0, activo: true, disponible: true };
  const link = t.token ? location.origin + BASE + '/t/' + t.token : '';
  const us = S.urgencias.filter((u) => u.tecnico === t.id && u.estado === 'cerrada').reverse();
  modal(id ? t.nombre : 'Sumar técnico', '<form id="ft" class="grid2"><label>Nombre<input name="nombre" value="' + esc(t.nombre) + '" required></label><label>Teléfono<input name="telefono" value="' + esc(t.telefono) + '"></label><label>Prioridad (1 = el que siempre está)<input name="prioridad" inputmode="numeric" value="' + (t.prioridad || 5) + '"></label><label>Zona (sólo desempata)<select name="zona">' + S.config.zonas.map((z) => '<option' + (z === t.zona ? ' selected' : '') + '>' + esc(z) + '</option>').join('') + '</select></label>' +
    ESP.map(([k, n]) => '<label>' + n + '<select name="esp_' + k + '">' + [['fuerte', 'Fuerte: va primero'], ['hace', 'Lo hace'], ['no', 'No lo hace']].map(([v, l]) => '<option value="' + v + '"' + (nivelT(t, k) === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>').join('') +
    '<label>Desde (hora)<input name="desde" inputmode="numeric" value="' + (t.desde ?? 0) + '"></label><label>Hasta (hora; si es de noche, ej. 18 a 6)<input name="hasta" inputmode="numeric" value="' + (t.hasta ?? 24) + '"></label>' +
    '<div><div class="muted">Días que trabaja</div><div class="fila">' + DIAS.map((dn, i) => '<label style="flex-direction:row;align-items:center;gap:4px"><input type="checkbox" name="dia' + i + '"' + (!Array.isArray(t.dias) || !t.dias.length || t.dias.includes(i) ? ' checked' : '') + '>' + dn + '</label>').join('') + '</div></div>' +
    '<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="va_complicadas"' + (t.va_complicadas === false ? '' : ' checked') + '> Va a zonas complicadas</label><label>Su parte (% del neto; 0 = la general, ' + S.config.parte_tecnico_pct + '%)<input name="parte_pct" inputmode="numeric" value="' + (t.parte_pct || 0) + '"></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="activo"' + (t.activo ? ' checked' : '') + '> Activo</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="disponible"' + (t.disponible ? ' checked' : '') + '> Disponible ahora</label><div class="fila"><button class="btn">Guardar</button></div></form>' +
    (id && t.desempeno ? '<div class="caja" style="background:#fafafa"><b>Cómo viene contestando</b><div class="muted">' + (t.desempeno.ofertas ? 'De las últimas ' + t.desempeno.ofertas + ' urgencias que se le ofrecieron aceptó el ' + Math.round(t.desempeno.tasa * 100) + '%' + (t.desempeno.seg != null ? ', en ' + t.desempeno.seg + ' segundos en promedio' : '') + '. ' : 'Todavía no se le ofreció ninguna urgencia. ') + 'Prioridad cargada ' + t.desempeno.base + (t.desempeno.ajuste ? ', ahora ' + t.desempeno.efectiva + (t.desempeno.ajuste > 0 ? ' porque deja pasar urgencias.' : ' porque acepta rápido.') : '.') + (t.desempeno.ofertas < 5 ? ' Se corrige sola desde la 5.ª oferta.' : '') + '</div></div>' : '') +
    (link ? '<div class="caja"><b>Su app (link personal)</b><code>' + esc(link) + '</code><div class="fila"><button class="btn b" id="cp">Copiar link</button><button class="btn r" id="nl">Cambiar link</button></div><div class="muted">Lo abre en el celular y lo guarda en la pantalla de inicio. Si lo pierde o se va, cambiás el link y el viejo deja de andar.</div></div><h3>Sus trabajos cerrados (' + us.length + ')</h3>' + tablaUrg(us.slice(0, 100), ['id', 'tipo', 'zona', 'metodo', 'precio', 'parte', 'empresa', 'cuando']) : ''), (m) => {
    m.querySelector('#ft').onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.activo = !!d.activo; d.disponible = !!d.disponible; d.va_complicadas = !!d.va_complicadas; d.id = id;
      d.especialidades = {}; ESP.forEach(([k]) => { d.especialidades[k] = d['esp_' + k]; delete d['esp_' + k]; });
      d.dias = DIAS.map((x, i) => (d['dia' + i] ? i : null)).filter((x) => x != null); DIAS.forEach((x, i) => delete d['dia' + i]);
      if (!d.dias.length) return toast('Marcá al menos un día');
      await hacer('/api/tecnicos', d, 'Técnico guardado'); cerrarModal(); };
    if (link) { m.querySelector('#cp').onclick = () => { navigator.clipboard.writeText(link); toast('Link copiado'); }; m.querySelector('#nl').onclick = async () => { if (confirm('El link viejo deja de andar. ¿Seguro?')) { await hacer('/api/tecnicos', { id, nuevo_link: true }, 'Link nuevo'); verTec(id); } }; }
  });
}

function periodos() { return '<div class="fila chips">' + [['hoy', 'Hoy'], ['7d', '7 días'], ['mes', 'Este mes'], ['mesant', 'Mes anterior'], ['90d', '90 días'], ['todo', 'Todo']].map(([k, l]) => '<button class="chip' + (UI.periodo === k ? ' on' : '') + '"' + on(() => { UI.periodo = k; render(); }) + '>' + l + '</button>').join('') + '</div>'; }

function canales() {
  const r = rango(UI.periodo), filas = porDim(r, 'canal');
  const wa = S.config.whatsapp;
  const linkCanal = (cod) => wa ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Hola, quiero hacer una consulta (ref ' + cod + ')') : '';
  return '<h1>Canales de venta</h1>' + periodos() +
    '<div class="caja"><h2>¿Qué canal trae plata y cuál la come?</h2><div class="scroll"><table><thead><tr><th>Canal</th><th class="num">Consultas</th><th class="num">Trabajos</th><th class="num">Cierre</th><th class="num">Ventas</th><th class="num">Ticket</th><th class="num">Margen empresa</th><th class="num">Publicidad</th><th class="num">Costo por trabajo</th><th class="num">Retorno</th><th class="num">Resultado</th></tr></thead><tbody>' +
    filas.map((f) => '<tr class="click"' + on(abrirDim(f, 'Canal ' + f.k + ' · ' + rango(UI.periodo)[2], ['id', 'tipo', 'zona', 'tecnico', 'precio', 'empresa', 'cuando'], 'margen empresa ' + plata(f.margen) + ', publicidad ' + plata(f.pub))) + '><td><b>' + esc(f.k) + '</b></td><td class="num">' + f.entradas + '</td><td class="num">' + f.trabajos + '</td><td class="num">' + f.cierre + '</td><td class="num">' + plata(f.ventas) + '</td><td class="num">' + plata(f.ticket) + '</td><td class="num">' + plata(f.margen) + '</td><td class="num">' + plata(f.pub) + '</td><td class="num">' + (f.pub && f.trabajos ? plata(f.pub / f.trabajos) : '—') + '</td><td class="num">' + (f.pub ? (f.ventas / f.pub).toFixed(1).replace('.', ',') + 'x' : '—') + '</td><td class="num ' + (f.resultado >= 0 ? 'pos' : 'neg') + '"><b>' + plata(f.resultado) + '</b></td></tr>').join('') +
    '</tbody></table></div><div class="muted">Retorno = ventas ÷ publicidad. Resultado = lo que le queda a la empresa del canal menos lo que se gastó en él. La publicidad se carga en Gastos. El local cuenta cada venta de mostrador como un trabajo.</div></div>' +
    '<div class="caja"><h2>Conexión de cada canal</h2><div class="muted">Todos los canales entran al mismo WhatsApp del Boti. Cada uno lleva su código en el primer mensaje, así cada consulta queda marcada con su origen.</div>' +
    (wa ? '' : '<div class="aviso">Falta cargar el número de WhatsApp del Boti en Configuración para armar los links.</div>') +
    '<div class="scroll"><table><thead><tr><th>Canal</th><th>Código</th><th>Dónde va el link</th><th>Link de entrada</th></tr></thead><tbody>' +
    Object.entries(S.config.codigos).map(([cod, canal]) => { const l = linkCanal(cod); return '<tr><td><b>' + esc(canal) + '</b></td><td>' + cod + '</td><td>' + ({ Google: 'Perfil de Google (botón WhatsApp)', 'Google Ads': 'Anuncios de Google. La página de urgencias ya lo lleva puesto', Instagram: 'Bio, historias destacadas y anuncios', Facebook: 'Botón de la página y anuncios', Web: 'Botón de la web cerrajeriapuan.com.ar', Llamada: 'Lo carga el Boti de llamadas', Recomendación: 'El link que le mandamos al cliente para recomendar' }[canal] || '') + '</td><td>' + (l ? '<button class="btn b"' + on(() => { navigator.clipboard.writeText(l); toast('Link de ' + canal + ' copiado'); }) + '>Copiar link</button>' : '—') + '</td></tr>'; }).join('') +
    '</tbody></table></div><div class="muted">Entrada del Boti: <code>POST ' + esc(API || location.origin) + '/api/boti/urgencias</code> con el token de Configuración. Manda nombre, teléfono, dirección, zona, tipo, detalle y el primer mensaje.</div></div>';
}

function resultados() {
  const r = rango(UI.periodo), P = pyl(r);
  const linea = (l, v, clase, fn) => '<div class="r' + (clase ? ' ' + clase : '') + '"' + on(fn) + '><span>' + l + '</span><span>' + plata(v) + ' <span class="muted">' + pct(Math.abs(v), P.ventas) + '</span></span></div>';
  const lista = (t, cols) => () => listaModal(t + ' · ' + r[2], P.us, cols);
  const gl = (tipo) => () => { const gs = gastos(r, tipo); modal((tipo === 'publicidad' ? 'Publicidad' : 'Estructura') + ' · ' + r[2], '<div class="scroll"><table><thead><tr><th>Fecha</th><th>Canal</th><th>Detalle</th><th class="num">Monto</th></tr></thead><tbody>' + gs.map((g) => '<tr><td>' + g.fecha.split('-').reverse().join('/') + '</td><td>' + esc(g.canal) + '</td><td>' + esc(g.detalle) + '</td><td class="num">' + plata(g.monto) + '</td></tr>').join('') + '</tbody></table></div>'); };
  const D = porDim(r, UI.dim), max = Math.max(1, ...D.map((d) => Math.abs(d.margen)));
  const k = (l, v, s, fn) => card(l, v, s, fn);
  const ent = entradas(r).length;
  return '<h1>Estado de resultados</h1>' + periodos() +
    '<div class="cards">' + k('Trabajos', P.us.length, ent + ' consultas · ' + cierre(entradas(r)) + ' terminó en trabajo', lista('Trabajos', ['id', 'tipo', 'canal', 'tecnico', 'metodo', 'precio', 'empresa', 'cuando'])) +
    k('Ticket promedio', plata(P.us.length ? P.ventasU / P.us.length : 0), 'Por urgencia · local ' + plata(P.vs.length ? P.ventasL / P.vs.length : 0) + ' por venta', lista('Tickets', ['id', 'tipo', 'precio', 'cuando'])) +
    k('Margen por trabajo', plata(P.us.length ? P.empresa / P.us.length : 0), 'Lo que queda a la empresa, antes de gastos', lista('Margen por trabajo', ['id', 'tipo', 'precio', 'parte', 'empresa'])) +
    k('Costo de conseguir un trabajo', plata(P.us.length ? P.pub / P.us.length : 0), 'Publicidad ÷ trabajos', () => ir('canales')) +
    k('Punto de equilibrio', P.us.length && P.empresa ? Math.max(0, Math.ceil((P.pub + P.estr - P.margenL) / (P.empresa / P.us.length))) + ' trabajos' : '—', 'Para cubrir publicidad y estructura', () => modal('Punto de equilibrio', '<p>Hay <b>' + plata(P.pub + P.estr) + '</b> de publicidad y estructura. El local ya cubre <b>' + plata(P.margenL) + '</b>. Con un margen promedio de <b>' + plata(P.us.length ? P.empresa / P.us.length : 0) + '</b> por urgencia, el resto se paga con <b>' + (P.us.length && P.empresa ? Math.max(0, Math.ceil((P.pub + P.estr - P.margenL) / (P.empresa / P.us.length))) : '—') + '</b> urgencias en el período. Se hicieron <b>' + P.us.length + '</b>.</p>')) + '</div>' +
    '<div class="fila" style="align-items:flex-start">' +
    '<div class="caja pyl" style="flex:1 1 350px"><h2>De la venta a la ganancia</h2><div class="muted">Tocá cualquier línea para ver de dónde sale.</div>' +
    linea('Ventas (cobrado a clientes)', P.ventas, 't', () => modal('Ventas · ' + r[2], '<div class="pyl"><div class="r" id="vU"><span>Urgencias (' + P.us.length + ')</span><span>' + plata(P.ventasU) + '</span></div><div class="r" id="vL"><span>Local (' + P.vs.length + ' ventas)</span><span>' + plata(P.ventasL) + '</span></div></div>', (m) => { m.querySelector('#vU').onclick = lista('Ventas de urgencias', ['id', 'tipo', 'canal', 'metodo', 'precio', 'cuando']); m.querySelector('#vL').onclick = () => listaVentas('Ventas del local · ' + r[2], P.vs); })) +
    linea('&nbsp;&nbsp;· Urgencias', P.ventasU, '', lista('Ventas de urgencias', ['id', 'tipo', 'canal', 'metodo', 'precio', 'cuando'])) +
    linea('&nbsp;&nbsp;· Local (mostrador)', P.ventasL, '', () => listaVentas('Ventas del local · ' + r[2], P.vs)) +
    linea('− Impuestos (' + S.config.impuestos_pct + '%)', -P.impuestos, '', lista('Impuestos', ['id', 'precio', 'cuando'])) +
    linea('− Comisiones de cobro', -P.comisiones, '', () => { const m = {}; P.us.forEach((u) => { m[u.metodo] = m[u.metodo] || [0, 0, 0]; m[u.metodo][0]++; m[u.metodo][1] += u.cuentas.precio; m[u.metodo][2] += u.cuentas.comision; }); P.vs.forEach((v) => { m[v.metodo] = m[v.metodo] || [0, 0, 0]; m[v.metodo][0]++; m[v.metodo][1] += v.total; m[v.metodo][2] += v.cuentas.comision; }); modal('Comisiones por medio de pago · ' + r[2], '<table><thead><tr><th>Medio</th><th class="num">Cobros</th><th class="num">Cobrado</th><th class="num">Comisión %</th><th class="num">Comisión</th></tr></thead><tbody>' + Object.entries(m).map(([k, v]) => '<tr><td>' + METODOS[k] + '</td><td class="num">' + v[0] + '</td><td class="num">' + plata(v[1]) + '</td><td class="num">' + S.config.comision_pct[k] + '%</td><td class="num">' + plata(v[2]) + '</td></tr>').join('') + '</tbody></table>'); }) +
    linea('− Material de urgencias', -P.material, '', lista('Material', ['id', 'tipo', 'precio', 'cuando'])) +
    linea('− Costo de lo vendido en el local', -P.mercaderia, '', () => modal('Costo de lo vendido en el local · ' + r[2], tablaProductos(P.vs))) +
    linea('Ingreso neto', P.neto, 't', lista('Ingreso neto', ['id', 'precio', 'parte', 'empresa'])) +
    linea('− Pago a técnicos', -P.tecnicos, '', () => ir('tecnicos')) +
    linea('Margen de la empresa', P.empresa + P.margenL, 't', () => modal('Margen de la empresa · ' + r[2], '<p>Urgencias: <b>' + plata(P.empresa) + '</b> (después de pagarle a los técnicos). Local: <b>' + plata(P.margenL) + '</b> (sin comisión de vendedor: venden Lautaro y Matías).</p>')) +
    linea('− Publicidad', -P.pub, '', gl('publicidad')) +
    linea('− Estructura (sistema, central, alquiler)', -P.estr, '', gl('estructura')) +
    linea('Resultado operativo', P.resultado, 'f', () => modal('Resultado operativo · ' + r[2], '<p>Ventas ' + plata(P.ventas) + ' − impuestos, comisiones, material y costo de lo vendido ' + plata(P.impuestos + P.comisiones + P.material + P.mercaderia) + ' − técnicos ' + plata(P.tecnicos) + ' − publicidad ' + plata(P.pub) + ' − estructura ' + plata(P.estr) + ' = <b>' + plata(P.resultado) + '</b> (' + pct(P.resultado, P.ventas) + ' de las ventas).</p>')) +
    '</div>' +
    '<div class="caja ajust" style="flex:2.4 1 600px"><h2>¿Dónde se gana?</h2><div><div class="fila chips">' + [['canal', 'Canal'], ['zona', 'Zona'], ['tecnico', 'Técnico'], ['tipo', 'Trabajo'], ['metodo', 'Medio de pago']].map(([k, l]) => '<button class="chip' + (UI.dim === k ? ' on' : '') + '"' + on(() => { UI.dim = k; render(); }) + '>' + l + '</button>').join('') + '</div></div>' +
    '<div class="scroll"><table><thead><tr><th>' + { canal: 'Canal', zona: 'Zona', tecnico: 'Técnico', tipo: 'Trabajo', metodo: 'Medio' }[UI.dim] + '</th><th class="num">Trabajos</th><th class="num">Ventas</th><th class="num">Ticket</th><th class="num">Margen empresa</th>' + (UI.dim === 'canal' ? '<th class="num">Publicidad</th><th class="num">Resultado</th>' : '') + '</tr></thead><tbody>' +
    D.map((d) => '<tr class="click"' + on(abrirDim(d, d.k + ' · ' + r[2], ['id', 'tipo', 'canal', 'tecnico', 'precio', 'parte', 'empresa'])) + '><td><b>' + esc(d.k) + '</b><div class="barra" style="width:' + Math.max(2, Math.abs(d.margen) / max * 100) + '%"></div></td><td class="num">' + d.trabajos + '</td><td class="num">' + plata(d.ventas) + '</td><td class="num">' + plata(d.ticket) + '</td><td class="num">' + plata(d.margen) + '</td>' + (UI.dim === 'canal' ? '<td class="num">' + plata(d.pub) + '</td><td class="num ' + (d.resultado >= 0 ? 'pos' : 'neg') + '"><b>' + plata(d.resultado) + '</b></td>' : '') + '</tr>').join('') +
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
    '</div><div class="caja"><h2>Mes a mes</h2><div class="muted">Tocá un mes para ver sus trabajos.</div><div class="scroll"><table><thead><tr><th>Mes</th><th class="num">Consultas</th><th class="num">Trabajos</th><th class="num">Cierre</th><th class="num">Ventas</th><th></th><th class="num">Ticket urgencia</th><th class="num">Publicidad</th><th class="num">Resultado</th><th class="num">Margen</th></tr></thead><tbody>' +
    meses.slice().reverse().map((m) => '<tr class="click"' + on(() => listaModal(m.nombre, m.us, ['id', 'tipo', 'canal', 'tecnico', 'precio', 'empresa', 'cuando'])) + '><td><b>' + m.nombre + '</b></td><td class="num">' + m.entradas + '</td><td class="num">' + m.us.length + '</td><td class="num">' + cierre(entradas(m.r)) + '</td><td class="num">' + plata(m.ventas) + '</td><td style="width:160px"><div class="barra" style="width:' + Math.max(2, m.ventas / maxV * 150) + 'px"></div></td><td class="num">' + plata(m.us.length ? m.ventasU / m.us.length : 0) + '</td><td class="num">' + plata(m.pub) + '</td><td class="num ' + (m.resultado >= 0 ? 'pos' : 'neg') + '"><b>' + plata(m.resultado) + '</b></td><td class="num">' + pct(m.resultado, m.ventas) + '</td></tr>').join('') +
    '</tbody></table></div></div>';
}

function liquidaciones() {
  const pend = {};
  S.urgencias.filter((u) => u.estado === 'cerrada' && !u.liquidacion).forEach((u) => { (pend[u.tecnico] = pend[u.tecnico] || []).push(u); });
  const ls = S.liquidaciones.slice().reverse();
  return '<div class="fila entre"><h1>Liquidaciones</h1><button class="btn"' + on(async () => { if (confirm('Se arma la liquidación de cada técnico con todo lo cerrado hasta hoy. ¿Seguimos?')) await hacer('/api/liquidaciones/generar', {}, 'Liquidaciones armadas'); }) + '>Liquidar hasta hoy</button></div>' +
    '<div class="caja"><h2>Lo que se va acumulando</h2><div class="muted">En verde, lo que la empresa le paga al técnico. En rojo, el efectivo que el técnico tiene que rendir. Tocá uno para ver sus trabajos.</div><div class="cards">' +
    Object.entries(pend).map(([tid, us]) => { const s = suma(us, (u) => u.cuentas.a_favor_tecnico); return card(tecN(tid), '<span class="' + (s >= 0 ? 'pos' : 'neg') + '">' + plata(Math.abs(s)) + '</span>', '<b>' + (s >= 0 ? 'Le pagamos' : 'Tiene que rendir') + '</b><br>' + us.length + ' trabajos, efectivo en mano ' + plata(suma(us, (u) => u.cuentas.efectivo_en_mano)), () => listaModal('Sin liquidar · ' + tecN(tid), us, ['id', 'tipo', 'metodo', 'precio', 'parte', 'empresa', 'cuando'], (s >= 0 ? 'le pagamos ' : 'tiene que rendir ') + plata(Math.abs(s)))); }).join('') +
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
    '<div class="caja"><h2>Cargar gasto</h2><form id="fg" class="grid2"><label>Fecha<input type="date" name="fecha" value="' + new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10) + '"></label><label>Tipo<select name="tipo"><option value="publicidad">Publicidad</option><option value="estructura">Estructura</option></select></label><label>Canal (si es publicidad)<select name="canal">' + S.config.canales.map((c) => '<option>' + esc(c) + '</option>').join('') + '</select></label><label>Monto<input name="monto" inputmode="numeric" required></label><label>Detalle<input name="detalle"></label><div class="fila"><button class="btn">Cargar</button></div></form></div>' +
    '<div class="caja"><div class="scroll"><table><thead><tr><th>Gasto</th><th>Fecha</th><th>Detalle</th><th class="num">Monto</th><th></th></tr></thead><tbody>' + gs.map((g) => '<tr><td><b>' + (g.tipo === 'publicidad' ? 'Publicidad' : 'Estructura') + (g.canal ? ' en ' + esc(g.canal) : '') + '</b></td><td>' + g.fecha.split('-').reverse().join('/') + '</td><td>' + esc(g.detalle) + '</td><td class="num">' + plata(g.monto) + '</td><td><button class="btn r"' + on(() => { if (confirm('¿Borrar este gasto?')) hacer('/api/gastos', { borrar: g.id }, 'Borrado'); }) + '>Borrar</button></td></tr>').join('') + '</tbody></table></div></div>';
}

function vigilante() {
  const a = alertas();
  return '<h1>Vigilante</h1><div class="muted">La plata que se pierde sin que nadie se entere. Tocá una alerta para ir a resolverla.</div>' +
    (a.length ? [[3, 'Urgente'], [2, 'Importante'], [1, 'Para mirar']].map(([g, n]) => { const xs = a.filter((x) => (g === 3 ? x.g >= 3 : x.g === g)); return xs.length ? '<section class="vig"><h2>' + n + ' (' + xs.length + ')</h2><div class="lista">' + xs.map((x) => '<button class="ren g' + x.g + '"' + on(() => abrirAlerta(x)) + '><span class="rl">' + esc(x.t) + (x.u ? '<small>' + x.u.id + '</small>' : '') + '</span></button>').join('') + '</div></section>' : ''; }).join('') : '<div class="vacio">Sin alertas. Todo en orden.</div>');
}

function config() {
  const c = S.config;
  UI.despues = () => {
    if (HAY_GOOGLE) cargarGoogle().catch(() => {});
    $('#fclave').onsubmit = async (e) => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), b = e.target.querySelector('button');
      if (!f.actual && !HAY_GOOGLE) return toast('Escribí la clave actual');
      b.disabled = true;
      try { const d = await api('/api/clave', { nueva: f.nueva, ...(f.actual ? { actual: f.actual } : { google: await tokenGoogle() }) }); localStorage.setItem('puan_sesion', d.sesion); e.target.reset(); toast('Clave cambiada'); } catch (_) {}
      b.disabled = false;
    };
    $('#fcfg').onsubmit = (e) => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      const tipos = c.tipos.map((t, i) => ({ id: t.id, nombre: f['tn' + i], min: f['tmin' + i], max: f['tmax' + i] }));
      if (f.tnuevo) tipos.push({ nombre: f.tnuevo, min: 0, max: 0 });
      hacer('/api/config', { impuestos_pct: f.impuestos_pct, parte_tecnico_pct: f.parte_tecnico_pct, oferta_seg: f.oferta_seg, despacho_auto: !!f.despacho_auto, cualquier_zona: !!f.cualquier_zona, avisar_cliente: !!f.avisar_cliente, whatsapp: f.whatsapp, vendedores: f.vendedores.split(','), comision_pct: { efectivo: f.c_efectivo, transferencia: f.c_transferencia, mercadopago: f.c_mercadopago, tarjeta: f.c_tarjeta }, zonas: f.zonas.split('\n'), zonas_complicadas: f.zonas_complicadas, tipos, guardia_activa: !!f.guardia_activa, responsables: [0, 1, 2].map((i) => ({ id: f['rid' + i], nombre: f['rn' + i], telefono: f['rt' + i], desde: f['rd' + i], hasta: f['rh' + i] })).filter((r) => r.nombre || r.telefono) }, 'Configuración guardada');
    };
  };
  const demo = S.tecnicos.some((t) => t.demo);
  return '<h1>Configuración</h1>' + (demo ? '<div class="aviso fila entre"><span>Hay <b>datos de ejemplo</b> cargados para ver el sistema andando. Borralos antes de empezar a usarlo de verdad.</span><button class="btn r"' + on(async () => { if (confirm('Se borran los técnicos, urgencias y gastos de ejemplo. ¿Seguimos?')) await hacer('/api/demo/borrar', {}, 'Datos de ejemplo borrados'); }) + '>Borrar datos de ejemplo</button></div>' : '') +
    '<form id="fcfg" class="caja"><h2>Plata</h2><div class="grid2"><label>Impuestos sobre lo cobrado (IVA + IIBB) %<input name="impuestos_pct" value="' + c.impuestos_pct + '"></label><label>Parte del técnico (% del neto)<input name="parte_tecnico_pct" value="' + c.parte_tecnico_pct + '"></label>' + Object.keys(c.comision_pct).map((k) => '<label>Comisión ' + METODOS[k] + ' %<input name="c_' + k + '" value="' + c.comision_pct[k] + '"></label>').join('') + '</div>' +
    '<div class="muted">Neto = cobrado − impuestos − comisión del medio de pago − material. El técnico se lleva su % del neto; el resto es de la empresa. Los % los confirma el contador.</div>' +
    '<h2>Despacho</h2><div class="grid2"><label>Segundos para aceptar<input name="oferta_seg" value="' + c.oferta_seg + '"></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="despacho_auto"' + (c.despacho_auto ? ' checked' : '') + '> Despacho automático</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="cualquier_zona"' + (c.cualquier_zona ? ' checked' : '') + '> Si no hay técnico libre en la zona, se ofrece a cualquiera</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="avisar_cliente"' + (c.avisar_cliente ? ' checked' : '') + '> El Boti le avisa al cliente cuando el técnico sale (con los minutos) y cuando llega</label><label>WhatsApp del Boti (con 549…)<input name="whatsapp" value="' + esc(c.whatsapp) + '" inputmode="tel"></label></div>' +
    '<h2>Quién recibe cada urgencia</h2><div class="muted">Les llega un WhatsApp y los llaman por WhatsApp, en este orden, hasta que uno elija quién va. Fuera de su horario se los llama al final. Prendido, reemplaza al despacho automático para las urgencias que entran por el Boti.</div><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="guardia_activa"' + (c.guardia_activa ? ' checked' : '') + '> Avisarles a los responsables</label><div class="scroll"><table class="resp"><thead><tr><th>Nombre</th><th>WhatsApp</th><th>Desde (hora)</th><th>Hasta</th></tr></thead><tbody>' + [0, 1, 2].map((i) => { const r = (c.responsables || [])[i] || {}; return '<tr><td><input type="hidden" name="rid' + i + '" value="' + esc(r.id) + '"><input name="rn' + i + '" aria-label="Nombre" value="' + esc(r.nombre) + '"></td><td><input name="rt' + i + '" aria-label="WhatsApp" value="' + esc(r.telefono) + '" inputmode="tel"></td><td><input name="rd' + i + '" aria-label="Desde" value="' + esc(r.desde ?? '') + '" inputmode="numeric"></td><td><input name="rh' + i + '" aria-label="Hasta" value="' + esc(r.hasta ?? '') + '" inputmode="numeric"></td></tr>'; }).join('') + '</tbody></table></div>' +
    '<h2>Local</h2><label>Quiénes venden en el mostrador (separados por coma)<input name="vendedores" value="' + esc(S.config.vendedores.join(', ')) + '"></label>' +
    '<h2>Zonas</h2><label>Una por renglón<textarea name="zonas" rows="5">' + esc(c.zonas.join('\n')) + '</textarea></label>' +
    '<h2>Zonas complicadas</h2><label>Barrios, villas o calles donde no va cualquiera, uno por renglón (ej.: Villa 31, Fuerte Apache)<textarea name="zonas_complicadas" rows="6">' + esc((c.zonas_complicadas || []).join('\n')) + '</textarea></label><div class="muted">Si la dirección o lo que contó el cliente nombra alguna, la urgencia sólo se les ofrece a los técnicos que van a zonas complicadas. También se marca a mano en cada urgencia.</div>' +
    '<h2>Trabajos y lista de precios</h2><div class="muted">Si el técnico presupuesta fuera del rango, te pide el OK. Con 0 no se controla.</div><div class="scroll"><table><thead><tr><th>Trabajo</th><th>Desde $</th><th>Hasta $</th></tr></thead><tbody>' + c.tipos.map((t, i) => '<tr><td><input name="tn' + i + '" value="' + esc(t.nombre) + '"></td><td><input name="tmin' + i + '" value="' + t.min + '" inputmode="numeric"></td><td><input name="tmax' + i + '" value="' + t.max + '" inputmode="numeric"></td></tr>').join('') + '<tr><td><input name="tnuevo" placeholder="Sumar un trabajo"></td><td></td><td></td></tr></tbody></table></div>' +
    '<div class="guardar"><button class="btn">Guardar configuración</button></div></form>' +
    '<form id="fclave" class="caja"><h2>Clave de la central</h2><div class="grid2"><label>Clave actual<input type="password" name="actual" autocomplete="current-password"></label><label>Clave nueva (10 caracteres o más)<input type="password" name="nueva" autocomplete="new-password" minlength="10" required></label></div>' +
    '<div class="muted">' + (HAY_GOOGLE ? 'Si no te acordás la actual, dejala vacía y te pedimos confirmar con Google. ' : '') + 'Al cambiarla se cierra la sesión en los demás equipos.</div><div class="fila"><button class="btn n">Cambiar la clave</button></div></form>' +
    '<div class="caja"><h2>Conexión con el Boti</h2><div>Token: <code>' + esc(c.token_boti) + '</code></div><div class="muted">El Boti crea cada urgencia con <code>POST /api/boti/urgencias</code> y el encabezado <code>Authorization: Bearer &lt;token&gt;</code>, y consulta el estado con <code>GET /api/boti/urgencias/&lt;N°&gt;</code>.</div><div class="fila"><button class="btn r"' + on(async () => { if (confirm('El Boti deja de poder cargar urgencias hasta que le pongas el token nuevo. ¿Seguro?')) await hacer('/api/config', { nuevo_token_boti: true }, 'Token nuevo'); }) + '>Cambiar token</button></div></div>';
}

// ---------- Arranque ----------
document.addEventListener('click', (e) => { const el = e.target.closest('[data-a]'); if (!el) return; const fn = ACC[+el.dataset.a]; if (fn) fn(); });
refrescar().catch(() => {});
// Refresco automático: no interrumpe a quien está escribiendo, y lo que quedó escrito sin guardar se vuelve a poner.
document.addEventListener('input', (e) => { if (e.target.name && e.target.closest('#app form')) e.target.dataset.sucio = '1'; });
const escribiendo = () => ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
async function refrescoSolo() {
  if (!S || $('#modal') || escribiendo()) return;
  const d = await api('/api/estado');
  if ($('#modal') || escribiendo()) return;
  const sucios = [...document.querySelectorAll('#app form [data-sucio]')].map((el) => ({ f: el.form.id, n: el.name, v: el.type === 'checkbox' ? el.checked : el.value }));
  S = d; render();
  sucios.forEach(({ f, n, v }) => { const fo = document.getElementById(f), el = fo && fo.elements[n]; if (!el) return; if (el.type === 'checkbox') el.checked = v; else el.value = v; el.dataset.sucio = '1'; });
}
setInterval(() => refrescoSolo().catch(() => {}), 15000);
