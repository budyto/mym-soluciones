// Planos de muestra de Wiliam Construcciones.
// Uso: node demos/wiliam-construcciones/planos/generar-planos.mjs
// Escribe, para cada modelo, el plano (SVG), la fachada (SVG) y la ficha para imprimir (HTML).
// La ficha en PDF se saca imprimiendo ese HTML (A4 apaisado). Medidas en metros.
// Los modelos son diseños propios de muestra: no copian planos de nadie.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const E = 0.30;   // pared exterior
const I = 0.15;   // pared interior
const COLOR = { grafito: '#2A2D30', verde: '#154726', linea: '#5F676E', mueble: '#8A9096', cal: '#F5F3EE', hormigon: '#D8D4CC' };
const n2 = v => v.toFixed(2).replace('.', ',');

/* ---------------- Modelos ---------------- */
// Coordenadas interiores: (0,0) es el rincón interior de arriba a la izquierda. El frente es abajo.
const MODELOS = [
  {
    id: 'peldano-54', nombre: 'Peldaño 54', resumen: '1 dormitorio, 1 baño y galería',
    W: 7.4, D: 6.2,
    ambientes: [
      { n: 'Dormitorio', x: 0, y: 0, w: 3.6, h: 3.0, muebles: [['cama', 1.0, 0.15, 1.6, 2.0, 'top'], ['placard', 0.0, 0.15, 0.6, 1.8]] },
      { n: 'Baño', x: 3.75, y: 0, w: 1.8, h: 3.0, lx: 0.3, muebles: [['ducha', 3.75, 0, 1.8, 0.9], ['inodoro', 3.85, 2.35, 'bottom'], ['lavatorio', 3.85, 1.35, 'bottom']] },
      { n: 'Lavadero', x: 5.7, y: 0, w: 1.7, h: 3.0, muebles: [['mesada', 5.7, 0, 1.7, 0.6]] },
      { n: 'Estar, comedor y cocina', x: 0, y: 3.15, w: 7.4, h: 3.05, lx: -1.2, ly: -1.0, muebles: [['cocina', 6.8, 3.15, 0.6, 2.4, 'v'], ['mesa', 3.9, 4.4, 1.6, 0.9, 6], ['sillon', 0.4, 4.3, 2.2, 0.85], ['sillon', 0.4, 5.15, 0.85, 0.9]] }
    ],
    puertas: [
      { o: 'h', x: 2.55, w: 0.8, y0: 3.0, y1: 3.15, into: 'up', hinge: 'end' },
      { o: 'h', x: 4.7, w: 0.7, y0: 3.0, y1: 3.15, into: 'up', hinge: 'end' },
      { o: 'h', x: 6.4, w: 0.8, y0: 3.0, y1: 3.15, into: 'up', hinge: 'end' },
      { o: 'h', x: 3.0, w: 0.9, y0: 6.2, y1: 6.5, into: 'up', hinge: 'start', entrada: true }
    ],
    ventanas: [
      { o: 'h', x: 1.2, w: 1.5, y0: -E, y1: 0 },
      { o: 'h', x: 4.35, w: 0.6, y0: -E, y1: 0 },
      { o: 'h', x: 0.6, w: 2.0, y0: 6.2, y1: 6.5, ventanal: true },
      { o: 'v', y: 3.6, w: 1.2, x0: 7.4, x1: 7.7 }
    ],
    semi: [{ n: 'Galería', x: -E, y: 6.2 + E, w: 4.6, h: 2.0 }]
  },
  {
    id: 'peldano-77', nombre: 'Peldaño 77', resumen: '2 dormitorios, 1 baño y galería',
    W: 9.0, D: 7.4,
    ambientes: [
      { n: 'Dormitorio 1', x: 0, y: 0, w: 3.4, h: 3.2, muebles: [['cama', 0.9, 0.15, 1.6, 2.0, 'top'], ['placard', 2.75, 0.15, 0.6, 1.8]] },
      { n: 'Baño', x: 3.55, y: 0, w: 1.8, h: 3.2, lx: 0.3, muebles: [['ducha', 3.55, 0, 1.8, 0.9], ['inodoro', 3.75, 2.55, 'bottom'], ['lavatorio', 3.7, 1.5, 'bottom']] },
      { n: 'Dormitorio 2', x: 5.5, y: 0, w: 3.5, h: 3.2, muebles: [['cama', 5.75, 0.15, 0.9, 1.9, 'top'], ['cama', 7.0, 0.15, 0.9, 1.9, 'top'], ['placard', 8.35, 0.15, 0.6, 1.6]] },
      { n: 'Estar, comedor y cocina', x: 0, y: 3.35, w: 9.0, h: 4.05, muebles: [['cocina', 8.4, 3.35, 0.6, 2.8, 'v'], ['mesa', 5.3, 4.6, 1.8, 0.9, 6], ['sillon', 0.4, 4.3, 2.4, 0.85], ['sillon', 0.4, 5.15, 0.85, 1.3]] }
    ],
    puertas: [
      { o: 'h', x: 2.45, w: 0.8, y0: 3.2, y1: 3.35, into: 'up', hinge: 'end' },
      { o: 'h', x: 4.5, w: 0.7, y0: 3.2, y1: 3.35, into: 'up', hinge: 'end' },
      { o: 'h', x: 5.6, w: 0.8, y0: 3.2, y1: 3.35, into: 'up', hinge: 'start' },
      { o: 'h', x: 3.9, w: 0.9, y0: 7.4, y1: 7.7, into: 'up', hinge: 'start', entrada: true }
    ],
    ventanas: [
      { o: 'h', x: 0.9, w: 1.5, y0: -E, y1: 0 },
      { o: 'h', x: 4.15, w: 0.6, y0: -E, y1: 0 },
      { o: 'h', x: 6.5, w: 1.5, y0: -E, y1: 0 },
      { o: 'h', x: 0.8, w: 2.4, y0: 7.4, y1: 7.7, ventanal: true },
      { o: 'h', x: 5.6, w: 2.0, y0: 7.4, y1: 7.7, ventanal: true },
      { o: 'v', y: 3.9, w: 1.2, x0: 9.0, x1: 9.3 }
    ],
    semi: [{ n: 'Galería', x: 4.6 + E, y: 7.4 + E, w: 4.7, h: 2.2 }]
  },
  {
    id: 'peldano-116', nombre: 'Peldaño 116', resumen: '3 dormitorios, 2 baños, lavadero y cochera',
    W: 12.0, D: 8.6,
    ambientes: [
      { n: 'Dormitorio principal', x: 0, y: 0, w: 3.8, h: 3.3, muebles: [['cama', 1.1, 0.15, 1.6, 2.0, 'top'], ['placard', 0.0, 2.65, 1.8, 0.6, 'h']] },
      { n: 'Baño en suite', x: 3.95, y: 0, w: 1.8, h: 3.3, lx: 0, muebles: [['ducha', 3.95, 0, 1.8, 0.9], ['inodoro', 4.25, 2.65, 'bottom'], ['lavatorio', 5.15, 2.7, 'bottom']] },
      { n: 'Dormitorio 2', x: 5.9, y: 0, w: 2.95, h: 3.3, muebles: [['cama', 6.1, 0.15, 0.9, 1.9, 'top'], ['placard', 8.2, 0.15, 0.6, 1.6]] },
      { n: 'Dormitorio 3', x: 9.0, y: 0, w: 3.0, h: 3.3, muebles: [['cama', 10.9, 0.15, 0.9, 1.9, 'top'], ['placard', 9.0, 0.15, 0.6, 1.6]] },
      { n: 'Baño', x: 10.2, y: 3.45, w: 1.8, h: 2.2, muebles: [['ducha', 11.1, 3.45, 0.9, 0.9], ['inodoro', 10.45, 4.9, 'bottom'], ['lavatorio', 11.35, 4.95, 'bottom']] },
      { n: 'Lavadero', x: 10.2, y: 5.8, w: 1.8, h: 2.8, muebles: [['mesada', 11.4, 5.8, 0.6, 1.6, 'v']] },
      { n: 'Estar, comedor y cocina', x: 0, y: 3.45, w: 10.05, h: 5.15, ly: -0.4, muebles: [['cocina', 6.9, 3.45, 2.1, 0.6], ['isla', 7.2, 4.9, 1.8, 0.9], ['mesa', 4.6, 6.4, 2.0, 1.0, 8], ['sillon', 0.4, 5.3, 2.6, 0.9], ['sillon', 0.4, 6.2, 0.9, 1.5]] }
    ],
    puertas: [
      { o: 'v', y: 1.5, w: 0.7, x0: 3.8, x1: 3.95, into: 'right', hinge: 'start' },
      { o: 'h', x: 2.85, w: 0.8, y0: 3.3, y1: 3.45, into: 'up', hinge: 'end' },
      { o: 'h', x: 6.0, w: 0.8, y0: 3.3, y1: 3.45, into: 'up', hinge: 'start' },
      { o: 'h', x: 9.1, w: 0.8, y0: 3.3, y1: 3.45, into: 'up', hinge: 'start' },
      { o: 'v', y: 3.65, w: 0.7, x0: 10.05, x1: 10.2, into: 'right', hinge: 'start' },
      { o: 'v', y: 6.0, w: 0.8, x0: 10.05, x1: 10.2, into: 'right', hinge: 'start' },
      { o: 'h', x: 3.4, w: 1.0, y0: 8.6, y1: 8.9, into: 'up', hinge: 'start', entrada: true }
    ],
    ventanas: [
      { o: 'h', x: 0.9, w: 1.8, y0: -E, y1: 0 },
      { o: 'h', x: 4.55, w: 0.6, y0: -E, y1: 0 },
      { o: 'h', x: 6.7, w: 1.5, y0: -E, y1: 0 },
      { o: 'h', x: 9.75, w: 1.5, y0: -E, y1: 0 },
      { o: 'h', x: 0.7, w: 2.4, y0: 8.6, y1: 8.9, ventanal: true },
      { o: 'h', x: 5.0, w: 2.6, y0: 8.6, y1: 8.9, ventanal: true },
      { o: 'v', y: 4.1, w: 0.6, x0: 12.0, x1: 12.3 },
      { o: 'v', y: 6.6, w: 1.0, x0: 12.0, x1: 12.3 },
      { o: 'v', y: 4.3, w: 1.6, x0: -E, x1: 0 }
    ],
    semi: [
      { n: 'Galería', x: -E, y: 8.6 + E, w: 7.6, h: 2.2 },
      { n: 'Cochera', x: 12.0 + E, y: 2.6, w: 3.0, h: 6.3, auto: true }
    ]
  }
];

