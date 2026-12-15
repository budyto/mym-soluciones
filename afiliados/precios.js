/* Precios y comisiones de la sección de afiliados (30/11/2026).
   Un solo lugar: las páginas de /afiliados/ no escriben precios a mano, los leen de acá.
   Son los publicados en index.html (precios finales con IVA incluido). Si cambia un precio en la web,
   se cambia acá el mismo día (Ley 24.240: el mismo precio en todos lados).
   1/12/2026: abonos de landing y web a $ 35.000 y $ 45.000 (PR #46) y planes del Bot de llamadas (Budy).
   2/12/2026 (Budy): queda un solo combo, Atención total; el combo Bot + Seguimiento no va.
   11/12/2026 (Budy): Atención total a $ 169.900 + $ 99.900 y Empresa en automático desde $ 429.900 + $ 119.900
   (docs/soluciones/2026-12-11-Orden-de-precios.md en budyto/grupo-mym).
   La landing de regalo de la promo no está publicada.
   Comisión del afiliado: 10 % del precio final con IVA, de la instalación y de cada mes, mientras el cliente siga
   (Matías, 28/11/2026).
   15/12/2026 (Budy): Mis Créditos (miscreditos.app, sistema de gestión para financieras y prestamistas) se suma al
   programa con la misma regla: 10 % de lo que el cliente paga, implementación y cada mes; si paga el anual, 10 % de lo
   que paga, de una vez. Sus precios son los publicados en miscreditos.app, finales con IVA; los de Soluciones, los de
   index.html. Cada producto dice de qué empresa es (empresa); herramientas/precios-afiliados.js controla los dos. */
(function () {
  var COMISION = 0.10;
  var SOL = 'Soluciones MyM', MC = 'Mis Créditos';

  // instalacion / mes: precio final en pesos. desde: el precio puede ser mayor. aCotizar: se define en el diagnóstico.
  var P = {
    promo:        { nombre: 'Promo Redes + WhatsApp', instalacion: 0, mes: 650000 },
    bot:          { nombre: 'Bot de WhatsApp', instalacion: 99900, mes: 29900 },
    seguimiento:  { nombre: 'Seguimiento de clientes', instalacion: 49900, mes: 24900 },
    paquete:      { nombre: 'Paquete completo', instalacion: 259900, mes: 69900 },
    // Combo Atención total (Budy, 2/12/2026: el único combo): Bot de WhatsApp + Bot de llamadas Inicial + Seguimiento,
    // con 14 días de prueba gratis. Se publica el mismo día en la web, el robot de ventas y la plataforma (Ley 24.240).
    atencion:     { nombre: 'Combo Atención total', instalacion: 169900, mes: 99900 },
    // Bot de llamadas (Budy, 1/12/2026): planes de 100, 300 y 1.000 minutos a $ 69.900, $ 119.900 y $ 249.900 por mes.
    llamadas:     { nombre: 'Bot de llamadas de WhatsApp', instalacion: 99900, mes: 69900, desde: true },
    // Los tres planes por separado (1/12/2026). Si ya tiene el Bot de WhatsApp, la instalación es $ 49.900.
    llamadasInicial:  { nombre: 'Bot de llamadas Inicial (100 minutos)', instalacion: 99900, mes: 69900 },
    llamadasEstandar: { nombre: 'Bot de llamadas Estándar (300 minutos)', instalacion: 99900, mes: 119900 },
    llamadasPro:      { nombre: 'Bot de llamadas Pro (1.000 minutos)', instalacion: 99900, mes: 249900 },
    llamadasConBot:   { nombre: 'Instalación del Bot de llamadas si ya tiene el Bot', instalacion: 49900, mes: 0 },
    llamadasMinuto:   { nombre: 'Minuto extra del Bot de llamadas', instalacion: 0, mes: 180 },
    llamadasMinutoPro:{ nombre: 'Minuto extra del Bot de llamadas en el plan Pro', instalacion: 0, mes: 150 },
    landing:      { nombre: 'Landing de ventas', instalacion: 150000, mes: 35000 },
    web:          { nombre: 'Página web institucional', instalacion: 299900, mes: 45000, desde: true },
    orquestador:  { nombre: 'Orquestador', instalacion: 249900, mes: 69900, desde: true },
    empresa:      { nombre: 'Empresa en automático', instalacion: 429900, mes: 119900, desde: true },
    agente:       { nombre: 'Agente extra', instalacion: 39900, mes: 14900, desde: true },
    aMedida:      { nombre: 'Software a medida', aCotizar: true },
    redesEsencial:    { nombre: 'Redes en automático Esencial', instalacion: 0, mes: 250000 },
    redesProfesional: { nombre: 'Redes en automático Profesional', instalacion: 0, mes: 400000 },
    redesPremium:     { nombre: 'Redes en automático Premium', instalacion: 0, mes: 650000 },

    // Mis Créditos (Budy, 15/12/2026), publicados en miscreditos.app. mes: el abono; anual: el plan anual (paga 10 meses
    // y usa 12). La implementación es un pago único: $ 749.000, o $ 369.000 si contrata el plan anual.
    mcEsencial:       { nombre: 'Mis Créditos Esencial', empresa: MC, mes: 189000, anual: 1890000 },
    mcProfesional:    { nombre: 'Mis Créditos Profesional', empresa: MC, mes: 379000, anual: 3790000 },
    mcCorporativo:    { nombre: 'Mis Créditos Corporativo', empresa: MC, mes: 659000, anual: 6590000 },
    mcImplementacion: { nombre: 'Implementación de Mis Créditos', empresa: MC, instalacion: 749000, instalacionAnual: 369000 }
  };
  // Lo que no dice empresa es de Soluciones.
  Object.keys(P).forEach(function (k) { if (!P[k].empresa) P[k].empresa = SOL; });

  function pesos(n) { return '$ ' + Math.round(n).toLocaleString('es-AR'); }
  function gana(n) { return Math.round(n * COMISION); }

  // <span data-p="bot.instalacion"></span>  → precio
  // <span data-g="bot.mes"></span>           → lo que gana el afiliado con ese precio
  function pintar(raiz) {
    (raiz || document).querySelectorAll('[data-p],[data-g]').forEach(function (el) {
      var esG = el.hasAttribute('data-g');
      var par = (el.getAttribute(esG ? 'data-g' : 'data-p') || '').split('.');
      var s = P[par[0]];
      if (!s) return;
      if (s.aCotizar) { el.textContent = esG ? '10 % de lo que se cierre' : 'a cotizar'; return; }
      var v = s[par[1]];
      if (typeof v !== 'number') return;
      var txt = pesos(esG ? gana(v) : v);
      el.textContent = (s.desde && el.hasAttribute('data-desde') ? 'desde ' : '') + txt;
    });
  }

  window.AFI = { COMISION: COMISION, EMPRESAS: [SOL, MC], P: P, pesos: pesos, gana: gana, pintar: pintar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { pintar(); });
  else pintar();
})();
