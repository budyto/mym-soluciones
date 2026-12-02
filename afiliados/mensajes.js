/* Mensajes para recomendar (Budy, 1/12/2026): el afiliado los puede cambiar antes de mandarlos.
   Cada .msj tiene una .burbuja con el texto y un botón .copiar. Este archivo:
   - hace editable la burbuja (se toca y se escribe, como en WhatsApp);
   - guarda lo que cambió en ese celular o esa compu, para la próxima vez;
   - suma «Mandar por WhatsApp» y «Volver al original».
   Va al final de la página, después de precios.js, así toma el texto con los precios ya puestos.
   El panel lo usa para la ficha del modal: window.AFI_MENSAJES(raíz, ruta) con la ruta de la página de fichas,
   así lo que el afiliado cambió en un lado lo ve en el otro (2/12/2026). */
(function () {
  function iniciar(raiz, ruta) {
    (raiz && raiz.querySelectorAll ? raiz : document).querySelectorAll('.msj').forEach(function (m, i) {
      var b = m.querySelector('.burbuja'), copiar = m.querySelector('.copiar');
      if (!b || m.hasAttribute('data-listo')) return;
      m.setAttribute('data-listo', '');
      var clave = 'afi-msj:' + (ruta || location.pathname) + ':' + (m.getAttribute('data-i') || i);
      var original = b.textContent.trim();

      try { b.contentEditable = 'plaintext-only'; } catch (e) { b.contentEditable = 'true'; }
      if (b.contentEditable !== 'plaintext-only') b.contentEditable = 'true';
      b.spellcheck = true;
      b.setAttribute('role', 'textbox');
      b.setAttribute('aria-multiline', 'true');
      b.setAttribute('aria-label', 'Mensaje para mandar. Podés cambiarlo.');

      var acciones = document.createElement('div');
      acciones.className = 'msj-acciones no-imprimir';
      acciones.innerHTML = '<span class="msj-ayuda">Tocá el texto para cambiarlo. Cambiá lo que está entre corchetes.</span>' +
        '<span class="msj-botones"><button class="msj-volver" type="button" hidden>Volver al original</button>' +
        '<a class="msj-wa" target="_blank" rel="noopener">Mandar por WhatsApp</a></span>';
      b.insertAdjacentElement('afterend', acciones);
      var volver = acciones.querySelector('.msj-volver'), wa = acciones.querySelector('.msj-wa');

      var texto = function () { return b.innerText.replace(/\n{3,}/g, '\n\n').trim(); };
      var actualizar = function () {
        var t = texto(), cambiado = t !== original;
        volver.hidden = !cambiado;
        wa.href = 'https://wa.me/?text=' + encodeURIComponent(t);
        try { if (cambiado) localStorage.setItem(clave, t); else localStorage.removeItem(clave); } catch (e) {}
      };

      var guardado = null;
      try { guardado = localStorage.getItem(clave); } catch (e) {}
      if (guardado) b.textContent = guardado;
      actualizar();

      b.addEventListener('input', actualizar);
      b.addEventListener('paste', function (e) {
        if (b.contentEditable === 'plaintext-only' || !e.clipboardData) return;
        e.preventDefault();
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
      });
      volver.addEventListener('click', function () { b.textContent = original; actualizar(); b.focus(); });

      if (copiar) copiar.addEventListener('click', function () {
        var ok = function () { copiar.textContent = 'Copiado'; copiar.classList.add('ok'); setTimeout(function () { copiar.textContent = 'Copiar'; copiar.classList.remove('ok'); }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto()).then(ok, ok); else ok();
      });
    });
  }
  window.AFI_MENSAJES = iniciar;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { iniciar(); });
  else iniciar();
})();