/* ---------------- Superficies ---------------- */
function superficies(m) {
  const cubierta = (m.W + 2 * E) * (m.D + 2 * E);
  const semicubierta = m.semi.reduce((a, s) => a + s.w * s.h, 0);
  const dormitorios = m.ambientes.filter(a => a.n.startsWith('Dormitorio')).length;
  const banos = m.ambientes.filter(a => a.n.startsWith('Baño')).length;
  return { cubierta, semicubierta, dormitorios, banos };
}

/* ---------------- Muebles ---------------- */
const tr = 'fill="#fff" stroke="' + COLOR.mueble + '" stroke-width="0.02"';
function mueble([tipo, ...a]) {
  if (tipo === 'cama') {
    const [x, y, w, h] = a;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.05" ${tr}/>` +
      (w > 1.2
        ? `<rect x="${x + 0.12}" y="${y + 0.1}" width="${w / 2 - 0.18}" height="0.4" rx="0.08" ${tr}/><rect x="${x + w / 2 + 0.06}" y="${y + 0.1}" width="${w / 2 - 0.18}" height="0.4" rx="0.08" ${tr}/>`
        : `<rect x="${x + 0.12}" y="${y + 0.1}" width="${w - 0.24}" height="0.38" rx="0.08" ${tr}/>`) +
      `<line x1="${x}" y1="${y + h * 0.42}" x2="${x + w}" y2="${y + h * 0.42}" stroke="${COLOR.mueble}" stroke-width="0.02"/>`;
  }
  if (tipo === 'placard') {
    const [x, y, w, h] = a;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${tr}/><line x1="${x}" y1="${y}" x2="${x + w}" y2="${y + h}" stroke="${COLOR.mueble}" stroke-width="0.015"/><line x1="${x + w}" y1="${y}" x2="${x}" y2="${y + h}" stroke="${COLOR.mueble}" stroke-width="0.015"/>`;
  }
  if (tipo === 'ducha') {
    const [x, y, w, h] = a;
    return `<rect x="${x + 0.05}" y="${y + 0.05}" width="${w - 0.1}" height="${h - 0.1}" ${tr}/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="0.06" ${tr}/>`;
  }
  if (tipo === 'inodoro') {
    const [x, y] = a;
    return `<rect x="${x}" y="${y + 0.42}" width="0.42" height="0.18" ${tr}/><ellipse cx="${x + 0.21}" cy="${y + 0.2}" rx="0.19" ry="0.25" ${tr}/>`;
  }
  if (tipo === 'lavatorio') {
    const [x, y] = a;
    return `<rect x="${x}" y="${y}" width="0.5" height="0.5" rx="0.04" ${tr}/><ellipse cx="${x + 0.25}" cy="${y + 0.25}" rx="0.17" ry="0.13" ${tr}/>`;
  }
  if (tipo === 'mesada' || tipo === 'cocina' || tipo === 'isla') {
    const [x, y, w, h, dir] = a;
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${tr}/>`;
    if (tipo === 'isla') return s;
    const v = dir === 'v';
    const p = (t) => v ? [x + 0.1, y + t] : [x + t, y + 0.1];
    const [px, py] = p(tipo === 'cocina' ? 0.3 : 0.2);
    s += v ? `<rect x="${px}" y="${py}" width="0.4" height="0.55" rx="0.06" ${tr}/>` : `<rect x="${px}" y="${py}" width="0.55" height="0.4" rx="0.06" ${tr}/>`;
    if (tipo === 'cocina') {
      const [ax, ay] = p(v ? 1.4 : 1.6);
      for (const [dx, dy] of [[0.12, 0.12], [0.32, 0.12], [0.12, 0.32], [0.32, 0.32]]) s += `<circle cx="${ax + dx}" cy="${ay + dy}" r="0.07" ${tr}/>`;
    }
    return s;
  }
  if (tipo === 'mesa') {
    const [x, y, w, h, sillas] = a;
    let s = '';
    const lado = Math.round((sillas - 2) / 2);
    for (let i = 0; i < lado; i++) {
      const cx = x + (w / lado) * (i + 0.5) - 0.2;
      s += `<rect x="${cx}" y="${y - 0.38}" width="0.4" height="0.36" rx="0.05" ${tr}/><rect x="${cx}" y="${y + h + 0.02}" width="0.4" height="0.36" rx="0.05" ${tr}/>`;
    }
    s += `<rect x="${x - 0.38}" y="${y + h / 2 - 0.2}" width="0.36" height="0.4" rx="0.05" ${tr}/><rect x="${x + w + 0.02}" y="${y + h / 2 - 0.2}" width="0.36" height="0.4" rx="0.05" ${tr}/>`;
    return s + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.04" ${tr}/>`;
  }
  if (tipo === 'sillon') {
    const [x, y, w, h] = a;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.1" ${tr}/>`;
  }
  return '';
}

