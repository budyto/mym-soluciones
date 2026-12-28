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

// Formulario: mientras no esté el correo del estudio avisa y no simula un envío
document.querySelectorAll('form').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const aviso = f.querySelector('.aviso'), mal = f.querySelector(':invalid');
  if (mal) { aviso.textContent = mal.type === 'email' && mal.value ? 'El correo electrónico no parece completo.' : 'Falta completar: ' + mal.closest('label').firstChild.textContent.trim().toLowerCase() + '.'; mal.focus(); return; }
  const d = new FormData(f);
  if (!f.dataset.correo) { aviso.textContent = 'El formulario todavía no envía: falta el correo del estudio. Teléfono: 11 3165-8223.'; return; }
  location.href = 'mailto:' + f.dataset.correo + '?subject=' + encodeURIComponent('Consulta de ' + d.get('nombre')) +
    '&body=' + encodeURIComponent(d.get('mensaje') + '\n\n' + d.get('nombre') + '\n' + d.get('correo') + '\n' + d.get('telefono'));
  aviso.textContent = 'Se abrió el programa de correo con el mensaje listo para enviar.';
}));
