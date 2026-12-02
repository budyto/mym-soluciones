/* Postulación al programa de afiliados (2/12/2026). Lo usan la portada de /afiliados/ (alta en dos pasos) y /afiliados/sumate/.
   Antes estaba escrito dentro de sumate/index.html; se pasó acá para no tenerlo dos veces.
   La página tiene que tener un formulario #form con los campos de siempre: nombre, whatsapp, email, web (trampa), pais,
   provincia (con su label #provinciaL), localidad (con #sugerencias y #locAyuda), perfil, mas, consentimiento, enviar y aviso.
   Guarda en la base del grupo (empresas/red-afiliados/postulaciones) y avisa por mail y WhatsApp a MyM y a quien se postuló
   (plataforma-bots, /api/afiliados/postulacion). En localhost no guarda: sólo simula.
   Si un dato del primer paso está mal, avisa con el evento «postulacion:paso» para que la portada vuelva a ese paso. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('form')) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[^/]*$/, ''); // .../afiliados/
  function decir(t, tipo) { var a = $('aviso'); a.textContent = t; a.className = 'aviso ancho ' + tipo; }
  function v(id) { return ($(id).value || '').trim(); }
  function error(t, id, paso) {
    decir(t, 'error');
    if (paso) document.dispatchEvent(new CustomEvent('postulacion:paso', { detail: paso }));
    $(id).focus();
  }
  // Aviso por mail y WhatsApp a MyM y a quien se postuló (servidor de los Botis: el mismo plataformaApi de config.js).
  // Si falla, la postulación ya quedó guardada: se ve igual en el admin.
  var API = 'https://plataforma-bots-332174980527.southamerica-east1.run.app';
  function avisar(d) {
    try { fetch(API + '/api/afiliados/postulacion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), keepalive: true }).catch(function () {}); } catch (e) {}
  }

  // País, provincia y localidad (Budy, 1/12/2026). Las localidades salen del servicio oficial de georreferencia
  // (apis.datos.gob.ar/georef: localidades, municipios y partidos), guardadas en localidades-ar.json.
  // Se guardan juntas en «zona» («Lanús, Buenos Aires, Argentina»): la regla de la base no cambia.
  var LOCS = null;
  function cargarLocs() {
    if (LOCS) return Promise.resolve(LOCS);
    return fetch(BASE + 'localidades-ar.json?v=202612011700').then(function (r) { return r.json(); })
      .then(function (j) { LOCS = j; return j; }).catch(function () { return {}; });
  }
  function enArgentina() { return v('pais') === 'Argentina'; }
  function codigoPais() { var o = $('pais').selectedOptions[0]; return o ? o.getAttribute('data-cod') : ''; }
  function pintarPais() {
    var ar = enArgentina(), cod = codigoPais();
    $('provinciaL').hidden = !ar; $('provincia').required = ar;
    $('locAyuda').textContent = ar ? 'Escribí y elegí de la lista' : 'Tu ciudad';
    $('localidad').placeholder = ar ? 'Ej.: Lanús' : 'Ej.: Montevideo';
    if ($('waAyuda')) $('waAyuda').textContent = ar ? 'Te escribimos acá' : (cod ? 'Con el código de tu país (+' + cod + ')' : 'Con el código de tu país');
    $('whatsapp').placeholder = ar ? '11 1234-5678' : (cod ? '+' + cod + ' ' : '+') + '…';
    pintarLocs();
  }
  // Lista propia de sugerencias: filtra sin importar tildes ni mayúsculas, primero las que empiezan igual.
  var lista = [], marcada = -1;
  var sinTilde = function (t) { return String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function pintarLocs() {
    lista = [];
    cerrarSug();
    if (!enArgentina() || !v('provincia')) return;
    cargarLocs().then(function (j) { lista = j[v('provincia')] || []; });
  }
  function cerrarSug() { $('sugerencias').hidden = true; $('localidad').setAttribute('aria-expanded', 'false'); marcada = -1; }
  function abrirSug() {
    var q = sinTilde(v('localidad')), ul = $('sugerencias');
    if (!lista.length || q.length < 2) return cerrarSug();
    var empiezan = [], tienen = [];
    lista.forEach(function (n) { var k = sinTilde(n), i = k.indexOf(q); if (i === 0) empiezan.push(n); else if (i > 0) tienen.push(n); });
    var r = empiezan.concat(tienen).slice(0, 8);
    marcada = -1;
    ul.innerHTML = r.length ? r.map(function (n, i) {
      var k = sinTilde(n).indexOf(q);
      return '<li role="option" id="sug' + i + '" data-v="' + esc(n) + '">' + esc(n.slice(0, k)) + '<b>' + esc(n.slice(k, k + q.length)) + '</b>' + esc(n.slice(k + q.length)) + '</li>';
    }).join('') : '<li class="nada" aria-disabled="true">No está en la lista: dejala escrita así</li>';
    ul.hidden = false; $('localidad').setAttribute('aria-expanded', 'true');
  }
  function marcar(i) {
    var items = $('sugerencias').querySelectorAll('li[data-v]');
    if (!items.length) return;
    marcada = (i + items.length) % items.length;
    items.forEach(function (li, k) { li.setAttribute('aria-selected', k === marcada ? 'true' : 'false'); });
    items[marcada].scrollIntoView({ block: 'nearest' });
    $('localidad').setAttribute('aria-activedescendant', items[marcada].id);
  }
  function elegir(n) { $('localidad').value = n; cerrarSug(); }
  $('localidad').addEventListener('input', abrirSug);
  $('localidad').addEventListener('focus', abrirSug);
  $('localidad').addEventListener('keydown', function (e) {
    if ($('sugerencias').hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); marcar(marcada + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(marcada - 1); }
    else if (e.key === 'Enter' && marcada >= 0) { e.preventDefault(); elegir($('sugerencias').querySelectorAll('li[data-v]')[marcada].getAttribute('data-v')); }
    else if (e.key === 'Escape') cerrarSug();
  });
  // mousedown y no click: así se elige antes de que el campo pierda el foco
  $('sugerencias').addEventListener('mousedown', function (e) {
    var li = e.target.closest('li[data-v]'); e.preventDefault();
    if (li) elegir(li.getAttribute('data-v'));
  });
  $('localidad').addEventListener('blur', function () { setTimeout(cerrarSug, 120); });
  $('pais').addEventListener('change', function () { $('localidad').value = ''; pintarPais(); });
  $('provincia').addEventListener('change', function () { $('localidad').value = ''; pintarLocs(); });
  pintarPais();

  // Los datos del primer paso (nombre, WhatsApp y mail): la portada los revisa antes de pasar al segundo.
  function datosPrimeros() {
    if (v('nombre').length < 2) return error('Escribí tu nombre y apellido.', 'nombre', 1), false;
    if (v('whatsapp').replace(/\D/g, '').length < 8) return error('Revisá el WhatsApp: tiene que tener al menos 8 números.', 'whatsapp', 1), false;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) return error('Revisá el mail: con ese vas a entrar a tu panel.', 'email', 1), false;
    decir('', '');
    return true;
  }
  window.POSTULACION = { primerPaso: datosPrimeros };

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!datosPrimeros()) return;
    var ar = enArgentina(), cod = codigoPais(), wa = v('whatsapp').replace(/[^\d+ -]/g, '');
    if (!ar && cod && wa && wa.charAt(0) !== '+') wa = '+' + cod + ' ' + wa;
    var d = { nombre: v('nombre'), whatsapp: wa, email: v('email').toLowerCase(), zona: [v('localidad'), ar ? v('provincia') : '', v('pais')].filter(Boolean).join(', ').slice(0, 160),
      perfil: (v('perfil') + (v('mas') ? ' · ' + v('mas') : '')).slice(0, 400), consentimiento: $('consentimiento').checked };
    if (ar && !v('provincia')) return error('Elegí tu provincia.', 'provincia', 2);
    if (!d.consentimiento) return error('Para escribirte necesitamos que aceptes el uso de tus datos.', 'consentimiento', 2);
    $('enviar').disabled = true; decir('Enviando…', 'ok');
    var listo = function () {
      $('form').querySelectorAll('input,select,textarea,button').forEach(function (x) { x.disabled = true; });
      decir('Listo, ' + d.nombre.split(' ')[0] + '. Te vamos a escribir por WhatsApp para contarte el paso siguiente.' + (LOCAL ? ' (Prueba local: no se guardó nada.)' : ''), 'ok');
      document.dispatchEvent(new CustomEvent('postulacion:lista', { detail: { nombre: d.nombre.split(' ')[0] } }));
    };
    if (LOCAL) return setTimeout(listo, 400);
    try {
      var app = firebase.initializeApp(window.FIREBASE_GRUPO, 'afiliados-sumate'), db = app.firestore();
      var aviso = Object.assign({}, d, { web: v('web') });
      db.collection('empresas').doc('red-afiliados').collection('postulaciones').add(Object.assign(d, {
        origen: 'mymsoluciones.online/afiliados', creado: firebase.firestore.FieldValue.serverTimestamp() }))
        .then(function () { avisar(aviso); listo(); })
        .catch(function () { $('enviar').disabled = false; decir('No se pudo enviar. Probá de nuevo en un rato o escribinos al WhatsApp 11 3366-2080.', 'error'); });
    } catch (err) { $('enviar').disabled = false; decir('No se pudo enviar. Escribinos al WhatsApp 11 3366-2080.', 'error'); }
  });
})();
