/* Código de afiliado (30/11/2026, entrega 3 de la sección de afiliados).
   El afiliado comparte mymsoluciones.online/?a=JUPE-0001 (o /alta/?a=..., /diagnostico-redes/?a=...).
   - Guarda el código 60 días en este navegador. Si ya hay uno vigente, se queda el primero.
   - Suma «(Vengo de parte de JUPE-0001)» a los mensajes de WhatsApp que abre la web.
   - AFI_CODIGO.registrar({tipo, negocio, clienteId, contacto, celular}) deja constancia en la base del grupo
     (empresas/red-afiliados/referidos), para que Budy lo vea en el admin de afiliados.
   En localhost no guarda nada en la base: lo muestra en la consola. */
(function () {
  if (window.AFI_CODIGO) return;
  var CLAVE = 'mym-afiliado', DIAS = 60, FORMATO = /^[A-Z]{2,4}-\d{4,6}$/; // JUPE-0001: 2 letras del nombre, 2 del apellido y el número (1/12/2026). Acepta los AF-0001 viejos.
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var CONFIG = { apiKey: 'AIzaSyDTLcVzYxFdz5AOzq40zaMDHhvaKC0SW-I', authDomain: 'grupo-mym-73b8d.firebaseapp.com', projectId: 'grupo-mym-73b8d', appId: '1:966952304229:web:99501761762dfd290cd08c' };

  function leer() {
    try {
      var v = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (v && FORMATO.test(v.codigo) && v.hasta > Date.now()) return v.codigo;
    } catch (e) { /* sin almacenamiento */ }
    return '';
  }
  function guardar(c) {
    try { localStorage.setItem(CLAVE, JSON.stringify({ codigo: c, hasta: Date.now() + DIAS * 864e5 })); } catch (e) { /* sin almacenamiento */ }
  }

  // 1. El código del link
  var nuevo = '';
  try { nuevo = (new URLSearchParams(location.search).get('a') || '').trim().toUpperCase(); } catch (e) { /* navegador viejo */ }
  if (FORMATO.test(nuevo) && !leer()) guardar(nuevo);
  var codigo = function () { return leer(); };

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
    var doc = { codigo: c, tipo: String(d.tipo || 'otro').slice(0, 20), negocio: String(d.negocio || '').slice(0, 100),
      clienteId: String(d.clienteId || '').slice(0, 80), origen: location.pathname.slice(0, 80) };
    // Contacto y celular (2/12/2026): el prospecto entra solo a Ventas y hace falta saber a quién escribirle.
    if (d.contacto) doc.contacto = String(d.contacto).slice(0, 80);
    if (d.celular) doc.celular = String(d.celular).slice(0, 30);
    if (LOCAL) { console.log('[afiliado] referido (no se guarda en local)', doc); return Promise.resolve(false); }
    return cargarFirebase().then(function () {
      var app = firebase.apps.filter(function (x) { return x.name === 'afiliados-codigo'; })[0] || firebase.initializeApp(CONFIG, 'afiliados-codigo');
      doc.creado = firebase.firestore.FieldValue.serverTimestamp();
      var col = app.firestore().collection('empresas').doc('red-afiliados').collection('referidos');
      // Si la base todavía no acepta contacto y celular, se guarda igual sin ellos: el código no se pierde nunca.
      return col.add(doc).catch(function () { delete doc.contacto; delete doc.celular; return col.add(doc); });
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

  window.AFI_CODIGO = { codigo: codigo, conCodigo: conCodigo, registrar: registrar };
})();
