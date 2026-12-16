/* Demo constructora — MyM Soluciones, 16/12/2026.
   =====================================================================
   DATOS DEL CLIENTE: se cambian SÓLO acá. Un campo vacío ('' o []) deja
   el marcador visible en la página con su fondo rayado.
   Nada inventado: si el cliente no lo pasó, queda vacío.
   ===================================================================== */
const DATOS = {
  NOMBRE: '',              // [NOMBRE]  Ej.: 'Construcciones Pérez'
  SLUG: '',                // [SLUG-DEL-NEGOCIO]  nombre de la carpeta en demos/
  LOGO: '',                // [LOGO]  ruta, ej.: 'img/logo.svg'
  COLORES: '',             // [COLORES DEL LOGO]  si llega, cambiar --fenolico en estilos.css
  DOMINIO: '',             // [DOMINIO]  ej.: 'construccionesperez.com.ar' (canonical, og, sitemap)
  ZONA: '',                // [ZONA]  ciudad o región, ej.: 'zona norte del Gran Buenos Aires'
  LOCALIDADES: [],         // [ZONA]  cada localidad donde construyen, ej.: ['Pilar', 'Escobar']
  RADIO: '',               // [RADIO DE OBRA]  ej.: '60 km'
  TELEFONO: '',            // [TELÉFONO]  como figura en Google, ej.: '011 4444-5555'
  WHATSAPP: '',            // [WHATSAPP]  sólo números con 549, ej.: '5491144445555'
  MAIL: '',                // [MAIL]
  DIRECCION: '',           // [DIRECCIÓN]  igual que en el perfil de Google
  HORARIO: '',             // [HORARIO]  texto, ej.: 'Lunes a viernes de 8 a 17'
  HORARIO_SCHEMA: '',      //             para Google, ej.: 'Mo-Fr 08:00-17:00'
  ANIO_INICIO: '',         // [AÑO DE INICIO]  ej.: '2009'
  OBRAS_ENTREGADAS: '',    // [CANTIDAD DE OBRAS ENTREGADAS]  ej.: '85'
  M2: '',                  // [M² CONSTRUIDOS]  ej.: '12.000'
  SISTEMAS: [],            // [SISTEMAS]  ej.: ['Tradicional', 'Steel frame']
  EN_EJECUCION: '',        // [OBRAS EN EJECUCIÓN]  ej.: 'Hoy tenemos 4 obras en marcha.'
  GARANTIA: '',            // [GARANTÍA]  ej.: '10 años en estructura'
  PLAZO: '',               // [PLAZO TÍPICO]  ej.: '8 a 10 meses'
  FORMAS_PAGO: '',         // [FORMAS DE PAGO]
  CREDITO: null,           // [CRÉDITO HIPOTECARIO: sí/no]  true o false
  SEGURO: '',              // [SEGURO Y ART]  confirmar aseguradora o texto
  MATRICULA: '',           // [MATRÍCULA DEL DIRECTOR DE OBRA]  ej.: 'Arq. Juan Gómez, mat. CAPBA 1234'
  DUENO: { nombre: '', foto: '' }, // [NOMBRE Y FOTO DEL DUEÑO]
  CLIENTES: '',            // [CLIENTES O EMPRESAS]
  CUIT: '',                // [CUIT]
  REDES: [],               // [REDES]  [{ nombre: 'Instagram', url: 'https://instagram.com/...' }]
  RESENAS: [],             // [RESEÑAS]  sólo reales de Google: [{ texto, autor, estrellas }]
  PUNTAJE_GOOGLE: null,    //             { valor: 4.8, cantidad: 37 } sólo si es real
  PRECIOS: null,           // [PRECIO POR M²]  { fecha: '16/12/2026', moneda: 'ARS', filas: [{ modalidad: 'Llave en mano', precio: '$ ...' }], aclaracion: '...' }

  // [SERVICIOS]  Borrador para que el cliente confirme cuáles hace y qué entrega.
  servicios: [
    { id: 'casa nueva', titulo: 'Casas llave en mano', entrega: 'Desde la platea hasta la entrega de llaves, con planos y permisos.' },
    { id: 'obra gris', titulo: 'Obra gris', entrega: 'Estructura, mampostería, techo y revoque grueso. Las terminaciones las elegís vos.' },
    { id: 'ampliación o planta alta', titulo: 'Ampliaciones y plantas altas', entrega: 'Más metros sobre la casa que ya tenés, con cálculo de estructura.' },
    { id: 'reforma', titulo: 'Reformas', entrega: 'Baños, cocinas y redistribución de ambientes con la casa habitada.' },
    { id: 'local o galpón', titulo: 'Locales y galpones', entrega: 'Obra comercial e industrial con habilitación municipal.' }
  ],

  // [QUÉ INCLUYE]  Borrador para que el cliente confirme rubro por rubro.
  incluye: [
    'Proyecto, cálculo de estructura y planos municipales',
    'Movimiento de suelo, platea o fundaciones',
    'Estructura, mampostería y techo con aislación',
    'Instalación eléctrica, de agua, cloacas y gas',
    'Revoques, contrapisos, pisos y revestimientos',
    'Aberturas, sanitarios y grifería',
    'Pintura interior y exterior',
    'Limpieza final de obra y planos conforme a obra'
  ],
  noIncluye: [
    'Muebles de cocina y placares',
    'Equipos de aire acondicionado',
    'Derechos de conexión de las empresas de servicios',
    'Parquización, pileta y cercos perimetrales'
  ],

  // [FOTOS DE OBRAS]  La obra contada por etapas. fecha: '03/2025'. foto: 'img/etapa-platea' (sin extensión; se usan -800.jpg y -1600.jpg)
  obraDestacada: {
    nombre: '',            // ej.: 'Casa Gómez, en Pilar'
    entrega: '',           // fecha real de entrega
    etapas: [
      { etapa: 'Platea', fecha: '', foto: '', foto_tipo: 'Platea recién hormigonada', desc: 'Suelo compactado, hierro y platea de hormigón: la base de toda la casa.' },
      { etapa: 'Estructura', fecha: '', foto: '', foto_tipo: 'Columnas, vigas y paredes levantadas', desc: 'Columnas, vigas y mampostería. Acá se ve la casa por primera vez.' },
      { etapa: 'Techo', fecha: '', foto: '', foto_tipo: 'Techo terminado con aislación', desc: 'Losa o cubierta con aislación hidrófuga y térmica. La obra queda bajo techo.' },
      { etapa: 'Instalaciones', fecha: '', foto: '', foto_tipo: 'Cañerías y cajas eléctricas a la vista', desc: 'Electricidad, agua, cloacas y gas, probadas antes de cerrar las paredes.' },
      { etapa: 'Terminaciones', fecha: '', foto: '', foto_tipo: 'Pisos colocados y aberturas puestas', desc: 'Revoques, pisos, revestimientos, aberturas y pintura.' },
      { etapa: 'Entrega', fecha: '', foto: '', foto_tipo: 'Casa terminada, entrega de llaves', desc: 'Recorrida final, planos conforme a obra y garantía por escrito.' }
    ]
  },

  // [FOTOS DE OBRAS] por obra. estado: 'terminada' o 'en-obra'.
  // fotos: [{ src: 'img/obra1-1', alt: 'Frente de la casa en Pilar' }]
  // Hasta que lleguen, quedan tres lugares vacíos con el marcador.
  obras: []
};

