// Paso a paso de cada tarea de la hoja de ruta (Budy, 22 y 23/12/2026: «más sencilla, con su paso a paso en cada
// punto»). Mismos ids que proceso.js. Reglas para escribirlos: una acción por paso, corta, que la entienda alguien que
// entra hoy al equipo; el último paso es comprobar que quedó. Lo que no se puede olvidar va en OJO, uno por tarea.
// Un {nombre} al final de un paso pone ahí mismo el mensaje listo de MENSAJES, para copiar o abrir en WhatsApp.
// El detalle largo está en grupo-mym: docs/soluciones/Hoja-de-ruta-del-cliente.md.
window.PASOS = {
  // 1 · Venta
  diag: [
    'Abrí mymsoluciones.online/admin → «Tablero de ventas» y buscá el negocio.',
    'Preguntale cómo vende hoy, cómo le gustaría vender y qué lo frena. La llamada la hace Matías Nappe.',
    'Anotá en el tablero el problema con sus palabras y el plan que le sirve.',
  ],
  demo: [
    'Pedile a Claude la demo: una web con su marca, o el Boti contestando con sus productos.',
    'Abrila en el celular y revisá nombre, rubro, zona y WhatsApp.',
    'Cargala en mymsoluciones.online/admin → «Demos web» → «+ Demo».',
  ],
  propuesta: [
    'Pedile a Claude el PDF: el problema del dueño, la solución, qué incluye y el precio final con IVA.',
    'Budy la revisa y la manda por WhatsApp. {propuesta}',
    'Si no contesta, escribile a los 2, 5 y 10 días, cada vez con algo nuevo. {sigo1} {sigo2} {sigo3}',
    'Cuando dice que sí, anotalo en el Historial con la fecha.',
  ],

  // 2 · Alta y cobro
  alta: [
    'Mandale al cliente mymsoluciones.online/alta. Si la hacés vos: admin → «Clientes» → «+ Cliente nuevo».',
    'Tildá lo que contrató y poné el precio acordado, final con IVA.',
    'Fijate que aparezca en la lista de «Clientes» con su plan y su precio.',
  ],
  pago: [
    'Abrí su ficha en mymsoluciones.online/admin → «Clientes».',
    'Mirá qué día vence el primer pago. Con prueba gratis, está en «Días de prueba».',
    'En «Facturación» elegí el monto y «Pedir transferencia al alias».',
    'Budy le avisa la fecha al cliente antes de que venza. {pago}',
  ],
  factura: [
    'Abrí su ficha en el admin: si le faltan los datos para la factura, lo avisa.',
    'Pedile al cliente que los cargue en su panel: condición frente al IVA, CUIT o DNI y razón social. {factura}',
    'Revisá en admin → «Facturación» que la factura salga con el primer pago.',
  ],
  panel: [
    'Abrí su ficha en admin → «Clientes» y tocá «Link para su panel».',
    'Copialo y mandáselo al cliente.',
    'Entrá vos y fijate que se vean sus secciones: Charlas, Ventas, Avisos.',
  ],

  // 3 · Datos y accesos
  ficha: [
    'Abrí admin → «Cuestionarios del Boti», buscá al cliente y tocá «Mandar cuestionario».',
    'Pasale el link por WhatsApp, o llenalo con el dueño por teléfono («Lo llenamos juntos»). {ficha}',
    'Revisá que no falte nada: horarios, zona, formas de pago, envíos y a quién se le pasa una charla.',
    'Tocá «Pasar a la ficha del Boti».',
  ],
  precios: [
    'Pedile al dueño la lista de lo que vende, con el precio final con IVA. {precios}',
    'Cargala en su panel → «Lo que dice tu bot» → «Tus precios»: uno por renglón, con «$» y la fecha.',
    'Tocá «Guardar y probar mi bot» y fijate que pase las pruebas.',
  ],
  portfolio: [
    'Fijate que su Instagram sea profesional y esté unido a su página de Facebook.',
    'Pedile a Budy que mande el pedido de acceso desde el portfolio MYM Soluciones.',
    'Avisale al dueño que le llega y que toque Aceptar, con acceso total. {acceso}',
    'Revisá en business.facebook.com que aparezcan su página y su Instagram.',
  ],
  botmyms: [
    'Entrá a business.facebook.com con el perfil de Budy → portfolio MYM Soluciones.',
    'Andá a Configuración → Usuarios → System users → Botmyms.',
    'Dale «Full access» a la página, el Instagram y la cuenta publicitaria del cliente.',
    'Volvé a abrir Botmyms y revisá que haya quedado: Instagram a veces no se guarda.',
  ],
  fotos: [
    'Abrí admin → «Cuestionarios del Boti» → el cliente → «Armar la carpeta ahora».',
    'Mandale el link para que suba fotos y videos reales del local, los productos y los trabajos. {fotos}',
    'Mirá cada foto ampliada y tapá alias, CBU, patentes y teléfonos ajenos.',
  ],
  estandar: [
    'Pedile a Claude que cree el estándar del cliente en grupo-mym.',
    'Tiene que decir qué lleva siempre, qué no lleva nunca y quién es su competencia.',
    'Cada corrección de Budy o del cliente se suma ahí el mismo día.',
  ],
  meta: [
    'Preguntale al cliente cuántas ventas más quiere por mes.',
    'Preguntale cuánto acepta pagar por cada venta.',
    'Multiplicá los dos números: eso es lo que hay que invertir en el mes.',
    'Anotalo en el Historial.',
  ],

  // 4 · WhatsApp y Boti
  wa: [
    'Combiná un momento con el dueño: necesita su celular y WhatsApp Business actualizado.',
    'Abrí admin → «Clientes» → su ficha → «Abrir su alta» y tocá «Conectar WhatsApp».',
    'En la ventana de Meta elegí el Facebook del cliente, no el nuestro.',
    'Poné su número con el 9 adelante, sin 0 ni 15. El dueño confirma en su celular.',
    'Escribile «Hola» desde otro teléfono: tiene que aparecer en su panel, en «Charlas».',
  ],
  boti_armado: [
    'Fijate que estén hechas la ficha de arranque y la lista de precios.',
    'Abrí admin → «Cuestionarios del Boti» → el cliente → «Armar el bot ahora con esta ficha».',
    'Si una prueba sale mal, corregí ese dato y armalo de nuevo.',
    'Hacele 10 preguntas como cliente en «Probalo»: precio, horario, envío, pago.',
  ],
  boti_ok: [
    'Pedile al dueño que lo pruebe desde su celular, en «Probalo vos». {probar}',
    'Corregí lo que no le guste.',
    'El dueño toca «Me gusta: aprobar mi bot».',
    'Budy lo prende en admin → «Clientes» → su ficha → «Prender el bot».',
  ],
  avisos: [
    'Abrí el panel del cliente → «Avisos».',
    'Cargá el mail y el celular personal del dueño, y tocá «Guardar».',
    'Escribile al Boti «quiero hablar con una persona» y fijate que al dueño le llegue el aviso.',
  ],
  sin_precio: [
    'Durante una semana, leé las charlas en su panel y anotá qué precio no supo dar el Boti.',
    'Pedile al dueño todo lo que falta en un solo mensaje. Una vez por semana, nunca de a uno. {faltan}',
    'Cargá esos precios en «Lo que dice tu bot» → «Tus precios».',
    'Repetilo hasta que pase una semana entera sin que falte ninguno.',
  ],

  // 5 · Web y Google
  web_pub: [
    'Pedile a Claude la web, a partir de la demo aprobada.',
    'Revisá que los precios sean los mismos que da el Boti.',
    'Budy la aprueba y se publica.',
    'Abrila en el celular y tocá el botón de WhatsApp: tiene que abrir la charla con el Boti.',
  ],
  dominio: [
    'Budy acuerda con el cliente el nombre (por ejemplo, negocio.com.ar) y quién lo paga.',
    'Se registra a nombre del cliente.',
    'Pedile a Claude que lo conecte a la web.',
    'Abrilo en el celular: tiene que mostrar la web, con el candado.',
    'Cambiá el link en Google, Instagram y Facebook.',
  ],
  maps: [
    'Buscá el negocio en Google Maps y fijate si ya tiene perfil.',
    'Pedile al dueño que nos agregue como administradores. Budy te dice con qué cuenta. {maps}',
    'Corregí nombre, rubro, horario, teléfono del Boti y web.',
    'Si no está verificado, verificalo con el dueño: el código le llega a él.',
  ],

  // 6 · Redes
  perfil: [
    'Poné el nombre con el rubro y la zona (por ejemplo, «Cerrajería · Caseros»).',
    'Escribí la bio: qué hace, para quién y dónde.',
    'Poné el link al WhatsApp del Boti o a su web, y revisá teléfono y horario.',
    'Pedile el OK a Budy antes de guardar.',
  ],
  destacadas: [
    'En Instagram, prendé Configuración → Archivo → «Guardar la historia en el archivo».',
    'Dejá abierta la cuenta del cliente en el Chrome de la PC. La contraseña la pone Budy.',
    'Pedile a Claude que arme una destacada por tema, con fotos y videos reales.',
    'Budy pone las tapas desde el celular: Editar destacada → Editar portada.',
    'Desde ahí, cada historia nueva va el mismo día a su destacada.',
  ],
  identidad: [
    'Juntá su logo, su cartel y fotos de su local.',
    'Pedile a Claude un molde propio: colores, letras y diseño.',
    'Comparalo con el de los otros clientes. Si se parece, se cambia.',
    'Budy lo aprueba.',
  ],
  crm: [
    'Pedile a Claude que cree su espacio en crm.creditosmym.com.',
    'Escribí el nombre del espacio en admin → «Clientes» → su ficha → «Espacio del CRM».',
    'Fijate que Facebook e Instagram figuren conectados y que lleguen los comentarios.',
  ],
  semana1: [
    'Mirá en el CRM lo que ya se publicó, para no repetir ideas.',
    'Pedile a Claude la semana: una publicación y de 1 a 3 historias por día.',
    'Budy la aprueba.',
    'Se programa en crm.creditosmym.com: publicaciones a las 13 h, historias a las 10:30 h.',
  ],
  plan_mes: [
    'Mirá qué trae su plan. Por mes: Esencial 4 reels, 4 carruseles y 20 historias; Profesional 8, 10 y 30; Premium 12, 14 y 40, también en TikTok.',
    'Contá en el CRM lo publicado y lo programado.',
    'Sumá lo que falte en las semanas que quedan.',
  ],
  comenta: [
    'Elegí una palabra para el reel (por ejemplo, PRESUPUESTO).',
    'Pedile a Claude que cargue la respuesta en el CRM: una en público y otra por privado.',
    'Comentá la palabra desde otra cuenta y fijate que lleguen las dos.',
    'Borrá el comentario de prueba.',
  ],

  // 7 · Pautas
  cuenta_pub: [
    'Fijate en business.facebook.com, portfolio MYM Soluciones, que esté su cuenta publicitaria.',
    'El cliente carga su tarjeta o su saldo.',
    'Budy pone el tope de gasto del mes.',
  ],
  campana: [
    'Fijate que el precio o la promo del anuncio esté cargado en el Boti.',
    'Claude arma la campaña a WhatsApp: cada anuncio con un mensaje que nombra su producto.',
    'Respetá la zona que pidió el cliente.',
    'Budy la revisa y la activa.',
  ],
  apagado: [
    'Mirá cuánto acepta pagar el cliente por venta (tarea «Meta del mes»).',
    'Fijate en las charlas cada cuántas consultas sale una venta.',
    'Dividí el primer número por el segundo: ese es el tope por consulta. Sin datos, usá $ 8.000.',
    'Budy lo aprueba y se carga en admin → «Tablero de pautas».',
  ],
  tablero: [
    'Abrí mymsoluciones.online/admin → «Tablero de pautas».',
    'Si el cliente no aparece, tocá «Conectar la cuenta publicitaria de otro cliente».',
    'Tocá «Actualizar Meta» y fijate que se vea el gasto de cada anuncio.',
  ],

  // 8 · Ventas y reportes
  ventas_boti: [
    'Abrí el panel del cliente → «Ventas»: están las que anotó el Boti.',
    'Leé la charla de las dudosas y corregilas ahí mismo.',
    'En las que no compraron, anotá por qué.',
  ],
  demora: [
    'Abrí admin → «Reportes de clientes» y mirá la demora en dar el precio.',
    'Si pasa los 15 minutos, cargá los precios que le faltan al Boti.',
    'Anotá el número y la fecha en el Historial.',
  ],
  rep_sem1: [
    'Sale solo a los 7 días de prendido el Boti. Te llega un mail «Reporte listo».',
    'Abrí el link y revisá que los números tengan sentido.',
    'Budy lo manda desde admin → «Reportes de clientes» → «Mandar por WhatsApp».',
  ],
  rep_lunes: [
    'Sale solo cada lunes a las 9. Te llega un mail «Reporte listo».',
    'Leé la parte «Lo que hay que mejorar».',
    'Budy lo manda desde admin → «Reportes de clientes» → «Mandar por WhatsApp».',
  ],
  rep_mes: [
    'Sale solo el día 1 a las 9. Te llega un mail «Reporte listo».',
    'Sumá al mensaje qué se va a hacer el mes que viene y con cuánta inversión.',
    'Budy lo manda desde admin → «Reportes de clientes» → «Mandar por WhatsApp».',
  ],

  // 9 · Crecer
  renov: [
    'El día 20 mirá si subieron las ventas y si el dueño contesta y aprueba a tiempo.',
    'Si algo anda mal, Budy le escribe con un cambio concreto. {riesgo}',
    'Si anda bien, ofrecele el paso que le falta. Con 3 meses de resultados, el pago anual.',
    'Anotá la revisión en el Historial.',
  ],
  caso: [
    'Fijate que lleve 2 meses, tenga una mejora medida y esté conforme.',
    'Claude arma el antes y el después, con números y fechas.',
    'Budy le pide el permiso por escrito. {permiso}',
    'Con el «Sí, autorizo», se publica.',
  ],
};

