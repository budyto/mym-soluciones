#!/usr/bin/env bash
# Portadas de los productos para el panel de afiliados (2/12/2026). Saca la foto de afiliados/portadas/fuente.html
# con cada título y bajada, con Chrome sin ventana, desde el servidor local en el puerto 5650. Necesita Python con Pillow.
# Uso: bash herramientas/hacer-portadas.sh   (una línea por producto: clave~Título, con | para cortar~Bajada~Volanta)
cd "$(dirname "$0")/../afiliados/portadas" || exit 1
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
while IFS='~' read -r k t e v; do
  [ -z "$k" ] && continue
  u="http://localhost:5650/afiliados/portadas/fuente.html?t=$(python -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$t")&e=$(python -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$e")&v=$(python -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$v")"
  "$CH" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1080,1920 --virtual-time-budget=5000 --screenshot="$(cygpath -w "$PWD/$k.png")" "$u" 2>/dev/null
  python -c "
from PIL import Image; import sys
Image.open(sys.argv[1]+'.png').convert('RGB').save(sys.argv[1]+'.jpg', quality=82, optimize=True)" "$k" && rm -f "$k.png"
  echo "$k listo"
done <<'LISTA'
promo~Promo Redes|+ WhatsApp~Contenido, publicidad en Meta y un bot que atiende.~La más elegida
bot~Bot de|WhatsApp~Responde al instante, a cualquier hora, y agenda.~WhatsApp que atiende solo
seguimiento~Seguimiento|de clientes~Le vuelve a escribir al que preguntó y no compró.~WhatsApp que atiende solo
paquete~Paquete|completo~Landing, Bot de WhatsApp y Seguimiento, conectados.~WhatsApp que atiende solo
atencion~Atención|total~Bot de WhatsApp, Bot de llamadas y Seguimiento.~El único combo
llamadas~Bot de|llamadas~Atiende con voz las llamadas de WhatsApp.~WhatsApp que atiende solo
landing~Landing|de ventas~Una página para vender, con botón a WhatsApp.~Que te encuentren
web~Página|web~Tu empresa en internet, conectada a tu WhatsApp.~Que te encuentren
orquestador~Orquestador~Agentes de inteligencia artificial que proponen y vos aprobás.~Menos trabajo a mano
empresa~Empresa en|automático~El bot atiende, el seguimiento insiste y el orquestador coordina.~Menos trabajo a mano
redesEsencial~Redes en|automático~Plan Esencial: tu contenido de cada semana, hecho y publicado.~Redes sin tiempo
redesProfesional~Redes en|automático~Plan Profesional: más contenido y medición semanal.~Redes sin tiempo
redesPremium~Redes en|automático~Plan Premium: con TikTok y publicidad en Meta.~Redes sin tiempo
LISTA
