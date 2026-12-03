# CLAUDE.md — mym-soluciones (carpeta local agencia-ia-web)

Web estática de MyM Soluciones (mymsoluciones.online). Se publica sola en Hostinger unos 30 s
después de unir a `main`. No hay build: HTML, CSS y JS a mano. Unir a main sólo con el OK de Budy.

## Carpetas
- `index.html`, `main.js`, `styles.css`, `config.js`: la web principal. Datos de contacto y servidores en `config.js`.
- `admin/`: panel interno (se entra con Google; cuentas en `config.js` → `adminEmails`). `whatsapp.html` lee
  el robot de ventas de AppMyM (`ventasApi`).
- `panel/`: panel de cada cliente. Habla con plataforma-bots (`plataformaApi`).
- `alta/`, `baja/`, `arrepentimiento/`, `devolucion/`, `privacidad.html`: el alta y lo legal. No sacar.
- `demos/<negocio>/`: demos para clientes. Al pasar de un Artifact, agregar `<!doctype html>`.
- `propuesta/` (videos), `propuestas/` (PDF), `simulacion/`, `muestras/`, `img/`: archivos pesados.
  Buscar adentro con grep o Glob; nunca abrir ni listar entero.
- `moldes/`: generador de webs para clientes (`node moldes/generar.mjs`, ver `moldes/LEEME.md`).

## Reglas que no salen del código
- Demos y mensajes para dueños de empresa: sin emojis y en lenguaje empresarial.
- Precios siempre finales con IVA. Si cambian, cambian el mismo día en la web, el robot (AppMyM) y la
  plataforma (Ley 24.240).
- Nada de fotos de stock genéricas: fotos reales del cliente, o generadas sin caras de frente.
- Nunca claves, tokens ni datos de clientes en commits, PR o chat.

## Cómo trabajar barato
- Buscar antes de leer: grep o Glob con la carpeta exacta, y leer sólo ese tramo del archivo.
- Nunca buscar en `.claude/worktrees/`.
- Una barrida grande (muchos archivos, un log largo, buscar en la documentación) va en un subagente,
  que devuelve un resumen de 10 líneas.
- Si una herramienta devuelve mucho (una tabla, un JSON entero), filtrarlo con un script y traer sólo lo que importa.
- Una tarea por sesión: un tema nuevo va en una sesión nueva.

## Grupo MyM: bitácora compartida (Matías, 2/11/2026)
Matías y Budy usan cuentas de Claude distintas; las conecta la bitácora de `budyto/grupo-mym`.
- **Al empezar:** leé su `CLAUDE.md` y las entradas de los últimos 7 días en `docs/bitacora/`.
- **Al cerrar:** registrá la sesión en `grupo-mym/docs/bitacora/` con la skill `cerrar-sesion`, con commit y push.
- Nunca claves, contraseñas, tokens ni datos de clientes en la bitácora.