// Lo que no se puede olvidar en cada tarea (una sola cosa, corta).
window.OJO = {
  factura: 'El CUIT y la razón social no se escriben acá: van en el admin.',
  precios: 'El Boti sólo da los precios que están en esa lista.',
  portfolio: 'Nunca se le pide la contraseña. Si Meta la pide, la escribe él.',
  botmyms: 'Si los permisos salen en gris, el cliente compartió a medias: pedile acceso total.',
  fotos: 'Nada de fotos bajadas de internet.',
  wa: 'Si llega un código por SMS a un número que ya usa WhatsApp Business, no lo escribas: pará y avisale a Budy.',
  dominio: 'Nunca se registra a nombre de MyM.',
  maps: 'Nunca se le pide la contraseña de Google.',
  destacadas: 'Con el archivo apagado, las historias se pierden a las 24 h.',
  semana1: 'Nada a las 21 h y ninguna foto repetida.',
  comenta: 'El premio sale de lo que el negocio ya ofrece. Nada inventado.',
  cuenta_pub: 'Nosotros nunca cargamos datos de tarjetas.',
  campana: 'Activar, pausar o cambiar plata en Meta es siempre con el OK de Budy.',
  tablero: 'Cada anuncio se juzga a los 4 o 5 días, no antes.',
  ventas_boti: 'Nunca se le pregunta al cliente si vendió.',
  caso: 'Sin permiso por escrito no se publica.',
};

