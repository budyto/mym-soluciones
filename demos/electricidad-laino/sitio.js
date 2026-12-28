(function () {
  var WA = '5491150289583';
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(a.dataset.wa);
    a.target = '_blank'; a.rel = 'noopener';
  });

  // Abierto o cerrado según la hora de Buenos Aires.
  var turnos = { 0: [660, 1140], 1: [570, 1140], 2: [570, 1140], 3: [570, 1140], 4: [570, 1140], 5: [570, 1140], 6: [570, 1140] };
  var nombres = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function hora(m) { var h = Math.floor(m / 60), mi = m % 60; return h + (mi ? ':' + String(mi).padStart(2, '0') : ''); }
  try {
    var v = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (p) { v[p.type] = p.value; });
    var dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v.weekday);
    var min = parseInt(v.hour, 10) * 60 + parseInt(v.minute, 10), t = turnos[dia];
    var abierto = min >= t[0] && min < t[1], titulo, sub;
    if (abierto) { titulo = 'Abierto ahora'; sub = 'Cerramos a las ' + hora(t[1]); }
    else { var d = min < t[0] ? dia : (dia + 1) % 7; titulo = 'Cerrado ahora'; sub = 'Abrimos ' + (d === dia ? 'hoy' : d === (dia + 1) % 7 ? 'mañana' : 'el ' + nombres[d]) + ' a las ' + hora(turnos[d][0]); }
    document.getElementById('estado-titulo').textContent = titulo;
    document.getElementById('estado-sub').textContent = sub;
    document.getElementById('panel-cab').classList.toggle('cerrado', !abierto);
    var c = document.getElementById('cinta-estado'); c.innerHTML = '<b>' + titulo + '</b> · ' + sub.toLowerCase(); c.classList.toggle('abierto', abierto);
    var fila = document.querySelector('#horario tr[data-dia="' + dia + '"]'); if (fila) fila.classList.add('hoy');
  } catch (e) {}

  var flot = document.getElementById('flotante'), portada = document.querySelector('.portada');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { flot.classList.toggle('ver', !e[0].isIntersecting); }).observe(portada);
})();
