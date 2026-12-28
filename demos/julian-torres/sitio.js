// Menú del celular
const abrir = document.querySelector('.abrir'), menu = document.getElementById('menu');
const poner = v => { menu.classList.toggle('ver', v); abrir.setAttribute('aria-expanded', v); };
abrir.addEventListener('click', () => poner(!menu.classList.contains('ver')));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('ver')) { poner(false); abrir.focus(); } });

// Si el link trae un área, se abre esa
const area = () => {
  const d = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (d && d.matches('details')) { document.querySelectorAll('details.area').forEach(x => x.open = x === d); d.scrollIntoView(); }
};
addEventListener('hashchange', area); area();

// Formulario: se envía al servidor sin salir de la página
const llegada = Date.now();
document.querySelectorAll('form').forEach(f => { f.noValidate = true; f.addEventListener('submit', async e => {
  e.preventDefault();
  const aviso = f.querySelector('.aviso'), mal = f.querySelector(':invalid'), boton = f.querySelector('button');
  if (mal) { aviso.textContent = mal.type === 'email' && mal.value ? 'El correo electrónico no parece completo.' : 'Falta completar: ' + mal.closest('label').firstChild.textContent.trim().toLowerCase() + '.'; mal.focus(); return; }
  f.demora.value = Date.now() - llegada;
  boton.disabled = true; aviso.textContent = 'Enviando…';
  try {
    const r = await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } }), d = await r.json();
    aviso.textContent = d.texto;
    if (d.ok) f.reset();
  } catch { aviso.textContent = 'No se pudo enviar el mensaje. Se puede llamar o escribir por WhatsApp al 11 3165-8223.'; }
  boton.disabled = false;
}); });
