/* Código de afiliado (30/11/2026, entrega 3 de la sección de afiliados).
   El afiliado comparte mymsoluciones.online/?a=JUPE-0001 (o /alta/?a=..., /diagnostico-redes/?a=...).
   - Guarda el código 30 días en este navegador (Budy, 2/12/2026; antes 60). Si ya hay uno vigente, se queda el primero.
   - Anota cada visita que entra con el código (2/12/2026, «que se pueda medir todo»): el día, de qué red viene, la
     etiqueta del link (?s=historia-lunes) y la página. Sin datos de la persona. Una por código cada 30 minutos.
   - Suma «(Vengo de parte de JUPE-0001)» a los mensajes de WhatsApp que abre la web.
   - AFI_CODIGO.registrar({tipo, negocio, clienteId, contacto, celular}) deja constancia en la base del grupo
     (empresas/red-afiliados/referidos), para que Budy lo vea en el admin de afiliados.
   - Lanzamiento del programa (2/12/2026, plan de lanzamiento de afiliados): la landing /afiliados llama a
     AFI_CODIGO.medirPrograma(). Anota cada visita que trae ?s= (día, red, etiqueta y página, sin datos de la persona,
     una por navegador cada 30 minutos) en empresas/red-afiliados/visitasPrograma y guarda 30 días de qué pieza vino
     (se queda la primera). El alta la pasa a la ficha del afiliado nuevo como llegada: {etiqueta, red, dia}.
   En localhost no guarda nada en la base: lo muestra en la consola. Con ?emulador=1 usa los emuladores de Firebase
   (Firestore en 127.0.0.1:8085): sirve para probar las reglas sin tocar la base real. */