// Mensajes listos para mandarle al cliente. Salen de las plantillas de la hoja de ruta de grupo-mym (P3 a P9) y de lo
// que se pide en cada tarea. Sin emojis. {nombre} se completa solo; lo que va entre [corchetes] lo completa quien manda.
window.MENSAJES = {
  propuesta: ['Mensaje para mandar la propuesta', '{nombre}, te paso la propuesta que armamos con lo que hablamos. Vos nos dijiste que [su problema, con sus palabras]. La solución es [plan], por $ [instalación] de instalación y $ [abono] por mes, precios finales con IVA. Queda funcionando entre 5 y 10 días hábiles desde que nos pasás los accesos. Cualquier duda, la vemos.'],
  sigo1: ['Mensaje de los 2 días', '{nombre}, te muestro cómo contestaría el Boti una consulta típica de tu negocio: [captura de la demo].'],
  sigo2: ['Mensaje de los 5 días', '{nombre}, te dejo un dato que vimos en comercios de tu rubro: [dato real y medido]. Si te sirve, lo vemos.'],
  sigo3: ['Mensaje de los 10 días', '{nombre}, no te escribo más por este tema para no molestarte. Si más adelante lo querés retomar, la propuesta sigue en pie.'],
  pago: ['Mensaje para avisar el primer pago', '{nombre}, te aviso con tiempo que el primer pago vence el [fecha]. Son $ [monto], precio final con IVA. Podés pagarlo por transferencia al alias [alias]. Cualquier duda, me decís.'],
  factura: ['Mensaje para pedir los datos de la factura', '{nombre}, para hacerte la factura necesitamos tres datos: tu condición frente al IVA, tu CUIT o DNI y la razón social como figura en ARCA. Los podés cargar vos en tu panel: mymsoluciones.online/panel'],
  ficha: ['Mensaje para mandar el cuestionario', '{nombre}, para que el Boti conteste bien a tus clientes necesitamos algunos datos del negocio: horarios, zona, formas de pago y envíos. Los completás en este link: [link del cuestionario]. Si preferís, lo llenamos juntos por teléfono. ¿Qué te queda mejor?'],
  precios: ['Mensaje para pedir los precios', '{nombre}, ¿nos pasás la lista de lo que vendés con el precio final, con IVA incluido? Puede ser una foto, un audio o un Excel. Si algo se cotiza a medida, decinos qué datos necesitás para dar el precio. Con eso, el Boti lo contesta al instante.'],
  acceso: ['Mensaje para pedir el acceso a sus redes', '{nombre}, te va a llegar un aviso de Facebook que dice «MYM Soluciones solicitó acceso a tu página». Tocá Aceptar y elegí acceso total, así podemos publicar y contestar por vos. No necesitamos ninguna contraseña. Si no te aparece, avisame y lo vemos juntos.'],
  fotos: ['Mensaje para pedir fotos y videos', '{nombre}, necesitamos fotos y videos reales del negocio: el local, los productos y los trabajos. Subilos en este link: [link de la carpeta]. Sirven tal como salen del celular; nosotros los editamos.'],
  probar: ['Mensaje para que pruebe el Boti', '{nombre}, tu Boti ya está listo para que lo pruebes. Entrá a mymsoluciones.online/panel, tocá «Probalo vos» y escribile como si fueras un cliente. Si algo no te gusta, decímelo y lo corregimos. Si está bien, tocá «Me gusta: aprobar mi bot».'],
  faltan: ['Mensaje para pedir los precios que faltan', '{nombre}, esta semana entraron [cantidad] consultas que el Boti no pudo cotizar porque no tenemos el precio de: [lista]. Si nos pasás un precio o un rango para cada uno, el Boti los contesta al instante y no se pierde ninguna.'],
  maps: ['Mensaje para pedir el acceso a Google', '{nombre}, para corregir tus datos en Google Maps necesitamos que nos agregues como administradores. Desde tu perfil de negocio en Google: Configuración, Personas y acceso, Agregar, y poné este mail: [cuenta de MyM]. No necesitamos tu contraseña.'],
  riesgo: ['Mensaje para proponer un cambio', '{nombre}, revisando el mes vimos que [problema concreto]. Te proponemos [cambio concreto] para el mes que viene. ¿Lo vemos 10 minutos esta semana?'],
  permiso: ['Mensaje para pedir el permiso', '{nombre}, en estos [cantidad] meses [resultado medido, con fecha]. Nos gustaría contarlo como caso en nuestras redes y en la web. Mostraríamos el nombre del negocio, [qué se mostraría] y, si querés, unas palabras tuyas sobre cómo te fue. No mostramos datos de tus clientes ni montos de tus ventas. ¿Nos das el permiso por escrito respondiendo «Sí, autorizo» a este mensaje? Si preferís que no, no pasa nada.'],
};