/* ===================================================================== */

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const lleno = v => Array.isArray(v) ? v.length > 0 : v !== '' && v !== null && v !== undefined;
const movimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const marcador = t => `<span class="m">${esc(t)}</span>`;

/* ---------- Marcadores de texto ---------- */
function valorDe(clave) {
  if (clave === 'ANIOS') return lleno(DATOS.ANIO_INICIO) ? String(new Date().getFullYear() - Number(DATOS.ANIO_INICIO)) : '';
  if (clave === 'DUENO') return DATOS.DUENO.nombre;
  if (clave === 'CREDITO') return DATOS.CREDITO === true ? 'Trabajamos con crédito hipotecario.' : '';
  return DATOS[clave];
}
function completarMarcadores() {
  $$('[data-d]').forEach(el => {
    const clave = el.dataset.d;
    if (clave === 'LOGO') {
      if (lleno(DATOS.LOGO)) {
        el.outerHTML = `<img src="${esc(DATOS.LOGO)}" alt="${esc(DATOS.NOMBRE || 'Logo')}" width="160" height="40">`;
      } else if (lleno(DATOS.NOMBRE)) {
        el.textContent = DATOS.NOMBRE;
      }
      return;
    }
    const v = valorDe(clave);
    if (lleno(v)) { el.textContent = v; el.classList.remove('m'); }
  });
  // Enlaces de teléfono y mail
  const tel = DATOS.TELEFONO.replace(/[^\d+]/g, '');
  $$('[data-tel]').forEach(a => { a.href = tel ? 'tel:' + tel : '#contacto'; });
  $$('[data-mail]').forEach(a => { a.href = DATOS.MAIL ? 'mailto:' + DATOS.MAIL : '#contacto'; });
  if (DATOS.CREDITO === false) { $('#hecho-credito')?.remove(); $('#op-credito')?.remove(); }
  $('#anio').textContent = new Date().getFullYear();

  if (lleno(DATOS.NOMBRE) && lleno(DATOS.ZONA)) {
    document.title = `${DATOS.NOMBRE} | Constructora en ${DATOS.ZONA} — casas llave en mano`;
  }
}

