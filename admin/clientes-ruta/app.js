// Hoja de ruta de clientes (22/12/2026). Lee PROCESO (la lista fija de tareas), PASOS (el paso a paso de cada una)
// y las fichas de los clientes.
// - Publicada (admin de mymsoluciones.online): se entra con Google (acceso.js) y las fichas viven en la plataforma de
//   bots (colección hojaRuta, rutas /api/admin/ruta*). Cada cambio queda guardado con quién lo hizo.
// - En la compu (localhost, con clientes.local.js fuera de git): demo local; los cambios quedan en este navegador.
//   Con ?servidor en la dirección se usa el servidor también en localhost.
(function () {
  const P = window.PROCESO;
  const PASOS = window.PASOS || {};
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]servidor/.test(location.search) && !!(window.CLIENTES && window.CLIENTES.length);
  let CLIENTES = LOCAL ? window.CLIENTES : [];
  const conDatosReales = true;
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

  const NOMBRE_ESTADO = { h: 'Hecho', c: 'En curso', f: 'Falta', n: 'No aplica' };
  const SIGUIENTE = { f: 'c', c: 'h', h: 'n', n: 'f' };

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
    .replace(DOMINIOS, (m, antes, u) => { const l = sinPunto(u); return `${antes}<a href="https://${l}" target="_blank" rel="noopener">${l}</a>${u.slice(l.length)}`; })
    .replace(/(^|[\s(])((?:demos|propuestas)\/[a-z0-9._\/-]+)/g, (m, antes, u) => { const l = sinPunto(u); return `${antes}<a href="https://mymsoluciones.online/${l}" target="_blank" rel="noopener">${l}</a>${u.slice(l.length)}`; });
  // Links de cada cliente: [clave, nombre, url o null]. Sin url → se muestra como [FALTA].
  const linkDe = (cli, clave) => (cli.links || []).find((l) => l[0] === clave);
  // Sin link: si la tarea ya está hecha o el link trae una nota (cuarto dato), no es algo que falte: se muestra en gris.
  const botonLink = (l, hecha) => l[2] ? `<a class="lnk" href="${esc(l[2])}" target="_blank" rel="noopener">${esc(l[1])}</a>`
    : (l[3] || hecha) ? `<span class="lnk nota-lnk">${esc(l[1])}: ${esc(l[3] || 'sin archivo cargado acá')}</span>`
    : `<span class="lnk sin">[FALTA] ${esc(l[1])}</span>`;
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
  function rutaHTML(cli, grande) {
    const tramos = P.tramos.filter((tr) => tr.cuenta !== false);
    let ultimoLleno = -1;
    const est = tramos.map((tr, i) => {
      const a = avanceTramo(cli, tr);
      const clase = a.total === 0 ? 'na' : a.p === 100 ? 'lleno' : '';
      if (a.p === 100 || a.total === 0) { if (ultimoLleno === i - 1) ultimoLleno = i; }
      return `<span class="est ${clase}" title="${esc(tr.nombre)}: ${a.total ? a.hechas + ' de ' + a.total : 'no aplica'}" style="--p:${a.p}"><i></i><b>${tr.n}</b></span>`;
    }).join('');
    const ancho = ultimoLleno < 0 ? 0 : ultimoLleno / (tramos.length - 1);
    const nombres = grande ? `<div class="nombres" aria-hidden="true">${tramos.map((t) => `<span>${esc(t.nombre)}</span>`).join('')}</div>` : '';
    return `<div class="ruta ${grande ? 'grande' : ''}" role="img" aria-label="Avance por tramo"><span class="avance" style="width:calc((100% - ${grande ? 34 : 20}px) * ${ancho})"></span>${est}</div>${nombres}`;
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
        ${rutaHTML(c, false)}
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
      <p class="sub">Todos los clientes pasan por los mismos 8 tramos. Cada uno muestra qué tiene hecho, qué le falta para estar 100 % funcional y todo lo que se le fue haciendo.</p>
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
      <h2>Lo que más falta</h2>
      <p class="sub">Tareas que todavía no están hechas en 3 clientes o más.</p>
      <div class="pendientes"><ul>${cuenta.slice(0, 10).map((x) => `<li><b>${x.quienes.length}</b><span>${esc(x.t.t)}<small>Tramo ${x.tr.n}, ${esc(x.tr.nombre)}: ${x.quienes.length === activos.length ? "todos los clientes" : x.quienes.map((c) => esc(c.nombre)).join(", ")}</small></span></li>`).join('') || '<li><span>Nada se repite en 3 clientes o más.</span></li>'}</ul></div>
      ${bajas.length ? `<h2>Bajas</h2><p class="bajas">${bajas.map((c) => `<a href="#${esc(c.id)}">${esc(c.nombre)}</a>, desde el ${esc(c.baja)}`).join('<br>')}</p>` : ''}`;
  }

  // ---- Pantalla: un cliente ----
  let pestana = 'ruta';
  function vistaCliente(cli) {
    volver.hidden = false;
    document.title = cli.nombre + ' · Hoja de ruta';
    const a = avance(cli);
    const baja = cli.situacion === 'baja';
    const cab = `<section class="cab">
      <p class="meta">${baja ? 'Baja desde el ' + esc(cli.baja) : 'Cliente desde el ' + esc(cli.alta)}${cli.vendedor ? ', vendió ' + esc(cli.vendedor) : ''}</p>
      <h1>${esc(cli.nombre)}</h1>
      <p class="meta">${esc(cli.rubro)}${cli.zona ? ', ' + esc(cli.zona) : ''}</p>
      ${(cli.links || []).some((x) => x[2]) ? `<div class="links">${cli.links.filter((x) => x[2]).map((x) => botonLink(x)).join('')}</div>` : ''}
      ${baja ? '' : `<div class="gran"><b>${a.p} %</b><span>hacia 100 % funcional<br>${a.hechas} de ${a.total} tareas hechas</span></div>${rutaHTML(cli, true)}`}
      ${(cli.alertas || []).length ? `<ul class="alertas">${cli.alertas.map((x) => `<li>${txt(x)}</li>`).join('')}</ul>` : ''}
    </section>`;
    if (baja) pestana = pestana === 'ruta' ? 'historial' : pestana;
    const tabs = [['ruta', 'Hoja de ruta'], ['datos', 'Datos'], ['historial', 'Historial']].filter((t) => !(baja && t[0] === 'ruta'));
    app.innerHTML = `${avisoDemo()}${cab}
      <nav class="pestanas" role="tablist">${tabs.map(([id, n]) => `<button type="button" role="tab" data-pestana="${id}" aria-selected="${pestana === id}">${n}</button>`).join('')}</nav>
      <div id="cuerpo">${pestana === 'ruta' ? panelRuta(cli) : pestana === 'datos' ? panelDatos(cli) : panelHistorial(cli)}</div>`;
  }

  // ---- Lo que falta (Budy, 22/12: «que se vea el paso a paso de principio a fin con lo que falta también definido
  // en un paso a paso»). Tareas sin hacer, en el orden del proceso, más los datos y links que faltan en la ficha. ----
  const DONDE = {
    contacto: 'Preguntáselo al dueño por WhatsApp, o miralo en el alta de la plataforma (admin → Clientes).',
    redes: 'Buscalo en Meta Business Suite del cliente o en su perfil (Instagram, Facebook, Google).',
    accesos: 'Miralo en Meta Business Suite → Configuración (Socios y Personas) o preguntale a Budy. Anotá sólo dónde está el acceso: la clave nunca va acá.',
  };
  function datosQueFaltan(cli) {
    const out = [];
    const pr = cli.precio || {};
    if (cli.situacion !== 'baja' && !pr.monto) out.push({ id: 'precio', t: 'Precio mensual', donde: 'Sale de la propuesta aceptada o de lo que acordó Budy. Siempre final, con IVA incluido.', nota: pr.nota || '', ej: '650000', num: true });
    ['contacto', 'redes', 'accesos'].forEach((sec) => (cli[sec] || []).forEach((f, i) => {
      if (/\[FALTA\]/.test(String(f[1] || ''))) out.push({ id: sec + ':' + i, t: f[0], donde: DONDE[sec], nota: String(f[1]).replace(/\[FALTA\]\s*/g, '').trim(), ej: '' });
    }));
    const tareaHecha = (clave) => P.tramos.some((tr) => tr.tareas.some((t) => t.link === clave && ['h', 'n'].includes(estadoDe(cli, t).e)));
    (cli.links || []).forEach((l, i) => {
      if (!l[2] && !l[3] && !tareaHecha(l[0])) out.push({ id: 'link:' + i, t: 'Link: ' + l[1], donde: 'Abrí la página y copiá la dirección de la barra de arriba del navegador (empieza con https://).', nota: '', ej: 'https://' });
    });
    return out;
  }
  function pendientes(cli) {
    const out = [];
    P.tramos.forEach((tr) => tr.tareas.forEach((t) => { const s = estadoDe(cli, t); if (s.e === 'f' || s.e === 'c') out.push({ tr, t, s }); }));
    // Lo que cuenta para el 100 % primero; lo de «Crecer» al final.
    return out.filter((x) => x.tr.cuenta !== false).concat(out.filter((x) => x.tr.cuenta === false));
  }
  const pasosDe = (t) => `<ol class="pasos-lista">${(PASOS[t.id] || []).filter((x) => !/^En esta hoja de ruta, tocá el estado/.test(x)).map((x) => `<li>${txt(x)}</li>`).join('')}</ol>
    <p class="hecha"><b>Está hecha cuando:</b> ${esc(t.como)}</p>`;
  const botones = (t, e) => `<div class="acciones">
    <button type="button" class="btn ok" data-marcar="${t.id}" data-estado="h">Ya está hecha</button>
    ${e === 'f' ? `<button type="button" class="btn suave" data-marcar="${t.id}" data-estado="c">La empecé</button>` : ''}
    <button type="button" class="btn suave" data-marcar="${t.id}" data-estado="n">No aplica a este cliente</button></div>`;
  const enlaceDe = (cli, t, s) => { const l = t.link ? linkDe(cli, t.link) : null; return l && (l[2] || l[3]) ? `<div class="enlace">${botonLink(l, s.e === 'h')}</div>` : ''; };

  function panelRuta(cli) {
    const lista = pendientes(cli);
    const datos = datosQueFaltan(cli);
    const sig = lista[0];
    const resto = lista.slice(1);
    const cuantos = lista.length + datos.length;
    const etapa = (x) => `<span class="etapa">Etapa ${x.tr.n} · ${esc(x.tr.nombre)}</span>`;
    const quienFecha = (x) => `<span class="tq">Lo hace: ${esc(x.t.quien)}${x.s.e === 'c' && x.s.fecha ? '. Empezada el ' + esc(x.s.fecha) : ''}</span>`;

    const ahora = sig ? `<section class="ahora" aria-labelledby="t-ahora">
        <p class="rotulo" id="t-ahora">${sig.s.e === 'c' ? 'En curso: terminá esto' : 'Lo próximo que hay que hacer'}</p>
        ${etapa(sig)}<h2>${esc(sig.t.t)}</h2>${quienFecha(sig)}
        ${sig.s.nota ? `<div class="nota">${txt(sig.s.nota)}</div>` : ''}${enlaceDe(cli, sig.t, sig.s)}
        ${pasosDe(sig.t)}${botones(sig.t, sig.s.e)}
      </section>` : `<section class="ahora listo"><p class="rotulo">Está al 100 %</p><h2>No falta ninguna tarea</h2><p class="tq">Lo que sigue es la etapa «Crecer»: renovación y caso de éxito.</p></section>`;

    const filaPend = (x, i) => `<li class="pend ${x.s.e}">
        <details>
          <summary><span class="n">${i + 2}</span><span class="txt">${etapa(x)}<b>${esc(x.t.t)}</b>${x.s.e === 'c' ? '<span class="chip curso">En curso</span>' : ''}<span class="tq">${esc(x.t.quien)}</span></span><span class="abrir" aria-hidden="true"></span></summary>
          <div class="dentro">${x.s.nota ? `<div class="nota">${txt(x.s.nota)}</div>` : ''}${enlaceDe(cli, x.t, x.s)}${pasosDe(x.t)}${botones(x.t, x.s.e)}</div>
        </details></li>`;

    const filaDato = (d) => `<li class="pend dato">
        <details>
          <summary><span class="n d" aria-hidden="true">+</span><span class="txt"><span class="etapa">Dato de la ficha</span><b>${esc(d.t)}</b>${d.nota ? `<span class="tq">${esc(d.nota)}</span>` : ''}</span><span class="abrir" aria-hidden="true"></span></summary>
          <div class="dentro"><ol class="pasos-lista"><li>${txt(d.donde)}</li><li>Escribilo acá abajo y tocá Guardar. Queda en la ficha para todo el equipo.</li></ol>
            <form class="completar" data-dato="${esc(d.id)}"><input name="v" ${d.num ? 'inputmode="numeric" pattern="[0-9.]*"' : ''} placeholder="${esc(d.ej)}" aria-label="${esc(d.t)}" required maxlength="300"><button class="btn ok" type="submit">Guardar</button></form>
          </div></details></li>`;

    const recorrido = P.tramos.map((tr) => {
      const a = avanceTramo(cli, tr);
      const clase = tr.cuenta === false ? 'fuera' : a.total && a.p === 100 ? 'lleno' : a.hechas || a.curso ? 'parcial' : '';
      const tareas = tr.tareas.map((t) => {
        const s = estadoDe(cli, t);
        return `<li class="t ${s.e}"><button type="button" class="estado ${s.e}" data-tarea="${t.id}" aria-label="${esc(t.t)}: ${NOMBRE_ESTADO[s.e]}. Tocá para cambiar.">${NOMBRE_ESTADO[s.e]}</button>
          <span class="cuerpo"><span class="tt">${esc(t.t)}</span><span class="tq">${esc(t.quien)}${s.fecha ? ', ' + esc(s.fecha) : ''}</span>${s.nota && s.e === 'h' ? `<span class="nota chica">${txt(s.nota)}</span>` : ''}</span></li>`;
      }).join('');
      return `<details class="tramo ${clase}"><summary><span class="num">${tr.n}</span><span class="tn">${esc(tr.nombre)}<small>${a.total ? a.hechas + ' de ' + a.total + ' hechas' : 'no aplica'}${tr.cuenta === false ? ', no suma al 100 %' : ''}</small></span><span class="abrir" aria-hidden="true"></span></summary>
        <p class="para">${esc(tr.para)}</p><ul class="tareas">${tareas}</ul></details>`;
    }).join('');

    return `${ahora}
      ${cuantos > 1 ? `<section class="falta-todo" aria-labelledby="t-falta"><h2 id="t-falta">Lo que falta, en orden <small>${lista.length} ${lista.length === 1 ? 'tarea' : 'tareas'}${datos.length ? ` y ${datos.length} ${datos.length === 1 ? 'dato' : 'datos'}` : ''}</small></h2>
        <p class="sub">Tocá cada una para ver cómo se hace. Hacelas de arriba hacia abajo.</p>
        <ol class="pendientes-lista">${resto.map(filaPend).join('')}${datos.map(filaDato).join('')}</ol></section>` : ''}
      <section class="recorrido" aria-labelledby="t-rec"><h2 id="t-rec">Todo el recorrido</h2>
        <p class="sub">Las ${P.tramos.length} etapas de principio a fin, con lo hecho y lo que falta. Tocá el estado de una tarea para cambiarlo.</p>${recorrido}</section>`;
  }

  // Completar un dato de la ficha (precio, contacto, redes, accesos o un link).
  function completarDato(cli, id, valor) {
    const f = JSON.parse(JSON.stringify(cli));
    if (id === 'precio') { const n = Number(String(valor).replace(/[^0-9]/g, '')); if (!n) throw new Error('Escribí el precio sólo con números.'); f.precio = { ...(f.precio || {}), monto: n, iva: 'incluido' }; }
    else if (id.startsWith('link:')) { if (!/^https:\/\/\S+$/.test(valor)) throw new Error('El link tiene que empezar con https://'); f.links[Number(id.slice(5))][2] = valor; }
    else { const [sec, i] = id.split(':'); f[sec][Number(i)][1] = valor; }
    return f;
  }

  function filas(lista) { return (lista || []).map(([k, v]) => `<div class="fila"><dt>${esc(k)}</dt><dd>${txt(v)}</dd></div>`).join(''); }
  function panelDatos(cli) {
    const pr = cli.precio || {};
    const precio = pr.monto ? `<div class="precio">${plata(pr.monto)}${pr.iva === 'mas' ? ' + IVA' : ''}</div><div class="tq">por mes${pr.iva === 'mas' ? ' (' + plata(Math.round(pr.monto * 1.21)) + ' con IVA)' : ', final con IVA'}${pr.instalacion ? '. Instalación: ' + plata(pr.instalacion) : ''}</div>` : '<div class="precio falta">[FALTA]</div>';
    return `<div class="datos-grid">
      <div class="bloque"><h3>Plan y precio</h3>${precio}<dl>${filas([['Qué contrató', cli.plan], ['Nota', pr.nota]].concat(cli.pautaCliente ? [['Pauta', cli.pautaCliente]] : []))}</dl></div>
      <div class="bloque"><h3>Contacto</h3><dl>${filas([['Dueño', cli.dueno]].concat(cli.contacto || []))}</dl></div>
      <div class="bloque"><h3>Redes y web</h3><dl>${filas(cli.redes)}</dl>${(cli.links || []).length ? `<div class="links">${cli.links.map((x) => botonLink(x)).join('')}</div>` : ''}</div>
      <div class="bloque"><h3>Cuentas y accesos</h3><p class="tq">Sólo dónde está cada acceso. Las claves nunca se guardan acá.</p><dl>${filas(cli.accesos)}</dl></div>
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
    if (b.dataset.pestana) { pestana = b.dataset.pestana; mostrar(); return; }
    if (b.dataset.tarea || b.dataset.marcar) {
      const cli = cliActual(); if (!cli) return;
      const tarea = P.tramos.flatMap((t) => t.tareas).find((t) => t.id === (b.dataset.tarea || b.dataset.marcar));
      const nuevo = b.dataset.estado || SIGUIENTE[estadoDe(cli, tarea).e];
      cambiarEstado(cli, tarea, nuevo, b);
    }
  });

  // Cambia el estado de una tarea y vuelve a dibujar sin mover la pantalla.
  function cambiarEstado(cli, tarea, nuevo, b) {
    const redibujar = () => {
      const y = window.scrollY; mostrar(); window.scrollTo(0, y);
      const v = app.querySelector(`[data-tarea="${tarea.id}"]`); if (v && !b.dataset.marcar) v.focus({ preventScroll: true });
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
  window.addEventListener('hashchange', () => { pestana = 'ruta'; if (LOCAL || quien) mostrar(); window.scrollTo(0, 0); });
  if (LOCAL) { mostrar(); return; }
  // Publicada: primero la puerta de Google.
  function puerta(m) {
    quien = ''; volver.hidden = true;
    app.innerHTML = `<section class="puerta"><h1>Hoja de ruta de clientes</h1><p class="sub">Entrá con tu cuenta de Google del equipo.</p><button class="btn" type="button" id="entrar">Entrar con Google</button><p class="msj">${esc(m || '')}</p></section>`;
    document.getElementById('entrar').onclick = () => ACCESO.entrar();
  }
  puerta('');
  if (PRUEBA) { quien = decodeURIComponent(PRUEBA); pedir('/api/admin/ruta').then((d) => { CLIENTES = d.clientes || []; mostrar(); }).catch((e) => { app.innerHTML = esc(e.message); }); return; }
  ACCESO.iniciar({
    async alEntrar(u) {
      quien = u.email; app.innerHTML = '<p class="sub">Cargando los clientes…</p>';
      try { CLIENTES = (await pedir('/api/admin/ruta')).clientes || []; mostrar(); }
      catch (e) { app.innerHTML = `<p class="sub">No se pudieron traer los clientes: ${esc(e.message)}</p>`; }
    },
    alSalir(m) { puerta(m); }
  });
})();