(function () {
  if (window.AFI_CODIGO) return;
  var CLAVE = 'mym-afiliado', DIAS = 30, FORMATO = /^[A-Z]{2,4}-\d{4,6}$/; // JUPE-0001: 2 letras del nombre, 2 del apellido y el número (1/12/2026). Acepta los AF-0001 viejos.
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var EMU = LOCAL && /[?&]emulador=1\b/.test(location.search);
  var CONFIG = { apiKey: 'AIzaSyDTLcVzYxFdz5AOzq40zaMDHhvaKC0SW-I', authDomain: 'grupo-mym-73b8d.firebaseapp.com', projectId: 'grupo-mym-73b8d', appId: '1:966952304229:web:99501761762dfd290cd08c' };

  function leer() {
    try {
      var v = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (v && FORMATO.test(v.codigo) && v.hasta > Date.now()) return v.codigo;
    } catch (e) { /* sin almacenamiento */ }
    return '';
  }
  function guardar(c, etiqueta) {
    try { localStorage.setItem(CLAVE, JSON.stringify({ codigo: c, etiqueta: etiqueta || '', hasta: Date.now() + DIAS * 864e5 })); } catch (e) { /* sin almacenamiento */ }
  }
  function etiquetaGuardada() { try { return (JSON.parse(localStorage.getItem(CLAVE) || 'null') || {}).etiqueta || ''; } catch (e) { return ''; } }
  // De qué red viene la visita: primero lo que diga el link (?utm_source=, ?r=), después de qué página vino.
  function redDe(q) {
    var t = String((q && (q.get('r') || q.get('utm_source'))) || document.referrer || '').toLowerCase();
    if (!t) return 'directo';
    var R = [['instagram', /instagram|^ig$|l\.instagram/], ['facebook', /facebook|^fb$|fb\.me|m\.me/], ['whatsapp', /whatsapp|wa\.me|^wa$/], ['tiktok', /tiktok/],
      ['google', /google/], ['youtube', /youtube|youtu\.be/], ['linkedin', /linkedin|lnkd/],
      ['papel', /^(papel|qr|folleto)$/]]; // papel: el QR de los folletos (?r=papel, 2/12/2026)
    for (var i = 0; i < R.length; i++) if (R[i][1].test(t)) return R[i][0];
    return /mymsoluciones\.online/.test(t) ? 'directo' : 'otro';
  }

  // La etiqueta del link (?s=historia-lunes): minúsculas, números y guiones, hasta 40.
  function etiquetaDe(q) { return String((q && q.get('s')) || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }
  function hoyAca() { return new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); }

  // 1. El código del link
  var nuevo = '', q = null, etq = '';
  try { q = new URLSearchParams(location.search); nuevo = (q.get('a') || '').trim().toUpperCase(); etq = etiquetaDe(q); } catch (e) { /* navegador viejo */ }
  if (FORMATO.test(nuevo) && !leer()) guardar(nuevo, etq);
  var codigo = function () { return leer(); };
  if (FORMATO.test(nuevo)) anotarVisita(nuevo, etq);

  // 2. WhatsApp: el código va al final del mensaje
  function conCodigo(url) {
    var c = codigo();
    if (!c || !/^https:\/\/wa\.me\//.test(url) || url.indexOf(encodeURIComponent(c)) >= 0) return url;
    try {
      var u = new URL(url), t = u.searchParams.get('text') || '';
      var texto = encodeURIComponent((t ? t + '\n\n' : '') + '(Vengo de parte de ' + c + ')');
      u.searchParams.delete('text');
      var resto = u.searchParams.toString();
      return u.origin + u.pathname + '?' + (resto ? resto + '&' : '') + 'text=' + texto;
    } catch (e) { return url; }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (a) a.href = conCodigo(a.href);
  }, true);
  var abrir = window.open;
  window.open = function (url) { var args = [].slice.call(arguments); if (typeof url === 'string') args[0] = conCodigo(url); return abrir.apply(window, args); };

  // 3. Constancia en la base del grupo
  function registrar(d) {
    var c = codigo();
    if (!c) return Promise.resolve(false);
    var doc = { codigo: c, tipo: String(d.tipo || 'otro').slice(0, 20), etiqueta: etiquetaGuardada(), negocio: String(d.negocio || '').slice(0, 100),
      clienteId: String(d.clienteId || '').slice(0, 80), origen: location.pathname.slice(0, 80) };
    // Contacto y celular (2/12/2026): el prospecto entra solo a Ventas y hace falta saber a quién escribirle.
    if (d.contacto) doc.contacto = String(d.contacto).slice(0, 80);
    if (d.celular) doc.celular = String(d.celular).slice(0, 30);
    if (LOCAL && !EMU) { console.log('[afiliado] referido (no se guarda en local)', doc); return Promise.resolve(false); }
    return cargarFirebase().then(function () {
      var app = appBase();
      doc.creado = firebase.firestore.FieldValue.serverTimestamp();
      var col = app.firestore().collection('empresas').doc('red-afiliados').collection('referidos');
      // Si la base todavía no acepta contacto y celular, se guarda igual sin ellos: el código no se pierde nunca.
      return col.add(doc).catch(function () { delete doc.contacto; delete doc.celular; delete doc.etiqueta; return col.add(doc); });
    }).then(function () { return true; }, function () { return false; });
  }
  // Las páginas que no usan la base (el alta) cargan Firebase recién acá, sólo si hay código.
  function cargarScript(src) {
    return new Promise(function (ok, mal) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
  }
  function cargarFirebase() {
    var base = 'https://www.gstatic.com/firebasejs/10.12.2/';
    var app = window.firebase ? Promise.resolve() : cargarScript(base + 'firebase-app-compat.js');
    return app.then(function () { return firebase.firestore ? null : cargarScript(base + 'firebase-firestore-compat.js'); });
  }
  function appBase() {
    var app = firebase.apps.filter(function (x) { return x.name === 'afiliados-codigo'; })[0];
    if (app) return app;
    app = firebase.initializeApp(CONFIG, 'afiliados-codigo');
    if (EMU) app.firestore().useEmulator('127.0.0.1', 8085);
    return app;
  }

  // 4. Visitas por link: una por código cada 30 minutos en este navegador (así un F5 no infla los números)
  function anotarVisita(c, etiqueta) {
    var k = 'mym-visita-' + c;
    try { if (Date.now() - Number(localStorage.getItem(k) || 0) < 30 * 60e3) return; localStorage.setItem(k, String(Date.now())); } catch (e) { /* sin almacenamiento */ }
    var v = { codigo: c, red: redDe(q), etiqueta: etiqueta || '', pagina: location.pathname.slice(0, 80) };
    if (LOCAL && !EMU) { console.log('[afiliado] visita (no se guarda en local)', v); return; }
    cargarFirebase().then(function () {
      v.creado = firebase.firestore.FieldValue.serverTimestamp();
      return appBase().firestore().collection('empresas').doc('red-afiliados').collection('visitas').add(v);
    }).catch(function () { /* si falla, no se cuenta: no molesta a quien visita */ });
  }

  // 5. Lanzamiento del programa de afiliados: de qué pieza viene cada visita y cada alta en /afiliados.
  var CLAVE_PROG = 'mym-programa-llegada';
  function llegadaPrograma() {
    try {
      var v = JSON.parse(localStorage.getItem(CLAVE_PROG) || 'null');
      if (v && v.hasta > Date.now() && /^[a-z0-9-]{1,40}$/.test(v.etiqueta)) return { etiqueta: v.etiqueta, red: v.red, dia: v.dia };
    } catch (e) { /* sin almacenamiento */ }
    return null;
  }
  function medirPrograma() {
    if (!etq) return;
    var red = redDe(q);
    // Se queda la primera pieza que lo trajo, igual que el código del afiliado.
    if (!llegadaPrograma()) try { localStorage.setItem(CLAVE_PROG, JSON.stringify({ etiqueta: etq, red: red, dia: hoyAca(), hasta: Date.now() + DIAS * 864e5 })); } catch (e) { /* sin almacenamiento */ }
    var k = 'mym-visita-programa';
    try { if (Date.now() - Number(localStorage.getItem(k) || 0) < 30 * 60e3) return; localStorage.setItem(k, String(Date.now())); } catch (e) { /* sin almacenamiento */ }
    var v = { red: red, etiqueta: etq, pagina: location.pathname.slice(0, 80) };
    if (LOCAL && !EMU) { console.log('[programa] visita (no se guarda en local)', v); return; }
    cargarFirebase().then(function () {
      v.creado = firebase.firestore.FieldValue.serverTimestamp();
      return appBase().firestore().collection('empresas').doc('red-afiliados').collection('visitasPrograma').add(v);
    }).catch(function () { /* si falla, no se cuenta */ });
  }

  window.AFI_CODIGO = { codigo: codigo, conCodigo: conCodigo, registrar: registrar, redDe: redDe, etiquetaDe: etiquetaDe,
    medirPrograma: medirPrograma, llegadaPrograma: llegadaPrograma };
})();