/* ---------- WhatsApp ---------- */
function linkWhatsApp(texto) {
  return `https://wa.me/${DATOS.WHATSAPP.replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`;
}
function saludo() { return lleno(DATOS.NOMBRE) ? `Hola, ${DATOS.NOMBRE}.` : 'Hola.'; }

/* ---------- Imagen con srcset ---------- */
function imagen(base, alt, sizes) {
  return `<img src="${esc(base)}-800.jpg" srcset="${esc(base)}-800.jpg 800w, ${esc(base)}-1600.jpg 1600w" sizes="${sizes}" alt="${esc(alt)}" width="1600" height="1200" loading="lazy" decoding="async">`;
}
function fotoPendiente(tipo) {
  return `<div class="foto-pendiente"><span>[FOTOS DE OBRAS]</span><small>${esc(tipo)}</small></div>`;
}

/* ---------- 3. Servicios ---------- */
function armarServicios() {
  $('#lista-servicios').innerHTML = DATOS.servicios.map(s => `
    <li><a href="#pedido" data-servicio="${esc(s.id)}">
      <h3>${esc(s.titulo)}</h3><p>${esc(s.entrega)}</p>
      <span class="pedir">Pedir presupuesto</span>
    </a></li>`).join('');
  $('#lista-incluye').innerHTML = DATOS.incluye.map(t => `<li>${esc(t)}</li>`).join('');
  $('#lista-no-incluye').innerHTML = DATOS.noIncluye.map(t => `<li>${esc(t)}</li>`).join('');
}