/* ---------------- Plano ---------------- */
function plano(m) {
  const sx0 = Math.min(-E, ...m.semi.map(s => s.x)), sy0 = -E;
  const sx1 = Math.max(m.W + E, ...m.semi.map(s => s.x + s.w)), sy1 = Math.max(m.D + E, ...m.semi.map(s => s.y + s.h));
  const M = 1.3;
  const vb = [sx0 - M, sy0 - M, sx1 - sx0 + 2 * M - 0.3, sy1 - sy0 + 2 * M + 0.1];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(v => v.toFixed(2)).join(' ')}" font-family="Public Sans, Arial, sans-serif">`;
  s += `<title>Plano de muestra ${m.nombre}: ${m.resumen}</title>`;
  s += `<defs><pattern id="rayado-${m.id}" width="0.35" height="0.35" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="0.35" stroke="${COLOR.hormigon}" stroke-width="0.04"/></pattern></defs>`;

  // Semicubiertos
  for (const sc of m.semi) {
    s += `<rect x="${sc.x}" y="${sc.y}" width="${sc.w}" height="${sc.h}" fill="url(#rayado-${m.id})" stroke="${COLOR.linea}" stroke-width="0.025" stroke-dasharray="0.15 0.1"/>`;
    for (const [px, py] of [[sc.x, sc.y], [sc.x + sc.w - 0.2, sc.y], [sc.x, sc.y + sc.h - 0.2], [sc.x + sc.w - 0.2, sc.y + sc.h - 0.2]]) s += `<rect x="${px}" y="${py}" width="0.2" height="0.2" fill="${COLOR.grafito}"/>`;
    if (sc.auto) {
      const ax = sc.x + sc.w / 2 - 0.9, ay = sc.y + 1.0;
      s += `<rect x="${ax}" y="${ay}" width="1.8" height="4.3" rx="0.35" ${tr}/><rect x="${ax + 0.2}" y="${ay + 1.2}" width="1.4" height="0.8" rx="0.12" ${tr}/><rect x="${ax + 0.2}" y="${ay + 2.9}" width="1.4" height="0.6" rx="0.12" ${tr}/>`;
    }
    const ty = sc.auto ? sc.y + sc.h - 0.45 : sc.y + sc.h / 2 + 0.05;
    const ent = m.puertas.find(p => p.entrada);
    const tapa = !sc.auto && ent.x + ent.w / 2 > sc.x && ent.x + ent.w / 2 < sc.x + sc.w;
    const pc = ent.x + ent.w / 2, izq = pc - 0.6 - sc.x, der = sc.x + sc.w - (pc + 0.6);
    const tx = !tapa ? sc.x + sc.w / 2 : (izq >= der ? sc.x + izq / 2 : pc + 0.6 + der / 2);
    s += `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="0.3" font-weight="700" fill="${COLOR.grafito}" paint-order="stroke" stroke="#fff" stroke-width="0.12">${sc.n}</text>`;
    s += `<text x="${tx}" y="${ty + 0.34}" text-anchor="middle" font-size="0.24" fill="${COLOR.linea}" paint-order="stroke" stroke="#fff" stroke-width="0.12">${n2(sc.w)} × ${n2(sc.h)} m</text>`;
  }

  // Muros: la planta llena y los ambientes recortados
  s += `<rect x="${-E}" y="${-E}" width="${m.W + 2 * E}" height="${m.D + 2 * E}" fill="${COLOR.grafito}"/>`;
  for (const a of m.ambientes) s += `<rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" fill="#fff"/>`;

  // Ventanas
  for (const v of m.ventanas) {
    if (v.o === 'h') {
      const ym = (v.y0 + v.y1) / 2;
      s += `<rect x="${v.x}" y="${v.y0}" width="${v.w}" height="${v.y1 - v.y0}" fill="#fff"/>`;
      for (const y of [v.y0, v.y1]) s += `<line x1="${v.x}" y1="${y}" x2="${v.x + v.w}" y2="${y}" stroke="${COLOR.grafito}" stroke-width="0.02"/>`;
      s += `<line x1="${v.x}" y1="${ym}" x2="${v.x + v.w}" y2="${ym}" stroke="${COLOR.verde}" stroke-width="0.05"/>`;
    } else {
      const xm = (v.x0 + v.x1) / 2;
      s += `<rect x="${v.x0}" y="${v.y}" width="${v.x1 - v.x0}" height="${v.w}" fill="#fff"/>`;
      for (const x of [v.x0, v.x1]) s += `<line x1="${x}" y1="${v.y}" x2="${x}" y2="${v.y + v.w}" stroke="${COLOR.grafito}" stroke-width="0.02"/>`;
      s += `<line x1="${xm}" y1="${v.y}" x2="${xm}" y2="${v.y + v.w}" stroke="${COLOR.verde}" stroke-width="0.05"/>`;
    }
  }

  // Puertas: vano, hoja y recorrido
  for (const p of m.puertas) {
    const w = p.w;
    if (p.o === 'h') {
      s += `<rect x="${p.x}" y="${p.y0 - 0.01}" width="${w}" height="${p.y1 - p.y0 + 0.02}" fill="#fff"/>`;
      const face = p.into === 'down' ? p.y1 : p.y0, sg = p.into === 'down' ? 1 : -1;
      const hx = p.hinge === 'start' ? p.x : p.x + w, ox = p.hinge === 'start' ? p.x + w : p.x;
      const sweep = (p.hinge === 'end') !== (p.into === 'up') ? 1 : 0;
      s += `<line x1="${hx}" y1="${face}" x2="${hx}" y2="${face + sg * w}" stroke="${COLOR.grafito}" stroke-width="0.035"/>`;
      s += `<path d="M${hx} ${face + sg * w} A${w} ${w} 0 0 ${sweep} ${ox} ${face}" fill="none" stroke="${COLOR.mueble}" stroke-width="0.015"/>`;
    } else {
      s += `<rect x="${p.x0 - 0.01}" y="${p.y}" width="${p.x1 - p.x0 + 0.02}" height="${w}" fill="#fff"/>`;
      const face = p.into === 'right' ? p.x1 : p.x0, sg = p.into === 'right' ? 1 : -1;
      const hy = p.hinge === 'start' ? p.y : p.y + w, oy = p.hinge === 'start' ? p.y + w : p.y;
      const sweep = (p.hinge === 'end') !== (p.into === 'left') ? 0 : 1;
      s += `<line x1="${face}" y1="${hy}" x2="${face + sg * w}" y2="${hy}" stroke="${COLOR.grafito}" stroke-width="0.035"/>`;
      s += `<path d="M${face + sg * w} ${hy} A${w} ${w} 0 0 ${sweep} ${face} ${oy}" fill="none" stroke="${COLOR.mueble}" stroke-width="0.015"/>`;
    }
    if (p.entrada) s += `<path d="M${p.x + w / 2 - 0.25} ${p.y1 + 0.75} L${p.x + w / 2} ${p.y1 + 0.35} L${p.x + w / 2 + 0.25} ${p.y1 + 0.75}" fill="none" stroke="${COLOR.verde}" stroke-width="0.06"/><text x="${p.x + w / 2}" y="${p.y1 + 1.12}" text-anchor="middle" font-size="0.24" font-weight="700" fill="${COLOR.verde}">Entrada</text>`;
  }

  // Muebles y nombres
  for (const a of m.ambientes) for (const mu of a.muebles || []) s += mueble(mu);
  for (const a of m.ambientes) {
    const cx = a.x + a.w / 2 + (a.lx || 0), cy = a.y + a.h / 2 + (a.ly || 0);
    const chico = a.w < 2.2;
    const partes = chico && a.n.includes(' ') ? a.n.split(' ').reduce((acc, p, i, arr) => (i < arr.length / 2 ? (acc[0] += (acc[0] ? ' ' : '') + p) : (acc[1] += (acc[1] ? ' ' : '') + p), acc), ['', '']) : [a.n];
    const fs = chico ? 0.24 : 0.3;
    partes.forEach((t, i) => { s += `<text x="${cx}" y="${cy + i * 0.3}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${COLOR.grafito}" paint-order="stroke" stroke="#fff" stroke-width="0.14">${t}</text>`; });
    s += `<text x="${cx}" y="${cy + partes.length * 0.3 + 0.02}" text-anchor="middle" font-size="0.22" fill="${COLOR.linea}" paint-order="stroke" stroke="#fff" stroke-width="0.14">${n2(a.w)} × ${n2(a.h)}</text>`;
  }

  // Cotas generales
  const cota = (x1, y1, x2, y2, txt, vertical) => {
    let c = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${COLOR.linea}" stroke-width="0.02"/>`;
    for (const [x, y] of [[x1, y1], [x2, y2]]) c += `<line x1="${x - 0.1}" y1="${y + 0.1}" x2="${x + 0.1}" y2="${y - 0.1}" stroke="${COLOR.grafito}" stroke-width="0.035"/>`;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    c += vertical
      ? `<text x="${mx - 0.15}" y="${my}" text-anchor="middle" font-size="0.26" fill="${COLOR.grafito}" transform="rotate(-90 ${mx - 0.15} ${my})">${txt}</text>`
      : `<text x="${mx}" y="${my - 0.15}" text-anchor="middle" font-size="0.26" fill="${COLOR.grafito}">${txt}</text>`;
    return c;
  };
  s += cota(-E, -E - 0.7, m.W + E, -E - 0.7, n2(m.W + 2 * E), false);
  s += cota(sx0 - 0.7, -E, sx0 - 0.7, m.D + E, n2(m.D + 2 * E), true);
  for (const x of [-E, m.W + E]) s += `<line x1="${x}" y1="${-E - 0.85}" x2="${x}" y2="${-E - 0.1}" stroke="${COLOR.linea}" stroke-width="0.015"/>`;
  for (const y of [-E, m.D + E]) s += `<line x1="${sx0 - 0.85}" y1="${y}" x2="${sx0 - 0.1}" y2="${y}" stroke="${COLOR.linea}" stroke-width="0.015"/>`;

  // Norte y escala
  const nx = sx1 + 0.5, ny = sy0 - 0.6;
  s += `<g transform="translate(${nx - 0.3} ${ny + 0.1})"><circle r="0.32" fill="none" stroke="${COLOR.grafito}" stroke-width="0.025"/><path d="M0 -0.26 L0.13 0.18 L0 0.08 L-0.13 0.18 Z" fill="${COLOR.verde}"/><text y="-0.42" text-anchor="middle" font-size="0.22" font-weight="700" fill="${COLOR.grafito}">N</text></g>`;
  const ex = sx0, ey = sy1 + 0.7;
  s += `<g>${[0, 1, 2, 3].map(i => `<rect x="${ex + i}" y="${ey}" width="1" height="0.1" fill="${i % 2 ? '#fff' : COLOR.grafito}" stroke="${COLOR.grafito}" stroke-width="0.015"/>`).join('')}<text x="${ex}" y="${ey + 0.36}" font-size="0.2" fill="${COLOR.linea}">0</text><text x="${ex + 4}" y="${ey + 0.36}" font-size="0.2" fill="${COLOR.linea}" text-anchor="middle">4 m</text></g>`;
  return s + '</svg>';
}

