// Resultados de los anuncios para el dueño del negocio (31/12/2026, pedido de Budy para Plomería Mansilla, como la solapa
// Pautas de Cerrajería Puán). El link trae #cliente.clave; se recuerda en el celular para que después alcance con la
// dirección corta. Los números vienen de plataforma-bots/servidor/resultados.js. Si falta un dato va «sin datos», nunca
// un cero; todo lo que viene del servidor se pone como texto.
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const API = String((LOCAL && q.get('api')) || (window.SITE || {}).plataformaApi || '').replace(/\/+$/, '');
  const GUARDADO = 'resultados:' + location.pathname.replace(/index\.html$/, '');
  const $ = (id) => document.getElementById(id);
  function el(tag, attrs, ...hijos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    for (const h of hijos.flat()) if (h != null && h !== false) e.append(h);
    return e;
  }
  // Los logos originales de cada empresa (los mismos de la central de Puán).
  const LOGOS = {
    facebook: '<svg class="red" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0866FF" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg>',
    instagram: '<svg class="red" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".25" stop-color="#FA7E1E"/><stop offset=".5" stop-color="#D62976"/><stop offset=".75" stop-color="#962FBF"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><rect width="24" height="24" rx="6" fill="url(#ig)"/><g transform="translate(4.5 4.5) scale(.625)" fill="#fff"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></g></svg>',
    googleads: '<svg class="red" viewBox="0 0 24 22" aria-hidden="true"><path stroke="#FBBC04" stroke-width="7" stroke-linecap="round" d="M9.5 5 4.5 14.5"/><path stroke="#4285F4" stroke-width="7" stroke-linecap="round" d="M12.500 5 19 17.500"/><circle fill="#34A853" cx="5" cy="17.500" r="3.500"/></svg>',
    meta: '<svg class="red" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0467DF" d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z"/></svg>',
    whatsapp: '<svg class="red" viewBox="0 0 24 24" aria-hidden="true"><path fill="#25D366" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
  };
  function logo(k) { const s = el('span', { class: 'logo logo-' + k, 'aria-hidden': 'true' }); s.innerHTML = LOGOS[k]; return s; }
  const titulo = (t, ...ks) => el('h2', null, ks.map(logo), t);
  const pesos = (n) => '$ ' + Math.round(n).toLocaleString('es-AR', { useGrouping: 'always' });
  const num = (n) => Number(n).toLocaleString('es-AR', { useGrouping: 'always' });
  const uno = (n, s, p) => `${num(n)} ${n === 1 ? s : p}`;
  const corta = (d) => `${Number(d.slice(8, 10))}/${Number(d.slice(5, 7))}`;
  const TZ = 'America/Argentina/Buenos_Aires';
  const cuando = (iso) => { const t = new Date(iso); return Number.isNaN(+t) ? '' : t.toLocaleDateString('es-AR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'numeric' }).replace(/-/g, '/').replace(/^./, (c) => c.toUpperCase()) + ', ' + t.toLocaleTimeString('es-AR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }); };
  const sumarDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  // «Limpieza de tanques | v4» → «Limpieza de tanques»
  const nombre = (n) => String(n || 'Anuncio').split('|')[0].replace(/\s*[-–]\s*cop(y|ia)\b.*$/i, '').trim();
  const demora = (m) => (m < 2 ? 'en el momento' : m < 60 ? `a los ${m} minutos` : m < 2880 ? `a las ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `a los ${Math.floor(m / 1440)} días`);

  let D = null; let periodo = 'inicio'; let red = 'todas';
  const NOMBRE = { instagram: 'Instagram', facebook: 'Facebook' };
  const deRed = (filas) => (red === 'todas' ? filas : filas.filter((f) => f.red === red));
  const PERIODOS = [['inicio', 'Desde el inicio'], ['mes', 'Este mes'], ['7d', 'Últimos 7 días'], ['hoy', 'Hoy']];
  const desdeDe = (p) => { const d = p === 'hoy' ? D.hoy : p === '7d' ? sumarDias(D.hoy, -6) : p === 'mes' ? D.hoy.slice(0, 8) + '01' : D.desde; return d < D.desde ? D.desde : d; };
  const sumar = (filas) => filas.reduce((s, f) => ({ gasto: s.gasto + f.gasto, vistas: s.vistas + f.vistas, videos: s.videos + f.videos, consultas: s.consultas + f.consultas }), { gasto: 0, vistas: 0, videos: 0, consultas: 0 });

  function foto(url, video) {
    const f = el('span', { class: 'foto' + (video ? ' es-video' : '') });
    if (url) f.append(el('img', { src: url, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', onerror: (e) => e.target.remove() }));
    return f;
  }

  // Primer renglón de la publicación, para los títulos.
  const corto = (p) => { const t = String(p.titulo || p.tipo).split('\n')[0]; return t.length > 70 ? t.slice(0, 67).replace(/\s+\S*$/, '') + '…' : t; };
  const ICONOS = { vistas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M6 4.5v15l13-7.5z"/></svg>', gusta: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#0866ff"/><path fill="#fff" d="M6 11h2.4v7H6zM9.6 17.4V11l2.9-5.2c1.300 0 1.900 1 1.600 2.200L13.600 10h3.500c1 0 1.600.9 1.400 1.800l-1 4.700c-.2.9-.9 1.500-1.800 1.500h-4c-.8 0-1.500-.2-2.100-.6z"/></svg>' };
  function icono(k) { const s = el('span', { class: 'ico', 'aria-hidden': 'true' }); s.innerHTML = ICONOS[k]; return s; }

  // El video se ve acá mismo, en una ventana. Si no se puede reproducir, queda la foto y el link a la red.
  function verVideo({ titulo: t, archivo, tapa, link, r, datos }) {
    const v = archivo ? el('video', { src: archivo, poster: tapa, controls: true, playsinline: true, autoplay: true, referrerpolicy: 'no-referrer' }) : null;
    const falla = el('p', { class: 'sub', hidden: !!v || !!(datos && datos.tipo !== 'reel') }, 'Este video no se puede reproducir acá.');
    if (v) v.addEventListener('error', () => { falla.hidden = false; });
    const d = el('dialog', { class: 'ventana', 'aria-label': t },
      el('div', { class: 'ventana-tit' }, el('b', null, t), el('button', { type: 'button', class: 'cerrar', 'aria-label': 'Cerrar', onclick: () => d.close() }, '×')),
      v || (tapa ? el('img', { src: tapa, alt: '', referrerpolicy: 'no-referrer' }) : null), falla,
      datos ? el('p', { class: 'pie-video' }, [cuando(datos.cuando), datos.vistas == null ? null : uno(datos.vistas, 'vista', 'vistas'), datos.meGusta == null ? null : `${num(datos.meGusta)} me gusta`, datos.comentarios == null ? null : uno(datos.comentarios, 'comentario', 'comentarios')].filter(Boolean).join('. ') + '.') : null,
      link ? el('a', { class: 'ver', href: link, target: '_blank', rel: 'noopener noreferrer' }, logo(r), `Abrirlo en ${NOMBRE[r]}`) : null);
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { if (v) v.pause(); d.remove(); document.documentElement.classList.remove('quieta'); });
    document.body.append(d); document.documentElement.classList.add('quieta'); d.showModal();
  }

  function lasCifras(t) {
    const dato = (titulo, valor, nota) => el('div', null, el('dt', null, titulo), valor == null ? el('dd', { class: 'sin' }, 'Sin datos', nota ? el('small', null, nota) : null) : el('dd', null, valor, nota ? el('small', null, nota) : null));
    return el('dl', { class: 'plata' },
      dato('Gastado', pesos(t.gasto), 'Lo que cobra Meta, sin impuestos'),
      dato('Presupuesto por día', D.meta.porDia == null ? null : pesos(D.meta.porDia), D.meta.porDia == null ? 'No hay anuncios prendidos' : red !== 'todas' ? 'Es uno solo para Facebook e Instagram' : 'Es un promedio: un día se gasta más y otro menos'),
      dato('Consultas', num(t.consultas), 'Personas que tocaron un anuncio y te escribieron'),
      t.consultas ? dato('Cada consulta costó', pesos(t.gasto / t.consultas), 'Lo gastado, dividido por las consultas') : dato('Cada consulta costó', null, 'Se calcula cuando escriba alguien'));
  }

  function elCano(t) {
    const tramos = [['Se mostró', t.vistas, t.vistas === 1 ? 'vez' : 'veces', '100%', '36%', '150px']];
    const alcance = red === 'todas' ? D.meta.alcance : (D.meta.alcanceRedes || {})[red];
    if (periodo === 'inicio' && alcance != null) tramos.push([alcance === 1 ? 'Lo vio' : 'Lo vieron', alcance, alcance === 1 ? 'persona' : 'personas', '74%', '28%', '128px']);
    tramos.push(['Miraron el video', t.videos, t.videos === 1 ? 'vez' : 'veces', '54%', '26%', '106px']);
    const c = el('div', { class: 'cano' });
    for (const [antes, n, despues, ancho, w, h] of tramos) c.append(el('div', { class: 'tramo', style: `--a:${ancho};--w:${w};--h:${h}` }, el('span', null, antes), el('b', null, num(n)), el('span', null, despues)), el('div', { class: 'codo', style: `--a:${ancho};--h:${h}`, 'aria-hidden': 'true' }));
    if (t.consultas) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); g.setAttribute('viewBox', '0 0 100 124'); g.setAttribute('class', 'gota'); g.setAttribute('aria-hidden', 'true');
      g.innerHTML = '<path d="M50 3C50 3 8 52 8 80a42 42 0 0 0 84 0C92 52 50 3 50 3z"/><text x="50" y="92"></text>'; g.querySelector('text').textContent = num(t.consultas); c.append(g);
    }
    c.append(el('p', { class: 'cano-pie' }, logo('whatsapp'), t.consultas ? (t.consultas === 1 ? 'Te escribió 1 persona por WhatsApp' : `Te escribieron ${num(t.consultas)} personas por WhatsApp`) : 'Todavía no escribió nadie en este período'));
    return el('section', null, el('h2', null, 'De verlo a escribirte'), el('p', { class: 'sub' }, 'Mucha gente ve el anuncio y poca necesita un plomero ese día. Los que escriben son los que buscamos.'), c);
  }

  function diaPorDia(filas, desde) {
    const porDia = new Map();
    for (let d = desde; d <= D.hoy; d = sumarDias(d, 1)) porDia.set(d, { gasto: 0, consultas: 0 });
    for (const f of filas) { const x = porDia.get(f.dia); if (x) { x.gasto += f.gasto; x.consultas += f.consultas; } }
    if (porDia.size < 2) return null;
    const xs = [...porDia].slice(-31); const max = Math.max(...xs.map(([, x]) => x.gasto), 1);
    const caja = el('div', { class: 'dias', role: 'list', tabindex: '0', 'aria-label': 'Gasto de cada día' }, xs.map(([d, x]) => el('div', { class: 'dia', role: 'listitem' },
      el('span', { class: 'cons' }, x.consultas ? uno(x.consultas, 'consulta', 'consultas') : ''),
      el('div', { class: 'tubo' }, el('span', { class: 'monto' }, pesos(x.gasto)), el('div', { class: 'agua', style: `height:${Math.round((x.gasto / max) * 112)}px` })),
      el('span', { class: 'fecha' }, d === D.hoy ? 'Hoy' : corta(d)))));
    requestAnimationFrame(() => { caja.scrollLeft = caja.scrollWidth; });
    return el('section', null, el('h2', null, 'Día por día'), el('p', { class: 'sub' }, 'Cuánto se gastó cada día y cuántas consultas entraron.' + (xs[xs.length - 1][0] === D.hoy ? ' El de hoy todavía está sumando.' : '')), caja);
  }

  // Anuncios que se dieron de baja y el dueño no tiene que ver: van en <main data-ocultar="id id">. Lo que gastaron
  // sigue sumado en el total, para que coincida con Meta.
  const OCULTOS = ($('todo').dataset.ocultar || '').split(' ').filter(Boolean);

  function losAnuncios(filas) {
    const xs = D.meta.anuncios.filter((a) => !OCULTOS.includes(a.id)).map((a) => ({ ...a, t: sumar(filas.filter((f) => f.anuncio === a.id)) })).filter((a) => a.activo || a.enRevision || a.t.gasto).map((a) => { const r = red !== 'todas' ? red : a.links.facebook ? 'facebook' : 'instagram'; return { ...a, r, link: a.links[r] }; }).sort((a, b) => b.activo - a.activo || b.t.gasto - a.t.gasto);
    if (!xs.length) return null;
    return el('section', null, red === 'todas' ? titulo('Tus anuncios en Meta Ads', 'meta') : titulo('Tus anuncios en ' + NOMBRE[red], red), el('p', { class: 'sub' }, 'Meta Ads es el sistema con el que se anuncia en Facebook e Instagram. Reparte la plata solo: pone más en el anuncio que cree que va a traer más consultas.'),
      el('ul', { class: 'anuncios' }, xs.map((a) => el('li', { class: 'anuncio' }, a.archivo || a.link ? el('button', { type: 'button', class: 'tocar', 'aria-label': `Ver el anuncio ${nombre(a.nombre)}`, onclick: () => verVideo({ ...a, titulo: nombre(a.nombre) }) }, foto(a.tapa, a.video)) : foto(a.tapa, a.video), el('div', null,
        el('h3', null, nombre(a.nombre)), el('p', { class: 'estado' + (a.activo ? ' si' : '') }, a.activo ? 'Prendido' : a.enRevision ? 'Meta lo está revisando' : 'Apagado'),
        el('dl', null, el('dt', null, 'Gastado'), el('dd', null, pesos(a.t.gasto)), el('dt', null, 'Veces que se mostró'), el('dd', null, num(a.t.vistas)), el('dt', null, 'Consultas'), el('dd', null, num(a.t.consultas))),
        a.archivo || a.link ? el('button', { type: 'button', class: 'ver', onclick: () => verVideo({ ...a, titulo: nombre(a.nombre) }) }, logo(a.r), 'Ver el anuncio') : null)))));
  }

  function lasConsultas(desde) {
    const s = el('section', null, titulo('Las consultas de WhatsApp', 'whatsapp'));
    if (!D.consultas) { s.append(el('p', { class: 'sub' }, 'Ahora no se pudieron leer las consultas. Probá de nuevo en un rato.')); return s; }
    const ini = Date.parse(desde + 'T00:00:00-03:00');
    const xs = D.consultas.filter((c) => Date.parse(c.cuando) >= ini);
    s.append(el('p', { class: 'sub' }, xs.length ? 'Quien pide un plomero suele elegir al primero que contesta. Conviene responder dentro de la hora.' : 'Cuando alguien escriba desde un anuncio, va a aparecer acá.'));
    if (xs.length) {
      const nom = new Map(((D.meta && D.meta.anuncios) || []).map((a) => [a.id, nombre(a.nombre)]));
      s.append(el('ul', { class: 'consultas' }, xs.map((c) => el('li', null, el('b', null, nom.get(c.anuncio) || 'Desde un anuncio'), el('p', null, cuando(c.cuando)),
        el('p', null, c.boti == null ? 'El Boti no contestó.' : `El Boti contestó ${demora(c.boti)}.`, ' ', c.dueno == null ? el('span', { class: 'tarde' }, 'Falta que contestes vos.') : c.dueno > 60 ? el('span', { class: 'tarde' }, `Vos contestaste ${demora(c.dueno)}.`) : `Vos contestaste ${demora(c.dueno)}.`)))));
    }
    s.append(el('p', { class: 'sub' }, red === 'todas' ? '' : 'Acá van las de Facebook e Instagram juntas. ', 'Para leer y contestar las charlas, ', el('a', { href: '../panel/' }, 'entrá a tu panel'), '.'));
    return s;
  }

  // El perfil de cada red como se ve en la red: foto, seguidores y la grilla con todo lo publicado.
  function lasRedes() {
    const r = D.redes; if (!r || !(r.instagram || r.facebook)) return null;
    const ambas = !!(r.instagram && r.facebook);
    const suma = (xs, k) => { const con = xs.filter((p) => p[k] != null); return con.length ? con.reduce((t, p) => t + p[k], 0) : null; };
    const caja = el('div'); let cual = red !== 'todas' && r[red] ? red : r.instagram ? 'instagram' : 'facebook';
    let orden = 'nuevas'; let todas = false;
    const cifra = (n, t) => el('div', null, el('dd', n == null ? { class: 'sin' } : null, n == null ? 'Sin datos' : num(n)), el('dt', null, t));
    function ganados(k) {
      const dias = Object.keys(D.seguidores || {}).filter((d) => D.seguidores[d][k] != null).sort();
      if (!dias.length) return null;
      if (dias.length < 2) return `Los seguidores nuevos se cuentan desde el ${corta(dias[0])}.`;
      const dif = D.seguidores[dias[dias.length - 1]][k] - D.seguidores[dias[0]][k];
      return dif > 0 ? `${uno(dif, 'seguidor nuevo', 'seguidores nuevos')} desde el ${corta(dias[0])}.` : dif < 0 ? `${uno(-dif, 'seguidor menos', 'seguidores menos')} que el ${corta(dias[0])}.` : `Los mismos seguidores que el ${corta(dias[0])}.`;
    }
    const abrir = (p) => verVideo({ titulo: corto(p), archivo: p.archivo, tapa: p.tapa, link: p.link, r: cual, datos: p });
    const cara = (x) => el('span', { class: 'cara' }, x.foto ? el('img', { src: x.foto, alt: '', referrerpolicy: 'no-referrer', onerror: (e) => e.target.remove() }) : null);
    const salir = (x) => (x.link ? el('a', { class: 'ir', href: x.link, target: '_blank', rel: 'noopener noreferrer' }, `Abrir en ${NOMBRE[cual]}`) : null);
    // Instagram: encabezado con los tres números, biografía y grilla de a tres.
    function comoInstagram(x, xs) {
      const n = (v, t) => el('div', null, el('b', null, v == null ? '–' : num(v)), t);
      return el('div', { class: 'red-ig' }, el('div', { class: 'ig-usuario' }, x.usuario || x.nombre),
        el('div', { class: 'ig-cabeza' }, cara(x), el('div', { class: 'ig-numeros' }, n(x.total ?? x.publicaciones.length, 'publicaciones'), n(x.seguidores, 'seguidores'), n(x.siguiendo, 'seguidos'))),
        el('div', { class: 'ig-bio' }, x.nombre ? el('b', null, x.nombre) : null, x.bio ? el('p', null, x.bio) : null, x.enlace ? el('a', { href: x.enlace, target: '_blank', rel: 'noopener noreferrer' }, x.enlace.replace(/^https?:\/\/(www\.)?|\/$/g, '')) : null),
        salir(x),
        el('ul', { class: 'grilla' }, xs.map((p) => el('li', null, el('button', { type: 'button', class: 'tocar pieza', 'aria-label': `Ver ${p.tipo}: ${corto(p)}`, onclick: () => abrir(p) }, foto(p.tapa, false), p.vistas == null ? null : el('span', { class: 'vistas' }, icono('vistas'), num(p.vistas), el('span', { class: 'solo-voz' }, ' vistas')))))));
    }
    // Facebook: portada, foto, nombre y las publicaciones una abajo de la otra.
    function comoFacebook(x, xs) {
      return el('div', { class: 'red-fb' }, el('div', { class: 'fb-portada' }, x.portada ? el('img', { src: x.portada, alt: '', referrerpolicy: 'no-referrer', onerror: (e) => e.target.remove() }) : null), cara(x),
        el('div', { class: 'fb-datos' }, el('b', { class: 'fb-nombre' }, x.nombre), x.seguidores == null ? null : el('p', null, uno(x.seguidores, 'seguidor', 'seguidores')), x.bio ? el('p', null, x.bio) : null, salir(x)),
        el('ul', { class: 'fb-muro' }, xs.map((p) => {
          const pie = [p.meGusta == null ? null : `${num(p.meGusta)} me gusta`, p.comentarios == null ? null : uno(p.comentarios, 'comentario', 'comentarios'), p.vistas == null ? null : uno(p.vistas, 'vista', 'vistas')].filter(Boolean);
          return el('li', null, el('div', { class: 'fb-autor' }, cara(x), el('div', null, el('b', null, x.nombre), el('small', null, cuando(p.cuando)))),
            p.titulo ? el('p', { class: 'fb-texto' }, p.titulo) : null,
            el('button', { type: 'button', class: 'tocar pieza', 'aria-label': `Ver ${p.tipo}: ${corto(p)}`, onclick: () => abrir(p) }, foto(p.tapa, !!p.archivo)),
            pie.length ? el('div', { class: 'fb-pie' }, icono('gusta'), pie.map((t) => el('span', null, t))) : null);
        })));
    }
    const dibujar = () => {
      const x = r[cual]; const xs = x.publicaciones.slice().sort((a, b) => (orden === 'vistas' ? (b.vistas ?? -1) - (a.vistas ?? -1) : 0) || String(b.cuando).localeCompare(String(a.cuando)));
      const g = ganados(cual); const nombreRed = NOMBRE[cual]; const tope = cual === 'instagram' ? 9 : 3;
      caja.replaceChildren(...[
        ambas ? el('div', { class: 'periodo', role: 'group', 'aria-label': 'Red' }, ['instagram', 'facebook'].map((k) => el('button', { type: 'button', 'aria-pressed': String(k === cual), onclick: () => { cual = k; todas = false; dibujar(); } }, logo(k), NOMBRE[k]))) : null,
        el('dl', { class: 'cifras' }, cifra(suma(xs, 'vistas'), suma(xs, 'vistas') === 1 ? 'vista' : 'vistas'), cifra(suma(xs, 'meGusta'), 'me gusta'), cifra(suma(xs, 'comentarios'), suma(xs, 'comentarios') === 1 ? 'comentario' : 'comentarios')),
        g ? el('p', { class: 'sub' }, g) : null,
        xs.length > 1 ? el('div', { class: 'fila-orden', role: 'group', 'aria-label': 'Orden' }, [['nuevas', 'Más nuevas'], ['vistas', 'Más vistas']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === orden), onclick: () => { orden = k; dibujar(); } }, t))) : null,
        (cual === 'instagram' ? comoInstagram : comoFacebook)(x, xs.slice(0, todas ? xs.length : tope)),
        xs.length ? null : el('p', { class: 'sub' }, `Todavía no hay publicaciones en ${nombreRed}.`),
        xs.length > tope && !todas ? el('button', { type: 'button', class: 'mas', onclick: () => { todas = true; dibujar(); } }, `Ver las ${xs.length}`) : null,
        x.total != null && x.total > xs.length && xs.length ? el('p', { class: 'sub' }, `Las vistas, los me gusta y los comentarios son de las últimas ${xs.length} publicaciones.`) : null,
      ].filter(Boolean));
    };
    dibujar();
    const juntas = [...(r.instagram ? r.instagram.publicaciones : []), ...(r.facebook ? r.facebook.publicaciones : [])]; const v = suma(juntas, 'vistas'); const m = suma(juntas, 'meGusta');
    return el('section', { id: 'redes' }, el('h2', null, 'Tus redes'),
      el('p', { class: 'sub' }, `Todo lo que se publicó en tus perfiles. Es aparte de los anuncios y no gasta plata.${ambas && v != null ? ` Entre las dos redes suma ${uno(v, 'vista', 'vistas')}${m != null ? ` y ${num(m)} me gusta` : ''}.` : ''}`), caja);
  }

  const google = () => (D.google === 'preparando' ? el('section', { class: 'google' }, titulo('Google Ads', 'googleads'), el('p', { class: 'sub' }, 'Los anuncios para quien busca «plomero» en Google se están preparando. Todavía no salieron ni gastaron nada.')) : null);
  const ayuda = () => el('section', null, el('h2', null, 'Qué quiere decir cada número'), el('div', { style: 'margin-top:10px' }, [
    ['Veces que se mostró', 'Cuántas veces se mostró un anuncio en Facebook o Instagram. Una misma persona puede verlo más de una vez.'],
    ['Lo vieron', 'Cuántas personas distintas vieron tus anuncios, sin contar dos veces a la misma.'],
    ['Miraron el video', 'Cuántas veces alguien dejó correr el video al menos 3 segundos.'],
    ['Consulta', 'Una persona que tocó el anuncio y te escribió por WhatsApp. La cuenta Meta.'],
    ['Gastado', 'Lo que cobra Meta por mostrar los anuncios, sin impuestos. Meta puede corregirlo un poco durante los días siguientes.'],
    ['Vistas de tus redes', 'Cuántas veces se vieron tus publicaciones. Las cuentan Instagram y Facebook, y pueden incluir las que vinieron de un anuncio.'],
    ['Seguidores nuevos', 'La diferencia con el primer día que empezamos a anotarlos. Se anota una vez por día.'],
    ['Meta Ads, Facebook e Instagram', 'Meta Ads es la suma de todo. Si tocás Facebook o Instagram, ves sólo lo de esa red. Meta también puede mostrar algo en Messenger o en otros lugares suyos: eso está sumado en Meta Ads.'],
    ['Cada cuánto se actualiza', 'Los números de Meta se leen cada 3 horas. Las consultas aparecen al momento.'],
  ].map(([t, p]) => el('details', null, el('summary', null, t), el('p', null, p)))));

  function pintar() {
    const caja = $('todo'); const chips = el('div', { class: 'periodo', role: 'group', 'aria-label': 'Período' });
    if (D.meta) {
      const desde = desdeDe(periodo); const filas = deRed(D.meta.dias).filter((f) => f.dia >= desde); const t = sumar(filas);
      // Los períodos que dan lo mismo que «desde el inicio» no se muestran.
      for (const [k, n] of PERIODOS) if (k === 'inicio' || desdeDe(k) > D.desde) chips.append(el('button', { type: 'button', 'aria-pressed': String(k === periodo), onclick: () => { periodo = k; pintar(); } }, n));
      caja.replaceChildren(...[chips.children.length > 1 ? chips : null, lasCifras(t), elCano(t), diaPorDia(filas, desde), losAnuncios(filas), lasConsultas(desde), google(), lasRedes(), ayuda()].filter(Boolean));
    } else caja.replaceChildren(...[lasConsultas(D.desde), google(), lasRedes()].filter(Boolean));
    caja.hidden = false;
  }
  function resumen() {
    if (!D.meta) { $('resumen').textContent = D.redes ? 'Los números de los anuncios todavía no están. Abajo ya podés ver tus consultas y lo publicado en tus redes.' : 'Ahora no pudimos leer los números de Meta. Volvé a entrar en un rato.'; return; }
    const t = sumar(deRed(D.meta.dias)); const n = D.meta.anuncios.filter((a) => a.activo && !OCULTOS.includes(a.id)).length;
    $('resumen').textContent = `${n ? `Tenés ${uno(n, 'anuncio prendido', 'anuncios prendidos')} en ${NOMBRE[red] || 'Facebook e Instagram'}.` : 'Ahora no tenés anuncios prendidos.'} ${red === 'todas' ? 'Desde' : `Ahí, desde`} el ${corta(D.desde)} se gastaron ${pesos(t.gasto)} y ${t.consultas ? `te ${t.consultas === 1 ? 'escribió' : 'escribieron'} ${uno(t.consultas, 'persona', 'personas')}` : 'todavía no te escribió nadie'}.`;
    if (D.actualizado) $('hora').textContent = `Números de Meta leídos el ${cuando(D.actualizado).replace(/^./, (c) => c.toLowerCase())}.`;
  }

  for (const e of document.querySelectorAll('[data-logo]')) e.prepend(logo(e.dataset.logo));
  const botones = [...document.querySelectorAll('[data-red]')];
  for (const b of botones) b.addEventListener('click', () => {
    if (!D) return;
    red = b.dataset.red; botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); resumen(); pintar();
    // Sin los números de los anuncios, tocar Facebook o Instagram lleva a lo publicado en esa red.
    ((!D.meta && red !== 'todas' && $('redes')) || $('todo')).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  (async function () {
    let k = decodeURIComponent(location.hash.slice(1));
    try { if (k) localStorage.setItem(GUARDADO, k); else k = localStorage.getItem(GUARDADO) || ''; } catch (e) { /* sin memoria en el celular: se usa el link completo */ }
    const [c, clave] = k.split('.');
    if (!c || !clave || !API) { $('resumen').textContent = 'Abrí esta página con el link completo que te mandamos por WhatsApp. Después este celular lo recuerda.'; return; }
    try {
      const res = await fetch(API + '/api/resultados', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ c, k: clave }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'No se pudieron cargar los números. Volvé a entrar en un rato.');
      D = d; resumen(); pintar();
    } catch (e) { $('resumen').textContent = /fetch|load failed|network/i.test(e.message) ? 'No hay conexión. Revisá internet y volvé a cargar la página.' : e.message; }
  })();
})();
