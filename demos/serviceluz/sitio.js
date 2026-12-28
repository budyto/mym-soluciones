// ServiceLuz: menú, portada que se prende, pedido por WhatsApp y filtros de trabajos.
(() => {
  const WA = 'https://wa.me/5491162852848?text=';
  const $ = (s, d = document) => d.querySelector(s);
  const $$ = (s, d = document) => [...d.querySelectorAll(s)];

  // Menú del celular
  const abrir = $('.abrir'), menu = $('.menu');
  const mostrar = (si) => { menu.classList.toggle('abierto', si); abrir.setAttribute('aria-expanded', si); abrir.textContent = si ? 'Cerrar' : 'Menú'; };
  abrir.addEventListener('click', () => mostrar(!menu.classList.contains('abierto')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { mostrar(false); abrir.focus(); } });

  // Portada: arranca a oscuras y la luz sube por los estantes
  const escena = $('.escena');
  if (escena) {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const foto = $('.luz.calida', escena);
    clearTimeout(window.respaldoLuz);
    void escena.offsetWidth;
    escena.classList.add('lista');
    let reloj;
    const poner = (luz) => {
      clearTimeout(reloj);
      const venia = escena.dataset.luz;
      escena.classList.remove('prendiendo');
      if (venia === 'apagada' && luz !== 'apagada' && !quieto) {
        void escena.offsetWidth;
        escena.classList.add('prendiendo');
        reloj = setTimeout(() => escena.classList.remove('prendiendo'), 1400);
      }
      escena.dataset.luz = luz;
    };
    $$('input[name=luz]').forEach((i) => i.addEventListener('change', () => poner(i.value)));
    if (escena.dataset.luz === 'apagada') {
      // Si la foto ya está, espera un instante para que se note que estaba a oscuras
      const empezar = () => { reloj = setTimeout(() => poner($('input[name=luz]:checked').value), 450); };
      foto.complete ? empezar() : ['load', 'error'].forEach((e) => foto.addEventListener(e, empezar, { once: true }));
    }
  }

  // Las fotos arrancan a oscuras y se prenden al llegar a la vista
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const luz = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); luz.unobserve(e.target); } }), { threshold: 0.35 });
    $$('.mosaico img, .ambiente img, .galeria img, .persona img').forEach((i) => { i.classList.add('prende'); luz.observe(i); });
  }

  // Antes y después del tablero
  const comparar = $('.comparar');
  if (comparar) $('input', comparar).addEventListener('input', (e) => comparar.style.setProperty('--x', e.target.value + '%'));

  // Pedido: arma el mensaje con lo que la persona elige
  const pedido = $('.pedido');
  if (pedido) {
    const armar = () => {
      const donde = $('input[name=donde]:checked', pedido), que = $('input[name=que]:checked', pedido);
      const lugar = donde ? ' en mi ' + donde.value : '';
      const texto = que ? `Hola, ServiceLuz. Necesito ${que.value}${lugar}. ¿Me pasan un presupuesto?` : `Hola, ServiceLuz. Quiero pedir un presupuesto${donde ? ' para un trabajo' + lugar : ''}.`;
      $('.texto', pedido).textContent = texto;
      $('.boton', pedido).href = WA + encodeURIComponent(texto);
    };
    pedido.addEventListener('change', armar);
    armar();
  }

  // Filtros de trabajos
  $$('input[name=tipo]').forEach((i) => i.addEventListener('change', () => {
    const fichas = $$('[data-tipo]');
    fichas.forEach((f) => { f.hidden = i.value !== 'todos' && f.dataset.tipo !== i.value; });
    const n = fichas.filter((f) => !f.hidden).length;
    $('.cuenta').textContent = n === 1 ? '1 resultado' : n + ' resultados';
  }));

  // Tienda: suma, resta y arma el pedido para WhatsApp. Queda anotado en este navegador.
  const tp = $('.tu-pedido');
  if (tp) {
    const CLAVE = 'serviceluz-pedido', filas = $$('.catalogo li');
    let carro = {};
    try { carro = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { /* sin memoria, arranca vacío */ }
    const plata = (n) => '$ ' + n.toLocaleString('es-AR');
    const boton = (texto, rotulo, paso, nombre) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = texto; b.setAttribute('aria-label', rotulo + ' ' + nombre); b.onclick = () => cambiar(nombre, paso, b.getAttribute('aria-label')); return b; };
    const cambiar = (nombre, paso, rotulo) => {
      carro[nombre] = Math.min(99, Math.max(0, (carro[nombre] || 0) + paso));
      try { localStorage.setItem(CLAVE, JSON.stringify(carro)); } catch (e) { /* sigue sin memoria */ }
      pintar();
      const fila = filas.find((f) => f.dataset.nombre === nombre);
      ($$('button', fila).find((b) => b.getAttribute('aria-label') === rotulo) || $$('button', fila).pop()).focus();
    };
    const pintar = () => {
      const lineas = $('.lineas', tp); lineas.textContent = '';
      let total = 0, servicios = 0, cuantos = 0; const texto = [];
      filas.forEach((f) => {
        const n = f.dataset.nombre, c = Number(carro[n]) || 0, caja = $('.cantidad', f);
        caja.textContent = '';
        if (!c) { const b = boton('Agregar', 'Agregar', 1, n); b.className = 'agregar'; caja.append(b); return; }
        const num = document.createElement('span'); num.textContent = c;
        caja.append(boton('−', 'Sacar uno de', -1, n), num, boton('+', 'Sumar uno de', 1, n));
        const li = document.createElement('li'); const precio = Number(f.dataset.precio) || 0; li.textContent = `${c} × ${n}`;
        if (precio) { const s = document.createElement('span'); s.textContent = plata(c * precio); li.append(' ', s); } lineas.append(li);
        texto.push(`- ${c} x ${n}` + (precio ? ': ' + plata(c * precio) : '')); cuantos += c;
        if (precio) total += c * precio; else servicios += c;
      });
      $('.vacio', tp).hidden = !!cuantos; $('.datos-pedido', tp).hidden = !cuantos;
      const t = $('.total', tp); t.hidden = !total; t.textContent = (servicios ? 'Total de productos: ' : 'Total: ') + plata(total);
      $('.materiales', tp).hidden = !servicios;
      $('.cuantos').textContent = cuantos ? ` (${cuantos})` : '';
      const mat = $('input[name=materiales]:checked', tp), zona = $('input[name=zona]', tp).value.trim();
      const msj = ['Hola, ServiceLuz. Quiero pedir:', ...texto, zona && 'Zona: ' + zona + '.', servicios && mat && mat.value, total && t.textContent, servicios ? '¿Me pasan el precio ' + (total ? 'de la colocación?' : 'final?') : '¿Me confirman el pedido?'].filter(Boolean).join('\n');
      $('.boton', tp).href = WA + encodeURIComponent(msj);
    };
    tp.addEventListener('input', pintar);
    pintar();
  }

  // Botón fijo del celular: aparece cuando no hay otro botón de WhatsApp a la vista
  const fijo = $('.fijo'), otros = $$('main .boton, .pedido, .tu-pedido');
  if ('IntersectionObserver' in window) {
    const vistos = new Set();
    const o = new IntersectionObserver((es) => { es.forEach((e) => vistos[e.isIntersecting ? 'add' : 'delete'](e.target)); fijo.classList.toggle('ver', !vistos.size); });
    otros.forEach((b) => o.observe(b));
    if (!otros.length) fijo.classList.add('ver');
  }
})();
