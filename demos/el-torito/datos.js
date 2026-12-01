// Configuración de la tienda de El Torito (1/12/2026), armada sobre la tienda de Niky.
// El panel (admin.html) guarda una copia editada en la base del Grupo MyM: demos/{DOC}, campo «config» (texto JSON).
// La tienda arranca con esto y, si la base tiene una versión guardada, usa esa.
// Carta y precios: los de la web anterior de El Torito. Los que allá decían «a consultar» (box de milanesas,
// milanesa de cheddar para dos y empanadas) y las bebidas llevan precios de ejemplo, para cambiar desde el panel.
window.TORITO = {
  DOC: 'dRTAoFGNdSchZvJG9kNL',
  PROYECTO: 'grupo-mym-73b8d',
  DEFAULT: {
    negocio: {
      nombre: 'El Torito',
      bajada: 'Rotisería con envíos: pizzas, hamburguesas, milanesas y empanadas',
      whatsapp: '5491156409691',
      direccion: 'Lomas del Mirador, La Matanza',
      centro: [-34.6614, -58.5297],
      demora: '30 a 45',
      demoraRetiro: '20 a 30',
      minimo: 0,
      costoEnvio: null, // null: el envío se confirma por WhatsApp según la zona
      zonas: ['La Tablada', 'Lomas del Mirador', 'San Justo'],
      pagos: ['Efectivo', 'Transferencia'],
      alias: 'alias.de.ejemplo',
      linkPago: '',
      seguimiento: false,
      retiro: true,
      envio: true,
      instagram: 'eltorito.1911'
    },
    // Turnos por día, en horario de Argentina. "24:00" es medianoche.
    horarios: {
      lun: [['11:00', '15:00'], ['20:00', '24:00']],
      mar: [['11:00', '15:00'], ['20:00', '24:00']],
      mie: [['11:00', '15:00'], ['20:00', '24:00']],
      jue: [['11:00', '15:00'], ['20:00', '24:00']],
      vie: [['11:00', '15:00'], ['20:00', '24:00']],
      sab: [['11:00', '15:00'], ['20:00', '24:00']],
      dom: [['11:00', '15:00'], ['20:00', '24:00']]
    },
    programar: { activo: true, dias: 3, cadaMin: 30 },
    // promo: null | { tipo: '2x1' } | { tipo: '3x2' } | { tipo: 'descuento', valor: 15 } | { tipo: 'oferta', valor: 6000 }
    // foto: la de la carta. disco: si está, el plato puede salir entre los recomendados de la portada. etiqueta: cartel (opcional).
    categorias: [
      { id: 'pizzas', nombre: 'Pizzas', productos: [
        { id: 'pz3muzza', nombre: 'Promo 3 grandes de muzza', desc: 'Tres pizzas grandes de muzzarella, para la familia o para juntarse con amigos.', precio: 25000, foto: 'img/pizza.webp', disco: 'si', etiqueta: 'Promo', disponible: true, promo: null },
        { id: 'pz3elec', nombre: 'Promo 3 pizzas a elección', desc: 'Una de muzza y dos a elección.', precio: 30000, foto: 'img/tres.webp', etiqueta: 'Promo', opciones: [{ id: 'gustos', titulo: 'Elegí las otras 2 pizzas', tipo: 'cantidad', total: 2, items: [{ nombre: 'Jamón', precio: 0 }, { nombre: 'Fugazza con muzza', precio: 0 }, { nombre: 'Tomate', precio: 0 }, { nombre: 'Huevo duro', precio: 0 }] }], disponible: true, promo: null }
      ]},
      { id: 'hamburguesas', nombre: 'Hamburguesas y combos', productos: [
        { id: 'hsimple', nombre: 'Hamburguesa simple con papas', desc: 'Cheddar, panceta, cebolla, barbacoa y salsa especial.', precio: 7000, foto: 'img/hamburguesa.webp', disco: 'si', disponible: true, promo: null },
        { id: 'hdoble', nombre: 'Hamburguesa doble con papas', desc: 'Doble medallón con cheddar, panceta, cebolla, barbacoa y salsa especial.', precio: 13000, foto: 'img/burger-doble-bacon.webp', disco: 'si', disponible: true, promo: null },
        { id: 'ctranqui', nombre: 'Combo Tranqui', desc: '2 simples con cheddar y papas.', precio: 12000, foto: 'img/burger-casa.webp', disponible: true, promo: null },
        { id: 'cpareja', nombre: 'Combo Pareja', desc: '2 simples con cheddar y panceta, y papas.', precio: 14000, foto: 'img/burger-crispy.webp', disponible: true, promo: null },
        { id: 'cmix', nombre: 'Combo Mix', desc: '1 simple con cheddar, 1 completa y papas.', precio: 15000, foto: 'img/burger-huevo.webp', disponible: true, promo: null },
        { id: 'cfamilia', nombre: 'Combo Familia', desc: '2 simples con cheddar, 2 completas y papas.', precio: 24000, foto: 'img/burger-triple.webp', disco: 'si', etiqueta: 'Promo', disponible: true, promo: null },
        { id: 'camigos', nombre: 'Combo Amigos', desc: '4 hamburguesas simples a elección y papas.', precio: 30000, foto: 'img/hamburguesa.webp', opciones: [{ id: 'hambur', titulo: 'Elegí las 4 hamburguesas', tipo: 'cantidad', total: 4, items: [{ nombre: 'Con cheddar', precio: 0 }, { nombre: 'Con cheddar y panceta', precio: 0 }, { nombre: 'Completa', precio: 0 }] }], disponible: true, promo: null }
      ]},
      { id: 'milanesas', nombre: 'Milanesas', productos: [
        { id: 'milind', nombre: 'Milanesa individual a gusto con papas', desc: 'Con papas fritas.', precio: 12000, foto: 'img/milanesa.webp', disco: 'si', opciones: [{ id: 'estilo', titulo: 'Cómo la querés', tipo: 'uno', obligatorio: true, items: [{ nombre: 'Simple', precio: 0 }, { nombre: 'Napolitana', precio: 0 }, { nombre: 'Con cheddar', precio: 0 }, { nombre: 'Fugazza con muzza', precio: 0 }] }], disponible: true, promo: null },
        { id: 'milbox', nombre: 'Box de 3 milanesas con papas', desc: 'Napolitana, cheddar y fugazza con muzza.', precio: 30000, foto: 'img/milanesa.webp', disponible: true, promo: null },
        { id: 'milched', nombre: 'Milanesa de cheddar para dos', desc: 'Con verdeo y papas fritas.', precio: 22000, foto: 'img/milanesa-cheddar.webp', disponible: true, promo: null }
      ]},
      { id: 'papas', nombre: 'Papas y para picar', productos: [
        { id: 'papas', nombre: 'Papas simples', desc: 'Con una salsa: Big Mac, cheddar o barbacoa.', precio: 5000, foto: 'img/papas-simples.webp', opciones: [{ id: 'salsa', titulo: 'Salsa', tipo: 'uno', obligatorio: true, items: [{ nombre: 'Big Mac', precio: 0 }, { nombre: 'Cheddar', precio: 0 }, { nombre: 'Barbacoa', precio: 0 }] }], disponible: true, promo: null },
        { id: 'papasched', nombre: 'Papas con cheddar, panceta y verdeo', desc: 'Bañadas en cheddar, con panceta crocante y verdeo.', precio: 7500, foto: 'img/papas-cheddar.webp', disco: 'si', disponible: true, promo: null },
        { id: 'nuggets', nombre: 'Nuggets con dos salsas', desc: 'Elegí las dos salsas.', precio: 7000, foto: 'img/nuggets.webp', opciones: [{ id: 'salsas', titulo: 'Salsas', tipo: 'cantidad', total: 2, items: [{ nombre: 'Big Mac', precio: 0 }, { nombre: 'Cheddar', precio: 0 }, { nombre: 'Barbacoa', precio: 0 }] }], disponible: true, promo: null }
      ]},
      { id: 'jueves', nombre: 'Los jueves', productos: [
        { id: 'hjueves', nombre: 'Hamburjueves', desc: 'Pan, medallón, lechuga, tomate, huevo frito, queso y papas redondas.', precio: 7000, foto: 'img/hamburjueves.webp', disco: 'si', etiqueta: 'Sólo los jueves', disponible: true, promo: null },
        { id: 'pancho', nombre: 'Pancho Torito', desc: 'Con cheddar, panceta crocante y verdeo.', precio: 4000, etiqueta: 'Sólo los jueves', disponible: true, promo: null }
      ]},
      { id: 'empanadas', nombre: 'Empanadas', productos: [
        { id: 'empdoc', nombre: 'Docena de empanadas', desc: 'Armala con los sabores del día.', precio: 14000, foto: 'img/empanadas.webp', opciones: [{ id: 'sabores', titulo: 'Sabores', tipo: 'cantidad', total: 12, items: [{ nombre: 'Carne', precio: 0 }, { nombre: 'Pollo', precio: 0 }, { nombre: 'Jamón y queso', precio: 0 }, { nombre: 'Humita', precio: 0 }] }], disponible: true, promo: null }
      ]},
      { id: 'bebidas', nombre: 'Bebidas', productos: [
        { id: 'coca', nombre: 'Coca-Cola 500 ml', desc: 'Bien fría.', precio: 2500, foto: 'img/coca.webp', disponible: true, promo: null },
        { id: 'sprite', nombre: 'Sprite 500 ml', desc: 'Bien fría.', precio: 2500, foto: 'img/sprite.webp', disponible: true, promo: null },
        { id: 'spritezero', nombre: 'Sprite sin azúcar 500 ml', desc: 'Bien fría.', precio: 2500, foto: 'img/sprite-zero.webp', disponible: true, promo: null },
        { id: 'fanta', nombre: 'Fanta 500 ml', desc: 'Bien fría.', precio: 2500, foto: 'img/fanta.webp', disponible: true, promo: null },
        { id: 'agua', nombre: 'Agua sin gas 500 ml', desc: 'Bien fría.', precio: 2000, foto: 'img/agua.webp', disponible: true, promo: null },
        { id: 'aguagas', nombre: 'Agua con gas 500 ml', desc: 'Bien fría.', precio: 2000, foto: 'img/agua-gas.webp', disponible: true, promo: null },
        { id: 'cerveza', nombre: 'Cerveza 1 L', desc: 'Bien fría.', precio: 4500, foto: 'img/cerveza.webp', opciones: [{ id: 'tipo', titulo: 'Tipo', tipo: 'uno', obligatorio: true, items: [{ nombre: 'Rubia', precio: 0 }, { nombre: 'Negra', precio: 0 }] }], disponible: true, promo: null }
      ]}
    ]
  }
};
