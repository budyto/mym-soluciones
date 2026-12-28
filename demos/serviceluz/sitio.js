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

  // Portada: arranca a oscuras, la tira se enciende y después el ambiente
  const escena = $('.escena');
  if (escena) {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const foto = $('img', escena);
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
        reloj = setTimeout(() => { escena.dataset.luz = luz; reloj = setTimeout(() => escena.classList.remove('prendiendo'), 500); }, 850);
      } else escena.dataset.luz = luz;
    };
    $$('input[name=luz]').forEach((i) => i.addEventListener('change', () => poner(i.value)));
    if (escena.dataset.luz === 'apagada') {
      // Si la foto ya está, espera un instante para que se note que estaba a oscuras
      const empezar = () => { reloj = setTimeout(() => poner($('input[name=luz]:checked').value), 450); };
      foto.complete ? empezar() : ['load', 'error'].forEach((e) => foto.addEventListener(e, empezar, { once: true }));
    }
  }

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
    const fichas = $$('.galeria li');
    fichas.forEach((f) => { f.hidden = i.value !== 'todos' && f.dataset.tipo !== i.value; });
    const n = fichas.filter((f) => !f.hidden).length;
    $('.cuenta').textContent = n === 1 ? '1 trabajo' : n + ' trabajos';
  }));

  // Botón fijo del celular: aparece cuando no hay otro botón de WhatsApp a la vista
  const fijo = $('.fijo'), otros = $$('main .boton, .pedido');
  if ('IntersectionObserver' in window) {
    const vistos = new Set();
    const o = new IntersectionObserver((es) => { es.forEach((e) => vistos[e.isIntersecting ? 'add' : 'delete'](e.target)); fijo.classList.toggle('ver', !vistos.size); });
    otros.forEach((b) => o.observe(b));
    if (!otros.length) fijo.classList.add('ver');
  }
})();