/* ---------- 5. Una obra, de la platea a la llave ---------- */
function armarRecorrido() {
  const o = DATOS.obraDestacada;
  const total = o.etapas.length;
  if (lleno(o.nombre)) $('#rec-obra-nombre').textContent = o.nombre;
  const fecha = e => lleno(e.fecha) ? esc(e.fecha) : marcador('[fecha]');
  const sizes = '(min-width:1024px) 640px, (min-width:768px) 78vw, 100vw';

  $('#rec-tira').innerHTML = o.etapas.map((e, i) => `
    <figure class="rec-foto${i === 0 ? ' activa' : ''}" data-i="${i}">
      <div class="rec-marco">${lleno(e.foto) ? imagen(e.foto, `${e.etapa} de la ${o.nombre}`, sizes) : fotoPendiente(e.foto_tipo)}</div>
      <figcaption><span class="rec-etapa">${i + 1}. ${esc(e.etapa)}</span><span class="rec-fecha">${fecha(e)}</span><span class="rec-desc">${esc(e.desc)}</span></figcaption>
    </figure>`).join('');

  $('#rec-etapas').innerHTML = o.etapas.map((e, i) => `
    <li data-i="${i}"${i === 0 ? ' class="activa"' : ''}><h3 class="rec-etapa">${i + 1}. ${esc(e.etapa)}</h3><span class="rec-fecha">${fecha(e)}</span><p class="rec-desc">${esc(e.desc)}</p></li>`).join('');

  let actual = -1;
  function marcar(i) {
    if (i === actual) return;
    actual = i;
    $$('.rec-foto').forEach(f => f.classList.toggle('activa', +f.dataset.i === i));
    $$('#rec-etapas li').forEach(l => l.classList.toggle('activa', +l.dataset.i === i));
    $('#rec-linea-llena').style.width = ((i + 1) / total * 100) + '%';
    const faltan = total - 1 - i;
    const entrega = lleno(o.entrega) ? ` (entregada el ${o.entrega})` : '';
    $('#rec-falta').textContent = faltan === 0 ? `Obra entregada${entrega}` :
      `Etapa ${i + 1} de ${total}. ${faltan === 1 ? 'Falta 1 etapa' : `Faltan ${faltan} etapas`} para la entrega.`;
  }
  marcar(0);

  // Celular y tableta: la tira se desliza con el dedo
  const tira = $('#rec-tira');
  let t;
  tira.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (escritorio.matches) return;
      const ancho = tira.firstElementChild.getBoundingClientRect().width;
      marcar(Math.min(total - 1, Math.round(tira.scrollLeft / ancho)));
    }, 60);
  }, { passive: true });
  tira.addEventListener('keydown', ev => {
    if (escritorio.matches || !['ArrowRight', 'ArrowLeft'].includes(ev.key)) return;
    ev.preventDefault();
    const i = Math.max(0, Math.min(total - 1, actual + (ev.key === 'ArrowRight' ? 1 : -1)));
    tira.children[i].scrollIntoView({ behavior: movimiento ? 'smooth' : 'auto', block: 'nearest', inline: 'start' });
  });

  // Escritorio: la foto queda fija y cambia al pasar cada etapa
  const escritorio = matchMedia('(min-width:1024px)');
  const obs = new IntersectionObserver(ents => {
    if (!escritorio.matches) return;
    ents.forEach(en => { if (en.isIntersecting) marcar(+en.target.dataset.i); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  $$('#rec-etapas li').forEach(li => obs.observe(li));
}

/* ---------- 6. Obras y galería ---------- */
function obrasParaMostrar() {
  if (DATOS.obras.length) return DATOS.obras;
  // Lugares vacíos hasta que lleguen las obras reales del cliente
  return [
    { vacia: true, estado: 'terminada', tipo: 'Casa terminada, frente' },
    { vacia: true, estado: 'terminada', tipo: 'Ampliación terminada' },
    { vacia: true, estado: 'en-obra', tipo: 'Obra en marcha, estructura' }
  ];
}
function ficha(o) {
  const d = v => lleno(v) ? esc(v) : marcador('[—]');
  const filas = [['Localidad', o.localidad], ['Superficie', o.m2 ? o.m2 + ' m²' : ''], ['Sistema', o.sistema], ['Plazo real', o.plazo], ['Año', o.anio]];
  return filas.map(([k, v]) => `<div><dt>${k}</dt><dd>${d(v)}</dd></div>`).join('');
}
function armarObras() {
  const lista = obrasParaMostrar();
  $('#lista-obras').innerHTML = lista.map((o, i) => `
    <li data-estado="${o.estado}" data-sistema="${esc(o.sistema || '')}">
      <button type="button" class="obra" data-obra="${i}" aria-haspopup="dialog">
        <div class="obra-foto">
          ${o.vacia || !o.fotos?.length ? fotoPendiente(o.tipo || 'Obra') : imagen(o.fotos[0].src, o.fotos[0].alt, '(min-width:1024px) 380px, (min-width:768px) 45vw, 84vw')}
          <span class="obra-estado${o.estado === 'en-obra' ? ' en-obra' : ''}">${o.estado === 'en-obra' ? 'En obra' : 'Terminada'}</span>
        </div>
        <h3>${o.vacia ? marcador(`[FOTOS DE OBRAS] Obra ${i + 1}`) : esc(o.nombre)}</h3>
        <dl class="ficha">${ficha(o)}</dl>
      </button>
    </li>`).join('');

  // Filtro por sistema, sólo si hay más de uno
  if (DATOS.SISTEMAS.length > 1) {
    $('#filtros').insertAdjacentHTML('beforeend', DATOS.SISTEMAS.map(s =>
      `<button type="button" class="filtro" aria-pressed="false" data-filtro="sistema:${esc(s)}">${esc(s)}</button>`).join(''));
  }
  $('#filtros').addEventListener('click', ev => {
    const b = ev.target.closest('.filtro'); if (!b) return;
    $$('.filtro').forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.filtro;
    let visibles = 0;
    $$('#lista-obras li').forEach(li => {
      const ok = f === 'todas' || li.dataset.estado === f || (f.startsWith('sistema:') && li.dataset.sistema === f.slice(8));
      li.hidden = !ok; if (ok) visibles++;
    });
    $('#obras-vacio').hidden = visibles > 0;
  });

  $('#lista-obras').addEventListener('click', ev => {
    const b = ev.target.closest('[data-obra]'); if (b) abrirGaleria(lista[+b.dataset.obra], +b.dataset.obra, b);
  });

  $('#visitar-obra').addEventListener('click', ev => {
    ev.preventDefault();
    window.open(linkWhatsApp(`${saludo()} Quisiera coordinar una visita a una obra en marcha para ver cómo trabajan.`), '_blank', 'noopener');
  });
}

const gal = { dlg: null, i: 0, n: 0, origen: null };
function abrirGaleria(o, idx, origen) {
  gal.dlg = $('#galeria'); gal.origen = origen;
  const etapas = DATOS.obraDestacada.etapas.map(e => e.foto_tipo);
  const fotos = o.vacia || !o.fotos?.length ? etapas.map(t => ({ tipo: t })) : o.fotos;
  gal.n = fotos.length; gal.i = 0;
  $('#gal-titulo').innerHTML = o.vacia ? marcador(`[FOTOS DE OBRAS] Obra ${idx + 1}`) : esc(o.nombre);
  $('#gal-tira').innerHTML = fotos.map((f, i) => `
    <figure data-i="${i}"><div class="rec-marco">${f.src ? imagen(f.src, f.alt, '(min-width:768px) 900px, 100vw') : fotoPendiente(f.tipo)}</div>
    ${f.alt ? `<figcaption>${esc(f.alt)}</figcaption>` : ''}</figure>`).join('');
  $('#gal-ficha').innerHTML = ficha(o);
  $('#gal-pedir').dataset.servicio = 'casa nueva';
  $('#gal-pedir').dataset.obraVista = o.vacia ? '' : o.nombre;
  gal.dlg.showModal();
  $('#gal-tira').scrollLeft = 0;
  contarGaleria();
}
function irGaleria(i) {
  gal.i = Math.max(0, Math.min(gal.n - 1, i));
  const tira = $('#gal-tira');
  tira.scrollTo({ left: gal.i * tira.clientWidth, behavior: movimiento ? 'smooth' : 'auto' });
  contarGaleria();
}
function contarGaleria() {
  $('#gal-cuenta').textContent = `${gal.i + 1} de ${gal.n}`;
  $('#gal-ant').disabled = gal.i === 0;
  $('#gal-sig').disabled = gal.i === gal.n - 1;
}
function iniciarGaleria() {
  const dlg = $('#galeria'), tira = $('#gal-tira');
  $('#gal-cerrar').addEventListener('click', () => dlg.close());
  $('#gal-ant').addEventListener('click', () => irGaleria(gal.i - 1));
  $('#gal-sig').addEventListener('click', () => irGaleria(gal.i + 1));
  dlg.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowRight') { ev.preventDefault(); irGaleria(gal.i + 1); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); irGaleria(gal.i - 1); }
  });
  dlg.addEventListener('click', ev => { if (ev.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => gal.origen?.focus());
  let t;
  tira.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => { gal.i = Math.round(tira.scrollLeft / tira.clientWidth); contarGaleria(); }, 60);
  }, { passive: true });
  $('#gal-pedir').addEventListener('click', ev => {
    ev.preventDefault(); dlg.close();
    abrirPedido(ev.currentTarget.dataset.servicio, ev.currentTarget.dataset.obraVista);
  });
}

