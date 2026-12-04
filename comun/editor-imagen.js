/* Editor de imagen antes de mandar, como el de WhatsApp (4/12/2026, pedido de Budy: «que se pueda editar la
   imagen ahí mismo en el wsp de la web»).
   Lo usan el WhatsApp comercial (admin/whatsapp.html) y el panel de cada cliente (panel/).
   · Recortar (arrastrando las esquinas o los bordes) y girar de a 90°.
   · Dibujar a mano alzada con colores y tres grosores.
   · Escribir texto encima: color, tamaño y con o sin fondo; se mueve arrastrándolo y se cambia tocándolo.
   · Deshacer (también Ctrl+Z).
   Anda con mouse y con el dedo (eventos de puntero). Nunca toca el archivo original: devuelve uno nuevo y un
   «estado» con lo que se hizo, para que al volver a editar se siga desde el original sin perder calidad.
   Además, achicar(file) comprime una foto pesada antes de mandarla (más de 1,5 MB → JPG de hasta 2048 px).

   Uso:  const r = await EditorImagen.abrir(fileOriginal, estadoAnterior);   // null si tocó Cancelar
         if (r) { archivoParaMandar = r.file; estado = r.estado; }
         const liviano = await EditorImagen.achicar(archivo);                   // antes de mandar */
