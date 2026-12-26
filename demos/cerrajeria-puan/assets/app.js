/* ==========================================================================
   Cerrajería Puán — Despachador de Urgencias 24 h y Atribución de Canales
   Compatible con el Boti de WhatsApp y la Central de Urgencias (/cerrajeria-puan)
   ========================================================================== */
(function () {
  'use strict';

  const WA = '5491130388825';
  const REFS_VALIDOS = ['G', 'IG', 'FB', 'ADS', 'MAPS', 'WEB'];

  // 1. Atribución de canal (?ref=G, IG, FB, ADS, MAPS). Se conserva en sessionStorage
  //    para que si el visitante navega a otra página interna siga entrando atribuido.
  function resolverRef() {
    try {
      const param = (new URLSearchParams(location.search).get('ref') || '').trim().toUpperCase();
      if (REFS_VALIDOS.includes(param)) {
        sessionStorage.setItem('puan_ref', param);
        return param;
      }
      const guardado = (sessionStorage.getItem('puan_ref') || '').toUpperCase();
      if (REFS_VALIDOS.includes(guardado)) return guardado;
    } catch (_) {
      // sessionStorage bloqueado en modo privado estricto
    }
    return 'WEB';
  }

  const REF = resolverRef();

  function linkWa(mensaje) {
    const limpio = String(mensaje || 'Hola, necesito un cerrajero.').trim();
    const conRef = /\(ref [A-Z]+\)$/i.test(limpio) ? limpio : limpio + ' (ref ' + REF + ')';
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(conRef);
  }

  // 2. Hook liviano para Google Ads / GA4 / Meta Pixel si se instalan luego
  function registrarLead(origen, detalle) {
    try {
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({
          event: 'whatsapp_consulta',
          lead_origin: origen || 'cta',
          lead_detail: detalle || '',
          lead_ref: REF
        });
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'whatsapp',
          event_label: origen || 'cta',
          value: 1
        });
      }
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Contact', { content_name: origen || 'whatsapp', ref: REF });
      }
    } catch (_) {
      // sin impacto si no hay etiquetas instaladas
    }
  }

  // 3. Conectar todos los botones [data-wa]
  document.querySelectorAll('[data-wa]').forEach(function (el) {
    const baseMsg = el.getAttribute('data-wa');
    el.setAttribute('href', linkWa(baseMsg));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
    el.addEventListener('click', function () {
      registrarLead(el.getAttribute('data-origen') || 'boton_wa', baseMsg);
    });
  });

  // 4. Menú móvil accesible
  const btnMenu = document.getElementById('menu-toggle');
  const panelMenu = document.getElementById('menu-movil');
  if (btnMenu && panelMenu) {
    btnMenu.addEventListener('click', function () {
      const abierto = panelMenu.classList.toggle('abierto');
      btnMenu.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
    panelMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        panelMenu.classList.remove('abierto');
        btnMenu.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 5. Despachador interactivo de urgencias (Home y /urgencias-24hs/)
  const formUrg = document.getElementById('pedido-urgencia');
  if (formUrg) {
    const CASOS = {
      casa: [
        ['Me quedé afuera / llave adentro', 'me quedé afuera de casa'],
        ['La cerradura se trabó o se cortó la llave', 'se trabó la cerradura de casa'],
        ['Me forzaron la puerta o intentaron entrar', 'me forzaron la puerta de casa (urgencia de seguridad)'],
        ['Necesito cambiar cerradura o combinación hoy', 'necesito cambiar la cerradura o combinación de casa']
      ],
      auto: [
        ['La llave quedó adentro del auto', 'la llave quedó adentro del auto y necesito apertura sin romper'],
        ['Perdí todas las llaves del auto', 'perdí la llave del auto y no tengo otra'],
        ['La llave no gira o falla el tambor', 'la llave del auto no gira o falla el tambor'],
        ['Necesito copia de llave con chip / control', 'necesito hacer copia de llave con chip o control']
      ],
      local: [
        ['No puedo abrir el local o persiana', 'no puedo entrar al local'],
        ['No puedo cerrar el local', 'no puedo cerrar la puerta del local'],
        ['Me forzaron la cerradura del comercio', 'me forzaron la cerradura del local'],
        ['Necesito cambiar cerradura comercial', 'necesito cambiar la cerradura del local']
      ]
    };

    const contCasos = document.getElementById('urg-casos');
    const campoDir = document.getElementById('urg-dir');
    const campoNombre = document.getElementById('urg-nombre');
    const wrapAuto = document.getElementById('urg-auto-wrap');
    const campoAuto = document.getElementById('urg-auto');
    const salidaTexto = document.getElementById('urg-texto');
    const btnEnviar = document.getElementById('urg-enviar');

    const limpio = function (el) {
      return el ? el.value.trim().replace(/\s+/g, ' ').replace(/\.$/, '') : '';
    };

    function lugarActual() {
      const sel = formUrg.querySelector('input[name="lugar"]:checked');
      return sel ? sel.value : 'casa';
    }

    function pintarCasos() {
      const lugar = lugarActual();
      const lista = CASOS[lugar] || CASOS.casa;
      contCasos.innerHTML = lista
        .map(function (item, idx) {
          return (
            '<label><input type="radio" name="caso" value="' +
            idx +
            '"' +
            (idx === 0 ? ' checked' : '') +
            '><span>' +
            item[0] +
            '</span></label>'
          );
        })
        .join('');
      if (wrapAuto) {
        wrapAuto.hidden = lugar !== 'auto';
      }
    }

    function armarMensaje() {
      const lugar = lugarActual();
      const lista = CASOS[lugar] || CASOS.casa;
      const selCaso = formUrg.querySelector('input[name="caso"]:checked');
      const idx = selCaso ? Number(selCaso.value) : 0;
      const casoTxt = (lista[idx] && lista[idx][1]) || lista[0][1];
      const dir = limpio(campoDir);
      const nombre = limpio(campoNombre);
      const autoDato = lugar === 'auto' ? limpio(campoAuto) : '';

      let msg = 'Hola, ' + (nombre ? 'soy ' + nombre + '. Tengo' : 'tengo') + ' una urgencia: ' + casoTxt + '.';
      if (autoDato) msg += ' Vehículo: ' + autoDato + '.';
      msg += dir ? ' Estoy en ' + dir + '.' : ' Ahora te paso la dirección exacta.';

      salidaTexto.textContent = msg;
      btnEnviar.setAttribute('href', linkWa(msg));
    }

    formUrg.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'lugar') pintarCasos();
      armarMensaje();
    });
    formUrg.addEventListener('input', armarMensaje);
    formUrg.addEventListener('submit', function (e) {
      e.preventDefault();
      registrarLead('despachador_urgencia', lugarActual());
      window.open(btnEnviar.getAttribute('href'), '_blank', 'noopener');
    });
    btnEnviar.addEventListener('click', function () {
      registrarLead('despachador_urgencia', lugarActual());
    });

    pintarCasos();
    armarMensaje();
  }

  // Ocultar botón flotante mientras cualquier formulario principal (.pedido) esté en pantalla
  const flotante = document.querySelector('.flotante');
  const formVisible = document.querySelector('.pedido');
  if (flotante && formVisible && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      function (entries) {
        flotante.classList.toggle('tapado', entries[0].isIntersecting);
      },
      { threshold: 0.12 }
    ).observe(formVisible);
  }

  // 6. Formulario específico en /cerrajeria-automotor/
  const formAuto = document.getElementById('consulta-auto');
  if (formAuto) {
    const tipo = document.getElementById('auto-tipo');
    const vehiculo = document.getElementById('auto-vehiculo');
    const zona = document.getElementById('auto-zona');
    const previa = document.getElementById('auto-texto');
    const enviar = document.getElementById('auto-enviar');

    function armarAuto() {
      const t = tipo.value;
      const v = vehiculo.value.trim().replace(/\s+/g, ' ');
      const z = zona.value.trim().replace(/\s+/g, ' ');
      let msg = 'Hola, necesito consultar por cerrajería del automotor: ' + t + '.';
      if (v) msg += ' Marca, modelo y año: ' + v + '.';
      if (z) msg += ' Estoy en ' + z + '.';
      previa.textContent = msg;
      enviar.setAttribute('href', linkWa(msg));
    }

    formAuto.addEventListener('input', armarAuto);
    formAuto.addEventListener('change', armarAuto);
    formAuto.addEventListener('submit', function (e) {
      e.preventDefault();
      registrarLead('consulta_automotor', tipo.value);
      window.open(enviar.getAttribute('href'), '_blank', 'noopener');
    });
    enviar.addEventListener('click', function () {
      registrarLead('consulta_automotor', tipo.value);
    });
    armarAuto();
  }

  // 7. Formulario específico en /cerrajeria-hogar/
  const formHogar = document.getElementById('consulta-hogar');
  if (formHogar) {
    const tipo = document.getElementById('hogar-tipo');
    const zona = document.getElementById('hogar-zona');
    const detalle = document.getElementById('hogar-detalle');
    const previa = document.getElementById('hogar-texto');
    const enviar = document.getElementById('hogar-enviar');

    function armarHogar() {
      const t = tipo.value;
      const z = zona.value.trim().replace(/\s+/g, ' ');
      const d = detalle.value.trim().replace(/\s+/g, ' ');
      let msg = 'Hola, necesito un cerrajero para casa o comercio: ' + t + '.';
      if (z) msg += ' Dirección o barrio: ' + z + '.';
      if (d) msg += ' Detalle: ' + d + '.';
      previa.textContent = msg;
      enviar.setAttribute('href', linkWa(msg));
    }

    formHogar.addEventListener('input', armarHogar);
    formHogar.addEventListener('change', armarHogar);
    formHogar.addEventListener('submit', function (e) {
      e.preventDefault();
      registrarLead('consulta_hogar', tipo.value);
      window.open(enviar.getAttribute('href'), '_blank', 'noopener');
    });
    enviar.addEventListener('click', function () {
      registrarLead('consulta_hogar', tipo.value);
    });
    armarHogar();
  }
  // 8. Respetar preferencia de reducir movimiento en videos de portada
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video[autoplay]').forEach(function (v) {
      v.pause();
      v.removeAttribute('autoplay');
    });
  }
})();