/* ---------- 9. Pedido por WhatsApp ---------- */
const PASOS = 5;
let paso = 1, obraVista = '';
const form = () => $('#asistente');
const val = n => form().elements[n]?.value?.trim?.() ?? '';
const radio = n => form().querySelector(`input[name="${n}"]:checked`)?.value || '';

function mensajePedido() {
  const nombre = val('nombre');
  const l = [`${saludo()} ${nombre ? `Soy ${nombre} y quiero` : 'Quiero'} pedir un presupuesto.`, ''];
  if (radio('obra')) l.push(`Qué quiero hacer: ${radio('obra')}.`);
  const donde = [val('localidad') && `en ${val('localidad')}`, radio('lote')].filter(Boolean).join(', ');
  if (donde) l.push(`Dónde: ${donde}.`);
  if (radio('metros')) l.push(`Superficie aproximada: ${radio('metros')}.`);
  if (radio('cuando')) l.push(`Para cuándo: ${radio('cuando')}.`);
  if (radio('pago')) l.push(`Cómo pienso pagar: ${radio('pago')}.`);
  if (obraVista) l.push(`Vi en la web la obra ${obraVista}.`);
  l.push('', '¿Cuándo podemos hablar?');
  return l.join('\n');
}
function faltaEnPaso(p) {
  if (p === 1 && !radio('obra')) return 'Elegí qué querés hacer.';
  if (p === 2 && !val('localidad')) return 'Escribí la localidad de la obra.';
  if (p === 2 && !radio('lote')) return 'Contanos si ya tenés el lote.';
  if (p === 3 && !radio('metros')) return 'Elegí una superficie aproximada.';
  if (p === 4 && !radio('cuando')) return 'Elegí para cuándo.';
  if (p === 4 && !radio('pago')) return 'Elegí cómo pensás pagar.';
  if (p === 5 && !val('nombre')) return 'Escribí tu nombre.';
  return '';
}
function mostrarPaso(p, foco = true) {
  paso = p;
  $$('.paso').forEach(f => { f.hidden = +f.dataset.paso !== p; });
  $('#asis-paso-txt').textContent = `Paso ${p} de ${PASOS}`;
  $('#asis-linea').style.width = (p / PASOS * 100) + '%';
  $('#asis-atras').hidden = p === 1;
  $('#asis-sig').hidden = p === 1 || p === 3 || p === 5; // en 1 y 3 se avanza al tocar
  $('#asis-aviso').hidden = true;
  if (p === 5) actualizarMensaje();
  if (foco) {
    const l = $(`.paso[data-paso="${p}"] legend`);
    l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true });
  }
}
function actualizarMensaje() {
  const m = mensajePedido();
  $('#vista-mensaje').textContent = m;
  $('#enviar-wa').href = linkWhatsApp(m);
}
function avisar(t) { const a = $('#asis-aviso'); a.textContent = t; a.hidden = !t; }
function siguiente() {
  const f = faltaEnPaso(paso);
  if (f) return avisar(f);
  if (paso < PASOS) mostrarPaso(paso + 1);
}
function abrirPedido(servicio, vista) {
  obraVista = vista || '';
  if (servicio) {
    const opciones = $$('input[name="obra"]');
    // "obra gris" se pide como casa nueva, con la aclaración en el mensaje
    const casa = opciones[0];
    casa.value = servicio === 'obra gris' ? 'casa nueva, en obra gris' : 'casa nueva';
    const op = opciones.find(o => o.value === servicio) || casa;
    op.checked = true;
    mostrarPaso(2, false);
  }
  $('#pedido').scrollIntoView({ behavior: movimiento ? 'smooth' : 'auto' });
}
function iniciarPedido() {
  $('#localidades').innerHTML = DATOS.LOCALIDADES.map(l => `<option value="${esc(l)}">`).join('');
  form().addEventListener('change', ev => {
    avisar('');
    if (ev.target.name === 'obra') $$('input[name="obra"]')[0].value = 'casa nueva';
    if (ev.target.name === 'obra' && paso === 1) setTimeout(() => mostrarPaso(2), movimiento ? 180 : 0);
    if (ev.target.name === 'metros' && paso === 3) setTimeout(() => mostrarPaso(4), movimiento ? 180 : 0);
    if (paso === 5) actualizarMensaje();
  });
  form().addEventListener('input', () => { if (paso === 5) actualizarMensaje(); });
  form().addEventListener('submit', ev => { ev.preventDefault(); siguiente(); });
  $('#asis-sig').addEventListener('click', siguiente);
  $('#asis-atras').addEventListener('click', () => mostrarPaso(Math.max(1, paso - 1)));
  $('#enviar-wa').addEventListener('click', ev => {
    const f = faltaEnPaso(5);
    if (f) { ev.preventDefault(); avisar(f); form().elements.nombre.focus(); }
  });

  // Links que abren el pedido (con servicio ya elegido si lo traen)
  document.addEventListener('click', ev => {
    const a = ev.target.closest('[data-servicio]:not(#gal-pedir), [data-abre-pedido]');
    if (!a) return;
    ev.preventDefault();
    cerrarMenu();
    abrirPedido(a.dataset.servicio);
  });

  // Prefiero que me llamen
  $('#form-llamen').addEventListener('submit', ev => {
    ev.preventDefault();
    const f = ev.target, n = f.elements.nombre.value.trim(), t = f.elements.tel.value.trim();
    const aviso = $('#llamen-aviso');
    if (!n || t.replace(/\D/g, '').length < 8) { aviso.textContent = !n ? 'Escribí tu nombre.' : 'Escribí un teléfono con código de área.'; aviso.hidden = false; return; }
    aviso.hidden = true;
    window.open(linkWhatsApp(`${saludo()} Soy ${n}. Prefiero que me llamen al ${t} para hablar de un presupuesto de obra.`), '_blank', 'noopener');
  });

  // [PRECIO POR M²]: sólo si el cliente lo pasa, final con IVA, moneda y fecha
  const p = DATOS.PRECIOS;
  if (p && p.filas?.length) {
    const c = $('#precios');
    c.className = 'precios'; c.hidden = false;
    c.innerHTML = `<h3>Precio por m², final con IVA</h3>
      <table><caption class="sub">Valores en ${esc(p.moneda)} al ${esc(p.fecha)}</caption>
      <tbody>${p.filas.map(f => `<tr><th scope="row">${esc(f.modalidad)}</th><td>${esc(f.precio)}</td></tr>`).join('')}</tbody></table>
      <p>${esc(p.aclaracion || 'El precio final depende del proyecto, los materiales elegidos y el terreno.')}</p>`;
  }
}