/* ---------------- Fachada ---------------- */
function fachada(m) {
  const H = 2.8, P = 0.4;           // altura de muro y de parapeto
  const x0 = Math.min(-E, ...m.semi.map(s => s.x)), x1 = Math.max(m.W + E, ...m.semi.map(s => s.x + s.w));
  const vb = [x0 - 0.8, -(H + P + 0.8), x1 - x0 + 1.6, H + P + 1.3];
  const Y = h => -h;                // la fachada se dibuja con y hacia arriba
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(v => v.toFixed(2)).join(' ')}">`;
  s += `<title>Fachada de muestra ${m.nombre}</title>`;
  s += `<defs><linearGradient id="cielo-${m.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8EEF0"/><stop offset="1" stop-color="#F5F3EE"/></linearGradient></defs>`;
  s += `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="url(#cielo-${m.id})"/>`;
  s += `<rect x="${vb[0]}" y="0" width="${vb[2]}" height="0.5" fill="#CFD8C5"/>`;
  // cuerpo principal
  s += `<rect x="${-E}" y="${Y(H + P)}" width="${m.W + 2 * E}" height="${H + P}" fill="#EEEBE5" stroke="${COLOR.grafito}" stroke-width="0.03"/>`;
  // paño de hormigón alrededor de la entrada
  const ent = m.puertas.find(p => p.entrada);
  s += `<rect x="${ent.x - 0.6}" y="${Y(H + P + 0.25)}" width="${ent.w + 1.2}" height="${H + P + 0.25}" fill="${COLOR.hormigon}" stroke="${COLOR.grafito}" stroke-width="0.03"/>`;
  s += `<line x1="${-E}" y1="${Y(H)}" x2="${m.W + E}" y2="${Y(H)}" stroke="${COLOR.linea}" stroke-width="0.015"/>`;
  // aberturas del frente
  for (const v of m.ventanas.filter(v => v.o === 'h' && v.y0 >= m.D - 0.01)) {
    const base = v.ventanal ? 0.05 : 1.0, alto = v.ventanal ? 2.15 : 1.1;
    s += `<rect x="${v.x}" y="${Y(base + alto)}" width="${v.w}" height="${alto}" fill="#8FA7B3" stroke="${COLOR.grafito}" stroke-width="0.05"/>`;
    s += `<line x1="${v.x + v.w / 2}" y1="${Y(base + alto)}" x2="${v.x + v.w / 2}" y2="${Y(base)}" stroke="${COLOR.grafito}" stroke-width="0.03"/>`;
    s += `<path d="M${v.x + 0.15} ${Y(base + alto - 0.15)} l0.5 -0.0 M${v.x + 0.15} ${Y(base + alto - 0.3)} l0.3 0" stroke="#fff" stroke-opacity=".6" stroke-width="0.03"/>`;
  }
  s += `<rect x="${ent.x}" y="${Y(2.15)}" width="${ent.w}" height="2.15" fill="${COLOR.verde}" stroke="${COLOR.grafito}" stroke-width="0.05"/><circle cx="${ent.x + ent.w - 0.15}" cy="${Y(1.05)}" r="0.04" fill="#E4E1DB"/>`;
  // semicubiertos al frente o al costado
  for (const sc of m.semi) {
    const a = sc.x, b = sc.x + sc.w, losa = 2.75;
    s += `<rect x="${a}" y="${Y(losa + 0.25)}" width="${b - a}" height="0.25" fill="${COLOR.grafito}"/>`;
    for (const px of [a, b - 0.15]) s += `<rect x="${px}" y="${Y(losa)}" width="0.15" height="${losa}" fill="${COLOR.grafito}"/>`;
  }
  // plantas
  for (const px of [x0 - 0.3, x1 + 0.2]) s += `<ellipse cx="${px}" cy="${Y(0.35)}" rx="0.45" ry="0.38" fill="#8DA884"/>`;
  return s + '</svg>';
}

