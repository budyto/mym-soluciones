// Hoja de ruta de clientes (22/12/2026). Lee PROCESO (la lista fija de tareas), PASOS (el paso a paso de cada una)
// y las fichas de los clientes.
// - Publicada (admin de mymsoluciones.online): se entra con Google (acceso.js) y las fichas viven en la plataforma de
//   bots (colección hojaRuta, rutas /api/admin/ruta*). Cada cambio queda guardado con quién lo hizo.
// - En la compu (localhost, con clientes.local.js fuera de git): demo local; los cambios quedan en este navegador.
//   Con ?servidor en la dirección se usa el servidor también en localhost.
(function () {
  const P = window.PROCESO;
  const PASOS = window.PASOS || {};
  const OJO = window.OJO || {};
  const MENSAJES = window.MENSAJES || {};
  const ICONOS = window.ICONOS || {};
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]servidor/.test(location.search) && !!(window.CLIENTES && window.CLIENTES.length);
  let CLIENTES = LOCAL ? window.CLIENTES : [];
  // Prueba en la compu contra la plataforma en modo MEMORIA (puerto 8099): localhost/...?servidor&prueba=mail.
  // El servidor real no acepta esos pases: sólo los acepta la plataforma corriendo con MEMORIA=1.
  const PRUEBA = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (location.search.match(/[?&]prueba=([^&]+)/) || [])[1];
  const API = PRUEBA ? 'http://localhost:8099' : String((window.SITE || {}).plataformaApi || '').replace(/\/+$/, '');
  let quien = '';
  async function pedir(ruta, cuerpo) {
    const pase = PRUEBA ? 'prueba:' + decodeURIComponent(PRUEBA) : await ACCESO.token();
    const r = await fetch(API + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + pase }, body: JSON.stringify(cuerpo || {}) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No se pudo guardar. Probá de nuevo.');
    return d;
  }
  function reemplazar(cli) { const i = CLIENTES.findIndex((c) => c.id === cli.id); if (i >= 0) CLIENTES[i] = cli; else CLIENTES.push(cli); }
  const CLAVE = 'mym-ruta-cambios-v1';
  const app = document.getElementById('app');
  const volver = document.getElementById('volver');


  // ---- Cambios guardados en este navegador ----
  function leerCambios() { if (!LOCAL) return {}; try { return JSON.parse(localStorage.getItem(CLAVE) || '{}'); } catch (e) { return {}; } }
  function guardarCambios(c) { if (!LOCAL) return; localStorage.setItem(CLAVE, JSON.stringify(c)); }
  let cambios = leerCambios();
  const hayCambios = () => Object.keys(cambios).some((k) => { const c = cambios[k]; return c && (Object.keys(c.estado || {}).length || (c.historial || []).length); });

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  // Resalta los [FALTA] para que se vean de lejos.
  // Y convierte en link las direcciones de nuestras webs (Budy, 22/12: «todo con link»).
  const DOMINIOS = /(^|[\s(«])((?:mymsoluciones\.online|crm\.creditosmym\.com|grupomym\.online|plomeriamansilla\.com\.ar|(?:www\.)?facebook\.com|(?:www\.)?instagram\.com)(?:\/[^\s<,;)»]*)?)/g;
  const sinPunto = (u) => u.replace(/[.]+$/, '');
  const txt = (s) => esc(s)
    .replace(/\[FALTA\]([^.;]*)/g, '<span class="falta">[FALTA]$1</span>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(DOMINIOS, (m, antes, u) => { const l = sinPunto(u); return `${antes}<a href="https://${l}" target="_blank" rel="noopener">${l}</a>${u.slice(l.length)}`; })
    .replace(/(^|[\s(])((?:demos|propuestas)\/[a-z0-9._\/-]+)/g, (m, antes, u) => { const l = sinPunto(u); return `${antes}<a href="https://mymsoluciones.online/${l}" target="_blank" rel="noopener">${l}</a>${u.slice(l.length)}`; });
  // Links de cada cliente: [clave, nombre, url o null]. Sin url → se muestra como [FALTA].
  const linkDe = (cli, clave) => (cli.links || []).find((l) => l[0] === clave);
  // Sin link: si la tarea ya está hecha o el link trae una nota (cuarto dato), no es algo que falte: se muestra en gris.
  // Los degradés y recortes llevan un id propio cada vez: si se repite, el logo no se dibuja.
  let nIcono = 0;
  const icono = (clave) => { nIcono++; return `<span class="ico">${(ICONOS[clave] || ICONOS.otro || '').replace(/id="(\w+)"/g, `id="$1${nIcono}"`).replace(/url\(#(\w+)\)/g, `url(#$1${nIcono})`)}</span>`; };
  const NOMBRE_LINK = { cuestionario: 'Cuestionario', panel: 'Panel del Boti', maps: 'Google Maps', pdf: 'Propuesta', qr: 'Carteles QR', estandar: 'Estándar', claves: 'Planilla de claves', anuncios: 'Anuncios de Meta', drive: 'Fotos en Drive' };
  const nombreLink = (l) => NOMBRE_LINK[l[0]] || l[1];
  const botonLink = (l, hecha) => l[2] ? `<a class="lnk" href="${esc(l[2])}" target="_blank" rel="noopener">${icono(l[0])}<span>${esc(nombreLink(l))}</span></a>`
    : `<span class="lnk ${l[3] || hecha ? 'nota-lnk' : 'sin'}">${icono(l[0])}<span>${esc(nombreLink(l))}<small>${esc(l[3] || (hecha ? 'sin archivo cargado' : 'falta el link'))}</small></span></span>`;
  // Los links, juntos por tema (Budy, 23/12: «acomodar mejor los links, que tengan logo»).
  const GRUPOS = [['Lo que ve la gente', ['propia', 'demo', 'instagram', 'facebook', 'tiktok', 'maps']], ['Para trabajar', ['claves', 'crm', 'panel', 'anuncios', 'cuestionario', 'drive', 'estandar']], ['Archivos y sistemas', ['pdf', 'qr', 'central']]];
  function linksHTML(cli, soloRedes) {
    const lista = (cli.links || []).filter((l) => soloRedes || l[2]);
    const puestos = GRUPOS.flatMap((g) => g[1]);
    return GRUPOS.slice(0, soloRedes ? 1 : 3).map(([titulo, claves], i) => {
      const suyos = claves.map((k) => lista.find((l) => l[0] === k)).filter(Boolean).concat(i === 2 ? lista.filter((l) => !puestos.includes(l[0])) : []);
      return suyos.length ? `<div class="grupo">${soloRedes ? '' : `<h4>${titulo}</h4>`}<div class="links">${suyos.map((l) => botonLink(l)).join('')}</div></div>` : '';
    }).join('');
  }
  const plata = (n) => '$ ' + Number(n).toLocaleString('es-AR');
  const hoy = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
  const hoyISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fechaLarga = (iso) => { const [a, m, d] = iso.split('-'); return Number(d) + '/' + Number(m) + '/' + a; };

  // ---- Cálculos ----
  function estadoDe(cli, tarea) {
    const propio = (cambios[cli.id] && cambios[cli.id].estado && cambios[cli.id].estado[tarea.id]) || null;
    const base = (cli.estado && cli.estado[tarea.id]) || null;
    const servicioFuera = tarea.servicio !== 'todos' && !(cli.servicios || []).includes(tarea.servicio);
    let e = propio ? propio[0] : base ? base[0] : (servicioFuera ? 'n' : 'f');
    return { e, fecha: propio ? propio[1] : base ? base[1] : '', nota: base ? base[2] : (servicioFuera ? 'No contrató este servicio.' : ''), tocado: !!propio };
  }
  function avanceTramo(cli, tramo) {
    let hechas = 0, total = 0, curso = 0;
    tramo.tareas.forEach((t) => { const { e } = estadoDe(cli, t); if (e === 'n') return; total++; if (e === 'h') hechas++; if (e === 'c') curso++; });
    return { hechas, total, curso, p: total ? Math.round((hechas / total) * 100) : 0 };
  }
  function avance(cli) {
    let h = 0, t = 0;
    P.tramos.filter((tr) => tr.cuenta !== false).forEach((tr) => { const a = avanceTramo(cli, tr); h += a.hechas; t += a.total; });
    return { hechas: h, total: t, p: t ? Math.round((h / t) * 100) : 0 };
  }
  function loQueSigue(cli) {
    for (const tr of P.tramos) {
      if (tr.cuenta === false) continue;
      for (const t of tr.tareas) { const s = estadoDe(cli, t); if (s.e === 'c' || s.e === 'f') return { tramo: tr, tarea: t, s }; }
    }
    return null;
  }

  // ---- Piezas ----
  function rutaHTML(cli) {
    const tramos = P.tramos.filter((tr) => tr.cuenta !== false);
    let ultimoLleno = -1;
    const est = tramos.map((tr, i) => {
      const a = avanceTramo(cli, tr);
      const clase = a.total === 0 ? 'na' : a.p === 100 ? 'lleno' : '';
      if ((a.p === 100 || a.total === 0) && ultimoLleno === i - 1) ultimoLleno = i;
      return `<span class="est ${clase}" title="${esc(tr.nombre)}: ${a.total ? a.hechas + ' de ' + a.total : 'no aplica'}" style="--p:${a.p}"><i></i><b>${tr.n}</b></span>`;
    }).join('');
    const ancho = ultimoLleno < 0 ? 0 : ultimoLleno / (tramos.length - 1);
    return `<div class="ruta" role="img" aria-label="Avance por etapa"><span class="avance" style="width:calc((100% - 20px) * ${ancho})"></span>${est}</div>`;
  }

  function avisoDemo() {
    if (!LOCAL) return `<div class="aviso ok"><span>Entraste como ${esc(quien)}. Lo que toques se guarda para todo el equipo, con tu nombre.</span><button type="button" data-accion="salir">Salir</button></div>`;
    const partes = ['Demo local: nada de esto está publicado.'];
    partes.push('Lo que toques se guarda sólo en este navegador.');
    return `<div class="aviso"><span>${partes.join(' ')}</span>${hayCambios() ? '<button type="button" data-accion="borrar">Deshacer mis cambios</button>' : ''}</div>`;
  }

  // ---- Pantalla: todos los clientes ----
  function vistaLista() {
    volver.hidden = true;
    document.title = 'Hoja de ruta de clientes · MyM Soluciones';
    const activos = CLIENTES.filter((c) => c.situacion !== 'baja');
    const bajas = CLIENTES.filter((c) => c.situacion === 'baja');
    const conPrecio = activos.filter((c) => c.precio && c.precio.monto);
    const abono = conPrecio.reduce((s, c) => s + c.precio.monto * (c.precio.iva === 'mas' ? 1.21 : 1), 0);
    const prom = activos.length ? Math.round(activos.reduce((s, c) => s + avance(c).p, 0) / activos.length) : 0;
    const al100 = activos.filter((c) => avance(c).p === 100).length;

    const tarjetas = activos.map((c) => {
      const a = avance(c), sig = loQueSigue(c);
      const precio = c.precio && c.precio.monto ? plata(c.precio.monto) + (c.precio.iva === 'mas' ? ' + IVA' : '') + ' por mes' : '<span class="falta">[FALTA] precio</span>';
      return `<a class="cli" href="#${esc(c.id)}">
        <div class="l1"><h3>${esc(c.nombre)}</h3><span class="pct">${a.p}<small> %</small></span></div>
        <p class="rub">${esc(c.rubro)}, ${esc(c.zona)}</p>
        ${rutaHTML(c)}
        <p class="sigue"><span>Lo que sigue:</span> ${sig ? esc(sig.tarea.t) + (sig.s.e === 'c' ? ' (en curso)' : '') : 'nada, está al 100 %'}</p>
        <div class="pie"><span class="tag">${precio}</span>${(c.alertas || []).length ? `<span class="tag rojo">${c.alertas.length} ${c.alertas.length === 1 ? 'alerta' : 'alertas'}</span>` : ''}</div>
      </a>`;
    }).join('');

    // Lo que más falta en todos: la guía de qué atacar primero.
    const cuenta = [];
    P.tramos.filter((tr) => tr.cuenta !== false).forEach((tr) => tr.tareas.forEach((t) => {
      const quienes = activos.filter((c) => { const e = estadoDe(c, t).e; return e === 'f' || e === 'c'; });
      if (quienes.length >= 3) cuenta.push({ t, tr, quienes });
    }));
    cuenta.sort((a, b) => b.quienes.length - a.quienes.length || a.tr.n - b.tr.n);

    app.innerHTML = `${avisoDemo()}
      <h1>Hoja de ruta de clientes</h1>
      <p class="sub">Tocá un cliente para ver qué le falta y cómo se hace, paso a paso.</p>
      <div class="resumen">
        <div><b>${activos.length}</b><span>clientes activos</span></div>
        <div><b>${prom} %</b><span>avance promedio</span></div>
        <div><b>${al100}</b><span>al 100 %</span></div>
        <div><b>${abono ? plata(Math.round(abono)) : '—'}</b><span>por mes con IVA (${conPrecio.length} con precio)</span></div>
      </div>
      <div class="lista">${tarjetas}</div>
      ${LOCAL ? '' : `<form class="nueva" id="nuevo-cli"><h2>Cliente nuevo</h2><p class="sub">Los que se dan de alta en la plataforma aparecen solos. Acá se suman los que no pasan por ahí, por ejemplo los que sólo contratan redes.</p>
        <div class="dos"><div><label for="cn">Nombre del negocio</label><input id="cn" required maxlength="80"></div>
        <div><label for="cr">Rubro y zona</label><input id="cr" maxlength="120" placeholder="Taller de chapa, Laferrere"></div></div>
        <fieldset class="servs"><legend>Qué contrató</legend>${[['boti', 'Boti de WhatsApp'], ['web', 'Web'], ['redes', 'Redes'], ['pauta', 'Pauta en Meta']].map(([v, n]) => `<label><input type="checkbox" name="serv" value="${v}"> ${n}</label>`).join('')}</fieldset>
        <div><button class="btn" type="submit">Crear su hoja de ruta</button></div></form>`}
      <h2>Se puede adelantar sin llamar al cliente</h2>
      <p class="sub">Tareas que hacemos nosotros con lo que ya tenemos.</p>
      <div class="adelantar">${activos.map((c) => { const suyas = P.tramos.filter((tr) => tr.cuenta !== false).flatMap((tr) => tr.tareas).filter((t) => ['f', 'c'].includes(estadoDe(c, t).e) && sinLlamar(c, t)); return suyas.length ? `<a href="#${esc(c.id)}"><b>${esc(c.nombre)}</b><span>${suyas.map((t) => esc(t.t)).join(', ')}</span></a>` : ''; }).join('')}</div>
      <h2>Lo que más falta</h2>
      <p class="sub">Tareas que todavía no están hechas en 3 clientes o más.</p>
      <div class="pendientes"><ul>${cuenta.slice(0, 10).map((x) => `<li><b>${x.quienes.length}</b><span>${esc(x.t.t)}<small>Etapa ${x.tr.n}, ${esc(x.tr.nombre)}: ${x.quienes.length === activos.length ? "todos los clientes" : x.quienes.map((c) => esc(c.nombre)).join(", ")}</small></span></li>`).join('') || '<li><span>Nada se repite en 3 clientes o más.</span></li>'}</ul></div>
      ${bajas.length ? `<h2>Bajas</h2><p class="bajas">${bajas.map((c) => `<a href="#${esc(c.id)}">${esc(c.nombre)}</a>, desde el ${esc(c.baja)}`).join('<br>')}</p>` : ''}`;
  }

  // ---- Pantalla: un cliente ----
  let pestana = 'ruta';
  function vistaCliente(cli) {
    volver.hidden = false;
    document.title = cli.nombre + ' · Hoja de ruta';
    const a = avance(cli);
    const baja = cli.situacion === 'baja';
    const nt = a.total - a.hechas, nd = datosSueltos(cli).length;
    const falta = [nt && (nt === 1 ? '1 tarea' : nt + ' tareas'), nd && (nd === 1 ? '1 dato' : nd + ' datos')].filter(Boolean).join(' y ');
    const cab = `<section class="cab">
      <p class="meta">${baja ? 'Baja desde el ' + esc(cli.baja) : 'Cliente desde el ' + esc(cli.alta)}${cli.vendedor ? ', vendió ' + esc(cli.vendedor) : ''}</p>
      <h1>${esc(cli.nombre)}</h1>
      <p class="meta">${esc(cli.rubro)}${cli.zona ? ', ' + esc(cli.zona) : ''}</p>
      ${baja ? '' : `<div class="gran"><b>${a.p} %</b><span>${falta ? (nt + nd === 1 ? 'Falta ' : 'Faltan ') + falta : 'Está todo hecho'}</span></div><div class="barra" aria-hidden="true"><i style="width:${a.p}%"></i></div>`}
      ${(cli.links || []).some((x) => x[2]) ? `<details class="sus-links"><summary>Sus links <span class="abrir" aria-hidden="true"></span></summary>${linksHTML(cli)}</details>` : ''}
      ${(cli.alertas || []).length ? `<ul class="alertas">${cli.alertas.map((x) => `<li>${txt(x)}</li>`).join('')}</ul>` : ''}
    </section>`;
    if (baja) pestana = pestana === 'ruta' ? 'historial' : pestana;
    const tabs = [['ruta', 'Hoja de ruta'], ['datos', 'Datos'], ['historial', 'Historial']].filter((t) => !(baja && t[0] === 'ruta'));
    app.innerHTML = `${avisoDemo()}${cab}
      <nav class="pestanas" role="tablist">${tabs.map(([id, n]) => `<button type="button" role="tab" data-pestana="${id}" aria-selected="${pestana === id}">${n}</button>`).join('')}</nav>
      <div id="cuerpo">${pestana === 'ruta' ? panelRuta(cli) : pestana === 'datos' ? panelDatos(cli) : panelHistorial(cli)}</div>`;
  }

  // ---- La hoja de ruta (Budy, 23/12: «más sencilla, con su paso a paso en cada punto»). Una sola lista: las etapas
  // de principio a fin y, adentro de cada tarea, sus pasos y el botón. Los datos que faltan en la ficha van en su etapa. ----
  const DONDE = {
    contacto: 'Preguntáselo al dueño por WhatsApp, o miralo en el alta de la plataforma (admin → Clientes).',
    redes: 'Buscalo en Meta Business Suite del cliente o en su perfil (Instagram, Facebook, Google).',
    accesos: 'Miralo en Meta Business Suite → Configuración (Socios y Personas) o preguntale a Budy. Anotá sólo dónde está el acceso: la clave nunca va acá.',
  };
  function datosQueFaltan(cli) {
    const out = [];
    const pr = cli.precio || {};
    if (cli.situacion !== 'baja' && !pr.monto) out.push({ id: 'precio', etapa: 'alta', t: 'Precio mensual', donde: 'Sale de la propuesta aceptada o de lo que acordó Budy. Siempre final, con IVA incluido.', nota: pr.nota || '', ej: '650000', num: true });
    ['contacto', 'redes', 'accesos'].forEach((sec) => (cli[sec] || []).forEach((f, i) => {
      if (/\[FALTA\]/.test(String(f[1] || ''))) out.push({ id: sec + ':' + i, etapa: sec === 'redes' ? 'redes' : 'datos', t: f[0], donde: DONDE[sec], nota: String(f[1]).replace(/\[FALTA\]\s*/g, '').trim(), ej: '' });
    }));
    const tareaHecha = (clave) => P.tramos.some((tr) => tr.tareas.some((t) => t.link === clave && ['h', 'n'].includes(estadoDe(cli, t).e)));
    (cli.links || []).forEach((l, i) => {
      if (!l[2] && !l[3] && !tareaHecha(l[0])) out.push({ id: 'link:' + i, link: l[0], etapa: 'datos', t: 'Link: ' + l[1], donde: 'Abrí la página y copiá la dirección de la barra de arriba del navegador (empieza con https://).', nota: '', ej: 'https://' });
    });
    return out;
  }
  const enlaceDe = (cli, t, s) => { const l = t.link ? linkDe(cli, t.link) : null; return l && (l[2] || l[3]) ? `<div class="enlace">${botonLink(l, s.e === 'h')}</div>` : ''; };
  // El mensaje listo va en el mismo paso: se completa, se copia o se abre en WhatsApp (Budy, 23/12).
  function mensajeHTML(cli, clave) {
    const m = MENSAJES[clave]; if (!m) return '';
    const nombre = /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+/.exec(cli.dueno || '');
    return `<details class="msj"><summary>${esc(m[0])}<span class="abrir" aria-hidden="true"></span></summary>
      <textarea rows="9" aria-label="${esc(m[0])}">${esc(m[1].replace('{nombre}', nombre ? nombre[0] : '[nombre]'))}</textarea>
      <p class="tq">Completá lo que está entre [corchetes] antes de mandarlo.</p>
      <div class="acciones"><button type="button" class="btn wa" data-msj="wa">${icono('whatsapp')}Abrir en WhatsApp</button><button type="button" class="btn suave" data-msj="copiar">Copiar</button></div></details>`;
  }
  const lista = (pasos, cli) => `<ol class="pasos-lista">${pasos.map((x) => { const ms = []; const t = x.replace(/\s*\{(\w+)\}/g, (m, k) => { ms.push(k); return ''; }); return `<li>${txt(t)}${ms.map((k) => mensajeHTML(cli, k)).join('')}</li>`; }).join('')}</ol>`;
  // ¿Se puede hacer sin llamar al cliente? Está en la lista y lo que necesita antes ya está hecho o empezado.
  const sinLlamar = (cli, t) => { const antes = P.solos[t.id]; const tareas = P.tramos.flatMap((x) => x.tareas); return !!antes && !(cli.esperaCliente || []).includes(t.id) && antes.every((id) => ['h', 'c'].includes(estadoDe(cli, tareas.find((x) => x.id === id)).e)); };
  const boton = (t, estado, texto, clase) => `<button type="button" class="btn ${clase}" data-marcar="${t.id}" data-estado="${estado}">${texto}</button>`;

  const formDato = (d) => `<form class="completar" data-dato="${esc(d.id)}"><input name="v" ${d.num ? 'inputmode="numeric" pattern="[0-9.]*"' : ''} placeholder="${esc(d.ej)}" aria-label="${esc(d.t)}" required maxlength="300"><button class="btn suave" type="submit">Guardar</button></form>`;
  // Las tareas que dejan un link (la demo, la web, el panel…) lo piden ahí mismo, no como un punto aparte.
  function filaTarea(cli, t, sigue, link) {
    const s = estadoDe(cli, t);
    const pie = s.e === 'h' ? 'Hecha' + (s.fecha ? ' el ' + esc(s.fecha) : '') : s.e === 'n' ? 'No aplica' : (s.e === 'c' ? 'En curso. ' : '') + 'Lo hace: ' + esc(t.quien) + (sinLlamar(cli, t) ? '<span class="solos">Sin llamar al cliente</span>' : '');
    const acciones = s.e === 'h' ? boton(t, 'f', 'Todavía no está hecha', 'suave')
      : s.e === 'n' ? boton(t, 'f', 'Sí aplica a este cliente', 'suave')
      : boton(t, 'h', 'Ya está hecha', 'ok') + (s.e === 'f' ? boton(t, 'c', 'La empecé', 'suave') : '') + boton(t, 'n', 'No aplica', 'suave');
    return `<li class="punto ${s.e}${sigue ? ' sigue' : ''}"><details name="punto" ${sigue ? 'open' : ''}>
        <summary><span class="marca" aria-hidden="true"></span><span class="txt">${sigue ? '<span class="aca">Seguí por acá</span>' : ''}<b>${esc(t.t)}</b><span class="tq">${pie}</span></span><span class="abrir" aria-hidden="true"></span></summary>
        <div class="dentro">${s.nota ? `<p class="nota"><b>En este cliente:</b> ${txt(s.nota)}</p>` : ''}${enlaceDe(cli, t, s)}
          ${lista(PASOS[t.id] || [], cli)}
          ${OJO[t.id] ? `<p class="ojo"><b>Ojo:</b> ${txt(OJO[t.id])}</p>` : ''}
          <p class="hecha"><b>Está lista cuando:</b> ${esc(t.como)}</p>
          ${link ? `<div class="pegar"><b>Cuando lo tengas, pegá el link acá</b>${formDato(link)}</div>` : ''}
          <div class="acciones">${acciones}</div></div>
      </details></li>`;
  }
  const filaDato = (d) => `<li class="punto dato"><details name="punto">
      <summary><span class="marca" aria-hidden="true"></span><span class="txt"><b>Falta un dato: ${esc(d.t)}</b>${d.nota ? `<span class="tq">${esc(d.nota)}</span>` : ''}</span><span class="abrir" aria-hidden="true"></span></summary>
      <div class="dentro">${lista([d.donde, 'Escribilo acá abajo y tocá Guardar.'])}
        ${formDato(d)}</div>
    </details></li>`;

  // Etapas que la persona abrió a mano: siguen abiertas cuando se vuelve a dibujar.
  const etapasAbiertas = new Set();
  const conTarea = (clave) => P.tramos.some((tr) => tr.tareas.some((t) => t.link === clave));
  const datosSueltos = (cli) => datosQueFaltan(cli).filter((d) => !d.link || !conTarea(d.link));
  function panelRuta(cli) {
    const sig = loQueSigue(cli);
    const datos = datosSueltos(cli);
    const links = datosQueFaltan(cli).filter((d) => d.link);
    const listo = sig ? '' : '<p class="todo-listo"><b>Está al 100 %.</b> Lo que queda es la etapa 9, «Crecer».</p>';
    return listo + P.tramos.map((tr) => {
      const a = avanceTramo(cli, tr);
      const suyos = datos.filter((d) => d.etapa === tr.id);
      const faltan = a.total - a.hechas + suyos.length;
      const aplican = tr.tareas.filter((t) => estadoDe(cli, t).e !== 'n');
      const fuera = tr.tareas.filter((t) => estadoDe(cli, t).e === 'n');
      const estado = !a.total && !suyos.length ? 'No aplica' : tr.cuenta === false && faltan ? 'Para después' : !faltan ? 'Lista' : faltan === 1 ? 'Falta 1' : 'Faltan ' + faltan;
      const clase = !a.total && !suyos.length ? 'na' : !faltan ? 'completa' : tr.cuenta === false ? 'na' : '';
      const abierta = (sig && sig.tramo.id === tr.id) || etapasAbiertas.has(tr.id);
      return `<details class="etapa ${clase}" data-etapa="${tr.id}" ${abierta ? 'open' : ''}>
        <summary><span class="num">${tr.n}</span><span class="tn">${esc(tr.nombre)}</span><span class="cuanto">${estado}</span><span class="abrir" aria-hidden="true"></span></summary>
        <ol class="puntos">${aplican.map((t) => filaTarea(cli, t, !!sig && sig.tarea.id === t.id, t.link && links.find((d) => d.link === t.link))).join('')}${suyos.map(filaDato).join('')}</ol>
        ${fuera.length ? `<details class="no-aplican"><summary>No ${fuera.length === 1 ? 'aplica' : 'aplican'} a este cliente (${fuera.length})</summary><ol class="puntos">${fuera.map((t) => filaTarea(cli, t, false)).join('')}</ol></details>` : ''}
      </details>`;
    }).join('');
  }

  // Completar un dato de la ficha (precio, contacto, redes, accesos o un link).
  function completarDato(cli, id, valor) {
    const f = JSON.parse(JSON.stringify(cli));
    if (id === 'precio') { const n = Number(String(valor).replace(/[^0-9]/g, '')); if (!n) throw new Error('Escribí el precio sólo con números.'); f.precio = { ...(f.precio || {}), monto: n, iva: 'incluido' }; }
    else if (id.startsWith('link:')) { if (!/^https:\/\/\S+$/.test(valor)) throw new Error('El link tiene que empezar con https://'); f.links[Number(id.slice(5))][2] = valor; }
    else { const [sec, i] = id.split(':'); f[sec][Number(i)][1] = valor; }
    return f;
  }

  // Mail y celular del dueño: se leen del alta en la plataforma, así hay un solo lugar donde corregirlos.
  let ALTAS = {};
  async function traerAltas() {
    const llano = (x) => String(x || '').normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase();
    const altas = (await pedir('/api/admin/clientes')).clientes || [];
    CLIENTES.forEach((c) => { const a = altas.find((x) => (c.plataformaId ? x.id === c.plataformaId : llano(x.negocio) === llano(c.nombre))); if (a) ALTAS[c.id] = { celular: a.celular, email: a.email }; });
  }

  function filas(lista) { return (lista || []).map(([k, v]) => `<div class="fila"><dt>${esc(k)}</dt><dd>${txt(v)}</dd></div>`).join(''); }
  function panelDatos(cli) {
    const pr = cli.precio || {};
    const claves = linkDe(cli, 'claves');
    const alta = ALTAS[cli.id] || {};
    const cargados = JSON.stringify(cli.contacto || []);
    const delAlta = [['Celular del dueño', alta.celular], ['Mail del dueño', alta.email]].filter((x) => x[1] && !cargados.includes(x[1]));
    const precio = pr.monto ? `<div class="precio">${plata(pr.monto)}${pr.iva === 'mas' ? ' + IVA' : ''}</div><div class="tq">por mes${pr.iva === 'mas' ? ' (' + plata(Math.round(pr.monto * 1.21)) + ' con IVA)' : ', final con IVA'}${pr.instalacion ? '. Instalación: ' + plata(pr.instalacion) : ''}</div>` : '<div class="precio falta">[FALTA]</div>';
    return `<div class="datos-grid">
      <div class="bloque"><h3>Plan y precio</h3>${precio}<dl>${filas([['Qué contrató', cli.plan], ['Nota', pr.nota]].concat(cli.pautaCliente ? [['Pauta', cli.pautaCliente]] : []))}</dl></div>
      <div class="bloque"><h3>Contacto</h3><dl>${filas([['Dueño', cli.dueno]].concat(delAlta, cli.contacto || []))}</dl></div>
      <div class="bloque"><h3>Redes y web</h3><dl>${filas(cli.redes)}</dl>${linksHTML(cli, true)}</div>
      <div class="bloque"><h3>Cuentas y accesos</h3>${claves ? `<a class="btn abrir-claves" href="${esc(claves[2])}" target="_blank" rel="noopener">${icono('claves')}Abrir la planilla de claves</a>` : ''}<dl>${filas(cli.accesos)}</dl></div>
      <div class="bloque ancho"><h3>Lo que tiene instalado</h3><div class="chips">${(cli.instalado || []).map((x) => `<span class="tag">${esc(x)}</span>`).join('') || '<span class="tag gris">Nada todavía</span>'}</div></div>
    </div>`;
  }

  function panelHistorial(cli) {
    const propios = ((cambios[cli.id] && cambios[cli.id].historial) || []).map((h) => [h[0], h[1], h[2], true]);
    const todo = (cli.historial || []).map((h) => [h[0], h[1], h[2], false]).concat(propios).sort((x, y) => (x[0] < y[0] ? 1 : x[0] > y[0] ? -1 : 0));
    return `<form class="nueva" id="nueva">
        <div class="dos"><div><label for="nf">Fecha</label><input id="nf" type="date" value="${hoyISO()}" required></div>
        <div><label for="nt">Tema</label><input id="nt" placeholder="Boti, Redes, Pautas..." required></div></div>
        <div><label for="nx">Qué se hizo</label><textarea id="nx" rows="2" required></textarea></div>
        <div><button class="btn" type="submit">Anotar en el historial</button></div>
      </form>
      <ul class="hist">${todo.map((h) => `<li class="${h[3] ? 'mia' : ''}"><div class="f">${fechaLarga(h[0])}<span class="tag ${h[3] ? '' : 'gris'}">${esc(h[1])}</span></div><p>${txt(h[2])}</p></li>`).join('')}</ul>`;
  }

  // ---- Acciones ----
  function cliActual() { const id = decodeURIComponent(location.hash.slice(1)); return CLIENTES.find((c) => c.id === id); }
  function mostrar() { const c = cliActual(); if (c) vistaCliente(c); else vistaLista(); }

  app.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.accion === 'salir') { ACCESO.salir(''); return; }
    if (b.dataset.accion === 'borrar') {
      if (confirm('¿Deshacer todos los cambios que hiciste en este navegador?')) { cambios = {}; guardarCambios(cambios); mostrar(); }
      return;
    }
    if (b.dataset.msj) {
      const texto = b.closest('.msj').querySelector('textarea').value;
      if (/\[[^\]]+\]/.test(texto) && !confirm('Todavía hay datos entre [corchetes] sin completar. ¿Seguir igual?')) return;
      if (b.dataset.msj === 'wa') {
        // Con el celular del alta se abre su chat; sin él, WhatsApp pregunta a quién mandárselo.
        let n = String((ALTAS[cliActual().id] || {}).celular || '').replace(/\D/g, '');
        if (n.length === 10) n = '549' + n;
        window.open('https://wa.me/' + (n.length >= 12 ? n : '') + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      } else navigator.clipboard.writeText(texto).then(() => { b.textContent = 'Copiado'; setTimeout(() => { b.textContent = 'Copiar'; }, 1800); }, () => alert('No se pudo copiar. Seleccioná el texto y copialo a mano.'));
      return;
    }
    if (b.dataset.pestana) { pestana = b.dataset.pestana; mostrar(); return; }
    if (b.dataset.marcar) {
      const cli = cliActual(); if (!cli) return;
      const tarea = P.tramos.flatMap((t) => t.tareas).find((t) => t.id === b.dataset.marcar);
      cambiarEstado(cli, tarea, b.dataset.estado, b);
    }
  });

  // Cambia el estado de una tarea, vuelve a dibujar y deja a la vista la que sigue.
  function cambiarEstado(cli, tarea, nuevo, b) {
    const etapa = b.closest('[data-etapa]'); if (etapa) etapasAbiertas.add(etapa.dataset.etapa);
    const redibujar = () => {
      const y = window.scrollY; mostrar(); window.scrollTo(0, y);
      const sigue = app.querySelector('.punto.sigue');
      if (sigue) { sigue.querySelector('summary').focus({ preventScroll: true }); sigue.scrollIntoView({ block: 'nearest' }); }
    };
    if (!LOCAL) {
      b.disabled = true; b.textContent = 'Guardando…';
      pedir('/api/admin/ruta/tarea', { cliente: cli.id, tarea: tarea.id, estado: nuevo, titulo: tarea.t })
        .then((d) => { reemplazar(d.cliente); redibujar(); })
        .catch((e) => { alert(e.message); mostrar(); });
      return;
    }
    const c = cambios[cli.id] = cambios[cli.id] || { estado: {}, historial: [] };
    c.estado[tarea.id] = [nuevo, nuevo === 'h' || nuevo === 'c' ? hoy() : ''];
    // Queda en el historial lo que se dio por hecho, para que se vea quién avanzó qué.
    c.historial = (c.historial || []).filter((h) => h[3] !== tarea.id);
    if (nuevo === 'h') c.historial.push([hoyISO(), 'Hoja de ruta', 'Hecho: ' + tarea.t + '.', tarea.id]);
    guardarCambios(cambios);
    redibujar();
  }

  app.addEventListener('toggle', (ev) => {
    const id = ev.target.dataset && ev.target.dataset.etapa; if (!id) return;
    if (ev.target.open) etapasAbiertas.add(id); else etapasAbiertas.delete(id);
  }, true);

  app.addEventListener('submit', (ev) => {
    if (ev.target.classList.contains('completar')) {
      ev.preventDefault();
      const cli = cliActual(); if (!cli) return;
      const f = ev.target, btn = f.querySelector('button');
      let ficha;
      try { ficha = completarDato(cli, f.dataset.dato, f.v.value.trim()); } catch (e) { alert(e.message); return; }
      if (LOCAL) { reemplazar(ficha); const y = window.scrollY; mostrar(); window.scrollTo(0, y); return; }
      btn.disabled = true; btn.textContent = 'Guardando…';
      pedir('/api/admin/ruta/cargar', { ficha })
        .then(() => { reemplazar(ficha); const y = window.scrollY; mostrar(); window.scrollTo(0, y); })
        .catch((e) => { alert(e.message); btn.disabled = false; btn.textContent = 'Guardar'; });
      return;
    }
    if (ev.target.id === 'nuevo-cli') {
      ev.preventDefault();
      const rz = document.getElementById('cr').value.trim();
      pedir('/api/admin/ruta/nuevo', { nombre: document.getElementById('cn').value.trim(), rubro: rz, servicios: [...document.querySelectorAll('input[name="serv"]:checked')].map((x) => x.value) })
        .then((d) => { reemplazar(d.cliente); location.hash = d.cliente.id; })
        .catch((e) => alert(e.message));
      return;
    }
    if (ev.target.id !== 'nueva') return;
    ev.preventDefault();
    const cli = cliActual(); if (!cli) return;
    if (!LOCAL) {
      pedir('/api/admin/ruta/historial', { cliente: cli.id, fecha: document.getElementById('nf').value, tema: document.getElementById('nt').value.trim(), texto: document.getElementById('nx').value.trim() })
        .then((d) => { reemplazar(d.cliente); mostrar(); })
        .catch((e) => alert(e.message));
      return;
    }
    const c = cambios[cli.id] = cambios[cli.id] || { estado: {}, historial: [] };
    c.historial = c.historial || [];
    c.historial.push([document.getElementById('nf').value, document.getElementById('nt').value.trim(), document.getElementById('nx').value.trim()]);
    guardarCambios(cambios);
    mostrar();
  });

  volver.addEventListener('click', (ev) => { ev.preventDefault(); location.hash = ''; });
  window.addEventListener('hashchange', () => { pestana = 'ruta'; etapasAbiertas.clear(); if (LOCAL || quien) mostrar(); window.scrollTo(0, 0); });
  if (LOCAL) { mostrar(); return; }
  // Publicada: primero la puerta de Google.
  function puerta(m) {
    quien = ''; volver.hidden = true;
    app.innerHTML = `<section class="puerta"><h1>Hoja de ruta de clientes</h1><p class="sub">Entrá con tu cuenta de Google del equipo.</p><button class="btn" type="button" id="entrar">Entrar con Google</button><p class="msj">${esc(m || '')}</p></section>`;
    document.getElementById('entrar').onclick = () => ACCESO.entrar();
  }
  puerta('');
  if (PRUEBA) { quien = decodeURIComponent(PRUEBA); pedir('/api/admin/ruta').then(async (d) => { CLIENTES = d.clientes || []; await traerAltas().catch(() => {}); mostrar(); }).catch((e) => { app.innerHTML = esc(e.message); }); return; }
  ACCESO.iniciar({
    async alEntrar(u) {
      quien = u.email; app.innerHTML = '<p class="sub">Cargando los clientes…</p>';
      try { CLIENTES = (await pedir('/api/admin/ruta')).clientes || []; await traerAltas().catch(() => {}); mostrar(); }
      catch (e) { app.innerHTML = `<p class="sub">No se pudieron traer los clientes: ${esc(e.message)}</p>`; }
    },
    alSalir(m) { puerta(m); }
  });
})();