/* ---------- Pie y menú ---------- */
function cerrarMenu() {
  const b = $('#abrir-menu'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Abrir menú');
  $('#menu-cel').hidden = true;
}
function iniciarMenu() {
  const b = $('#abrir-menu'), m = $('#menu-cel');
  b.addEventListener('click', () => {
    const abrir = m.hidden;
    m.hidden = !abrir;
    b.setAttribute('aria-expanded', abrir);
    b.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    if (abrir) m.querySelector('a').focus();
  });
  m.addEventListener('click', ev => { if (ev.target.closest('a')) cerrarMenu(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !m.hidden) { cerrarMenu(); b.focus(); } });
}
function iniciarPie() {
  $('#trabaja').href = linkWhatsApp(`${saludo()} Quiero trabajar con ustedes. Mi oficio es: `);
  $('#proveedores').href = linkWhatsApp(`${saludo()} Soy proveedor y quiero presentarles mis productos. Mi empresa es: `);
  ['#trabaja', '#proveedores'].forEach(s => { $(s).target = '_blank'; $(s).rel = 'noopener'; });
  if (DATOS.REDES.length) {
    $('#pie-redes').outerHTML = DATOS.REDES.map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.nombre)}</a></li>`).join('');
  }
  if (DATOS.LOCALIDADES.length) {
    $('#lista-localidades').innerHTML = DATOS.LOCALIDADES.map(l => `<li>${esc(l)}</li>`).join('');
  }
  if (lleno(DATOS.DIRECCION)) {
    $('#mapa').innerHTML = `<iframe title="Mapa de la oficina de ${esc(DATOS.NOMBRE)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(DATOS.DIRECCION)}&output=embed"></iframe>`;
  }
  if (lleno(DATOS.DUENO.foto)) {
    $('.dueno .foto-pendiente').outerHTML = `<img src="${esc(DATOS.DUENO.foto)}" alt="${esc(DATOS.DUENO.nombre)} en una obra" width="800" height="1000" loading="lazy">`;
  }
  if (DATOS.RESENAS.length) {
    const r = $('#resenas'); r.hidden = false;
    r.innerHTML = `<h3>Lo que dicen en Google</h3>` + DATOS.RESENAS.map(x =>
      `<blockquote class="resena"><p>${esc(x.texto)}</p><cite>${esc(x.autor)}, reseña de Google</cite></blockquote>`).join('');
  }
}

/* ---------- Barra fija del celular: se esconde con el pedido en pantalla ---------- */
function iniciarBarraCel() {
  const barra = $('#barra-cel');
  new IntersectionObserver(([en]) => barra.classList.toggle('oculta', en.isIntersecting), { threshold: 0.15 })
    .observe($('#pedido'));
}

/* ---------- Datos estructurados para Google ---------- */
function datosEstructurados() {
  const url = DATOS.DOMINIO ? `https://${DATOS.DOMINIO}/` : '';
  const e = {
    '@context': 'https://schema.org', '@type': 'GeneralContractor',
    name: DATOS.NOMBRE || '[NOMBRE]',
    url: url || 'https://[DOMINIO]/',
    logo: url + (DATOS.LOGO || 'img/logo.png'),
    image: url + 'img/og.jpg',
    telephone: DATOS.TELEFONO || '[TELÉFONO]',
    email: DATOS.MAIL || undefined,
    address: { '@type': 'PostalAddress', streetAddress: DATOS.DIRECCION || '[DIRECCIÓN]', addressCountry: 'AR' },
    areaServed: DATOS.LOCALIDADES.length ? DATOS.LOCALIDADES.map(n => ({ '@type': 'City', name: n })) : ['[ZONA]'],
    openingHours: DATOS.HORARIO_SCHEMA || '[HORARIO]',
    sameAs: DATOS.REDES.map(r => r.url)
  };
  if (DATOS.PUNTAJE_GOOGLE) e.aggregateRating = { '@type': 'AggregateRating', ratingValue: DATOS.PUNTAJE_GOOGLE.valor, reviewCount: DATOS.PUNTAJE_GOOGLE.cantidad };
  $('#ld-empresa').textContent = JSON.stringify(e);
  $('#ld-preguntas').textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: $$('#faq details').map(d => ({
      '@type': 'Question', name: d.querySelector('summary').textContent.trim(),
      acceptedAnswer: { '@type': 'Answer', text: d.querySelector('div').textContent.trim().replace(/\s+/g, ' ') }
    }))
  });
}

/* ---------- Arranque ---------- */
completarMarcadores();
armarServicios();
armarRecorrido();
armarObras();
iniciarGaleria();
iniciarPedido();
iniciarMenu();
iniciarPie();
iniciarBarraCel();
mostrarPaso(1, false);
datosEstructurados();
