#!/usr/bin/env node
/* Control de precios de la sección de afiliados (2/12/2026, pedido de Budy: «precios finales con IVA leídos del mismo
   archivo de precios de la web»).
   La web principal (index.html) escribe los precios en la página; la sección de afiliados los lee de afiliados/precios.js.
   Este control compara los dos y falla si algún precio de afiliados no figura igual en la web (Ley 24.240: el mismo
   precio en todos lados). Correr antes de unir cualquier cambio de precios:
     node herramientas/precios-afiliados.js
   Si falla: se corrige el que quedó viejo, el mismo día.
   15/12/2026 (Budy): Mis Créditos se suma al programa. Sus productos (empresa: 'Mis Créditos') se comparan contra la web
   publicada de Mis Créditos: la baja de https://miscreditos.app/ o, sin internet, lee la copia que le pases:
     node herramientas/precios-afiliados.js --mis-creditos ruta/al/index.html
   Los de Soluciones se siguen comparando contra index.html, igual que antes. */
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
const MC = 'Mis Créditos';
const URL_MC = 'https://miscreditos.app/';

// El texto de una página, sin etiquetas y con los espacios normalizados.
const texto = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;| /g, ' ').replace(/\s+/g, ' ');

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
// Mis Créditos: cada número que tenga el producto (mes, anual, implementación) tiene que estar escrito en su web.
const formaMC = (s) => ['mes', 'anual', 'instalacion', 'instalacionAnual'].filter((k) => typeof s[k] === 'number').map((k) => pesos(s[k]));

function webMisCreditos() {
  const i = process.argv.indexOf('--mis-creditos');
  if (i > -1 && process.argv[i + 1]) return Promise.resolve({ de: process.argv[i + 1], html: fs.readFileSync(process.argv[i + 1], 'utf8') });
  if (typeof fetch !== 'function') return Promise.reject(new Error('este Node no trae fetch (hace falta Node 18 o más)'));
  return fetch(URL_MC, { headers: { 'user-agent': 'control-de-precios-mym' } }).then((r) => {
    if (!r.ok) throw new Error('la web respondió ' + r.status);
    return r.text().then((html) => ({ de: URL_MC, html }));
  });
}

function controlar(nombreWeb, web, productos, forma) {
  const faltan = [];
  let revisados = 0;
  for (const [clave, s] of productos) {
    if (s.aCotizar) continue;
    for (const t of forma(clave, s)) {
      revisados++;
      if (!web.includes(t)) faltan.push(`${clave} (${s.nombre}): ${nombreWeb} no dice «${t}»`);
    }
  }
  console.log(`Precios de afiliados contra ${nombreWeb}: ${revisados} revisados${faltan.length ? `, ${faltan.length} no coinciden:` : ', todos iguales.'}`);
  faltan.forEach((f) => console.log('- ' + f));
  return faltan.length;
}

(async () => {
  const todos = Object.entries(P);
  const sol = todos.filter(([, s]) => s.empresa !== MC);
  const mc = todos.filter(([, s]) => s.empresa === MC);
  let errores = 0;

  const webSol = texto(fs.readFileSync(path.join(raiz, 'index.html'), 'utf8'));
  errores += controlar('index.html (Soluciones)', webSol, sol, (k, s) => (formas[k] || porDefecto)(s));

  if (mc.length) {
    try {
      const { de, html } = await webMisCreditos();
      errores += controlar(de + ' (Mis Créditos)', texto(html), mc, (k, s) => formaMC(s));
    } catch (e) {
      console.log(`\nNo pude leer la web de Mis Créditos (${e.message}). Bajala a mano y pasá la ruta:\n  node herramientas/precios-afiliados.js --mis-creditos ruta/al/index.html`);
      errores++;
    }
  }

  if (errores) {
    console.log('\nCorregí afiliados/precios.js o la web que quedó vieja para que digan lo mismo.');
    process.exit(1);
  }
  console.log('Todo bien: los precios de la sección de afiliados son los mismos que publican las webs.');
})();
