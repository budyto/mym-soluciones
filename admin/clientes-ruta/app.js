// Hoja de ruta de clientes (demo local, 22/12/2026). Lee PROCESO (la lista fija de tareas) y CLIENTES
// (clientes.local.js, fuera de git; si no está, el cliente de ejemplo). Los cambios que se tocan en la
// pantalla se guardan en este navegador (localStorage), no en ningún servidor.
(function () {
  const P = window.PROCESO;
  const CLIENTES = (window.CLIENTES && window.CLIENTES.length) ? window.CLIENTES : (window.CLIENTES_EJEMPLO || []);
  const conDatosReales = !!(window.CLIENTES && window.CLIENTES.length);
  const CLAVE = 'mym-ruta-cambios-v1';
  const app = document.getElementById('app');
  const volver = document.getElementById('volver');

  const NOMBRE_ESTADO = { h: 'Hecho', c: 'En curso', f: 'Falta', n: 'No aplica' };
  const SIGUIENTE = { f: 'c', c: 'h', h: 'n', n: 'f' };

  // ---- Cambios guardados en este navegador ----
  function leerCambios() { try { return JSON.parse(localStorage.getItem(CLAVE) || '{}'); } catch (e) { return {}; } }
  function guardarCambios(c) { localStorage.setItem(CLAVE, JSON.stringify(c)); }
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
    const partes = ['Demo local: nada de esto está publicado.'];
    if (!conDatosReales) partes.push('No se encontró clientes.local.js: se muestra un cliente inventado.');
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
      ${(cli.links || []).length ? `<div class="links">${cli.links.map((x) => botonLink(x)).join('')}</div>` : ''}
      ${baja ? '' : `<div class="gran"><b>${a.p} %</b><span>hacia 100 % funcional<br>${a.hechas} de ${a.total} tareas hechas</span></div>${rutaHTML(cli, true)}`}
      ${(cli.alertas || []).length ? `<ul class="alertas">${cli.alertas.map((x) => `<li>${txt(x)}</li>`).join('')}</ul>` : ''}
    </section>`;
    if (baja) pestana = pestana === 'ruta' ? 'historial' : pestana;
    const tabs = [['ruta', 'Hoja de ruta'], ['datos', 'Datos'], ['historial', 'Historial']].filter((t) => !(baja && t[0] === 'ruta'));
    app.innerHTML = `${avisoDemo()}${cab}
      <nav class="pestanas" role="tablist">${tabs.map(([id, n]) => `<button type="button" role="tab" data-pestana="${id}" aria-selected="${pestana === id}">${n}</button>`).join('')}</nav>
      <div id="cuerpo">${pestana === 'ruta' ? panelRuta(cli) : pestana === 'datos' ? panelDatos(cli) : panelHistorial(cli)}</div>`;
  }

  function panelRuta(cli) {
    return P.tramos.map((tr) => {
      const a = avanceTramo(cli, tr);
      const clase = tr.cuenta === false ? 'fuera' : a.total && a.p === 100 ? 'lleno' : a.hechas || a.curso ? 'parcial' : '';
      const tareas = tr.tareas.map((t) => {
        const s = estadoDe(cli, t);
        const l = t.link && s.e !== 'n' ? linkDe(cli, t.link) : null;
        const enlace = t.link && s.e !== 'n' ? `<div class="enlace">${l ? botonLink(l, s.e === 'h') : s.e === 'h' ? '' : `<span class="lnk sin">[FALTA] link</span>`}</div>` : '';
        return `<div class="tarea ${s.e}">
          <button type="button" class="estado ${s.e}" data-tarea="${t.id}" aria-label="${esc(t.t)}: ${NOMBRE_ESTADO[s.e]}. Tocá para cambiar.">${NOMBRE_ESTADO[s.e]}</button>
          <div class="cuerpo"><span class="tt">${esc(t.t)}</span><span class="tq">${esc(t.quien)}${s.fecha ? ', ' + esc(s.fecha) : ''}</span>
            ${s.nota ? `<div class="nota">${txt(s.nota)}</div>` : ''}${enlace}
            <details><summary>Cuándo se da por hecha</summary>${esc(t.como)}</details></div>
        </div>`;
      }).join('');
      return `<section class="tramo ${clase}"><span class="num">${tr.n}</span>
        <h3>${esc(tr.nombre)} <small>${a.total ? a.hechas + ' de ' + a.total : 'no aplica'}${tr.cuenta === false ? ', no suma al 100 %' : ''}</small></h3>
        <p class="para">${esc(tr.para)}</p>${tareas}</section>`;
    }).join('');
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
    if (b.dataset.accion === 'borrar') {
      if (confirm('¿Deshacer todos los cambios que hiciste en este navegador?')) { cambios = {}; guardarCambios(cambios); mostrar(); }
      return;
    }
    if (b.dataset.pestana) { pestana = b.dataset.pestana; mostrar(); return; }
    if (b.dataset.tarea) {
      const cli = cliActual(); if (!cli) return;
      const tarea = P.tramos.flatMap((t) => t.tareas).find((t) => t.id === b.dataset.tarea);
      const nuevo = SIGUIENTE[estadoDe(cli, tarea).e];
      const c = cambios[cli.id] = cambios[cli.id] || { estado: {}, historial: [] };
      c.estado[tarea.id] = [nuevo, nuevo === 'h' ? hoy() : ''];
      // Queda en el historial lo que se dio por hecho, para que se vea quién avanzó qué.
      c.historial = (c.historial || []).filter((h) => h[3] !== tarea.id);
      if (nuevo === 'h') c.historial.push([hoyISO(), 'Hoja de ruta', 'Hecho: ' + tarea.t + '.', tarea.id]);
      guardarCambios(cambios);
      const y = window.scrollY; mostrar(); window.scrollTo(0, y);
      const vuelta = app.querySelector(`[data-tarea="${tarea.id}"]`); if (vuelta) vuelta.focus({ preventScroll: true });
    }
  });

  app.addEventListener('submit', (ev) => {
    if (ev.target.id !== 'nueva') return;
    ev.preventDefault();
    const cli = cliActual(); if (!cli) return;
    const c = cambios[cli.id] = cambios[cli.id] || { estado: {}, historial: [] };
    c.historial = c.historial || [];
    c.historial.push([document.getElementById('nf').value, document.getElementById('nt').value.trim(), document.getElementById('nx').value.trim()]);
    guardarCambios(cambios);
    mostrar();
  });

  volver.addEventListener('click', (ev) => { ev.preventDefault(); location.hash = ''; });
  window.addEventListener('hashchange', () => { pestana = 'ruta'; mostrar(); window.scrollTo(0, 0); });
  mostrar();
})();