(function () {
  'use strict';
  if (window.EditorImagen) return;

  const LADO_EDITOR = 2560;            // el lado mayor con el que se trabaja (y sale) la imagen editada
  const LADO_ACHICADA = 2048;          // al comprimir una foto pesada
  const PESO_LIVIANO = 1.5 * 1048576;  // hasta acá una foto sale tal cual
  const EDITABLE = /^image\/(jpeg|png|webp)$/i;
  const COLORES = [['#ffffff', 'Blanco'], ['#0e1a33', 'Negro'], ['#ff3b30', 'Rojo'], ['#ffcc00', 'Amarillo'], ['#22c55e', 'Verde'], ['#2f6bff', 'Azul'], ['#ff2d95', 'Rosa']];
  const GROSORES = [[0.005, 'Trazo fino'], [0.011, 'Trazo mediano'], [0.022, 'Trazo grueso']];
  const TAMANOS = [[0.045, 'Letra chica'], [0.07, 'Letra mediana'], [0.1, 'Letra grande']];
  const FUENTE = (px) => '800 ' + px + 'px Archivo, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  const svg = (d, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>';
  const ICONO = {
    cerrar: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    deshacer: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    listo: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    recortar: svg('<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>'),
    dibujar: svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    texto: svg('<path d="M5 6V4h14v2"/><path d="M12 4v16"/><path d="M9 20h6"/>'),
    girar: svg('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
    completa: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    fondo: svg('<rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor" stroke="none" opacity=".28"/><path d="M8 9h8M12 9v7"/>')
  };

  const CSS = `
  .ei { padding: 0; border: 0; margin: auto; width: min(960px, calc(100vw - 24px)); height: min(820px, calc(100vh - 24px)); height: min(820px, calc(100dvh - 24px)); max-width: none; max-height: none; border-radius: 18px; background: #0b1730; color: #fff; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,.5); font-family: Archivo, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; -webkit-tap-highlight-color: transparent; }
  .ei[open] { display: flex; flex-direction: column; }
  .ei::backdrop { background: rgba(4,9,20,.86); }
  .ei button { font: inherit; color: inherit; -webkit-tap-highlight-color: transparent; }
  .ei button:focus-visible, .ei input:focus-visible { outline: 3px solid #00c2a8; outline-offset: 2px; }
  .ei-cab { display: flex; align-items: center; gap: 10px; padding: 10px 12px; flex: 0 0 auto; }
  .ei-cab b { flex: 1; min-width: 0; font-weight: 700; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ei-redondo { flex: 0 0 auto; width: 40px; height: 40px; border-radius: 50%; border: 0; background: rgba(255,255,255,.1); display: grid; place-items: center; cursor: pointer; padding: 0; }
  .ei-redondo svg { width: 20px; height: 20px; }
  .ei-redondo:disabled { opacity: .32; cursor: default; }
  .ei-listo { flex: 0 0 auto; height: 40px; border: 0; border-radius: 999px; padding: 0 16px 0 12px; display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(120deg,#2458e6,#007a6a); font-weight: 800 !important; font-size: 14.5px !important; cursor: pointer; box-shadow: 0 6px 18px rgba(0,122,106,.35); }
  .ei-listo svg { width: 19px; height: 19px; stroke-width: 2.6; }
  .ei-listo:disabled { opacity: .55; cursor: progress; }
  .ei-lienzo { position: relative; flex: 1 1 auto; min-height: 0; background: repeating-conic-gradient(#0e1d3b 0 25%, #0b1730 0 50%) 0 0 / 22px 22px; }
  .ei-lienzo canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; display: block; }
  .ei-lienzo[data-h="dibujar"] canvas { cursor: crosshair; }
  .ei-lienzo[data-h="texto"] canvas { cursor: text; }
  .ei-cargando { position: absolute; inset: 0; display: grid; place-items: center; color: rgba(255,255,255,.75); font-weight: 600; font-size: 14px; text-align: center; padding: 20px; }
  .ei-escribir { position: absolute; inset: 0; z-index: 2; background: rgba(4,9,20,.62); display: flex; flex-direction: column; align-items: center; padding: 18px 14px; }
  .ei-escribir input { width: min(560px, 100%); border: 0; border-bottom: 2px solid rgba(255,255,255,.6); background: transparent; text-align: center; font: 800 26px/1.2 Archivo, system-ui, sans-serif; padding: 8px 4px; outline: none; border-radius: 0; }
  .ei-escribir input:focus-visible { outline: none; border-bottom-color: #00c2a8; }
  .ei-escribir input::placeholder { color: rgba(255,255,255,.5); }
  .ei-escribir input.con-fondo { border: 0; border-radius: 10px; }
  .ei-escribir .ei-fila-esc { display: flex; gap: 10px; margin-top: 14px; }
  .ei-escribir .ei-fila-esc button { border: 0; border-radius: 999px; height: 38px; padding: 0 16px; font-weight: 700; font-size: 14px; cursor: pointer; background: rgba(255,255,255,.14); }
  .ei-escribir .ei-fila-esc button.ei-ok { background: #fff; color: #0e1a33; }
  .ei-ayuda { flex: 0 0 auto; margin: 0; padding: 8px 14px 0; text-align: center; font-size: 12.5px; font-weight: 600; color: rgba(255,255,255,.72); min-height: 26px; }
  .ei-opciones { flex: 0 0 auto; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 14px; padding: 8px 12px 2px; min-height: 52px; }
  .ei-opciones:empty { min-height: 0; padding: 0; }
  .ei-grupo { display: flex; align-items: center; gap: 6px; }
  .ei-color { width: 30px; height: 30px; border-radius: 50%; border: 2px solid rgba(255,255,255,.85); padding: 0; cursor: pointer; transition: transform .12s; }
  .ei-color[aria-pressed="true"] { transform: scale(1.18); box-shadow: 0 0 0 3px #0b1730, 0 0 0 5px #00c2a8; }
  .ei-tam { width: 36px; height: 36px; border-radius: 50%; border: 0; background: rgba(255,255,255,.1); display: grid; place-items: center; cursor: pointer; padding: 0; }
  .ei-tam i { display: block; border-radius: 50%; background: currentColor; }
  .ei-tam span { font-weight: 800; line-height: 1; }
  .ei-tam[aria-pressed="true"] { background: rgba(0,194,168,.24); box-shadow: inset 0 0 0 2px #00c2a8; }
  .ei-accion { height: 38px; border: 0; border-radius: 999px; padding: 0 14px 0 11px; display: inline-flex; align-items: center; gap: 7px; background: rgba(255,255,255,.12); font-weight: 700; font-size: 13.5px; cursor: pointer; }
  .ei-accion svg { width: 18px; height: 18px; }
  .ei-accion[aria-pressed="true"] { background: rgba(0,194,168,.24); box-shadow: inset 0 0 0 2px #00c2a8; }
  .ei-herr { flex: 0 0 auto; display: flex; justify-content: center; gap: 6px; padding: 8px 12px calc(10px + env(safe-area-inset-bottom)); }
  .ei-herr button { flex: 0 1 110px; border: 0; background: none; border-radius: 14px; padding: 7px 6px 6px; display: grid; justify-items: center; gap: 3px; cursor: pointer; font-size: 12.5px; font-weight: 700; color: rgba(255,255,255,.78); }
  .ei-herr button svg { width: 24px; height: 24px; }
  .ei-herr button[aria-pressed="true"] { color: #00c2a8; background: rgba(0,194,168,.14); }
  @media (max-width: 640px) {
    .ei { width: 100vw; height: 100vh; height: 100dvh; border-radius: 0; }
    .ei-escribir input { font-size: 22px; }
  }
  @media (prefers-reduced-motion: reduce) { .ei-color { transition: none; } }`;

  // ---------- Herramientas comunes ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const nombreJpg = (n) => String(n || 'imagen').replace(/\.[a-z0-9]{2,5}$/i, '') + '.jpg';
  const aBlob = (cv, tipo, q) => new Promise((ok) => cv.toBlob(ok, tipo, q));
  const contraste = (hex) => { const n = parseInt(hex.slice(1), 16); const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; return l > 0.62 ? '#0e1a33' : '#ffffff'; };
  function cargarImagen(file) {
    return new Promise((ok, mal) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => ok({ img, soltar: () => URL.revokeObjectURL(url) });
      img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('Esta imagen no se puede abrir en este navegador.')); };
      img.src = url;
    });
  }
  const estadoVacio = () => ({ rot: 0, recorte: { x: 0, y: 0, w: 1, h: 1 }, trazos: [], textos: [] });
  const copiar = (st) => JSON.parse(JSON.stringify(st, (k, v) => (k === '_caja' ? undefined : v)));
  const sinCambios = (st) => !st.rot && !st.trazos.length && !st.textos.length && st.recorte.x < 1e-4 && st.recorte.y < 1e-4 && st.recorte.w > 0.9999 && st.recorte.h > 0.9999;

  // Las coordenadas se guardan de 0 a 1 sobre la imagen ya girada (sin recortar): así el recorte se puede cambiar
  // después de dibujar sin que se muevan los dibujos. Grosores y letras van como parte del lado mayor.
  function girarEstado(st) {
    const r = st.recorte;
    st.recorte = { x: 1 - (r.y + r.h), y: r.x, w: r.h, h: r.w };
    st.trazos.forEach((t) => { for (let i = 0; i < t.pts.length; i += 2) { const u = t.pts[i], v = t.pts[i + 1]; t.pts[i] = 1 - v; t.pts[i + 1] = u; } });
    st.textos.forEach((t) => { const u = t.x; t.x = 1 - t.y; t.y = u; });
    st.rot = (st.rot + 90) % 360;
  }
  function armarBase(img, rot) {
    const iw = img.naturalWidth, ih = img.naturalHeight, s = Math.min(1, LADO_EDITOR / Math.max(iw, ih));
    const w = Math.max(1, Math.round(iw * s)), h = Math.max(1, Math.round(ih * s)), de_costado = rot % 180 !== 0;
    const c = document.createElement('canvas'); c.width = de_costado ? h : w; c.height = de_costado ? w : h;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.translate(c.width / 2, c.height / 2); x.rotate(rot * Math.PI / 180); x.drawImage(img, -w / 2, -h / 2, w, h);
    c.rot = rot; return c;
  }
  function dibujarTrazo(c, t, RW, RH, L) {
    const p = t.pts; if (!p.length) return;
    c.strokeStyle = c.fillStyle = t.color; c.lineWidth = t.g * L; c.lineCap = 'round'; c.lineJoin = 'round';
    if (p.length === 2) { c.beginPath(); c.arc(p[0] * RW, p[1] * RH, t.g * L / 2, 0, Math.PI * 2); c.fill(); return; }
    c.beginPath(); c.moveTo(p[0] * RW, p[1] * RH);
    // Curva suave por los puntos medios (el trazo no queda «quebrado» cuando el dedo va rápido).
    for (let i = 2; i < p.length - 2; i += 2) { const mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2; c.quadraticCurveTo(p[i] * RW, p[i + 1] * RH, mx * RW, my * RH); }
    c.lineTo(p[p.length - 2] * RW, p[p.length - 1] * RH); c.stroke();
  }
  function dibujarTexto(c, t, RW, RH, L, escala) {
    const px = t.tam * L, x = t.x * RW, y = t.y * RH;
    c.font = FUENTE(px); c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(t.txt).width, padX = px * 0.38, padY = px * 0.2;
    t._caja = { x: x - w / 2 - padX, y: y - px * 0.6 - padY, w: w + padX * 2, h: px * 1.2 + padY * 2 };
    if (t.fondo) {
      const b = t._caja, r = px * 0.3;
      c.fillStyle = t.color; c.beginPath(); c.moveTo(b.x + r, b.y); c.arcTo(b.x + b.w, b.y, b.x + b.w, b.y + b.h, r); c.arcTo(b.x + b.w, b.y + b.h, b.x, b.y + b.h, r); c.arcTo(b.x, b.y + b.h, b.x, b.y, r); c.arcTo(b.x, b.y, b.x + b.w, b.y, r); c.closePath(); c.fill();
      c.fillStyle = contraste(t.color); c.fillText(t.txt, x, y + px * 0.04);
    } else {
      // Sombra suave para que se lea sobre cualquier foto (la sombra no se escala con el lienzo: va a mano).
      c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = px * 0.14 * escala; c.shadowOffsetY = px * 0.03 * escala;
      c.fillStyle = t.color; c.fillText(t.txt, x, y + px * 0.04); c.restore();
    }
  }
  function dibujarTodo(c, base, st, escala) {
    const RW = base.width, RH = base.height, L = Math.max(RW, RH);
    c.drawImage(base, 0, 0);
    st.trazos.forEach((t) => dibujarTrazo(c, t, RW, RH, L));
    st.textos.forEach((t) => dibujarTexto(c, t, RW, RH, L, escala));
  }

  // ---------- Comprimir una foto pesada antes de mandarla ----------
  async function achicar(file) {
    if (!file || !EDITABLE.test(file.type || '') || file.size <= PESO_LIVIANO) return file;
    let carga = null;
    try {
      carga = await cargarImagen(file);
      const { img } = carga, s = Math.min(1, LADO_ACHICADA / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
      let blob = null;
      for (const q of [0.86, 0.76, 0.64]) { blob = await aBlob(c, 'image/jpeg', q); if (blob && blob.size <= PESO_LIVIANO) break; }
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], nombreJpg(file.name), { type: 'image/jpeg', lastModified: Date.now() });
    } catch (e) { return file; } finally { if (carga) carga.soltar(); }
  }

  // ---------- El editor ----------
  let dlg = null, q = null;
  function armarDialogo() {
    if (dlg) return;
    const est = document.createElement('style'); est.textContent = CSS; document.head.appendChild(est);
    dlg = document.createElement('dialog'); dlg.className = 'ei'; dlg.setAttribute('aria-label', 'Editar la imagen');
    dlg.innerHTML = '<div class="ei-cab">'
      + '<button type="button" class="ei-redondo" data-ei="cancelar" aria-label="Cancelar sin guardar los cambios" title="Cancelar">' + ICONO.cerrar + '</button>'
      + '<b>Editar imagen</b>'
      + '<button type="button" class="ei-redondo" data-ei="deshacer" aria-label="Deshacer" title="Deshacer (Ctrl+Z)">' + ICONO.deshacer + '</button>'
      + '<button type="button" class="ei-listo" data-ei="listo">' + ICONO.listo + 'Listo</button></div>'
      + '<div class="ei-lienzo"><canvas></canvas><div class="ei-cargando">Abriendo la imagen…</div>'
      + '<div class="ei-escribir" hidden><input type="text" maxlength="120" placeholder="Escribí el texto" enterkeyhint="done" autocomplete="off" aria-label="Texto para poner en la imagen">'
      + '<div class="ei-fila-esc"><button type="button" data-ei="texto-no">Cancelar</button><button type="button" class="ei-ok" data-ei="texto-ok">Poner texto</button></div></div></div>'
      + '<p class="ei-ayuda" aria-live="polite"></p><div class="ei-opciones"></div>'
      + '<div class="ei-herr" role="toolbar" aria-label="Herramientas">'
      + '<button type="button" data-herr="recortar" aria-pressed="false">' + ICONO.recortar + 'Recortar</button>'
      + '<button type="button" data-herr="dibujar" aria-pressed="false">' + ICONO.dibujar + 'Dibujar</button>'
      + '<button type="button" data-herr="texto" aria-pressed="false">' + ICONO.texto + 'Texto</button></div>';
    document.body.appendChild(dlg);
    q = (s) => dlg.querySelector(s);
  }

  function abrir(original, estadoPrevio) {
    armarDialogo();
    if (dlg.open) return Promise.resolve(null);
    return new Promise((resolver) => {
      const lienzo = q('.ei-lienzo'), cv = q('canvas'), ctx = cv.getContext('2d');
      const escribir = q('.ei-escribir'), entrada = q('.ei-escribir input');
      let st = estadoPrevio ? copiar(estadoPrevio) : estadoVacio();
      const historia = [];
      let carga = null, base = null, herr = '', color = COLORES[2][0], grosor = GROSORES[1][0], nivel = 1, fondo = false;
      let colorTexto = COLORES[0][0], elegido = null, gesto = null, editando = null, W = 0, H = 0, dpr = 1, vista = null, pedido = 0, terminado = false;

      const guardar = (antes) => { historia.push(antes || copiar(st)); if (historia.length > 60) historia.shift(); pintarCab(); };
      const pintarCab = () => { q('[data-ei="deshacer"]').disabled = !historia.length; };
      // Letra y grosor van en proporción a lo que se ve (el recorte), no a la imagen entera: si se recortó un
      // pedacito, el texto no sale gigante.
      const ladoVisible = () => { const r = st.recorte, RW = base.width, RH = base.height; return Math.max(r.w * RW, r.h * RH) / Math.max(RW, RH); };
      const tamDe = (n) => TAMANOS[n][0] * ladoVisible();
      // Que el texto entre en lo recortado (si es más ancho, queda centrado).
      function encajar(t) {
        if (!base) return;
        const RW = base.width, RH = base.height, L = Math.max(RW, RH), r = st.recorte;
        ctx.save(); ctx.font = FUENTE(t.tam * L); const w = ctx.measureText(t.txt).width + t.tam * L * 0.8; ctx.restore();
        const mw = w / 2 / RW, mh = t.tam * L * 0.85 / RH;
        t.x = mw * 2 >= r.w ? r.x + r.w / 2 : clamp(t.x, r.x + mw, r.x + r.w - mw);
        t.y = mh * 2 >= r.h ? r.y + r.h / 2 : clamp(t.y, r.y + mh, r.y + r.h - mh);
      }

      function medir() {
        const r = lienzo.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 3);
        W = r.width; H = r.height; cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
        pintar();
      }
      const pedirPintar = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; pintar(); }); };
      function pintar() {
        if (!base || !W || !H) return;
        const RW = base.width, RH = base.height, rec = st.recorte;
        const reg = herr === 'recortar' ? { x: 0, y: 0, w: RW, h: RH } : { x: rec.x * RW, y: rec.y * RH, w: rec.w * RW, h: rec.h * RH };
        const pad = herr === 'recortar' ? 26 : 12;
        const k = Math.max(0.01, Math.min((W - pad * 2) / reg.w, (H - pad * 2) / reg.h));
        const ox = (W - reg.w * k) / 2, oy = (H - reg.h * k) / 2;
        vista = { k, ox, oy, rx: reg.x, ry: reg.y };
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (ox - reg.x * k), dpr * (oy - reg.y * k));
        ctx.save(); ctx.beginPath(); ctx.rect(reg.x, reg.y, reg.w, reg.h); ctx.clip();
        dibujarTodo(ctx, base, st, dpr * k);
        ctx.restore();
        if (herr === 'texto' && elegido && elegido._caja && !editando) {
          const b = elegido._caja; ctx.setLineDash([8 / k, 6 / k]); ctx.lineWidth = 2 / k; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeRect(b.x, b.y, b.w, b.h); ctx.setLineDash([]);
        }
        if (herr === 'recortar') pintarMarco(RW, RH);
      }
      function marcoEnPantalla() {
        const r = st.recorte, RW = base.width, RH = base.height, k = vista.k;
        return { x: vista.ox + r.x * RW * k, y: vista.oy + r.y * RH * k, w: r.w * RW * k, h: r.h * RH * k };
      }
      function pintarMarco(RW, RH) {
        const k = vista.k, m = marcoEnPantalla();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = 'rgba(4,9,20,.62)'; ctx.beginPath(); ctx.rect(vista.ox, vista.oy, RW * k, RH * k); ctx.rect(m.x, m.y, m.w, m.h); ctx.fill('evenodd');
        ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; ctx.beginPath();
        for (let i = 1; i < 3; i++) { ctx.moveTo(m.x + m.w * i / 3, m.y); ctx.lineTo(m.x + m.w * i / 3, m.y + m.h); ctx.moveTo(m.x, m.y + m.h * i / 3); ctx.lineTo(m.x + m.w, m.y + m.h * i / 3); }
        ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(m.x, m.y, m.w, m.h);
        // Esquinas y centros de los bordes en verde agua: son lo que se agarra.
        const L = Math.min(22, m.w / 3, m.h / 3); ctx.strokeStyle = '#00c2a8'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
        [[m.x, m.y, 1, 1], [m.x + m.w, m.y, -1, 1], [m.x, m.y + m.h, 1, -1], [m.x + m.w, m.y + m.h, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.moveTo(x, y + sy * L); ctx.lineTo(x, y); ctx.lineTo(x + sx * L, y); });
        const cx = m.x + m.w / 2, cy = m.y + m.h / 2, l2 = Math.min(10, m.w / 6, m.h / 6);
        ctx.moveTo(cx - l2, m.y); ctx.lineTo(cx + l2, m.y); ctx.moveTo(cx - l2, m.y + m.h); ctx.lineTo(cx + l2, m.y + m.h);
        ctx.moveTo(m.x, cy - l2); ctx.lineTo(m.x, cy + l2); ctx.moveTo(m.x + m.w, cy - l2); ctx.lineTo(m.x + m.w, cy + l2);
        ctx.stroke(); ctx.lineCap = 'butt';
      }

      // ---------- Opciones de cada herramienta ----------
      const AYUDA = {
        '': 'Elegí abajo qué hacer: recortar, dibujar o escribir.',
        recortar: 'Arrastrá las esquinas o los bordes. Arrastrá el centro para moverlo.',
        dibujar: 'Dibujá con el dedo o con el mouse.',
        texto: 'Tocá la imagen para escribir. Arrastrá un texto para moverlo, o tocalo para cambiarlo.'
      };
      function botonesColor(actual) {
        return '<div class="ei-grupo" role="group" aria-label="Color">' + COLORES.map(([c, n]) => '<button type="button" class="ei-color" data-color="' + c + '" style="background:' + c + '" aria-label="' + n + '" title="' + n + '" aria-pressed="' + (c === actual) + '"></button>').join('') + '</div>';
      }
      function pintarOpciones() {
        q('.ei-ayuda').textContent = AYUDA[herr];
        dlg.querySelectorAll('[data-herr]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.herr === herr)));
        lienzo.dataset.h = herr;
        const o = q('.ei-opciones');
        if (herr === 'recortar') o.innerHTML = '<button type="button" class="ei-accion" data-ei="girar">' + ICONO.girar + 'Girar</button><button type="button" class="ei-accion" data-ei="completa">' + ICONO.completa + 'Sin recorte</button>';
        else if (herr === 'dibujar') o.innerHTML = botonesColor(color) + '<div class="ei-grupo" role="group" aria-label="Grosor">' + GROSORES.map(([g, n], i) => '<button type="button" class="ei-tam" data-grosor="' + g + '" aria-label="' + n + '" title="' + n + '" aria-pressed="' + (g === grosor) + '"><i style="width:' + (5 + i * 5) + 'px;height:' + (5 + i * 5) + 'px"></i></button>').join('') + '</div>';
        else if (herr === 'texto') o.innerHTML = botonesColor(colorTexto) + '<div class="ei-grupo" role="group" aria-label="Tamaño de la letra">' + TAMANOS.map(([t, n], i) => '<button type="button" class="ei-tam" data-tam="' + i + '" aria-label="' + n + '" title="' + n + '" aria-pressed="' + (i === nivel) + '"><span style="font-size:' + (12 + i * 4) + 'px">A</span></button>').join('')
          + '<button type="button" class="ei-tam" data-ei="fondo" aria-label="Texto con fondo" title="Texto con fondo" aria-pressed="' + fondo + '">' + ICONO.fondo + '</button></div>';
        else o.innerHTML = '';
        pedirPintar();
      }
      function elegirHerr(h) { herr = herr === h ? '' : h; if (herr !== 'texto') elegido = null; pintarOpciones(); }

      // ---------- Texto ----------
      function abrirEscritura(t, enX, enY) {
        editando = t ? { t } : { nuevo: true, x: enX, y: enY };
        entrada.value = t ? t.txt : '';
        if (t) { colorTexto = t.color; nivel = t.nivel != null ? t.nivel : 1; fondo = !!t.fondo; pintarOpciones(); }
        estiloEntrada(); escribir.hidden = false; entrada.focus(); pedirPintar();
      }
      function estiloEntrada() {
        entrada.classList.toggle('con-fondo', fondo);
        entrada.style.background = fondo ? colorTexto : 'transparent';
        entrada.style.color = fondo ? contraste(colorTexto) : colorTexto;
        entrada.style.textShadow = fondo ? 'none' : '0 1px 6px rgba(0,0,0,.55)';
      }
      function cerrarEscritura(poner) {
        if (!editando) return;
        const txt = entrada.value.replace(/\s+/g, ' ').trim(), e = editando; editando = null; escribir.hidden = true;
        if (poner) {
          if (e.t) {
            const cambia = txt !== e.t.txt || colorTexto !== e.t.color || nivel !== e.t.nivel || fondo !== !!e.t.fondo;
            if (cambia) {
              guardar(); const i = st.textos.indexOf(e.t);
              if (!txt) { st.textos.splice(i, 1); elegido = null; }
              else { if (nivel !== e.t.nivel) e.t.tam = tamDe(nivel); Object.assign(e.t, { txt, color: colorTexto, nivel, fondo }); encajar(e.t); }
            }
          } else if (txt) { guardar(); const t = { txt, x: e.x, y: e.y, color: colorTexto, tam: tamDe(nivel), nivel, fondo }; encajar(t); st.textos.push(t); elegido = t; }
        }
        pedirPintar();
      }

      // ---------- Puntero (mouse, dedo o lápiz) ----------
      function enImagen(e) {
        const r = cv.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
        return { sx, sy, x: (sx - vista.ox) / vista.k + vista.rx, y: (sy - vista.oy) / vista.k + vista.ry };
      }
      function bordes(sx, sy, tacto) {
        const m = marcoEnPantalla(), tol = tacto ? 26 : 14;
        const dentroY = sy > m.y - tol && sy < m.y + m.h + tol, dentroX = sx > m.x - tol && sx < m.x + m.w + tol;
        let l = dentroY && Math.abs(sx - m.x) < tol, r = dentroY && Math.abs(sx - (m.x + m.w)) < tol;
        let t = dentroX && Math.abs(sy - m.y) < tol, b = dentroX && Math.abs(sy - (m.y + m.h)) < tol;
        if (l && r) { if (Math.abs(sx - m.x) < Math.abs(sx - m.x - m.w)) r = false; else l = false; }
        if (t && b) { if (Math.abs(sy - m.y) < Math.abs(sy - m.y - m.h)) b = false; else t = false; }
        if (l || r || t || b) return { l, r, t, b };
        if (sx > m.x && sx < m.x + m.w && sy > m.y && sy < m.y + m.h) return { mover: true };
        return null;
      }
      const CURSOR = (f) => (!f ? '' : f.mover ? 'move' : (f.l && f.t) || (f.r && f.b) ? 'nwse-resize' : (f.r && f.t) || (f.l && f.b) ? 'nesw-resize' : f.l || f.r ? 'ew-resize' : 'ns-resize');
      function textoEn(p) {
        const tol = 10 / vista.k;
        for (let i = st.textos.length - 1; i >= 0; i--) { const b = st.textos[i]._caja; if (b && p.x > b.x - tol && p.x < b.x + b.w + tol && p.y > b.y - tol && p.y < b.y + b.h + tol) return st.textos[i]; }
        return null;
      }
      cv.addEventListener('pointerdown', (e) => {
        if (gesto || !base || editando || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const p = enImagen(e), RW = base.width, RH = base.height;
        if (herr === 'recortar') {
          const f = bordes(p.sx, p.sy, e.pointerType !== 'mouse'); if (!f) return;
          gesto = { tipo: 'recorte', f, desde: p, r0: Object.assign({}, st.recorte), antes: copiar(st) };
        } else if (herr === 'dibujar') {
          const t = { color, g: grosor * ladoVisible(), pts: [p.x / RW, p.y / RH] };
          gesto = { tipo: 'trazo', t, ult: p, antes: copiar(st) }; st.trazos.push(t);
        } else if (herr === 'texto') {
          const t = textoEn(p); elegido = t || elegido;
          gesto = { tipo: 'texto', t, desde: p, x0: t ? t.x : 0, y0: t ? t.y : 0, movio: false, antes: copiar(st) };
        } else return;
        gesto.id = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
        e.preventDefault(); pedirPintar();
      });
      cv.addEventListener('pointermove', (e) => {
        if (!base || !vista) return;
        if (!gesto) { if (herr === 'recortar') cv.style.cursor = CURSOR(bordes(enImagen(e).sx, enImagen(e).sy, false)); else if (herr === 'texto') cv.style.cursor = textoEn(enImagen(e)) ? 'move' : ''; return; }
        if (e.pointerId !== gesto.id) return;
        const RW = base.width, RH = base.height;
        if (gesto.tipo === 'trazo') {
          const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
          for (const ev of (evs.length ? evs : [e])) { const p = enImagen(ev); if (Math.hypot(p.sx - gesto.ult.sx, p.sy - gesto.ult.sy) < 1.5) continue; gesto.t.pts.push(p.x / RW, p.y / RH); gesto.ult = p; }
        } else {
          const p = enImagen(e), dx = (p.x - gesto.desde.x) / RW, dy = (p.y - gesto.desde.y) / RH;
          if (gesto.tipo === 'recorte') {
            const r0 = gesto.r0, f = gesto.f, MW = Math.min(r0.w, 48 / (RW * vista.k)), MH = Math.min(r0.h, 48 / (RH * vista.k));
            let { x, y, w, h } = r0;
            if (f.mover) { x = clamp(r0.x + dx, 0, 1 - r0.w); y = clamp(r0.y + dy, 0, 1 - r0.h); }
            else {
              if (f.l) { x = clamp(r0.x + dx, 0, r0.x + r0.w - MW); w = r0.w + r0.x - x; }
              if (f.r) w = clamp(r0.w + dx, MW, 1 - r0.x);
              if (f.t) { y = clamp(r0.y + dy, 0, r0.y + r0.h - MH); h = r0.h + r0.y - y; }
              if (f.b) h = clamp(r0.h + dy, MH, 1 - r0.y);
            }
            st.recorte = { x, y, w, h };
          } else if (gesto.t) {
            if (Math.hypot(p.sx - gesto.desde.sx, p.sy - gesto.desde.sy) > 5) gesto.movio = true;
            if (gesto.movio) { gesto.t.x = clamp(gesto.x0 + dx, 0, 1); gesto.t.y = clamp(gesto.y0 + dy, 0, 1); }
          } else if (Math.hypot(p.sx - gesto.desde.sx, p.sy - gesto.desde.sy) > 5) gesto.movio = true;
        }
        pedirPintar();
      });
      function soltar(e, cancelado) {
        if (!gesto || e.pointerId !== gesto.id) return;
        const g = gesto; gesto = null;
        if (g.tipo === 'trazo') guardar(g.antes);
        else if (g.tipo === 'recorte') { if (JSON.stringify(g.r0) !== JSON.stringify(st.recorte)) guardar(g.antes); }
        else if (g.tipo === 'texto') {
          if (g.movio && g.t) guardar(g.antes);
          else if (!cancelado && !g.movio) {
            if (g.t) abrirEscritura(g.t);
            else { const p = enImagen(e); abrirEscritura(null, clamp(p.x / base.width, 0.02, 0.98), clamp(p.y / base.height, 0.02, 0.98)); }
          }
        }
        pedirPintar();
      }
      cv.addEventListener('pointerup', (e) => soltar(e, false));
      cv.addEventListener('pointercancel', (e) => soltar(e, true));

      // ---------- Botones ----------
      function deshacer() {
        if (!historia.length || gesto) return;
        if (editando) cerrarEscritura(false);
        st = historia.pop(); elegido = null;
        if (base && base.rot !== st.rot) base = armarBase(carga.img, st.rot);
        pintarCab(); pedirPintar();
      }
      async function listo() {
        if (editando) cerrarEscritura(true);
        if (!base) return;
        if (sinCambios(st)) return terminar({ file: original, estado: null });
        const b = q('[data-ei="listo"]'); b.disabled = true; b.lastChild.textContent = 'Guardando…';
        try {
          const RW = base.width, RH = base.height, r = st.recorte;
          const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(r.w * RW)); c.height = Math.max(1, Math.round(r.h * RH));
          const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
          x.translate(-r.x * RW, -r.y * RH); dibujarTodo(x, base, st, 1);
          const blob = await aBlob(c, 'image/jpeg', 0.9);
          if (!blob) throw new Error('sin imagen');
          terminar({ file: new File([blob], nombreJpg(original.name), { type: 'image/jpeg', lastModified: Date.now() }), estado: copiar(st) });
        } catch (e) { b.disabled = false; b.lastChild.textContent = 'Listo'; q('.ei-ayuda').textContent = 'No se pudo guardar la imagen editada. Probá de nuevo.'; }
      }
      function clicks(e) {
        const h = e.target.closest('[data-herr]'); if (h) { if (editando) cerrarEscritura(true); elegirHerr(h.dataset.herr); return; }
        const c = e.target.closest('[data-color]');
        if (c) {
          if (herr === 'dibujar') color = c.dataset.color;
          else { colorTexto = c.dataset.color; if (elegido && !editando && elegido.color !== colorTexto) { guardar(); elegido.color = colorTexto; } estiloEntrada(); }
          pintarOpciones(); if (editando) entrada.focus(); return;
        }
        const g = e.target.closest('[data-grosor]'); if (g) { grosor = +g.dataset.grosor; pintarOpciones(); return; }
        const t = e.target.closest('[data-tam]');
        if (t) { nivel = +t.dataset.tam; if (elegido && !editando && elegido.nivel !== nivel) { guardar(); elegido.nivel = nivel; elegido.tam = tamDe(nivel); encajar(elegido); } pintarOpciones(); if (editando) entrada.focus(); return; }
        const a = e.target.closest('[data-ei]'); if (!a) return;
        const que = a.dataset.ei;
        if (que === 'cancelar') terminar(null);
        else if (que === 'listo') listo();
        else if (que === 'deshacer') deshacer();
        else if (que === 'girar' && base) { guardar(); girarEstado(st); base = armarBase(carga.img, st.rot); pedirPintar(); }
        else if (que === 'completa') { if (!sinCambios({ rot: 0, trazos: [], textos: [], recorte: st.recorte })) { guardar(); st.recorte = { x: 0, y: 0, w: 1, h: 1 }; pedirPintar(); } }
        else if (que === 'fondo') { fondo = !fondo; if (elegido && !editando) { guardar(); elegido.fondo = fondo; } estiloEntrada(); pintarOpciones(); if (editando) entrada.focus(); }
        else if (que === 'texto-ok') cerrarEscritura(true);
        else if (que === 'texto-no') cerrarEscritura(false);
      }
      function teclas(e) {
        if (e.target === entrada) { if (e.key === 'Enter') { e.preventDefault(); cerrarEscritura(true); } return; }
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); deshacer(); }
      }
      // Escape: si está escribiendo, cierra sólo el texto; si no, cancela la edición (nunca cierra la ventana de atrás).
      function alCancelar(e) { e.preventDefault(); if (editando) cerrarEscritura(false); else terminar(null); }
      const ro = new ResizeObserver(() => medir());

      function terminar(resultado) {
        if (terminado) return; terminado = true;
        dlg.removeEventListener('click', clicks); dlg.removeEventListener('keydown', teclas); dlg.removeEventListener('cancel', alCancelar);
        ro.disconnect(); if (pedido) cancelAnimationFrame(pedido);
        escribir.hidden = true; editando = null;
        if (dlg.open) dlg.close();
        if (carga) carga.soltar();
        // Los eventos del lienzo se pisan al reabrir: se clona para soltarlos.
        const nuevo = cv.cloneNode(false); cv.replaceWith(nuevo);
        resolver(resultado);
      }

      dlg.addEventListener('click', clicks); dlg.addEventListener('keydown', teclas); dlg.addEventListener('cancel', alCancelar);
      escribir.hidden = true; q('.ei-cargando').hidden = false; q('.ei-cargando').textContent = 'Abriendo la imagen…';
      q('[data-ei="listo"]').disabled = true; q('[data-ei="listo"]').lastChild.textContent = 'Listo'; pintarCab(); pintarOpciones();
      dlg.showModal(); q('[data-ei="listo"]').focus();
      ro.observe(lienzo);
      cargarImagen(original).then((c) => {
        if (terminado) { c.soltar(); return; }
        carga = c; base = armarBase(c.img, st.rot);
        q('.ei-cargando').hidden = true; q('[data-ei="listo"]').disabled = false; medir();
      }).catch((err) => { q('.ei-cargando').textContent = err.message + ' Cerrá y mandala sin editar.'; });
    });
  }

  window.EditorImagen = { abrir, achicar, puedeEditar: (f) => !!f && EDITABLE.test(f.type || '') };
})();
