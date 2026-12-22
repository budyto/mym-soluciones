// Hoja de ruta común de los clientes de MyM Soluciones (pedido de Budy, 22/12/2026).
// Es la misma lista para todos: sale de docs/soluciones/Hoja-de-ruta-del-cliente.md de grupo-mym (12 etapas,
// aprobada por Budy el 12/12) y de lo que se repitió con Puán, Hierros, Decomar, Laino y Gallardo.
// Cada tarea dice a qué servicio pertenece: si el cliente no lo contrató, la tarea queda «no aplica» sola.
//   servicio: 'todos' | 'boti' | 'web' | 'redes' | 'pauta'
// Los tramos 1 a 8 suman al «100 % funcional». El tramo 9 (crecer) se mira después, no suma.
window.PROCESO = {
  version: '22/12/2026',
  tramos: [
    { id: 'venta', n: 1, nombre: 'Venta', para: 'Que el dueño entienda qué le falla y diga que sí.', tareas: [
      { id: 'diag', t: 'Diagnóstico hecho', quien: 'Matías Nappe', como: 'Quedó anotado en el tablero de Ventas con su problema, con sus palabras.', servicio: 'todos' },
      { id: 'demo', t: 'Demo con su marca', quien: 'Claude', como: 'Web de muestra en demos/<negocio>/ o el Boti contestando con sus productos.', servicio: 'todos', link: 'demo' },
      { id: 'propuesta', t: 'Propuesta enviada y aceptada', quien: 'Claude arma, Budy manda', como: 'PDF en propuestas/ con precio final con IVA y qué incluye.', servicio: 'todos', link: 'pdf' },
    ]},
    { id: 'alta', n: 2, nombre: 'Alta y cobro', para: 'Que el cliente exista en nuestros sistemas y esté claro qué paga.', tareas: [
      { id: 'alta', t: 'Alta hecha con plan y precio', quien: 'Cliente o Budy', como: 'mymsoluciones.online/alta o el admin: servicios y precio mensual cargados.', servicio: 'todos' },
      { id: 'pago', t: 'Primer pago o prueba con fecha de vencimiento', quien: 'Budy', como: 'Se sabe qué día vence el primer pago y se le avisa antes.', servicio: 'todos' },
      { id: 'factura', t: 'Factura A o B según su condición', quien: 'Budy', como: 'CUIT y condición frente al IVA anotados.', servicio: 'todos' },
      { id: 'panel', t: 'Su panel en la plataforma', quien: 'Claude', como: 'Cliente creado en plataforma-bots; ve sus charlas y su contenido.', servicio: 'todos', link: 'panel' },
    ]},
    { id: 'datos', n: 3, nombre: 'Datos y accesos', para: 'Tener todo lo del negocio antes de salir a contestar o publicar. Semana 1.', tareas: [
      { id: "ficha", t: "Ficha de arranque completa", quien: "Cliente con Claude", como: "Es el cuestionario del Boti más 3 datos nuestros. Sin ella el Boti contesta «te paso con el dueño», la consulta espera y la pauta se pierde. Lleva: horarios reales, zona, formas de pago, envíos, qué pasa a una persona, frase del negocio, qué no quiere el dueño y la meta del mes. Se completa desde el link de su cuestionario (admin, Cuestionarios: de ahí sale su link).", servicio: "todos", link: "cuestionario" },
      { id: 'precios', t: 'Lista de precios con fecha, finales con IVA', quien: 'Cliente', como: 'Cada precio con la fecha en que lo confirmó el dueño.', servicio: 'todos' },
      { id: 'portfolio', t: 'Página e Instagram compartidos con el portfolio de Soluciones', quien: 'Cliente, guiado', como: 'Aceptó el pedido de acceso. Nunca se piden contraseñas.', servicio: 'redes' },
      { id: 'botmyms', t: 'Botmyms con acceso total', quien: 'Claude', como: 'Full access en la página, el Instagram y la cuenta publicitaria (regla del 14/12).', servicio: 'redes' },
      { id: 'fotos', t: 'Carpeta de fotos y videos reales', quien: 'Cliente', como: 'En Drive. Se revisan los fondos: alias, CBU, patentes, teléfonos ajenos.', servicio: 'redes' },
      { id: 'estandar', t: 'Estándar del cliente escrito', quien: 'Claude', como: 'grupo-mym/docs/clientes/<cliente>/estandar.md con lo que siempre y nunca lleva.', servicio: 'redes', link: 'estandar' },
      { id: 'meta', t: 'Meta del mes escrita', quien: 'Budy con el cliente', como: 'Ventas más que quiere × cuánto acepta pagar por venta.', servicio: 'todos' },
    ]},
    { id: 'boti', n: 4, nombre: 'WhatsApp y Boti', para: 'Que ninguna consulta quede sin respuesta ni sin precio.', tareas: [
      { id: 'wa', t: 'WhatsApp conectado a la plataforma', quien: 'Cliente, guiado', como: 'Por coexistencia o chip nuevo. Sin WhatsApp no hay leads medidos.', servicio: 'todos' },
      { id: 'boti_armado', t: 'Boti armado y 6 de 6 pruebas', quien: 'Claude', como: 'Ficha cargada y las pruebas del armado en verde.', servicio: 'boti' },
      { id: 'boti_ok', t: 'El dueño aprobó el Boti', quien: 'Cliente', como: 'Lo probó desde su celular y tocó «aprobar».', servicio: 'boti' },
      { id: 'avisos', t: 'Avisos al dueño prendidos', quien: 'Claude', como: 'Aviso a los 15 min, 1 h y 3 h si no contestó una charla que le pasó el Boti.', servicio: 'boti' },
      { id: "sin_precio", t: "El Boti da los precios solo, sin esperar al dueño", quien: "Claude", como: "Una semana entera en la que todo el que preguntó un precio lo recibió del Boti al momento. Si al Boti le faltaba un precio, se le pidió al dueño una sola vez, todo junto, y se cargó.", servicio: "boti" },
    ]},
    { id: 'web', n: 5, nombre: 'Web y Google', para: 'Que quien lo busca lo encuentre a él y no a otro.', tareas: [
      { id: 'web_pub', t: 'Web o landing publicada con su WhatsApp', quien: 'Claude', como: 'Publicada y con el número del Boti.', servicio: 'web', link: 'demo' },
      { id: 'dominio', t: 'Dominio propio', quien: 'Budy con el cliente', como: 'A nombre del cliente. Mientras tanto, mymsoluciones.online/demos/<negocio>/.', servicio: 'web', link: 'propia' },
      { id: 'maps', t: 'Perfil de Google verificado y correcto', quien: 'Claude, Nappe verifica', como: 'Nombre, rubro, horario real, teléfono del Boti y web que funciona.', servicio: 'todos', link: 'maps' },
    ]},
    { id: 'redes', n: 6, nombre: 'Redes', para: 'Que el plan contratado salga publicado completo, con su identidad.', tareas: [
      { id: 'perfil', t: 'Perfil ordenado', quien: 'Claude', como: 'Nombre con rubro y zona, bio, link a WhatsApp, teléfono y horario correctos.', servicio: 'redes', link: 'instagram' },
      { id: 'destacadas', t: 'Destacadas con fotos reales y archivo prendido', quien: 'Claude o Budy desde el celular', como: '«Guardar la historia en el archivo» prendido antes de publicar.', servicio: 'redes' },
      { id: 'identidad', t: 'Identidad propia', quien: 'Claude', como: 'Molde, letras y colores del cliente. Nunca el de otro.', servicio: 'redes' },
      { id: 'crm', t: 'Conectado al CRM de Redes', quien: 'Claude', como: 'Su espacio en crm.creditosmym.com con Facebook e Instagram llegando.', servicio: 'redes', link: 'crm' },
      { id: 'semana1', t: 'Primera semana aprobada y programada', quien: 'Claude arma, Budy aprueba', como: 'Feed todos los días, de 1 a 3 historias por día, nada a las 21 h.', servicio: 'redes' },
      { id: 'plan_mes', t: 'El plan del mes cubierto', quien: 'Claude', como: 'Reels, carruseles e historias que trae el plan, publicados o programados.', servicio: 'redes' },
      { id: 'comenta', t: '«Comentá PALABRA» activo', quien: 'Claude', como: 'Respuesta automática en público y por privado con la palabra del reel.', servicio: 'redes' },
    ]},
    { id: 'pauta', n: 7, nombre: 'Pautas', para: 'Que la plata en Meta traiga consultas a un costo que el cliente acepta.', tareas: [
      { id: 'cuenta_pub', t: 'Cuenta publicitaria con forma de pago', quien: 'Budy', como: 'En el portfolio de Soluciones, con tarjeta o saldo cargado y tope mensual.', servicio: 'pauta' },
      { id: 'campana', t: 'Primera campaña a WhatsApp', quien: 'Claude arma, Budy activa', como: 'Cada anuncio con su mensaje de entrada que nombra el producto.', servicio: 'pauta' },
      { id: 'apagado', t: 'Tope por consulta para apagar un anuncio', quien: 'Budy', como: 'Está escrito cuánto se acepta pagar por cada consulta que trae un anuncio (por ejemplo, $ 8.000). Si un anuncio gasta eso sin traer consultas, o cada consulta sale más cara, se apaga.', servicio: 'pauta' },
      { id: 'tablero', t: 'Sus anuncios en el Tablero de pautas', quien: 'Claude', como: 'Su cuenta publicitaria aparece en el admin, en Pautas: por cada anuncio se ve cuánto gastó, cuántas consultas trajo y cuántas ventas anotó el Boti. Así se sabe qué anuncio funciona.', servicio: 'pauta' },
    ]},
    { id: 'ventas', n: 8, nombre: 'Ventas y reportes', para: 'Que el dueño vea con números lo que le deja el servicio.', tareas: [
      { id: 'ventas_boti', t: 'Ventas anotadas desde las charlas', quien: 'Boti y Claude', como: 'Sección Ventas del panel. Nunca se le pregunta al cliente si vendió.', servicio: 'todos' },
      { id: 'demora', t: 'Cuánto tarda en llegar el precio', quien: 'Claude', como: 'Se midió cuánto espera un cliente desde que pregunta un precio hasta que lo recibe (del Boti o del dueño). La meta es menos de 15 minutos: si tarda más, la consulta se enfría y no compra.', servicio: 'todos' },
      { id: 'rep_sem1', t: 'Reporte de la primera semana', quien: 'Sale solo, Budy manda', como: 'A los 7 días de prendido el Boti la plataforma genera el reporte online: consultas, precios, demora y ventas. Budy le manda el link al cliente.', servicio: 'todos' },
      { id: 'rep_lunes', t: 'Reporte de los lunes', quien: 'Sale solo, Budy manda', como: 'Cada lunes sale solo el reporte de la semana anterior, con su link online y cinco líneas para WhatsApp.', servicio: 'todos' },
      { id: 'rep_mes', t: 'Reporte mensual', quien: 'Sale solo, Budy manda', como: 'El día 1 sale solo el reporte del mes anterior, con el paso del camino consulta → precio → venta que más falla.', servicio: 'todos' },
    ]},
    { id: 'crecer', n: 9, nombre: 'Crecer', cuenta: false, para: 'Después del 100 %: que se quede y que sea caso de éxito.', tareas: [
      { id: 'renov', t: 'Revisión antes de que renueve (día 20 de cada mes)', quien: 'Claude', como: 'Antes de que se le cobre el mes siguiente se revisa si subieron sus ventas, si el Boti contesta rápido y si el dueño aprueba a tiempo. Si algo anda mal, se arregla antes de que piense en darse de baja.', servicio: 'todos' },
      { id: 'caso', t: 'Caso de éxito para mostrar a otros clientes', quien: 'Budy', como: 'Con 2 meses de servicio y una mejora medida, el dueño autorizó por escrito («Sí, autorizo») que contemos su caso en nuestras redes y propuestas.', servicio: 'todos' },
    ]},
  ],
};
