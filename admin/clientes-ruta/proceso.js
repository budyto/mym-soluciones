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
      { id: 'diag', t: 'Diagnóstico', quien: 'Matías Nappe', como: 'Su problema está anotado en el tablero de Ventas.', servicio: 'todos' },
      { id: 'demo', t: 'Demo con su marca', quien: 'Claude', como: 'El link abre bien en el celular.', servicio: 'todos', link: 'demo' },
      { id: 'propuesta', t: 'Propuesta aceptada', quien: 'Claude arma, Budy manda', como: 'El dueño dijo que sí.', servicio: 'todos', link: 'pdf' },
    ]},
    { id: 'alta', n: 2, nombre: 'Alta y cobro', para: 'Que el cliente exista en nuestros sistemas y esté claro qué paga.', tareas: [
      { id: 'alta', t: 'Alta con plan y precio', quien: 'Cliente o Budy', como: 'Está en la lista de clientes con su plan y su precio.', servicio: 'todos' },
      { id: 'pago', t: 'Primer pago', quien: 'Budy', como: 'Pagó, o se sabe qué día vence y ya se le avisó.', servicio: 'todos' },
      { id: 'factura', t: 'Datos para la factura', quien: 'Budy', como: 'Están cargados su CUIT o DNI y su condición frente al IVA.', servicio: 'todos' },
      { id: 'panel', t: 'Su panel', quien: 'Claude', como: 'El cliente tiene el link y puede entrar.', servicio: 'todos', link: 'panel' },
    ]},
    { id: 'datos', n: 3, nombre: 'Datos y accesos', para: 'Tener todo lo del negocio antes de salir a contestar o publicar. Semana 1.', tareas: [
      { id: "ficha", t: 'Ficha de arranque', quien: "Cliente con Claude", como: 'No quedó ninguna pregunta vacía.', servicio: "todos", link: "cuestionario" },
      { id: 'precios', t: 'Lista de precios', quien: 'Cliente', como: 'Están todos los precios, con fecha y con IVA.', servicio: 'todos' },
      { id: 'portfolio', t: 'Acceso a su Facebook e Instagram', quien: 'Cliente, guiado', como: 'Los dos aparecen en el portfolio de Soluciones.', servicio: 'redes' },
      { id: 'botmyms', t: 'Botmyms con acceso total', quien: 'Claude', como: 'Dice «Full access» en la página, el Instagram y la cuenta publicitaria.', servicio: 'redes' },
      { id: 'fotos', t: 'Fotos y videos reales', quien: 'Cliente', como: 'Están en su carpeta de Drive, revisados.', servicio: 'redes' },
      { id: 'estandar', t: 'Estándar del cliente', quien: 'Claude', como: 'Está escrito qué va siempre y qué no va nunca.', servicio: 'redes', link: 'estandar' },
      { id: 'meta', t: 'Meta del mes', quien: 'Budy con el cliente', como: 'Está escrito cuántas ventas quiere y cuánto paga por cada una.', servicio: 'todos' },
    ]},
    { id: 'boti', n: 4, nombre: 'WhatsApp y Boti', para: 'Que ninguna consulta quede sin respuesta ni sin precio.', tareas: [
      { id: 'wa', t: 'WhatsApp conectado', quien: 'Cliente, guiado', como: 'El mensaje de prueba apareció en «Charlas».', servicio: 'todos' },
      { id: 'boti_armado', t: 'Boti armado y probado', quien: 'Claude', como: 'Pasó 6 de 6 pruebas.', servicio: 'boti' },
      { id: 'boti_ok', t: 'Boti aprobado y prendido', quien: 'Cliente', como: 'En «Clientes» dice «Andando».', servicio: 'boti' },
      { id: 'avisos', t: 'Avisos al dueño', quien: 'Claude', como: 'Al dueño le llegó el aviso de prueba.', servicio: 'boti' },
      { id: "sin_precio", t: 'El Boti da todos los precios', quien: "Claude", como: 'Pasó una semana sin que le faltara ninguno.', servicio: "boti" },
    ]},
    { id: 'web', n: 5, nombre: 'Web y Google', para: 'Que quien lo busca lo encuentre a él y no a otro.', tareas: [
      { id: 'web_pub', t: 'Web publicada', quien: 'Claude', como: 'El botón de WhatsApp abre la charla con el Boti.', servicio: 'web', link: 'demo' },
      { id: 'dominio', t: 'Dominio propio', quien: 'Budy con el cliente', como: 'La web abre con su dirección propia.', servicio: 'web', link: 'propia' },
      { id: 'maps', t: 'Perfil de Google', quien: 'Claude, Nappe verifica', como: 'Está verificado y con los datos correctos.', servicio: 'todos', link: 'maps' },
    ]},
    { id: 'redes', n: 6, nombre: 'Redes', para: 'Que el plan contratado salga publicado completo, con su identidad.', tareas: [
      { id: 'perfil', t: 'Perfil de Instagram y Facebook', quien: 'Claude', como: 'Nombre, bio, link, teléfono y horario están bien.', servicio: 'redes', link: 'instagram' },
      { id: 'destacadas', t: 'Historias destacadas', quien: 'Claude o Budy desde el celular', como: 'Hay una por tema, con fotos reales.', servicio: 'redes' },
      { id: 'identidad', t: 'Diseño propio', quien: 'Claude', como: 'Budy aprobó su molde.', servicio: 'redes' },
      { id: 'crm', t: 'Conectado al CRM de Redes', quien: 'Claude', como: 'Llegan los comentarios de Facebook e Instagram.', servicio: 'redes', link: 'crm' },
      { id: 'semana1', t: 'Primera semana programada', quien: 'Claude arma, Budy aprueba', como: 'Los 7 días están programados y aprobados.', servicio: 'redes' },
      { id: 'plan_mes', t: 'Contenido del mes completo', quien: 'Claude', como: 'Está publicado o programado todo lo que trae su plan.', servicio: 'redes' },
      { id: 'comenta', t: 'Respuesta a «Comentá PALABRA»', quien: 'Claude', como: 'La prueba contestó en público y por privado.', servicio: 'redes' },
    ]},
    { id: 'pauta', n: 7, nombre: 'Pautas', para: 'Que la plata en Meta traiga consultas a un costo que el cliente acepta.', tareas: [
      { id: 'cuenta_pub', t: 'Cuenta publicitaria lista', quien: 'Budy', como: 'Tiene forma de pago y tope del mes.', servicio: 'pauta' },
      { id: 'campana', t: 'Primera campaña', quien: 'Claude arma, Budy activa', como: 'Está activa y llegan consultas al WhatsApp.', servicio: 'pauta' },
      { id: 'apagado', t: 'Tope por consulta', quien: 'Budy', como: 'Está cargado en el Tablero de pautas.', servicio: 'pauta' },
      { id: 'tablero', t: 'Anuncios en el Tablero', quien: 'Claude', como: 'Se ve el gasto y las consultas de cada anuncio.', servicio: 'pauta' },
    ]},
    { id: 'ventas', n: 8, nombre: 'Ventas y reportes', para: 'Que el dueño vea con números lo que le deja el servicio.', tareas: [
      { id: 'ventas_boti', t: 'Ventas anotadas', quien: 'Boti y Claude', como: 'Las ventas del mes están en su panel.', servicio: 'todos' },
      { id: 'demora', t: 'Demora en dar el precio', quien: 'Claude', como: 'Está medida. La meta es menos de 15 minutos.', servicio: 'todos' },
      { id: 'rep_sem1', t: 'Reporte de la primera semana', quien: 'Budy', como: 'El cliente lo recibió.', servicio: 'todos' },
      { id: 'rep_lunes', t: 'Reporte de los lunes', quien: 'Budy', como: 'El cliente recibió el primero.', servicio: 'todos' },
      { id: 'rep_mes', t: 'Reporte del mes', quien: 'Budy', como: 'El cliente lo recibió.', servicio: 'todos' },
    ]},
    { id: 'crecer', n: 9, nombre: 'Crecer', cuenta: false, para: 'Después del 100 %: que se quede y que sea caso de éxito.', tareas: [
      { id: 'renov', t: 'Revisión del día 20', quien: 'Claude', como: 'Quedó anotada en el Historial.', servicio: 'todos' },
      { id: 'caso', t: 'Caso de éxito', quien: 'Budy', como: 'Está publicado, con su permiso.', servicio: 'todos' },
    ]},
  ],
};
// Lo que se puede adelantar sin llamar al cliente (Budy, 23/12): las tareas que hacemos nosotros solos y, si dependen de
// otra, cuál tiene que estar empezada antes.
window.PROCESO.solos = {
  demo: [], panel: ['alta'], botmyms: ['portfolio'], estandar: [], boti_armado: ['ficha', 'precios'], avisos: ['wa'],
  web_pub: ['demo'], perfil: ['portfolio'], destacadas: ['fotos'], identidad: [], crm: ['portfolio'], semana1: [], plan_mes: [],
  comenta: ['crm'], campana: ['cuenta_pub'], apagado: ['cuenta_pub'], tablero: ['cuenta_pub'],
  ventas_boti: ['wa'], demora: ['wa'], rep_sem1: ['wa'], rep_lunes: ['wa'], rep_mes: ['wa'],
};