/* ---------------- Ficha para imprimir ---------------- */
function ficha(m, sup) {
  const filas = m.ambientes.map(a => `<tr><td>${a.n}</td><td>${n2(a.w)} × ${n2(a.h)}</td><td>${n2(a.w * a.h)} m²</td></tr>`).join('') +
    m.semi.map(s => `<tr class="semi"><td>${s.n} (semicubierta)</td><td>${n2(s.w)} × ${n2(s.h)}</td><td>${n2(s.w * s.h)} m²</td></tr>`).join('');
  return `<!doctype html>
<html lang="es-AR"><head><meta charset="utf-8"><title>${m.nombre} | Wiliam Construcciones</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@112..125,700..800&family=Public+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<style>
@page{size:A4 landscape;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:297mm;height:210mm}
body{font:400 9.5pt/1.4 "Public Sans",Arial,sans-serif;color:${COLOR.grafito};background:#fff;position:relative;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.banda{position:absolute;left:0;right:0;height:7mm;background:${COLOR.grafito}}
.banda::after{content:"";position:absolute;left:0;width:62%;height:1.6mm;background:${COLOR.verde}}
.banda.arriba{top:0}.banda.arriba::after{bottom:-1.6mm}
.banda.abajo{bottom:0}.banda.abajo::after{top:-1.6mm;left:auto;right:0;width:38%}
.hoja{position:absolute;inset:14mm 14mm 14mm 14mm;display:grid;grid-template-columns:96mm 1fr;gap:10mm}
h1{font:800 26pt/1 Archivo,Arial,sans-serif;font-stretch:120%;letter-spacing:-.02em}
.resumen{font-weight:600;margin:2mm 0 3mm;color:${COLOR.verde}}
.sup{display:grid;grid-template-columns:1fr 1fr;border:0.4mm solid ${COLOR.grafito};margin-bottom:4mm}
.sup div{padding:1.6mm 2.4mm;border-bottom:0.2mm solid ${COLOR.hormigon}}
.sup div:nth-child(odd){border-right:0.2mm solid ${COLOR.hormigon}}
.sup div:nth-last-child(-n+2){border-bottom:0}
.sup span{display:block;color:#5F676E;font-size:8pt}
.sup b{font:800 13pt Archivo,Arial,sans-serif;font-stretch:112%}
.fachada{border:0.3mm solid ${COLOR.hormigon};margin-bottom:4mm}
.fachada img{display:block;width:100%}
table{width:100%;border-collapse:collapse;font-size:8.3pt}
td{padding:0.9mm 0;border-bottom:0.2mm solid ${COLOR.hormigon}}
td:nth-child(2),td:nth-child(3){text-align:right;white-space:nowrap;padding-left:2mm}
tr.semi td{color:#5F676E}
.pedido{margin-top:4mm;background:${COLOR.verde};color:#fff;padding:3mm 4mm;display:flex;justify-content:space-between;align-items:center;gap:4mm}
.pedido b{font:800 12pt Archivo,Arial,sans-serif;font-stretch:115%}
.pedido span{font-size:8pt;opacity:.9}
.plano{display:flex;flex-direction:column;min-height:0}
.plano img{flex:1;min-height:0;width:100%;object-fit:contain}
.nota{font-size:7.5pt;color:#5F676E;margin-top:2mm;max-width:118mm}
.logo{position:absolute;right:14mm;bottom:11mm;width:30mm;background:#fff;padding:2mm 3mm}
.logo img{display:block;width:100%}
.etiqueta{font-size:8pt;color:#5F676E;margin-bottom:1mm}
</style></head><body>
<div class="banda arriba"></div>
<div class="hoja">
  <div>
    <p class="etiqueta">Plano de muestra</p>
    <h1>${m.nombre}</h1>
    <p class="resumen">${m.resumen}</p>
    <div class="sup">
      <div><span>Superficie cubierta</span><b>${n2(sup.cubierta)} m²</b></div>
      <div><span>Superficie semicubierta</span><b>${n2(sup.semicubierta)} m²</b></div>
      <div><span>Dormitorios</span><b>${sup.dormitorios}</b></div>
      <div><span>Baños</span><b>${sup.banos}</b></div>
    </div>
    <div class="fachada"><img src="${m.id}-fachada.svg" alt="Fachada de muestra ${m.nombre}"></div>
    <table>${filas}</table>
    <div class="pedido"><b>Pedí el presupuesto de este modelo</b><span>Por WhatsApp desde nuestra web</span></div>
  </div>
  <div class="plano">
    <img src="${m.id}.svg" alt="Plano de muestra ${m.nombre}">
    <p class="nota">Plano de muestra con medidas interiores aproximadas en metros. Cada casa se ajusta al lote, al código de edificación del municipio y a lo que necesita cada familia.</p>
  </div>
</div>
<div class="logo"><img src="../img/logo.png" alt="Wiliam Construcciones"></div>
<div class="banda abajo"></div>
</body></html>`;
}

/* ---------------- Salida ---------------- */
const resumen = [];
for (const m of MODELOS) {
  const sup = superficies(m);
  writeFileSync(join(AQUI, `${m.id}.svg`), plano(m));
  writeFileSync(join(AQUI, `${m.id}-fachada.svg`), fachada(m));
  writeFileSync(join(AQUI, `${m.id}-ficha.html`), ficha(m, sup));
  resumen.push({ id: m.id, nombre: m.nombre, resumen: m.resumen, cubierta: +sup.cubierta.toFixed(2), semicubierta: +sup.semicubierta.toFixed(2), dormitorios: sup.dormitorios, banos: sup.banos });
}
console.log(JSON.stringify(resumen, null, 1));
