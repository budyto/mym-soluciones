#!/usr/bin/env node
/* Control de precios de la sección de afiliados (2/12/2026, pedido de Budy: «precios finales con IVA leídos del mismo
   archivo de precios de la web»).
   La web principal (index.html) escribe los precios en la página; la sección de afiliados los lee de afiliados/precios.js.
   Este control compara los dos y falla si algún precio de afiliados no figura igual en la web (Ley 24.240: el mismo
   precio en todos lados). Correr antes de unir cualquier cambio de precios:
     node herramientas/precios-afiliados.js
   Si falla: se corrige el que quedó viejo, el mismo día. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.join(__dirname, '..');
const ventana = {};
vm.runInNewContext(fs.readFileSync(path.join(raiz, 'afiliados/precios.js'), 'utf8'), {
  window: ventana, document: { readyState: 'complete', querySelectorAll: () => [] },
});
const P = ventana.AFI.P;
const pesos = (n) => '$ ' + Math.round(n).toLocaleString('es-AR');

// El texto de la web, sin etiquetas y con los espacios normalizados.
const web = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ');

// Cómo aparece cada precio en la web. Si la web cambia la forma de escribirlo, se ajusta acá.
const formas = {
  promo: (s) => [pesos(s.mes)],
  llamadas: (s) => [pesos(s.instalacion), pesos(s.mes)],
  llamadasInicial: (s) => [pesos(s.mes) + ' (100 minutos)'],
  llamadasEstandar: (s) => [pesos(s.mes) + ' (300 minutos)'],
  llamadasPro: (s) => [pesos(s.mes)],
  llamadasConBot: (s) => [pesos(s.instalacion) + ' si ya tenés el Bot de WhatsApp'],
  llamadasMinuto: (s) => [pesos(s.mes)],
  llamadasMinutoPro: (s) => [pesos(s.mes)],
  redesEsencial: (s) => ['Esencial ' + pesos(s.mes)],
  redesProfesional: (s) => ['Profesional ' + pesos(s.mes)],
  redesPremium: (s) => ['Premium ' + pesos(s.mes)],
};
const porDefecto = (s) => [pesos(s.instalacion) + ' + ' + pesos(s.mes)];

const faltan = [];
let revisados = 0;
for (const [clave, s] of Object.entries(P)) {
  if (s.aCotizar) continue;
  for (const texto of (formas[clave] || porDefecto)(s)) {
    revisados++;
    if (!web.includes(texto)) faltan.push(`${clave} (${s.nombre}): la web no dice «${texto}»`);
  }
}

console.log(`Precios de afiliados contra index.html: ${revisados} revisados.`);
if (faltan.length) {
  console.log(`\n${faltan.length} no coinciden:`);
  faltan.forEach((f) => console.log('- ' + f));
  console.log('\nCorregí afiliados/precios.js o index.html para que digan lo mismo.');
  process.exit(1);
}
console.log('Todo bien: los precios de la sección de afiliados son los mismos que publica la web.');
