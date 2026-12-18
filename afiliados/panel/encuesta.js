/* Encuesta en el local (16/12/2026, idea de Mati Patrol aprobada por Budy para los afiliados; arranca Pamela).
   El afiliado entra a un comercio, se presenta como de MyM Soluciones, hace 6 preguntas y, si el dueño quiere,
   le regala una demo armada para su negocio.
   - Si quiere la demo y da permiso: se guarda como interesado del afiliado, igual que «Pasanos un interesado»
     (mismos campos; las respuestas van resumidas en la nota).
   - Las respuestas sin datos de contacto quedan sólo en este celular, para que el afiliado vea su cuenta
     (encuestas hechas, cuántos pidieron la demo) y pueda copiar el resumen de la zona. Nunca con el nombre del negocio. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var CLAVE = 'mymEncuestasLocal';
  var ficha = null, h = null;

  var PREG = [
    { k: 'quien', t: '¿Quién contesta los mensajes de WhatsApp del negocio?', o: ['El dueño', 'Un empleado', 'Nadie fijo'] },
    { k: 'fuera', t: '¿Contestan los mensajes que llegan fuera de horario?', o: ['Siempre', 'A veces', 'No'] },
    { k: 'perdidas', t: '¿Cuántas consultas por semana calcula que quedan sin respuesta?', o: ['Ninguna', '1 a 5', '6 a 15', 'Más de 15', 'No sabe'] },
    { k: 'web', t: '¿Tiene página web?', o: ['Sí', 'No'] },
    { k: 'maps', t: '¿Aparece en Google Maps con fotos y horarios?', o: ['Sí', 'No', 'No sabe'] },
    { k: 'ia', t: '¿Usa hoy alguna herramienta de inteligencia artificial?', o: ['No', 'Para escribir (ChatGPT u otra)', 'Un bot que responde', 'Otra'] }
  ];

  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } }
  function guardar(l) { try { localStorage.setItem(CLAVE, JSON.stringify(l.slice(-500))); } catch (e) { /* sin lugar: no pasa nada */ } }

  function armar() {
    var cont = $('encPreguntas'); if (!cont || cont.childElementCount) return;
    cont.innerHTML = PREG.map(function (p, i) {
      return '<fieldset class="enc-preg"><legend><span>' + (i + 1) + '</span>' + p.t + '</legend><div class="enc-op">' +
        p.o.map(function (o, j) { var id = 'enc_' + p.k + '_' + j; return '<input type="radio" name="enc_' + p.k + '" id="' + id + '" value="' + o + '"><label for="' + id + '">' + o + '</label>'; }).join('') +
        '</div></fieldset>';
    }).join('');
  }

  function respuestas() {
    var r = {};
    PREG.forEach(function (p) { var s = document.querySelector('input[name="enc_' + p.k + '"]:checked'); r[p.k] = s ? s.value : ''; });
    r.rubro = ($('encRubro').value || '').trim().slice(0, 60);
    r.tiempo = ($('encTiempo').value || '').trim().slice(0, 80);
    return r;
  }

  // Qué le serviría, con las mismas opciones del formulario de interesados
  function necesita(r) {
    if (r.fuera === 'No' || r.fuera === 'A veces' || /6 a 15|Más de 15/.test(r.perdidas)) return 'Bot de WhatsApp y Seguimiento';
    if (r.web === 'No') return 'Página web';
    return 'No sabe todavía';
  }

  function nota(r) {
    var t = 'Encuesta en el local. ' + (r.rubro ? 'Rubro: ' + r.rubro + '. ' : '') + 'Contesta WA: ' + (r.quien || '-') + '; fuera de horario: ' + (r.fuera || '-') +
      '; sin respuesta por semana: ' + (r.perdidas || '-') + '; web: ' + (r.web || '-') + '; Maps: ' + (r.maps || '-') + '; IA: ' + (r.ia || '-') + '.' +
      (r.tiempo ? ' Le quita tiempo: ' + r.tiempo + '.' : '');
    return t.slice(0, 300);
  }

  function pintarCuenta() {
    var l = leer(), demos = l.filter(function (x) { return x.demo; }).length;
    if ($('encHechas')) $('encHechas').textContent = l.length;
    if ($('encDemos')) $('encDemos').textContent = demos;
    if ($('encTasa')) $('encTasa').textContent = l.length ? Math.round(demos * 100 / l.length) + ' %' : '-';
  }

  function resumen() {
    var l = leer(); if (!l.length) return 'Todavía no hay encuestas en este celular.';
    var c = function (k, v) { return l.filter(function (x) { return x[k] === v; }).length; };
    var pct = function (n) { return Math.round(n * 100 / l.length) + ' %'; };
    return 'Encuestas en el local (' + (yo() || 'afiliado') + '): ' + l.length + '\n' +
      'Pidieron la demo: ' + l.filter(function (x) { return x.demo; }).length + '\n' +
      'No contestan fuera de horario: ' + pct(c('fuera', 'No')) + '\n' +
      'Pierden más de 5 consultas por semana: ' + pct(c('perdidas', '6 a 15') + c('perdidas', 'Más de 15')) + '\n' +
      'Sin página web: ' + pct(c('web', 'No')) + '\n' +
      'No aparecen en Google Maps: ' + pct(c('maps', 'No')) + '\n' +
      'No usan IA: ' + pct(c('ia', 'No'));
  }
  function yo() { return ficha ? String(ficha.nombre || '').split(' ')[0] : ''; }

  function msg(t, tipo) { var m = $('encMsg'); if (!m) return; m.textContent = t; m.className = 'aviso ancho ' + (tipo || ''); }

  function limpiar() { $('formEnc').reset(); $('encContacto').hidden = true; }

  function enviar(e) {
    e.preventDefault();
    var r = respuestas();
    var faltan = PREG.filter(function (p) { return !r[p.k]; }).length;
    if (faltan) return msg((faltan === 1 ? 'Falta 1 respuesta' : 'Faltan ' + faltan + ' respuestas') + ': marcá una opción en cada pregunta.', 'error');
    var quiere = $('encDemoSi').checked;
    var reg = { fecha: new Date().toISOString().slice(0, 10), demo: false };
    PREG.forEach(function (p) { reg[p.k] = r[p.k]; });
    if (!quiere) {
      var l = leer(); l.push(reg); guardar(l); pintarCuenta(); limpiar();
      msg('Encuesta guardada en este celular, sin datos del negocio.', 'ok'); window.scrollTo(0, 0); return;
    }
    var d = { nombre: ($('encNombre').value || '').trim().slice(0, 80), negocio: ($('encNegocio').value || '').trim().slice(0, 100), whatsapp: ($('encWa').value || '').replace(/[^\d+ -]/g, '').slice(0, 30), necesita: necesita(r), nota: nota(r), consentimiento: $('encPermiso').checked };
    if (d.nombre.length < 2 || d.negocio.length < 2) return msg('Para la demo, completá el nombre y el negocio.', 'error');
    if (d.whatsapp.replace(/\D/g, '').length < 8) return msg('Revisá el WhatsApp: tiene que tener al menos 8 números.', 'error');
    if (!d.consentimiento) return msg('Sólo podemos mandarle la demo si te dio permiso para escribirle.', 'error');
    var listo = function () {
      reg.demo = true; var l = leer(); l.push(reg); guardar(l); pintarCuenta(); limpiar();
      msg('Listo: le vamos a escribir por WhatsApp para armarle la demo. Lo ves en «Tus clientes».', 'ok'); window.scrollTo(0, 0);
      if (h && h.recargar) h.recargar();
    };
    if (!h || h.prueba) { listo(); return; }
    if (!ficha || !window.firebase) return msg('No se pudo guardar. Probá de nuevo o escribinos.', 'error');
    var u = firebase.auth().currentUser;
    Object.assign(d, { afiliadoId: ficha.id, afiliadoCodigo: ficha.codigo, afiliadoEmail: String(u && u.email || '').toLowerCase(), estado: 'nuevo', creado: firebase.firestore.FieldValue.serverTimestamp() });
    $('encEnviar').disabled = true;
    h.db.collection('empresas').doc('red-afiliados').collection('interesados').add(d)
      .then(function () { if (h.avisarInteresado) h.avisarInteresado(d, true); listo(); }, function () { msg('No se pudo guardar. Probá de nuevo o escribinos.', 'error'); })
      .then(function () { $('encEnviar').disabled = false; });
  }

  function iniciar() {
    if (!$('formEnc')) return;
    armar(); pintarCuenta();
    $('formEnc').addEventListener('submit', enviar);
    $('formEnc').addEventListener('change', function (e) {
      if (e.target.name === 'encDemo') $('encContacto').hidden = !$('encDemoSi').checked;
    });
    $('encCopiar').addEventListener('click', function () {
      var t = resumen(), b = $('encCopiar'), antes = b.textContent;
      var ok = function () { b.textContent = 'Copiado'; setTimeout(function () { b.textContent = antes; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, ok); else ok();
    });
  }

  var previo = window.PANEL_EXTRA;
  window.PANEL_EXTRA = function (f, ventas, ints, liqs, ayudas) {
    ficha = f; h = ayudas;
    if (previo) previo(f, ventas, ints, liqs, ayudas);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
