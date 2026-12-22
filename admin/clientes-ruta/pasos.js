// Paso a paso de cada tarea de la hoja de ruta de clientes (pedido de Budy, 22/12/2026: «que una persona externa
// del equipo pueda completarlo sin volverse loca para saber lo que falta»). Va al lado de proceso.js, con los mismos ids.
// Sale de grupo-mym (origin/main, 22/12): docs/soluciones/Hoja-de-ruta-del-cliente.md (etapas y plantillas P1 a P9,
// F1, R1 y R2), guía para conectar el Boti, manual del alta automática, bitácoras del 5/12 (Decomar) y del 12/12
// («Comentá PALABRA»), estándares de clientes; de las pantallas reales del admin y del panel en mym-soluciones
// (origin/main) y de las reglas que dejó Budy en la memoria. Lo que no se pudo comprobar dice [FALTA].
// Las plantillas (P3, P5, P6, etc.) están en grupo-mym, docs/soluciones/Hoja-de-ruta-del-cliente.md, al final.
window.PASOS = {
  // 1 · Venta
  "diag": [
    "Entrá a mymsoluciones.online/admin y abrí «Tablero de ventas» (menú de la izquierda, o la hamburguesa en el celular). Buscá al negocio en la lista de prospectos.",
    "Si el dueño pidió llamada, la hace Matías Nappe en la franja que eligió. Budy no llama.",
    "Las preguntas van en este orden: cómo vende hoy, cómo le gustaría vender, qué lo frena, quién más decide y qué pasa si no cambia nada.",
    "Anotá en el tablero el rubro, el problema con las palabras del dueño, el paso que falla (consulta, precio, venta o cobro) y el plan que le sirve.",
    "Decile desde ya que los resultados se miran por mes, no por día, y que lo fuerte se ve desde el mes 2 o 3.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "demo": [
    "Con lo anotado en el diagnóstico, pedile a Claude la demo: una web de muestra con la marca del negocio, o el Boti contestando con sus productos.",
    "Las webs de muestra se publican en mymsoluciones.online/demos/<negocio>/. Tardan unos 30 segundos en aparecer después de que Budy aprueba subirla.",
    "Abrí el link en el celular y revisá que tenga su nombre, su rubro, su zona y su WhatsApp, y que no haya datos inventados.",
    "Cargala en mymsoluciones.online/admin → «Demos web» → «+ Demo», con el link, el rubro y la zona, la fecha y a quién se le mandó.",
    "Pegá el link en la sección de links del cliente, para que aparezca en esta tarea.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "propuesta": [
    "Pedile a Claude la propuesta en PDF (carpeta propuestas/ del repo mym-soluciones). Lleva el problema con las palabras del dueño, la solución, el precio final con IVA, qué incluye, el plazo (5 a 10 días hábiles desde los accesos) y lo que no se promete.",
    "Budy la revisa y la aprueba. Sin su OK no sale.",
    "Budy la manda por WhatsApp con la plantilla P3. Después del precio no se agrega nada más.",
    "Si no contesta: hasta 3 seguimientos (plantilla P4) a los 2, 5 y 10 días, cada uno con algo nuevo. Nunca «¿pudiste ver?».",
    "Cuando dice que sí, anotalo en el Historial con la fecha. Si dice que no o no contesta después del tercero, queda en «más adelante».",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],

  // 2 · Alta y cobro
  "alta": [
    "Si el cliente la hace solo: mandale el link mymsoluciones.online/alta. Pone su negocio, su mail, su celular, lo que contrata y los datos para la factura.",
    "Si la armamos nosotros: entrá a mymsoluciones.online/admin → «Clientes» → «+ Cliente nuevo (lo armamos nosotros)».",
    "Tildá los servicios que contrató (Bot, Seguimiento, Landing, Web) y el plan de redes (Esencial, Profesional o Premium, o «Sin redes»).",
    "En «Precio acordado» poné el monto de la propuesta aceptada. Los montos ya incluyen IVA.",
    "Tocá «Crear y abrir su alta» y fijate que el cliente aparezca en la lista de «Clientes» con su plan y su precio.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "pago": [
    "Entrá a mymsoluciones.online/admin → «Clientes» y abrí la ficha del cliente.",
    "Si el plan tiene prueba gratis de 14 días (sólo Bot y Seguimiento), fijate en «Días de prueba» qué día vence el primer pago. La landing, la web y las redes se cobran desde el primer día.",
    "Para cobrar: en «Facturación», «1 · Qué le cobrás» elegí el monto sugerido, y en «2 · Cómo se lo cobrás» elegí «Pedir transferencia al alias» (sin comisión) o «Mandar link de pago (Ualá)».",
    "Cuando entra la transferencia se registra sola. Si no, cargala con «Registrar el pago».",
    "Budy le avisa al cliente la fecha del primer pago con la plantilla P5, antes de que venza.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "factura": [
    "Fijate si el cliente ya cargó sus datos para la factura en el alta (condición frente al IVA, CUIT o DNI y razón social como figura en ARCA).",
    "Si faltan, la ficha del cliente en el admin lo avisa («todavía no tiene sus datos fiscales»). Pedíselos por WhatsApp: los puede cargar él mismo en su panel.",
    "Responsable Inscripto: Factura A, con CUIT. Monotributo, Consumidor final o Exento: Factura B.",
    "Con los datos cargados, la factura sale sola con cada pago. Revisala en mymsoluciones.online/admin → «Facturación». Si hace falta, usá «Factura suelta».",
    "No anotes el CUIT ni la razón social en esta hoja ni en el historial: quedan en el admin.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "panel": [
    "Entrá a mymsoluciones.online/admin → «Clientes» y abrí la ficha del cliente.",
    "Tocá «Link para su panel» y después «Copiar el link».",
    "Mandáselo al cliente. También puede entrar solo en mymsoluciones.online/panel con el mail que dio al contratar («Mandarme el link»).",
    "Abrí el panel «como el cliente» y fijate que se vean las secciones: Charlas, Lo que dice tu bot, Ventas, Avisos y, si tiene redes, Contenido.",
    "Pegá el link del panel en la sección de links del cliente.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],

  // 3 · Datos y accesos
  "ficha": [
    "Entrá a mymsoluciones.online/admin → «Cuestionarios del Boti» y buscá al cliente.",
    "Elegí qué hace el negocio («Vende productos», «Hace trabajos o servicios» o «Las dos cosas») y tocá «Mandar cuestionario». Con «Copiar link» o «Abrir WhatsApp con el link» se lo pasás.",
    "Si el dueño prefiere hacerlo por teléfono, usá «Lo llenamos juntos» y cargalo con él en la llamada.",
    "Fijate que no quede nada vacío: horarios reales (y feriados), zona, formas de pago, envíos y qué consultas pasan a una persona, a quién y en qué horario.",
    "Sumá los 3 datos nuestros: la frase del negocio («ayudo a ... a ... con ...», menos de 20 palabras), lo que el dueño no quiere (radio, temas, fotos) y la meta del mes.",
    "Cuando está completo, tocá «Pasar a la ficha del Boti».",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "precios": [
    "Pedile al dueño la lista de lo que vende con el precio final con IVA de cada cosa. Si algo se cotiza a medida, que diga qué datos hacen falta (medida, cantidad, zona).",
    "Anotá al lado de cada precio la fecha en que el dueño lo confirmó.",
    "Cargalos en el panel del cliente → «Lo que dice tu bot» → «Tus precios», uno por renglón y con «$». Son los únicos precios que va a dar el Boti.",
    "Tocá «Guardar y probar mi bot» y fijate que pase las pruebas.",
    "Si un anuncio o una publicación nombra un precio o una promo, tiene que estar en esta lista antes de publicarlo.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "portfolio": [
    "Antes, fijate que el Instagram del cliente sea cuenta profesional y esté vinculado a su página de Facebook. Si no, no se puede publicar en Instagram.",
    "Desde el portfolio MYM Soluciones (1908779206088137) se le manda el pedido de acceso a su página y a su Instagram. Pedíselo a Budy. [FALTA: confirmar si hoy se manda desde el CRM de Redes o desde business.facebook.com].",
    "Pasale al dueño la plantilla P5: le va a llegar el aviso «MYM Soluciones solicitó acceso a tu página». Lo acepta tocando Aceptar en el aviso, o en business.facebook.com → Configuración → Solicitudes.",
    "Pedile que lo comparta con acceso total. Nunca se le piden contraseñas. Si Meta le pide la de Instagram, la escribe él en la pantalla de Meta.",
    "Revisá en business.facebook.com, dentro del portfolio MYM Soluciones, que aparezcan su página y su Instagram.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "botmyms": [
    "Entrá a business.facebook.com con el perfil de Budy y elegí el portfolio MYM Soluciones (1908779206088137).",
    "Andá a Configuración → Usuarios → System users → Botmyms.",
    "En la página, el Instagram y la cuenta publicitaria del cliente, asignale «Full access» (acceso total). No sirven permisos sueltos.",
    "Instagram a veces no lo guarda: revisalo en la ficha de Botmyms. Si dice «Nothing assigned yet», no quedó.",
    "Si los interruptores salen grisados, el cliente compartió con permisos limitados: pedile que comparta con acceso total. Que los mensajes de Instagram salgan grisados es normal: llegan por la página.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "fotos": [
    "Entrá a mymsoluciones.online/admin → «Cuestionarios del Boti», abrí al cliente y tocá «Armar la carpeta ahora». Si ya existe, «Abrir su carpeta de Drive».",
    "Mandale al cliente el link para que suba fotos y videos reales del local, los productos y los trabajos. Nada de fotos bajadas de internet.",
    "Cuando suba, mirá cada foto ampliada. Tapá o recortá alias, CBU, carteles de cobro, patentes, teléfonos ajenos y nombres de personas.",
    "Si una foto tiene algo que no se puede tapar, no se usa: anotalo en el estándar del cliente.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "estandar": [
    "Pedile a Claude que cree el archivo docs/clientes/<cliente>/estandar.md en el repo grupo-mym.",
    "Lleva 4 partes, como el de Gallardo: 1) la competencia de la zona y cómo le ganamos, 2) lo que siempre lleva, 3) lo que nunca lleva, 4) datos del cliente (WhatsApp de atención, zona, quién aparece en las fotos, redes).",
    "Lo que no se sabe se marca [FALTA]. Nada de datos inventados.",
    "Cada corrección de Budy o del cliente se suma ahí el mismo día, con la fecha.",
    "Antes de cada pieza se lee este estándar y el general (docs/grupo/estandar-mym.md). Si chocan, manda el del cliente.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "meta": [
    "En una charla con el cliente, Budy le pregunta dos cosas: cuántas ventas más quiere por mes y cuánto acepta pagar por cada venta.",
    "Hacé la cuenta: ventas más × lo que acepta pagar por venta = inversión del mes. Dividida por 30 da el gasto por día.",
    "Anotalo en la ficha de arranque y en el Historial de esta hoja, con la fecha.",
    "Se vuelve a hacer la cuenta todos los meses, entre el día 1 y el 3.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],

  // 4 · WhatsApp y Boti
  "wa": [
    "Leé antes la guía «Cómo conectar el WhatsApp de un cliente al Boti» (grupo-mym, docs/soluciones/guia-conectar-boti). Coordiná con el dueño: tiene que estar con su celular en la mano y la app WhatsApp Business actualizada.",
    "Abrí su alta (admin → «Clientes» → ficha → «Abrir su alta (link nuevo)»). Marcá «El que ya uso en WhatsApp Business» si ya lo usa; «Un número nuevo o sin WhatsApp» si es un chip nuevo.",
    "Tocá «Conectar WhatsApp». En la ventana de Meta elegí arriba a la derecha el Facebook del cliente, no el nuestro, y tocá Continuar.",
    "Poné Argentina +54 y el número con el 9 adelante, sin el 0 y sin el 15. Si llega un código por SMS en un número que ya usa WhatsApp Business, no lo escribas: pará y revisá la guía.",
    "El dueño confirma en su celular (mensaje de «Facebook Business» o el QR). Terminá con «Finalizar». El alta tiene que decir «Tu WhatsApp quedó conectado»; si no lo dice, repetí desde «Conectar WhatsApp».",
    "Prueba: desde otro celular escribile «Hola, prueba de MyM». El mensaje tiene que aparecer en el panel, en «Charlas».",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "boti_armado": [
    "Fijate que la ficha de arranque y la lista de precios estén completas (tareas de la etapa 3).",
    "En mymsoluciones.online/admin → «Cuestionarios del Boti», abrí al cliente y tocá «Pasar a la ficha del Boti».",
    "Tocá «Armar el bot ahora con esta ficha». Corre las 6 pruebas y tarda cerca de un minuto.",
    "Si alguna prueba sale mal, corregí el dato que falta (casi siempre precios sin «$», horarios o a quién pasa la charla) y volvé a armarlo.",
    "Hacé 10 preguntas como si fueras un cliente en «Probalo» (en su panel, «Lo que dice tu bot»): precio, horario, envío, forma de pago y «quiero hablar con una persona».",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "boti_ok": [
    "Pedile al dueño que entre a su alta o a su panel desde el celular y le escriba al Boti en «Probalo vos», como si fuera un cliente.",
    "Si algo no le gusta, que toque «Corregir los datos» y lo cambie, o que te lo diga y lo cargás vos.",
    "Cuando está conforme, toca «Me gusta: aprobar mi bot».",
    "Después Budy lo revisa y lo prende: admin → «Clientes» → ficha → «Prender el bot».",
    "Revisá que el estado del cliente pase a «Andando» en la lista de «Clientes».",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "avisos": [
    "En el panel del cliente, abrí «Avisos».",
    "Cargá el mail del dueño en «Avisarme por mail» y tocá «Guardar».",
    "Elegí desde dónde le llega el aviso por WhatsApp («Desde MyM Soluciones» o «Desde el número de tu negocio») y cargá su celular personal.",
    "En mymsoluciones.online/admin → «Avisos por WhatsApp», fijate que las plantillas estén aprobadas. Si faltan, tocá «Enviar a revisión de Meta las que faltan».",
    "Hacé una prueba: escribile al Boti «quiero hablar con una persona» y no contestes. Fijate en «Últimos avisos» que salgan los de 15 min, 1 h y 3 h.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "sin_precio": [
    "Del día 1 al 7, leé una vez por día todas las charlas del cliente en su panel, en «Charlas».",
    "Anotá cada consulta en la que el Boti no dio el precio y por qué (le faltaba el producto, la medida, el envío).",
    "Una vez por semana, juntá todo lo que falta y pedíselo al dueño en un solo mensaje, con la plantilla P6. Nunca de a uno.",
    "Cuando contesta, cargá los precios en «Lo que dice tu bot» → «Tus precios», con la fecha, y tocá «Guardar y probar mi bot».",
    "La tarea se cumple cuando pasa una semana entera en la que todos los que preguntaron un precio lo recibieron del Boti al momento.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],

  // 5 · Web y Google
  "web_pub": [
    "Pedile a Claude la web o la landing con la marca del cliente, a partir de la demo aprobada. Se diseña y se prueba primero en el celular.",
    "Revisá que el botón de WhatsApp lleve al número del Boti y que los precios sean finales con IVA, los mismos que tiene el Boti.",
    "Budy la aprueba. Mientras no tenga dominio propio, queda publicada en mymsoluciones.online/demos/<negocio>/.",
    "Abrila en el celular y tocá el botón de WhatsApp: tiene que abrir la charla con el Boti.",
    "Cargá el link en la ficha del cliente (admin → «Clientes» → «Su página web») y en la sección de links del cliente.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "dominio": [
    "Budy acuerda con el cliente el nombre del dominio (por ejemplo, negocio.com.ar).",
    "El dominio se registra a nombre del cliente, nunca a nombre de MyM. [FALTA: dónde se compra y quién lo paga; preguntarle a Budy].",
    "Se apunta el dominio a la web publicada. [FALTA: los pasos para apuntarlo; preguntarle a Budy o a Claude].",
    "Abrí el dominio en el celular y en la compu: tiene que mostrar la web con candado (https).",
    "Cambiá el link de la web en la ficha del cliente y en su perfil de Google, Instagram y Facebook.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "maps": [
    "Buscá el negocio en Google Maps y fijate si ya tiene perfil y quién lo administra.",
    "Pedile al dueño acceso de administrador a su perfil de Google para la cuenta de MyM. Nunca su contraseña. [FALTA: qué cuenta de Google de MyM se usa; preguntarle a Budy].",
    "Revisá y corregí: nombre real del negocio, rubro, horario real (y feriados), teléfono del Boti y la web que funciona.",
    "Si el perfil no está verificado, seguí los pasos que da Google para verificarlo. El código le llega al dueño.",
    "Matías Nappe lo revisa buscando el negocio desde su celular.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],

  // 6 · Redes
  "perfil": [
    "Abrí el Instagram y la página de Facebook del cliente.",
    "Nombre: el del negocio con el rubro y la zona (por ejemplo, «Cerrajería · Caseros»).",
    "Bio: qué hace, para quién y dónde, con la frase del negocio de la ficha de arranque.",
    "Link: al WhatsApp del Boti o a su web. Revisá también el teléfono y el horario, que sean los reales.",
    "Pedile a Budy el OK antes de guardar los cambios.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "destacadas": [
    "Primero, en instagram.com → Configuración → Archivo y descarga, prendé «Guardar la historia en el archivo». Si está apagado, las historias se pierden a las 24 h.",
    "Armá las destacadas con fotos y videos reales del cliente (local, trabajos, frente), nunca con piezas animadas. Una tapa por tema.",
    "Cada historia nueva se suma el mismo día a su destacada: Business Suite → Contenido → Historias → «Instagram Highlights».",
    "La tapa de Instagram sólo se cambia desde el celular. Facebook no tiene destacadas para páginas.",
    "Pedile a Budy el OK de las tapas y los temas.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "identidad": [
    "Juntá las referencias del cliente: su logo, su cartel, su local, sus placas viejas y lo que le gusta.",
    "Pedile a Claude un molde propio: colores, letras y diagramación. Nunca se copia el de otro cliente cambiándole el color.",
    "Compará el molde con el de los otros clientes. Si se parece, se cambia.",
    "Reglas fijas: foto a todo el fondo y el color sólo detrás del texto; nada de grillas sobre color plano; ninguna foto repetida en un carrusel.",
    "Budy lo aprueba y queda escrito en el estándar del cliente.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "crm": [
    "Pedile a Claude que cree el espacio del cliente en crm.creditosmym.com, con su marca: plan, colores, logo y cómo habla. [FALTA: los botones exactos del CRM para crear un espacio].",
    "En mymsoluciones.online/admin → «Clientes» → ficha, cargá en «Espacio del CRM» el nombre del espacio tal como figura en el CRM. Así ve su calendario de redes en el panel.",
    "Esto necesita que ya estén hechas «Página e Instagram compartidos» y «Botmyms con acceso total».",
    "Abrí el espacio en el CRM y fijate que Facebook e Instagram figuren conectados y que lleguen los comentarios.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "semana1": [
    "Antes de proponer temas, revisá en el CRM todo lo publicado y programado del cliente, semana por semana, para no repetir ideas.",
    "Leé su estándar y armá el calendario de lunes a domingo: una pieza de feed por día y de 1 a 3 historias por día, también los días que el local está cerrado.",
    "Horarios: feed al mediodía (13 h), historias a la mañana (10:30). Nunca a las 21 h.",
    "Budy aprueba la semana. Si el cliente aprueba piezas, se las pasa Budy por WhatsApp o desde su panel.",
    "Se programa en crm.creditosmym.com. Las historias van sin stickers y con la pregunta escrita en la placa.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "plan_mes": [
    "Fijate qué trae su plan por mes. Esencial: 4 reels, 4 carruseles, 20 historias. Profesional: 8, 10 y 30. Premium: 12, 14 y 40, también en TikTok.",
    "Contá en el calendario del CRM lo publicado y lo programado del mes.",
    "Si falta algo, sumalo a las semanas que quedan, sin repetir ideas ni fotos.",
    "Cada reel lleva antes del cierre el «Seguinos» con la tarjeta de Instagram y el botón Seguir.",
    "Ningún plan incluye YouTube ni videos con avatar.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "comenta": [
    "Elegí una sola palabra por reel (por ejemplo, PRESUPUESTO), para saber de dónde vino cada consulta.",
    "El premio sale de lo que el negocio ya ofrece según su ficha. Nunca promociones inventadas.",
    "Pedile a Claude que cargue la regla en el espacio del cliente en crm.creditosmym.com: respuesta en público y mensaje privado. [FALTA: el nombre de la pantalla de reglas del CRM].",
    "La IA de privados tiene que estar prendida y con tope (300 respuestas por mes). Con el tope vacío no contesta.",
    "Probalo comentando la palabra desde otra cuenta: tiene que salir la respuesta pública y el privado. Después borrá el comentario de prueba.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],

  // 7 · Pautas
  "cuenta_pub": [
    "En business.facebook.com, con el perfil de Budy y el portfolio MYM Soluciones (1908779206088137), fijate que esté la cuenta publicitaria del cliente.",
    "La forma de pago es del cliente: su tarjeta o saldo cargado en su cuenta. Nosotros nunca cargamos datos de tarjetas.",
    "Tope mensual: Billing & payments → la cuenta → «Account spending limit» → «…» → Change. Se reinicia el 1 de cada mes. El monto lo decide Budy.",
    "Fijate que Botmyms tenga acceso total a la cuenta publicitaria.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "campana": [
    "Antes de armar: el precio o la promo de cada anuncio tiene que estar cargado en la ficha del Boti. Si no, el Boti contesta «te lo confirma el equipo» y la pauta se pierde.",
    "Claude arma una campaña de Mensajes a WhatsApp con dos grupos: laboratorio (cada anuncio nuevo con poca plata) y escala (sólo los ganadores).",
    "Cada anuncio con su propio mensaje de entrada que nombra el producto. Nunca el genérico «¡Hola! Quiero más información».",
    "Público amplio, respetando el radio que pide el cliente.",
    "Budy revisa y la activa. Activar, pausar o cambiar presupuesto en Meta siempre con su OK.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "apagado": [
    "Partí de la meta del mes: cuánto acepta pagar el cliente por cada venta.",
    "Mirá en las charlas del Boti de cada cuántas conversaciones sale una venta.",
    "Número de apagado = lo que acepta pagar por venta ÷ conversaciones por venta. Es lo máximo que puede costar una conversación.",
    "Mientras no haya datos: se apaga el anuncio que gastó 3 veces el costo por conversación de la cuenta sin traer ninguna. Sin un costo confiable, el tope es $ 8.000.",
    "Budy lo aprueba. Cargalo en mymsoluciones.online/admin → «Tablero de pautas», en «Cuenta publicitaria y número de apagado».",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "tablero": [
    "Entrá a mymsoluciones.online/admin → «Tablero de pautas».",
    "Si el cliente no aparece, tocá «Conectar la cuenta publicitaria de otro cliente» y cargá su cuenta y su número de apagado.",
    "Tocá «Actualizar Meta» y fijate que se vean el gasto y las conversaciones de cada anuncio.",
    "Cada anuncio se juzga a los 4 o 5 días, nunca antes. Anotá «qué enseñó»: el gancho, el ángulo y por qué ganó o perdió.",
    "Este tablero sólo lee Meta: apagar o escalar se propone a Budy y se hace en Meta con su OK.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],

  // 8 · Ventas y reportes
  "ventas_boti": [
    "Abrí el panel del cliente → «Ventas». Ahí están las ventas que el Boti anotó solo, con el anuncio del que vino cada una.",
    "Revisá las dudosas leyendo la charla y corregilas desde el panel.",
    "En las charlas que terminaron sin venta, anotá por qué: precio, zona, el dueño no contestó, no había stock.",
    "Nunca se le pregunta al cliente si vendió. En reportes y chats van sólo totales, nunca nombres ni números de sus clientes.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "demora": [
    "Elegí una semana y, en el panel del cliente → «Charlas», abrí las charlas en las que alguien preguntó un precio.",
    "Para cada una, anotá la hora de la pregunta y la hora en que recibió el precio (del Boti o del dueño).",
    "Sacá el promedio en minutos, contando sólo el horario de atención del local. La meta es menos de 15 minutos.",
    "[FALTA: el panel todavía no muestra la demora sola; cuando esté, se lee de ahí].",
    "Anotá el resultado y la fecha en el Historial de esta hoja. Es el número de arranque para el caso de éxito.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "rep_sem1": [
    "Al día 7 desde que se prendió el Boti, juntá los números del panel: consultas atendidas, precios dados, charlas pasadas al dueño y ventas anotadas.",
    "Armá el mensaje con la plantilla P7 y una cosa para mejorar la semana siguiente.",
    "Sin emojis y en lenguaje de empresa. Sin nombres ni números de sus clientes.",
    "Budy lo revisa y lo manda por WhatsApp. Si hay cobro cerca, va antes del cobro.",
    "Anotá en el Historial de esta hoja que se mandó, con la fecha.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "rep_lunes": [
    "Cada lunes, juntá los números de la semana: consultas (y cuántas de anuncios), precios dados y ventas anotadas en las charlas.",
    "Si tiene pauta, sumá la inversión en Meta, el costo por consulta y el costo por venta (del Tablero de pautas).",
    "Armalo con la plantilla R1: cinco líneas, con qué se cambió y qué se prueba esta semana.",
    "Budy lo revisa y lo manda por WhatsApp.",
    "La tarea queda hecha cuando ya salieron al menos dos lunes seguidos. Anotá cada envío en el Historial.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "rep_mes": [
    "Entre el día 1 y el 3 del mes, Claude arma el reporte con la plantilla R2 (PDF o página).",
    "Lleva: el número que manda contra el mes anterior y el arranque, el embudo (inversión, consultas, precio dado, ventas, cobro) con el paso que falla en rojo, los mejores anuncios y qué enseñaron, el contenido publicado contra el plan y lo que hizo el Boti.",
    "Cierra con la decisión del mes que viene (presupuesto = meta × costo por venta, y una prueba) y lo que necesitamos del cliente.",
    "Budy lo revisa y lo manda. En el plan Premium, Budy hace además una reunión de 30 minutos.",
    "Anotá en el Historial de esta hoja que se mandó, con la fecha.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],

  // 9 · Crecer
  "renov": [
    "El día 20 de cada mes, mirá al cliente con tres preguntas: ¿subieron las ventas anotadas en las charlas?, ¿el dueño contesta rápido?, ¿aprueba a tiempo?",
    "Si está en riesgo (sin ventas en 2 semanas, no contesta o pagos atrasados), Budy le escribe antes del vencimiento con un cambio concreto, no con un descuento (plantilla P8).",
    "Si tiene resultados, proponé el paso que le falta (Seguimiento, Landing, Redes) sólo si resuelve su próximo problema.",
    "Con 3 meses de resultados, ofrecé el pago anual: 10 meses por 12.",
    "Anotá la revisión en el Historial de esta hoja, con la fecha.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ],
  "caso": [
    "Fijate que se cumplan las tres cosas: 2 meses completos con el servicio, una mejora medida contra el arranque y el cliente conforme.",
    "Claude arma la ficha del caso: antes, qué se hizo y después, con números del panel o de Meta y con fecha.",
    "Budy le pide el testimonio y el permiso escrito con la plantilla P9. Sin un «Sí, autorizo» por escrito, no se publica.",
    "Guardá la captura del permiso con la fecha en grupo-mym, docs/soluciones/clientes/.",
    "Con el permiso, se convierte en contenido (carrusel antes y después, reel) y en anuncio de Soluciones. Nunca datos de sus clientes ni montos de sus ventas.",
    "En esta hoja de ruta, tocá el estado de la tarea hasta que diga Hecho."
  ]
};
