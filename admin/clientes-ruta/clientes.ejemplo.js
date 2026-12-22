// Cliente inventado, para que la página ande sin los datos reales (que no se suben al repo).
// Si existe clientes.local.js, se usa ese y este no se muestra.
window.CLIENTES_EJEMPLO = [
  {
    id: 'ejemplo', nombre: 'Comercio de ejemplo', rubro: 'Rubro de ejemplo', zona: 'Zona', alta: '01/12/2026',
    situacion: 'activo', dueno: 'Nombre del dueño', vendedor: 'Budy', servicios: ['boti', 'redes'],
    plan: 'Bot de WhatsApp + Redes Esencial', precio: { monto: 279900, iva: 'incluido', nota: 'Dato inventado.' },
    pautaCliente: '', contacto: [['WhatsApp', '[dato de ejemplo]']], redes: [['Instagram', '@ejemplo']],
    accesos: [['Panel', 'Creado en la plataforma']], instalado: ['Boti'],
    estado: { diag: ['h', '01/12', ''], demo: ['h', '01/12', ''], propuesta: ['h', '01/12', ''], alta: ['h', '01/12', ''], wa: ['c', '', 'Ejemplo de tarea en curso.'] },
    historial: [['2026-12-01', 'Alta', 'Ejemplo de entrada del historial.']], alertas: [],
  },
];
