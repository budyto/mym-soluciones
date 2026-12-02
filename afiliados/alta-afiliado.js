/* Alta al instante del afiliado (2/12/2026, Budy: «yo lo haría como Hidrolit»). Reemplaza a la postulación con aprobación.
   Paso 1: nombre, mail y contraseña (o Google). Paso 2: WhatsApp, dónde vive, cómo va a recomendar y su Instagram.
   Al terminar: crea la cuenta (Firebase Auth del grupo), le manda el mail para confirmar la cuenta, arma su ficha con su
   código (dos letras del nombre, dos del apellido y cuatro números) y avisa a MyM por mail y WhatsApp. Lo lleva a su panel.
   La ficha se llama como su código y se crea junto con porMail/{su mail}: las reglas de grupo-mym no dejan dos fichas
   por mail ni dos códigos iguales. Los términos los acepta después, desde el panel, antes de cobrar.
   De qué pieza del lanzamiento vino (2/12/2026): si llegó con ?s= (lo guarda codigo.js 30 días), la ficha lleva
   llegada: {etiqueta, red, dia}. Si la base todavía no acepta ese dato, la ficha se crea igual sin él.
   En localhost con ?prueba=1 no toca nada: simula. Con ?emulador=1 usa los emuladores de Firebase (Auth en 9099 y
   Firestore en 8085) y no avisa a MyM. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('form')) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var PRUEBA = LOCAL && /[?&]prueba=1\b/.test(location.search);
  var EMU = LOCAL && !PRUEBA && /[?&]emulador=1\b/.test(location.search);
  var BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[^/]*$/, ''); // .../afiliados/
  var API = 'https://plataforma-bots-332174980527.southamerica-east1.run.app';
  var CONFIG = { apiKey: 'AIzaSyDTLcVzYxFdz5AOzq40zaMDHhvaKC0SW-I', authDomain: 'grupo-mym-73b8d.firebaseapp.com', projectId: 'grupo-mym-73b8d', appId: '1:966952304229:web:99501761762dfd290cd08c' };
  var auth = null, db = null, conGoogle = false;
  if (!PRUEBA && window.firebase) {
    // El mismo nombre de app que el panel: así la sesión que se abre acá ya vale allá.
    var app = firebase.apps.filter(function (a) { return a.name === 'afiliados-panel'; })[0] || firebase.initializeApp(CONFIG, 'afiliados-panel');
    auth = app.auth(); db = app.firestore(); auth.languageCode = 'es';
    if (EMU && !app.__emu) { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8085); app.__emu = true; }
  }
  var raiz = function () { return db.collection('empresas').doc('red-afiliados'); };

  function decir(t, tipo) { var a = $('aviso'); a.innerHTML = t; a.className = 'aviso ' + (tipo || ''); }
  function v(id) { return ($(id) && $(id).value || '').trim(); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- los dos pasos ----------
  function ir(n) {
    $('paso1').hidden = n !== 1; $('paso2').hidden = n !== 2;
    $('pa1').toggleAttribute('aria-current', n === 1); if (n === 1) $('pa1').setAttribute('aria-current', 'step');
    $('pa2').toggleAttribute('aria-current', n === 2); if (n === 2) $('pa2').setAttribute('aria-current', 'step');
    $('pa1').classList.toggle('hecho', n === 2);
  }
  function primerPaso() {
    if (v('nombre').split(/\s+/).length < 2 || v('nombre').length < 4) return decir('Escribí tu nombre y tu apellido.', 'error'), $('nombre').focus(), false;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) return decir('Revisá el mail: con ese vas a entrar a tu panel.', 'error'), $('email').focus(), false;
    if (!conGoogle && $('pass').value.length < 8) return decir('La contraseña tiene que tener al menos 8 caracteres.', 'error'), $('pass').focus(), false;
    decir('', ''); return true;
  }
  $('seguir').addEventListener('click', function () { if (primerPaso()) { ir(2); $('whatsapp').focus(); } });
  $('atras').addEventListener('click', function () { ir(1); $('nombre').focus(); });
  ['nombre', 'email', 'pass'].forEach(function (id) { $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('seguir').click(); } }); });
  if ($('verPass')) $('verPass').addEventListener('click', function () { var p = $('pass'), ver = p.type === 'password'; p.type = ver ? 'text' : 'password'; this.setAttribute('aria-pressed', String(ver)); });
  // fuerza de la contraseña: cuatro rayitas, como en las referencias
  $('pass').addEventListener('input', function () {
    var p = this.value, f = (p.length >= 8) + (/[A-Z]/.test(p) && /[a-z]/.test(p)) + /\d/.test(p) + (/[^A-Za-z0-9]/.test(p) || p.length >= 12);
    document.querySelectorAll('#fuerza i').forEach(function (i, k) { i.className = k < f ? 'f' + f : ''; });
  });

  // ---------- Google ----------
  if ($('google')) $('google').addEventListener('click', function () {
    if (PRUEBA) { $('nombre').value = $('nombre').value || 'Ana Prueba'; $('email').value = 'ana@ejemplo.test'; conGoogle = true; $('passL').hidden = true; ir(2); return; }
    var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    auth.signInWithPopup(p).then(function (r) { conUsuario(r.user, true); })
      .catch(function (e) { if (e && e.code !== 'auth/popup-closed-by-user') decir('No se pudo entrar con Google. Probá de nuevo o usá tu mail.', 'error'); });
  });
  // Si ya entró (con Google o en otra visita): si tiene ficha, al panel; si no, a completar el paso 2.
  function conUsuario(u, recien) {
    if (!u || !db) return;
    raiz().collection('porMail').doc(String(u.email).toLowerCase()).get().then(function (d) {
      if (d.exists) { if (recien) location.href = BASE + 'panel/#inicio'; else decir('Ya tenés cuenta como ' + esc(u.email) + '. <a href="' + BASE + 'panel/">Entrá a tu panel</a>.', 'ok'); return; }
      conGoogle = true; $('passL').hidden = true;
      if (u.displayName && !v('nombre')) $('nombre').value = u.displayName;
      $('email').value = u.email; $('email').readOnly = true;
      if (recien || location.hash === '#alta') ir(primerPaso() ? 2 : 1);
    }).catch(function () {});
  }
  if (auth) auth.onAuthStateChanged(function (u) { if (u) conUsuario(u, false); });

  // ---------- país, provincia y localidad (georef, datos.gob.ar) ----------
  var LOCS = null;
  function cargarLocs() {
    if (LOCS) return Promise.resolve(LOCS);
    return fetch(BASE + 'localidades-ar.json?v=202612011700').then(function (r) { return r.json(); }).then(function (j) { LOCS = j; return j; }).catch(function () { return {}; });
  }
  function enArgentina() { return v('pais') === 'Argentina'; }
  function codigoPais() { var o = $('pais').selectedOptions[0]; return o ? o.getAttribute('data-cod') : ''; }
  function pintarPais() {
    var ar = enArgentina(), cod = codigoPais();
    $('provinciaL').hidden = !ar; $('provincia').required = ar;
    $('locAyuda').textContent = ar ? 'Escribí y elegí de la lista' : 'Tu ciudad';
    $('localidad').placeholder = ar ? 'Ej.: Lanús' : 'Ej.: Montevideo';
    $('waAyuda').textContent = ar ? 'Por acá te escribimos sobre el programa' : (cod ? 'Con el código de tu país (+' + cod + ')' : 'Con el código de tu país');
    $('whatsapp').placeholder = ar ? '11 1234-5678' : (cod ? '+' + cod + ' ' : '+') + '…';
    pintarLocs();
  }
  var lista = [], marcada = -1;
  var sinTilde = function (t) { return String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  function pintarLocs() { lista = []; cerrarSug(); if (!enArgentina() || !v('provincia')) return; cargarLocs().then(function (j) { lista = j[v('provincia')] || []; }); }
  function cerrarSug() { $('sugerencias').hidden = true; $('localidad').setAttribute('aria-expanded', 'false'); marcada = -1; }
  function abrirSug() {
    var q = sinTilde(v('localidad')), ul = $('sugerencias');
    if (!lista.length || q.length < 2) return cerrarSug();
    var empiezan = [], tienen = [];
    lista.forEach(function (n) { var k = sinTilde(n), i = k.indexOf(q); if (i === 0) empiezan.push(n); else if (i > 0) tienen.push(n); });
    var r = empiezan.concat(tienen).slice(0, 8); marcada = -1;
    ul.innerHTML = r.length ? r.map(function (n, i) { var k = sinTilde(n).indexOf(q); return '<li role="option" id="sug' + i + '" data-v="' + esc(n) + '">' + esc(n.slice(0, k)) + '<b>' + esc(n.slice(k, k + q.length)) + '</b>' + esc(n.slice(k + q.length)) + '</li>'; }).join('')
      : '<li class="nada" aria-disabled="true">No está en la lista: dejala escrita así</li>';
    ul.hidden = false; $('localidad').setAttribute('aria-expanded', 'true');
  }
  function marcar(i) {
    var items = $('sugerencias').querySelectorAll('li[data-v]'); if (!items.length) return;
    marcada = (i + items.length) % items.length;
    items.forEach(function (li, k) { li.setAttribute('aria-selected', k === marcada ? 'true' : 'false'); });
    items[marcada].scrollIntoView({ block: 'nearest' }); $('localidad').setAttribute('aria-activedescendant', items[marcada].id);
  }
  function elegir(n) { $('localidad').value = n; cerrarSug(); }
  $('localidad').addEventListener('input', abrirSug); $('localidad').addEventListener('focus', abrirSug);
  $('localidad').addEventListener('keydown', function (e) {
    if ($('sugerencias').hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); marcar(marcada + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(marcada - 1); }
    else if (e.key === 'Enter' && marcada >= 0) { e.preventDefault(); elegir($('sugerencias').querySelectorAll('li[data-v]')[marcada].getAttribute('data-v')); }
    else if (e.key === 'Escape') cerrarSug();
  });
  $('sugerencias').addEventListener('mousedown', function (e) { var li = e.target.closest('li[data-v]'); e.preventDefault(); if (li) elegir(li.getAttribute('data-v')); });
  $('localidad').addEventListener('blur', function () { setTimeout(cerrarSug, 120); });
  $('pais').addEventListener('change', function () { $('localidad').value = ''; pintarPais(); });
  $('provincia').addEventListener('change', function () { $('localidad').value = ''; pintarLocs(); });
  pintarPais();

  // ---------- el código: dos letras del nombre, dos del apellido y cuatro números ----------
  function letras(nombre) {
    var p = sinTilde(nombre).toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(Boolean);
    var a = (p[0] || 'XX').slice(0, 2), b = (p.length > 1 ? p[p.length - 1] : 'XX').slice(0, 2);
    return (a + 'XX').slice(0, 2) + (b + 'XX').slice(0, 2);
  }
  function hoyAca() { return new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); }

  function crearFicha(u, d, intento) {
    var codigo = letras(d.nombre) + '-' + String(1000 + Math.floor(Math.random() * 9000));
    var email = String(u.email).toLowerCase(), b = db.batch();
    var ficha = { nombre: d.nombre, email: email, whatsapp: d.whatsapp, zona: d.zona, perfil: d.perfil, codigo: codigo,
      estado: 'activo', alta: hoyAca(), empresa: 'Soluciones MyM', origen: 'alta-propia', contrato: '', redes: d.redes, creado: firebase.firestore.FieldValue.serverTimestamp() };
    if (d.llegada) ficha.llegada = d.llegada;
    b.set(raiz().collection('afiliados').doc(codigo), ficha);
    b.set(raiz().collection('porMail').doc(email), { codigo: codigo, afiliadoId: codigo });
    return b.commit().then(function () { return codigo; }, function (e) {
      // Si la base todavía no acepta de qué pieza vino, se prueba sin ese dato: el alta no se pierde nunca.
      if (d.llegada) { var sin = Object.assign({}, d); delete sin.llegada; return crearFicha(u, sin, intento); }
      // Si el código salió repetido, se prueba con otro número (la base no deja pisar uno que ya existe).
      if ((intento || 0) < 5) return raiz().collection('porMail').doc(email).get().then(function (s) { if (s.exists) return s.data().codigo; return crearFicha(u, d, (intento || 0) + 1); });
      throw e;
    });
  }
  function avisar(d, codigo) {
    if (EMU) return console.log('[alta] aviso a MyM (no se manda con el emulador)', codigo);
    try { fetch(API + '/api/afiliados/postulacion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ nombre: d.nombre, whatsapp: d.whatsapp, email: d.email, zona: d.zona, perfil: d.perfil, consentimiento: true, codigo: codigo, web: v('web') }) }).catch(function () {}); } catch (e) {}
  }

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!primerPaso()) return ir(1);
    var ar = enArgentina(), cod = codigoPais(), wa = v('whatsapp').replace(/[^\d+ -]/g, '');
    if (!ar && cod && wa && wa.charAt(0) !== '+') wa = '+' + cod + ' ' + wa;
    if (wa.replace(/\D/g, '').length < 8) return decir('Revisá el WhatsApp: tiene que tener al menos 8 números.', 'error'), $('whatsapp').focus();
    if (ar && !v('provincia')) return decir('Elegí tu provincia.', 'error'), $('provincia').focus();
    if (!$('consentimiento').checked) return decir('Para seguir necesitamos que aceptes el uso de tus datos para el programa.', 'error'), $('consentimiento').focus();
    if (v('web')) return; // trampa para robots
    var ig = v('instagram').replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '').slice(0, 60);
    var d = { nombre: v('nombre').slice(0, 100), email: v('email').toLowerCase(), whatsapp: wa.slice(0, 30),
      zona: [v('localidad'), ar ? v('provincia') : '', v('pais')].filter(Boolean).join(', ').slice(0, 160),
      perfil: (v('perfil') + (v('mas') ? ' · ' + v('mas') : '')).slice(0, 400), redes: ig ? { instagram: ig } : {},
      llegada: (window.AFI_CODIGO && AFI_CODIGO.llegadaPrograma && AFI_CODIGO.llegadaPrograma()) || null };
    $('enviar').disabled = true; decir('Creando tu cuenta…', 'ok');
    var fallo = function (t) { $('enviar').disabled = false; decir(t, 'error'); };
    if (PRUEBA) return setTimeout(function () { decir('Listo, ' + esc(d.nombre.split(' ')[0]) + ': tu código es ' + letras(d.nombre) + '-1234. (Prueba local: no se guardó nada.)', 'ok'); }, 400);
    var usuario = auth.currentUser ? Promise.resolve(auth.currentUser)
      : auth.createUserWithEmailAndPassword(d.email, $('pass').value).then(function (r) {
          r.user.updateProfile({ displayName: d.nombre }).catch(function () {});
          r.user.sendEmailVerification({ url: location.origin + BASE.replace(location.origin, '') + 'panel/' }).catch(function () {});
          return r.user;
        });
    usuario.then(function (u) { return crearFicha(u, d).then(function (codigo) { avisar(d, codigo); location.href = BASE + 'panel/?bienvenida=1#inicio'; }); })
      .catch(function (er) {
        var c = er && er.code || '';
        if (c === 'auth/email-already-in-use') return fallo('Ese mail ya tiene cuenta. <a href="' + BASE + 'panel/">Entrá a tu panel</a> con tu contraseña o con Google.');
        if (c === 'auth/weak-password') return ir(1), fallo('La contraseña es muy fácil: usá al menos 8 caracteres.');
        if (c === 'auth/invalid-email') return ir(1), fallo('Revisá el mail.');
        fallo('No se pudo crear tu cuenta. Probá de nuevo o escribinos al WhatsApp 11 3366-2080.');
      });
  });
})();
