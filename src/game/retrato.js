// Caritas de diálogo (11/11/2026): el mismo avatar del juego, dibujado grande (k = 16) y con una cara propia
// (ojos con iris y brillo, cejas, nariz, boca y arrugas) que cambia de expresión. Solo se usa en los diálogos:
// la tienda y el juego usan el avatar normal (`VR.av2Render` sin `_face`, nada cambia).
(function () {
  const EXPR = { // bt: inclinación de las cejas (+ = punta de adentro hacia abajo), by: altura de cejas, eo: apertura de ojos, boca
    neutral: { bt: 0, by: 0, eo: 1, m: 'n' }, feliz: { bt: -0.05, by: -0.08, eo: 0.55, m: 'f', squint: true }, enojado: { bt: 0.42, by: 0.1, eo: 0.72, m: 'e' },
    triste: { bt: -0.42, by: 0.02, eo: 0.82, m: 't' }, sorpresa: { bt: -0.1, by: -0.32, eo: 1.3, m: 'o' }, duda: { bt: 0.18, by: -0.04, eo: 0.9, m: 'd', one: true },
  };
  const EDAD = { ramona: 'mayor', cirilo: 'mayor', chela: 'mayor', chicho: 'mayor' };
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const cache = new Map();
  function face(E, open, edad, ojos, pass) {
    const p1 = pass !== 2, p2 = pass !== 1;
    return (c) => {
      const { hx, hy, paint, SH, skin, hair, fem, L } = c, ey = hy + 0.05, flat = { flat: true, sep: false, light: false };
      const dark = '#1a1410', lum = (h) => { const v = hex(h); return v[0] * 0.3 + v[1] * 0.6 + v[2] * 0.1; };
      const ell = (x, y, rx, ry, r = 0) => (g) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); };
      const line = (w, pts) => (g) => { g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); if (pts.length === 6) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else g.lineTo(pts[2], pts[3]); g.stroke(); };
      const lipC = fem ? '#b2444a' : SH(skin, 0.55), browC = lum(hair) > 150 ? '#8a7a68' : SH(hair, 0.85);
      // mejillas (mujeres y cuando está contento)
      if (p1 && (fem || E.m === 'f')) for (const s of [-1, 1]) paint(ell(hx + s * 1.2, hy + 1.0, 0.42, 0.24), mix(skin, '#e0606a', fem ? 0.28 : 0.2), flat);
      // barba (antes de la boca)
      const bc = SH(hair, 0.95);
      if (p1 && L.beard === 'barba') paint(ell(hx, hy + 1.85, 1.5, 0.95), bc, flat);
      if (p1 && (L.beard === 'candado' || L.beard === 'chivita')) paint(ell(hx, hy + 2.05, 0.5, 0.42), bc, flat);
      // ojos
      if (p2) for (const s of [-1, 1]) {
        const x = hx + s * 0.9;
        if (E.squint) { paint(line(0.17, [x - 0.46, ey + 0.1, x, ey - 0.38, x + 0.46, ey + 0.1]), dark, flat); }
        else {
          const ry = 0.3 * E.eo;
          paint(ell(x, ey, 0.48, ry), '#f6f2ea', flat);
          paint(ell(x + s * -0.02, ey + 0.02, 0.25, Math.min(0.27, ry * 0.95)), ojos, flat);
          paint(ell(x, ey + 0.02, 0.12, Math.min(0.13, ry * 0.5)), '#0d0a08', flat);
          paint(ell(x - 0.09, ey - 0.07, 0.065, 0.065), '#fff', flat);
          paint((g) => { g.lineWidth = fem ? 0.17 : 0.13; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, ey, 0.5, ry + 0.03, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); }, dark, flat);
          if (fem) paint(line(0.09, [x + s * 0.45, ey - 0.06, x + s * 0.68, ey - 0.2]), dark, flat);
          paint((g) => { g.lineWidth = 0.06; g.beginPath(); g.ellipse(x, ey + 0.02, 0.45, ry, 0, 0.15, Math.PI - 0.15); g.stroke(); }, SH(skin, 0.72), flat);
        }
        if (edad) paint(line(0.05, [x + s * 0.55, ey + 0.05, x + s * 0.85, ey + 0.0]), SH(skin, 0.72), flat), paint(line(0.05, [x + s * 0.55, ey + 0.18, x + s * 0.82, ey + 0.3]), SH(skin, 0.72), flat);
      }
      // cejas
      if (p2) for (const s of [-1, 1]) {
        const lift = E.one && s > 0 ? -0.22 : 0, yI = hy - 0.62 + E.by + E.bt * 0.45 + lift, yO = hy - 0.62 + E.by - E.bt * 0.25 + lift;
        if (L.cejas === 'rectas') paint(line(0.21, [hx + s * 0.28, yI + 0.02, hx + s * 0.85, (yI + yO) / 2 - 0.04, hx + s * 1.45, yO + 0.02]), browC, flat); // 08/12/2026: cejas rectas y tupidas
        else paint(line(fem ? 0.15 : 0.22, [hx + s * 0.3, yI, hx + s * 0.85, Math.min(yI, yO) - 0.1, hx + s * 1.45, yO + 0.05]), browC, flat);
      }
      // nariz
      if (p1 && L.nariz === 'ancha') { paint(line(0.13, [hx - 0.46, hy + 0.84, hx, hy + 1.08, hx + 0.46, hy + 0.84]), SH(skin, 0.6), flat); for (const s of [-1, 1]) paint(ell(hx + s * 0.24, hy + 0.97, 0.11, 0.07), SH(skin, 0.5), flat); paint(ell(hx, hy + 0.78, 0.2, 0.12), mix(skin, '#ffffff', 0.18), flat); } // 08/12/2026: nariz ancha de punta redonda
      else if (p1) paint(line(0.12, [hx - 0.26, hy + 0.88, hx, hy + 1.0, hx + 0.26, hy + 0.88]), SH(skin, 0.6), flat);
      if (p1 && L.pecas) for (const [x, y] of [[-0.55, 0.62], [-0.85, 0.8], [-1.2, 0.68], [-0.4, 0.85], [0.5, 0.65], [0.8, 0.82], [1.15, 0.7], [0.35, 0.88], [-1.0, 0.95], [1.0, 0.96], [0.0, 0.55]]) paint(ell(hx + x, hy + y, 0.04, 0.04), SH(skin, 0.84), flat); // pecas
      if (p1 && L.lunares) for (const [x, y] of L.lunares) paint(ell(hx + x, hy + y, 0.08, 0.08), SH(skin, 0.42), flat); // lunares
      if (p1) paint(line(0.08, [hx + 0.12, hy + 0.35, hx + 0.2, hy + 0.8]), SH(skin, 0.82), flat);
      if (p1 && edad) for (const s of [-1, 1]) paint(line(0.06, [hx + s * 0.95, hy + 1.0, hx + s * 1.1, hy + 1.6]), SH(skin, 0.74), flat);
      // bigote / candado
      if (p1 && (L.beard === 'bigote' || L.beard === 'candado')) { paint(ell(hx - 0.45, hy + 1.22, 0.55, 0.2, -0.2), bc, flat); paint(ell(hx + 0.45, hy + 1.22, 0.55, 0.2, 0.2), bc, flat); }
      // boca
      const my = hy + 1.62;
      const M = E.m;
      if (!p1) { /* la boca va en el primer pase */ } else if (open) {
        const rx = M === 'o' ? 0.34 : M === 'f' ? 0.62 : 0.5, ry = M === 'o' ? 0.46 : 0.3;
        paint(ell(hx, my + 0.05, rx, ry), '#3a1410', flat);
        if (M !== 'o') paint((g) => { g.beginPath(); g.rect(hx - rx * 0.8, my - ry * 0.85, rx * 1.6, ry * 0.5); g.fill(); }, '#f2eee4', flat);
        paint(ell(hx, my + ry * 0.55, rx * 0.55, ry * 0.4), '#c0605a', flat);
        paint((g) => { g.lineWidth = 0.1; g.beginPath(); g.ellipse(hx, my + 0.05, rx + 0.03, ry + 0.03, 0, 0, 7); g.stroke(); }, lipC, flat);
      } else if (M === 'f') {
        paint((g) => { g.beginPath(); g.moveTo(hx - 0.65, my - 0.05); g.quadraticCurveTo(hx, my + 0.62, hx + 0.65, my - 0.05); g.closePath(); g.fill(); }, '#f2eee4', flat);
        paint(line(0.13, [hx - 0.68, my - 0.08, hx, my + 0.5, hx + 0.68, my - 0.08]), lipC, flat);
      } else if (M === 'o') paint((g) => { g.lineWidth = 0.14; g.beginPath(); g.ellipse(hx, my + 0.05, 0.26, 0.34, 0, 0, 7); g.stroke(); }, lipC, flat);
      else if (M === 'e') paint(line(0.14, [hx - 0.5, my + 0.12, hx, my - 0.06, hx + 0.5, my + 0.12]), lipC, flat);
      else if (M === 't') paint(line(0.14, [hx - 0.5, my + 0.15, hx, my - 0.1, hx + 0.5, my + 0.15]), lipC, flat);
      else if (M === 'd') paint(line(0.14, [hx - 0.5, my + 0.1, hx, my, hx + 0.5, my - 0.12]), lipC, flat);
      else paint(line(0.14, [hx - 0.48, my - 0.02, hx, my + 0.16, hx + 0.48, my - 0.02]), lipC, flat);
      if (p1 && !open && L.labios === 'llenos' && M !== 'f' && M !== 'o') { const lc = L.labioC || lipC; paint((g) => { g.beginPath(); g.moveTo(hx - 0.5, my); g.quadraticCurveTo(hx, my + 0.42, hx + 0.5, my); g.quadraticCurveTo(hx, my + 0.12, hx - 0.5, my); g.fill(); }, lc, flat); paint((g) => { g.beginPath(); g.moveTo(hx - 0.55, my); g.quadraticCurveTo(hx - 0.25, my - 0.3, hx, my - 0.18); g.quadraticCurveTo(hx + 0.25, my - 0.3, hx + 0.55, my); g.quadraticCurveTo(hx, my + 0.1, hx - 0.55, my); g.fill(); }, SH(lc, 0.88), flat); paint(ell(hx - 0.12, my + 0.28, 0.14, 0.05), mix(lc, '#ffffff', 0.35), flat); paint(line(0.07, [hx - 0.55, my, hx, my + 0.08, hx + 0.55, my]), SH(lc, 0.55), flat); } // 08/12/2026: labios llenos
      // lentes
      if (p2 && L.lentes) { paint((g) => { g.beginPath(); for (const s of [-1, 1]) { g.roundRect ? g.roundRect(hx + (s < 0 ? -1.95 : 0.2), ey - 0.32, 1.75, 0.82, 0.25) : g.rect(hx + (s < 0 ? -1.95 : 0.2), ey - 0.32, 1.75, 0.82); } g.fill(); g.fillRect(hx - 0.25, ey - 0.15, 0.5, 0.14); }, '#16161c', flat); paint(line(0.07, [hx - 1.7, ey - 0.15, hx - 1.3, ey - 0.15]), '#6a7890', flat); }
      if (p2 && L.anteojos) paint((g) => { g.lineWidth = 0.11; g.beginPath(); for (const s of [-1, 1]) { g.roundRect ? g.roundRect(hx + (s < 0 ? -1.9 : 0.15), ey - 0.4, 1.75, 0.95, 0.3) : g.rect(hx + (s < 0 ? -1.9 : 0.15), ey - 0.4, 1.75, 0.95); } g.moveTo(hx - 0.15, ey - 0.05); g.lineTo(hx + 0.15, ey - 0.05); g.stroke(); }, '#2a2420', flat);
    };
  }
  // look: el del personaje; id: para el caché; exp: neutral | feliz | enojado | triste | sorpresa | duda; open: boca abierta (hablando)
  VR.retrato = (look, id, exp, open, color) => {
    const key = (id || JSON.stringify(look)) + (look.comic ? '|c' : '') + '|' + exp + '|' + (open ? 1 : 0);
    if (id && cache.has(key)) return cache.get(key);
    const E = EXPR[exp] || EXPR.neutral, K = 16, L = Object.assign({}, VR.AV2_DEFAULT, look, { _face: null });
    const ojos = look.ojos || (L.skin >= 4 ? '#2a1a10' : L.hairColor === 4 || L.hairColor === 8 ? '#4a7a98' : '#4a2e1a');
    L._face = face(E, open, EDAD[id], ojos, 1); L._face2 = face(E, open, EDAD[id], ojos, 2);
    const full = VR.av2Render(L, 'down', 'idle', 0, K), S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    const col = color || '#ffd84a', gr = g.createRadialGradient(S / 2, S * 0.35, 4, S / 2, S / 2, S * 0.8); gr.addColorStop(0, col); gr.addColorStop(1, '#14161c'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(full, 3 * K, 0.5 * K, 10 * K, 10 * K, 0, 4, S, S);
    const v = g.createLinearGradient(0, S * 0.7, 0, S); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = v; g.fillRect(0, 0, S, S);
    if (id) cache.set(key, c); return c;
  };
})();
// Retrato en alta (08/12/2026): la cara se dibuja aparte a 256×256, pintada con sombras suaves (desenfoque) en vez de
// agrandar el muñequito de la calle. Proporciones medidas sobre fotos reales (frente 1/3, ojos a mitad de la cabeza,
// nariz ancha a 2/3 de la distancia entre los ojos…). Usa los mismos datos del look que la persona de la calle.
// Por ahora: chicas con pelo largo o hasta los hombros; los demás siguen con el retrato de antes.
(function () {
  const HD_HAIR = { atado: 1, corto: 1, raya: 1, cortina: 1, ondCortina: 1, largo: 1, medio: 1, ladoLargo: 1 };
  const EXPR = { neutral: { by: -1.5, bt: -0.12, eo: 1, m: 'n', amable: 1 }, feliz: { by: -1.5, bt: -0.1, eo: 0.55, m: 'f', squint: true }, enojado: { by: 2, bt: 0.5, eo: 0.8, m: 'e' },
    triste: { by: 0, bt: -0.5, eo: 0.85, m: 't' }, sorpresa: { by: -5, bt: -0.1, eo: 1.3, m: 'o' }, duda: { by: -1, bt: 0.2, eo: 0.9, m: 'd', one: true } };
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const sh = (a, k) => '#' + hex(a).map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('');
  const rgba = (a, al) => 'rgba(' + hex(a).join(',') + ',' + al + ')';
  const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cache = new Map();
  VR.retratoHD = (look, id, exp, open, color, op) => { // op.capa: 'atras' (solo el pelo de atrás) o 'adelante' (sin fondo ni ropa), para el cuerpo entero
    op = op || {}; const capa = op.capa;
    const L = Object.assign({}, VR.AV2_DEFAULT, look), h0 = L.hair, MAP = { ondCortina: ['cortina', 1], ondulado: ['raya', 1], onduladoFlequillo: ['cortina', 1], rulos: ['raya', 1], bob: ['medio'], trenza: ['atado'], colita: ['atado'], colitaLado: ['atado'], colitaAlta: ['atado'], rodete: ['atado'], mediaCola: ['atado'], corto: ['corto'], degrade: ['corto'], rapado: ['corto'], peinadoAtras: ['corto'], flequillo: ['corto'], pelado: ['corto'] };
    if (MAP[h0]) { L.hair = MAP[h0][0]; if (MAP[h0][1]) L.ondas = true; } L._cola = h0; const corto = L.hair === 'corto', atado = L.hair === 'atado', m = L.gender === 'm'; // 08/12/2026: también chicos y pelo corto o atado
    if (!(HD_HAIR[L.hair] || corto || atado)) return null; const hat = L.hat && L.hat !== 'ninguno' ? L.hat : null; // 08/12/2026: gorras y sombreros encima
    const key = (id || JSON.stringify(look)) + '|' + exp + '|' + (open ? 1 : 0) + '|' + (capa || ''); if (cache.has(key)) return cache.get(key);
    const C = VR.AV2_CAT, CC = C, E = EXPR[exp] || EXPR.neutral, S = 256, c = document.createElement('canvas'); c.width = S; c.height = capa ? 420 : S; const g = c.getContext('2d'); if (look.comic && VR.comicCtx) VR.comicCtx(g, capa ? 3.4 : 2.4);
    const skin = L.pielHD || C.skin[L.skin], hair = L.peloHD || C.hairColor[L.hairColor], top = L.topHD || C.cloth[L.topColor % C.cloth.length], top2 = C.cloth[(L.topColor2 | 0) % C.cloth.length];
    const ojos = L.ojos || '#2a1a12', lipC0 = L.labioC || mix(skin, '#c0506a', 0.4), lipC = L.gender === 'm' ? mix(skin, '#a85a5a', 0.25) : (L.juvenil != null ? L.juvenil : 5) >= 3 ? mix(lipC0, skin, 0.38) : lipC0, R = rng(11 + L.hairColor * 31 + L.skin * 7);
    // medidas de la cara (px del retrato)
    const jv = L.juvenil != null ? L.juvenil : 5, J = (n) => jv >= n; // 08/12/2026: cara joven por pasos (1 proporciones, 2 nariz, 3 boca, 4 ojos, 5 sombras y cejas)
    const rd = L.caraRedonda ? 1 : 0, hv = L.parpado === 'pesado' ? 0.9 : 1, cx = 128, ca = L.caraAncho || 1, fw = 42 * ca, top0 = 40, brow = 86 + (L.cejaBaja ? 2 : 0) + (J(1) ? 5 : 0), ey = 99 + (J(1) ? 5 : 0), nose = 125 + (J(1) ? 1 : 0), my = 151 - (J(1) ? 3 : 0), chin = 184 - rd * 4 - (J(1) ? 6 : 0), ex = 23 * ca, ew = (J(4) ? 13.5 : 12.5) * (L.gender === 'm' ? 0.9 : 1);
    const P = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 6) g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.lineTo(p[0], p[1]); } g.closePath(); };
    const ell = (x, y, rx, ry, col, r = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); };
    const soft = (b, fn) => { g.save(); g.filter = 'blur(' + b + 'px)'; fn(); g.restore(); };
    const line = (col, w, fn) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); fn(); g.stroke(); };
    // fondo
    if (!capa) {const bg = g.createRadialGradient(cx, 80, 10, cx, 128, 190); bg.addColorStop(0, mix(color || '#ffd84a', '#ffffff', 0.15)); bg.addColorStop(1, '#14161c'); g.fillStyle = bg; g.fillRect(0, 0, S, S); }
    const inc = capa ? 0 : (L.inclina || 0) * Math.PI / 180; g.save(); g.translate(cx, 210); g.rotate(inc); g.translate(-cx, -210);
    const long = L.hair !== 'medio', bot = capa ? (long ? 360 : 196) : long ? 262 : 196;
    // pelo de atrás: una masa que pasa por detrás de la cabeza y cae sobre los hombros
    const back = () => (corto || atado) ? P([[cx, top0 - 30], [cx + fw + 12, top0 - 30, cx + fw + 8, ey + 10], [cx + fw - 6, ey + 30], [cx - fw + 6, ey + 30], [cx - fw - 8, ey + 10], [cx - fw - 12, top0 - 30, cx, top0 - 30]]) : P([[cx, 14], [cx + fw + 16, 14, cx + fw + 14, 70], [cx + fw + 30, 150, cx + fw + 34, bot], [cx - fw - 34, bot], [cx - fw - 30, 150, cx - fw - 14, 70], [cx - fw - 16, 14, cx, 14]]);
    const hb = g.createLinearGradient(0, 0, 0, c.height); hb.addColorStop(0, sh(hair, 0.9)); hb.addColorStop(1, sh(hair, 0.6)); if (capa !== 'adelante') { g.fillStyle = hb; back(); g.fill();
      if (capa === 'atras') { g.save(); back(); g.clip(); g.filter = 'blur(0.8px)'; for (let i = 0; i < 40; i++) { const x0 = cx + (R() * 2 - 1) * (fw + 24); g.globalAlpha = 0.35; g.strokeStyle = i % 3 ? sh(hair, 0.6) : mix(hair, '#ffffff', 0.25); g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx + (x0 - cx) * 0.3, 20); if (L.ondas) { g.quadraticCurveTo(x0, 60, x0, 100); for (let y = 100; y < bot; y += 16) g.quadraticCurveTo(x0 + (y % 32 < 16 ? 6 : -6), y + 8, x0, y + 16); } else g.quadraticCurveTo(x0, 80, x0 * 1.02 - cx * 0.02, bot); g.stroke(); } g.restore(); g.globalAlpha = 1;
        soft(4, () => ell(cx - 14, 40, 26, 9, 'rgba(255,255,255,.12)')); } }
    const sombrero = (deAtras) => { if (!hat) return; const hc = hat === 'piri' ? '#d8b870' : hat === 'casco' ? '#22252c' : C.cloth[(L.hatColor | 0) % C.cloth.length], hg = g.createLinearGradient(0, top0 - 40, 0, top0 + 10); hg.addColorStop(0, mix(hc, '#ffffff', 0.18)); hg.addColorStop(1, sh(hc, 0.8));
      if (hat === 'piri') { ell(cx, top0 - 4, fw + 34, 13, sh(hc, 0.9)); g.fillStyle = hg; P([[cx - fw - 2, top0 - 4], [cx - fw, top0 - 44, cx, top0 - 46], [cx + fw, top0 - 44, cx + fw + 2, top0 - 4]]); g.fill(); g.fillStyle = '#8a3a2a'; g.fillRect(cx - fw - 1, top0 - 12, fw * 2 + 2, 6); return; }
      g.fillStyle = hg; P([[cx - fw - 6, top0 + (hat === 'gorro' ? 12 : hat === 'casco' ? 40 : 2)], [cx - fw - 8, top0 - 44, cx, top0 - 46], [cx + fw + 8, top0 - 44, cx + fw + 6, top0 + (hat === 'gorro' ? 12 : hat === 'casco' ? 40 : 2)]]); g.fill();
      if (hat === 'gorro') { g.fillStyle = sh(hc, 0.85); g.fillRect(cx - fw - 6, top0 + 2, fw * 2 + 12, 11); }
      if (hat === 'casco' && !deAtras) { g.fillStyle = 'rgba(40,60,80,.55)'; P([[cx - fw + 2, top0 + 4], [cx, top0 - 2, cx + fw - 2, top0 + 4], [cx + fw - 4, ey + 10], [cx - fw + 4, ey + 10]]); g.fill(); }
      if ((hat === 'gorra' && !deAtras) || (hat === 'gorraAtras' && deAtras)) { ell(cx, top0 + 4, fw + 12, 8, sh(hc, 0.75)); ell(cx, top0 + 1, fw + 8, 5, hc); }
      ell(cx, top0 - 44, 4, 2.5, sh(hc, 0.7)); };
    if (capa === 'atras') { sombrero(true); g.restore(); return c; }
    // hombros y ropa
    if (!capa) {
    const torso = () => P([[-30, 300], [-20, 226, 50, 206], [cx - 26, 196], [cx + 26, 196], [206, 206], [276, 226, 286, 300]]);
    const tg = g.createLinearGradient(0, 196, 0, 256); tg.addColorStop(0, top); tg.addColorStop(1, sh(top, 0.65)); g.fillStyle = tg; torso(); g.fill();
    if (L.top === 'camiseta') { g.save(); torso(); g.clip(); g.fillStyle = top2; for (let x = -6; x < 7; x++) g.fillRect(cx - 5 + x * 20, 190, 9, 70); g.restore(); line('#2e6fc8', 6, () => { g.moveTo(cx - 24, 198); g.quadraticCurveTo(cx, 222, cx + 24, 198); }); }
    else if (L.top === 'campera' || L.top === 'hoodieAbierto' || L.top === 'puffer') { g.fillStyle = top2 === top ? sh(top, 0.45) : top2; P([[cx - 30, 256], [cx - 22, 198], [cx + 22, 198], [cx + 30, 256]]); g.fill(); line(sh(top, 0.5), 3, () => { g.moveTo(cx - 30, 256); g.lineTo(cx - 22, 200); g.moveTo(cx + 30, 256); g.lineTo(cx + 22, 200); }); line('#c8ccd4', 1.4, () => { g.setLineDash([2, 2]); g.moveTo(cx + 28, 256); g.lineTo(cx + 21, 203); }); g.setLineDash([]); }
    soft(5, () => ell(cx, 200, 40, 8, 'rgba(0,0,0,.35)'));
    }
    // cuello
    const ng = g.createLinearGradient(cx - 22, 0, cx + 22, 0); ng.addColorStop(0, sh(skin, 0.8)); ng.addColorStop(0.45, skin); ng.addColorStop(1, sh(skin, 0.72)); g.fillStyle = ng;
    P([[cx - 20 - (m ? 6 : 0), chin - 22], [cx - 22 - (m ? 6 : 0), 204], [cx, 210, cx + 22 + (m ? 6 : 0), 204], [cx + 20 + (m ? 6 : 0), chin - 22]]); g.fill();
    // cara: frente, sienes, pómulos, mandíbula suave y mentón redondo
    const face = () => P([[cx, top0 - 18], [cx + fw * 0.8, top0 - 18, cx + fw, top0 + 6, cx + fw, ey], [cx + fw * (1.03 + rd * 0.03), nose - 4, cx + fw * (0.96 + rd * 0.03), my - 10, cx + fw * 0.6, chin - 14], [cx + fw * (m ? 0.48 : 0.3), chin + 1, cx, chin], [cx - fw * (m ? 0.48 : 0.3), chin + 1, cx - fw * 0.6, chin - 14], [cx - fw * (0.96 + rd * 0.03), my - 10, cx - fw * (1.03 + rd * 0.03), nose - 4, cx - fw, ey], [cx - fw, top0 + 6, cx - fw * 0.8, top0 - 18, cx, top0 - 18]]);
    soft(4, () => { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(cx, chin + 6, fw * 0.6, 10, 0, 0, 7); g.fill(); });   // sombra del mentón en el cuello
    g.fillStyle = skin; face(); g.fill();
    g.save(); face(); g.clip();
    soft(10, () => { ell(cx - fw - 6, ey + 20, 14, 70, rgba(sh(skin, 0.76), J(5) ? 0.2 : 0.45)); ell(cx + fw + 6, ey + 20, 16, 70, rgba(sh(skin, 0.7), J(5) ? 0.25 : 0.5)); ell(cx, chin + 4, fw * 0.7, 10, rgba(sh(skin, 0.75), 0.5)); }); // bordes
    soft(9, () => { ell(cx - 6, top0 + 14, 26, 18, rgba(mix(skin, '#fff6ee', 0.5), 0.55)); for (const s of [-1, 1]) ell(cx + s * (ex + 4), nose - 6, 14, 9, rgba(mix(skin, '#fff4ec', 0.4), 0.45)); }); // luces: frente y pómulos
    soft(7, () => { for (const s of [-1, 1]) ell(cx + s * (ex + 6), nose + 8, 13, 8, rgba(mix(skin, '#e07078', 0.5), m ? 0.15 : L.rubor ? 0.55 : 0.4)); });                      // rubor
    soft(3, () => { for (const s of [-1, 1]) ell(cx + s * ex, ey - 6, ew + 4, 6, rgba(sh(skin, 0.72), 0.45)); });                                  // cuenca del ojo
    if (L.pecas) for (let i = 0; i < 22; i++) { const a = R() * 2 - 1, x = cx + a * 34, y = nose - 10 + R() * 14 + Math.abs(a) * -2; if (Math.abs(x - cx) > 4) ell(x, y, 0.8 + R() * 0.4, 0.8, rgba(sh(skin, 0.7), 0.3)); }
    for (const [x, y] of L.lunares || []) ell(cx + x, nose + y, 1.4, 1.4, rgba(sh(skin, 0.42), 0.9)); // lunares: px desde la punta de la nariz
    g.restore();
    // orejas casi tapadas por el pelo
    if (L.estilo === 'kiut' || L.estilo === 'medio' || VR.ESTILO_CARA === 'kiut') { const med = L.estilo === 'medio'; // medio: ojos con blanco, iris grande y labios con forma // 08/12/2026: cara ilustrada (ojos grandes oscuros con brillos, nariz y boca simples): más amable que la semirrealista
      const browC = L.cejaC || mix(hair, '#000', 0.1), M = E.m, ras = L.ojosForma === 'rasgados';
      soft(5, () => { for (const s of [-1, 1]) ell(cx + s * (ex + 7), nose + 2, 11, 6.5, rgba(mix(skin, '#ff6a7a', 0.55), M === 'f' ? 0.6 : 0.42)); });
      for (const s of [-1, 1]) {
        const x = cx + s * ex, y = ey + 2, rx = 6.6, ry = 8.4 * E.eo * (ras ? 0.88 : 1), rot = ras ? -s * 0.12 : 0;
        if (E.squint) { line('#241614', 3.2, () => { g.moveTo(x - 8, y + 2); g.quadraticCurveTo(x, y - 7, x + 8, y + 2); }); line('#241614', 1.8, () => { g.moveTo(x + s * 7.5, y + 0.5); g.lineTo(x + s * 11, y - 2.5); }); continue; }
        if (med) { const ew2 = 11, eh2 = 8.4 * E.eo * (ras ? 0.85 : 1), eye = () => P([[x - s * ew2, y + 1], [x - s * 5, y - eh2 * 1.25, x + s * 2, y - eh2 * 1.15], [x + s * 8, y - eh2 * 0.95, x + s * (ew2 + 1), y - (ras ? 3 : 1)], [x + s * 3, y + eh2 * 1.15, x - s * ew2, y + 1]]);
          g.save(); eye(); g.clip(); g.fillStyle = '#f6f0ea'; g.fillRect(x - 14, y - 14, 28, 28); ell(x + s * 0.5, y + 1, 7.2, 7.6, mix(ojos, '#7a4a30', 0.3)); ell(x + s * 0.5, y + 2.5, 5, 4.5, mix(ojos, '#b07a50', 0.35)); ell(x + s * 0.5, y + 1, 3.4, 3.6, '#0e0908'); ell(x - 2, y - 2.6, 2.4, 2.6, '#fff'); ell(x + 2.4, y + 3, 1.1, 1.1, 'rgba(255,255,255,.8)'); soft(1, () => ell(x, y - eh2, 13, 3, 'rgba(40,20,15,.35)')); g.restore();
          line('#241614', 2.6, () => { g.moveTo(x - s * (ew2 + 0.5), y + 1); g.bezierCurveTo(x - s * 5, y - eh2 * 1.3, x + s * 8, y - eh2 * 1.0, x + s * (ew2 + 1.5), y - (ras ? 3 : 1)); g.lineTo(x + s * (ew2 + 4.5), y - (ras ? 6 : 3.5)); }); line(rgba(sh(skin, 0.6), 0.55), 1, () => { g.moveTo(x - s * (ew2 - 2), y + 3.5); g.quadraticCurveTo(x, y + eh2 + 3, x + s * (ew2 - 1), y + 2); }); continue; }
        ell(x, y, rx, ry, '#1f1513', rot);
        g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.clip(); ell(x, y + ry * 0.55, rx * 0.95, ry * 0.6, mix(ojos, '#9a6440', 0.55)); ell(x, y + ry * 0.78, rx * 0.6, ry * 0.3, mix(ojos, '#b08060', 0.35)); g.restore();
        ell(x - 2.2, y - ry * 0.38, 2.7, 3, '#ffffff'); ell(x + 2.3, y + ry * 0.35, 1.2, 1.2, 'rgba(255,255,255,.85)');
        line('#241614', 2.6, () => { g.moveTo(x - s * (rx + 1.5), y - 1); g.quadraticCurveTo(x - s * 1, y - ry - 4.5, x + s * (rx + 2), y - ry * 0.45 - (ras ? 2 : 0)); g.lineTo(x + s * (rx + 4.5), y - ry * 0.6 - (ras ? 3 : 1)); });
      }
      for (const s of [-1, 1]) { const lift = E.one && s > 0 ? -3 : 0, yb = brow + 1 + E.by + lift; line(rgba(browC, 0.85), 2.6, () => { g.moveTo(cx + s * (ex - 7), yb + E.bt * 4); g.quadraticCurveTo(cx + s * ex, yb - 3, cx + s * (ex + 8), yb + 1 - E.bt * 3); }); }
      line(rgba(sh(skin, 0.62), 0.8), 1.8, () => { g.moveTo(cx - 3.5, nose); g.quadraticCurveTo(cx, nose + 3.5, cx + 3.5, nose); }); soft(1.5, () => ell(cx - 1, nose - 5, 2, 3, rgba(mix(skin, '#fff', 0.4), 0.45)));
      const lc = L.labioC || mix(skin, '#c0506a', 0.5), my2 = my - 2;
      if (open || M === 'f') { g.fillStyle = '#6a2228'; P([[cx - 11, my2 - 2], [cx + 11, my2 - 2], [cx + 10, my2 + 13, cx, my2 + 13], [cx - 10, my2 + 13, cx - 11, my2 - 2]]); g.fill();
        g.save(); g.clip(); g.fillStyle = '#fbf6ee'; g.fillRect(cx - 12, my2 - 3, 24, 5); ell(cx, my2 + 13, 7, 5, '#e0707a'); g.restore(); line(lc, 1.6, () => { g.moveTo(cx - 12, my2 - 2.5); g.quadraticCurveTo(cx, my2 - 4, cx + 12, my2 - 2.5); }); }
      else if (M === 'o') { ell(cx, my2 + 3, 5, 6.5, '#6a2228'); ell(cx, my2 + 6, 3, 2.5, '#e0707a'); }
      else if (med) { const cv = M === 'e' || M === 't' ? -3 : M === 'd' ? 0 : 3.5, w = L.labios === 'llenos' ? 13 : 11; g.fillStyle = lc; P([[cx - w, my2], [cx - 4, my2 - 4.5, cx, my2 - 2.8], [cx + 4, my2 - 4.5, cx + w, my2], [cx, my2 + 9 + cv * 0.4, cx - w, my2]]); g.fill(); line(sh(lc, 0.55), 1.4, () => { g.moveTo(cx - w, my2); g.quadraticCurveTo(cx, my2 + cv, cx + w, my2); }); soft(1, () => ell(cx - 2, my2 + 4.5, 4, 1.5, rgba(mix(lc, '#fff', 0.55), 0.7))); }
      else { const cv = M === 'e' || M === 't' ? -4 : M === 'd' ? 0 : 5; line(sh(lc, 0.7), 2.4, () => { g.moveTo(cx - 10, my2 + (cv < 0 ? 4 : 0)); g.quadraticCurveTo(cx, my2 + cv + 2, cx + 10, my2 + (M === 'd' ? -3 : cv < 0 ? 4 : 0)); }); if (L.labios === 'llenos' && cv > 0) ell(cx, my2 + cv + 3.5, 5, 2, rgba(lc, 0.55)); }
    } else {
    // ojos
    for (const s of [-1, 1]) {
      const ras = L.ojosForma === 'rasgados', x = cx + s * ex, eh = (J(4) ? 10 : 9.2) * (m ? 0.8 : 1) * E.eo * hv * (ras ? 0.85 : 1), oc = ras ? 3.2 : 1; // oc: cuánto sube la esquina de afuera
      if (E.squint) { line('#1c1311', 2.8, () => { g.moveTo(x - s * ew, ey + 2); g.quadraticCurveTo(x - s * 1, ey - 6, x + s * (ew + 1), ey + 1 - oc); }); line('#1c1311', 1.3, () => { g.moveTo(x + s * (ew + 1), ey + 1 - oc); g.lineTo(x + s * (ew + 4), ey - 1.5 - oc); });
        soft(2.5, () => ell(x + s * 2, ey + 9, ew, 4, rgba(mix(skin, '#fff4ec', 0.4), 0.6))); continue; } // mejilla que sube y achina el ojo
      const eye = () => P([[x - s * ew, ey + 1], [x - s * 6, ey - eh * 1.25, x + s * 1, ey - eh * 1.2], [x + s * 8, ey - eh * 1.05, x + s * (ew + 1), ey - oc], [x + s * 4, ey + eh * 1.1, x - s * ew, ey + 1]]);
      g.save(); eye(); g.clip();
      g.fillStyle = '#efe6e0'; g.fillRect(x - 15, ey - 12, 30, 24);
      const ig = g.createRadialGradient(x + s * 0.5, ey + 2, 0.5, x + s * 0.5, ey, 7.5); ig.addColorStop(0, mix(ojos, '#7a4a28', 0.45)); ig.addColorStop(0.7, ojos); ig.addColorStop(1, '#0c0806'); ell(x + s * 0.5, ey + 0.5, 7.4, 7.6, ig);
      ell(x + s * 0.5, ey, 2.8, 2.8, '#060404'); ell(x - 2, ey - 2.4, 2.1, 2.1, '#fff'); ell(x + 2, ey + 2.2, 1, 1, 'rgba(255,255,255,.75)');
      soft(1.2, () => ell(x, ey - eh - 1, ew + 2, 3, 'rgba(40,20,15,.45)'));
      g.restore();
      line('#2a1a16', L.delineado === false ? 1.6 : 2, () => { g.moveTo(x - s * (ew + 0.5), ey + 1.2); g.bezierCurveTo(x - s * 6, ey - eh * 1.3, x + s * 8, ey - eh * 1.1, x + s * (ew + 1.5), ey - oc + 0.5); });     // párpado de arriba con pestañas
      if (L.delineado !== false && !J(4) && !m) line('#1a1210', 1.3, () => { g.moveTo(x + s * (ew + 1), ey - oc + 0.4); g.lineTo(x + s * (ew + 4), ey - oc - 2.4); });
      line(rgba(sh(skin, 0.55), 0.7), 1, () => { g.moveTo(x - s * (ew - 3), ey - eh - 4); g.quadraticCurveTo(x, ey - eh - 6.5, x + s * (ew - 1), ey - eh - 2.5); }); // pliegue
      line(rgba('#2a1a14', 0.35), 0.9, () => { g.moveTo(x - s * (ew - 2), ey + 3); g.quadraticCurveTo(x, ey + eh + 2, x + s * (ew - 1), ey + 1.5); });          // línea de abajo
    }
    // cejas: finitas adentro, más gruesas al medio, arco suave a 2/3
    const browC = L.cejaC || mix(hair, '#000', 0.1);
    for (const s of [-1, 1]) {
      const lift = E.one && s > 0 ? -4 : 0, yi = brow + E.by + E.bt * 5 + lift, yo = brow + 1 + E.by - E.bt * 3 + lift, arc = J(5) ? 1.2 : L.cejas === 'rectas' ? 1.5 : L.cejas === 'arco' ? 2.4 : 3.5;
      const xi = cx + s * 8, xa = cx + s * (ex + 5), xo = cx + s * (ex + 15);
      g.fillStyle = rgba(browC, m ? 0.9 : J(5) ? 0.68 : 0.82); if (m) { g.lineWidth = 1.4; g.strokeStyle = rgba(browC, 0.9); } g.beginPath(); g.moveTo(xi, yi + (J(5) ? 0.5 : 1.5)); g.quadraticCurveTo(cx + s * (ex - 2), yi - 3.2, xa, yi - arc - 1.2); g.quadraticCurveTo(cx + s * (ex + 11), yo - arc + 1, xo, yo + 1); g.quadraticCurveTo(cx + s * (ex + 8), yo - arc + 2.6, xa, yi - arc + 2.2); g.quadraticCurveTo(cx + s * (ex - 3), yi + 1.2, xi, yi + 3.6); g.closePath(); g.fill();
    }
    g._skip = true; // sin contorno en nariz y boca (estilo historieta)
    // nariz: pintada con luz y sombra, sin contorno duro
    const nw = L.nariz === 'ancha' ? 14 : m ? 12 : 10;
    if (J(2)) { soft(2.5, () => { ell(cx + 3, ey + 14, 1.8, 9, rgba(sh(skin, 0.8), 0.4)); ell(cx, nose + 3, nw * 0.6, 3, rgba(sh(skin, 0.68), 0.5)); }); soft(1.5, () => ell(cx - 1, nose - 3, nw * 0.3, 3.5, rgba(mix(skin, '#fff6ee', 0.5), 0.6))); for (const s of [-1, 1]) ell(cx + s * nw * 0.35, nose + 2, 1.5, 0.9, rgba(sh(skin, 0.55), 0.55)); }
    else {
    soft(2.5, () => { g.fillStyle = rgba(sh(skin, 0.72), 0.55); g.beginPath(); g.ellipse(cx + 5, ey + 12, 2.5, 13, 0.05, 0, 7); g.fill(); ell(cx, nose + 3, nw * 0.85, 4, rgba(sh(skin, 0.6), 0.55)); for (const s of [-1, 1]) ell(cx + s * (nw - 3), nose - 1, 3.5, 5, rgba(sh(skin, 0.75), 0.5)); });
    soft(2, () => { ell(cx - 1, nose - 4, nw * 0.42, 5, rgba(mix(skin, '#fff6ee', 0.5), 0.7)); ell(cx - 2, ey + 12, 2, 10, rgba(mix(skin, '#fff6ee', 0.35), 0.5)); });
    for (const s of [-1, 1]) { ell(cx + s * (nw * 0.42), nose + 2.6, 2.6, 1.4, rgba(sh(skin, 0.42), 0.85), s * 0.3); line(rgba(sh(skin, 0.55), 0.6), 1.1, () => { g.moveTo(cx + s * (nw - 1), nose - 4); g.quadraticCurveTo(cx + s * (nw + 1), nose + 2, cx + s * (nw * 0.5), nose + 3.5); }); }
    }
    // boca
    const mw = (L.labios === 'llenos' ? 23 : 16) - (J(3) ? 5 : 0), M = E.m, smirk = L.sonrisaLado ? -1.6 : 0;
    soft(3, () => ell(cx, my + 10, mw * 0.55, 3, rgba(sh(skin, 0.7), 0.45)));   // sombra bajo el labio
    if (open || M === 'o') {
      const ry = M === 'o' ? 7 : 5, rx = M === 'o' ? 6.5 : mw - 4;
      ell(cx, my + 2, rx + 2, ry + 2, sh(lipC, 0.95)); ell(cx, my + 2, rx, ry, '#3a1414'); if (M !== 'o') { g.fillStyle = '#f2ece4'; g.fillRect(cx - rx * 0.75, my - ry + 2.2, rx * 1.5, 2.6); }
      ell(cx, my + ry, rx * 0.5, 1.8, '#b85a60');
    } else if (M === 'f') {
      const w = mw + (J(3) ? 1 : 3);
      soft(4, () => { for (const s of [-1, 1]) ell(cx + s * (ex + 6), nose + 4, 14, 9, rgba(mix(skin, '#e07080', 0.45), 0.35)); });     // mejillas arriba
      g.fillStyle = lipC; P([[cx - w, my - 4], [cx - w * 0.5, my - 6, cx, my - 4.5], [cx + w * 0.5, my - 6, cx + w, my - 4], [cx + w * 0.6, my + 15, cx, my + 15], [cx - w * 0.6, my + 15, cx - w, my - 4]]); g.fill();
      const inn = () => P([[cx - w + 1.5, my - 3.2], [cx, my - 2.2], [cx + w - 1.5, my - 3.2], [cx + w * 0.58, my + 12, cx, my + 11.5], [cx - w * 0.58, my + 12, cx - w + 1.5, my - 3.2]]);
      g.fillStyle = '#5a2a2c'; inn(); g.fill(); g.save(); inn(); g.clip(); g.fillStyle = '#f8f4ee'; g.fillRect(cx - w, my - 4, w * 2, 7.5); ell(cx, my + 12, w * 0.45, 4.5, '#d98088'); g.restore(); // 08/12/2026: boca abierta más suave (sin rayitas entre dientes ni rojo fuerte)
      soft(1.5, () => ell(cx - 3, my + 14.5, w * 0.35, 1.6, rgba(mix(lipC, '#fff', 0.55), 0.7)));
    } else {
      const cv = M === 'e' || M === 't' ? -2.5 : M === 'd' ? 0 : E.amable ? 3.4 : 1.6, up = L.labios === 'llenos' ? 6 : 3.6, lo = L.labios === 'llenos' ? 10 : 6;
      const yl = my + smirk - (E.amable ? 2.4 : 0), yr = my - smirk - (E.amable ? 2.4 : 0);   // comisuras (media sonrisa de un lado)
      const lg = g.createLinearGradient(0, my - up, 0, my + lo); lg.addColorStop(0, sh(lipC, 0.8)); lg.addColorStop(0.45, sh(lipC, 0.88)); lg.addColorStop(0.55, lipC); lg.addColorStop(1, mix(lipC, sh(skin, 0.95), 0.15)); g.fillStyle = lg;
      P([[cx - mw, yl], [cx - mw * 0.45, my - up * 0.9, cx - 3, my - up], [cx, my - up * 0.6], [cx + 3, my - up], [cx + mw * 0.45, my - up * 0.9, cx + mw, yr], [cx + mw * 0.5, my + lo + cv, cx, my + lo + cv * 0.5], [cx - mw * 0.5, my + lo + cv, cx - mw, yl]]); g.fill();
      line(rgba(sh(lipC, 0.45), J(3) ? 0.5 : 0.9), 1.3, () => { g.moveTo(cx - mw + 1, yl); g.quadraticCurveTo(cx - mw * 0.4, my + cv * 0.6 + 0.6, cx, my + 0.8 + cv * 0.4); g.quadraticCurveTo(cx + mw * 0.4, my + cv * 0.6 + 0.6, cx + mw - 1, yr); });
      soft(1.5, () => ell(cx - 2, my + lo * 0.5, mw * 0.32, 1.6, rgba(mix(lipC, '#fff', 0.55), 0.7)));
      for (const [s, y] of [[-1, yl], [1, yr]]) line(rgba(sh(skin, 0.6), 0.5), 1, () => { g.moveTo(cx + s * (mw - 0.5), y); g.quadraticCurveTo(cx + s * (mw + 2.5), y - 1 - cv * 0.5, cx + s * (mw + 3), y - 2 - cv * 0.5); });
    }
    g._skip = false;
    }
    // pelo de adelante: dos cortinas desde la raya, pegadas a la cara, que tapan las orejas y caen por delante de los hombros
    const curtain = (s) => {
      const inner = L.hair === 'cortina' ? [[cx + s * fw * 1.0, brow + 6, cx + s * fw * 0.92, brow + 4], [cx + s * fw * 0.5, brow + 8, cx + s * 8, brow - 4], [cx + s * 3, top0 + 8, cx + s * 1, top0 - 6]] : L.hair === 'largo' ? [[cx + s * fw * 0.95, ey - 6, cx + s * fw * 0.5, brow - 14], [cx + s * 2, brow - 12]] : [[cx + s * fw * 1.0, brow, cx + s * fw * 0.93, brow - 10], [cx + s * fw * 0.62, top0 - 6, cx + s * 3, top0 - 6]];
      if (L.ondas) { // ondas: el borde de afuera y el de adentro hacen eses y el pelo gana volumen hacia abajo
        const out = [], inr = []; let k = 0;
        for (let y = ey; y < bot; y += 16, k++) { const w = fw + 10 + (y - ey) * 0.1; out.push([cx + s * (w + (k % 2 ? 10 : -3)), y + 8, cx + s * (w + 2), y + 16]); }
        for (let y = bot, k2 = 0; y > my; y -= 16, k2++) { const w = fw - 6 - (y - my) * 0.04; inr.push([cx + s * (w + (k2 % 2 ? -8 : 3)), y - 8, cx + s * w, y - 16]); }
        return P([[cx + s * 0.5, top0 - 22], [cx + s * fw * 0.85, top0 - 26, cx + s * (fw + 9), top0 - 4, cx + s * (fw + 9), ey], ...out, [cx + s * (fw - 6), bot + 16], ...inr, [cx + s * (fw + 3), nose + 20, cx + s * (fw + 1), nose + 6], ...inner, [cx + s * 1, top0 - 6]]);
      }
      return P([[cx + s * 0.5, top0 - 22], [cx + s * fw * 0.85, top0 - 26, cx + s * (fw + 9), top0 - 4, cx + s * (fw + 9), ey], [cx + s * (fw + 12), nose + 40, cx + s * (fw + 20), 200, cx + s * (fw + 10), bot], [cx + s * (fw - 12), bot - 4],
        [cx + s * (fw - 2), 210, cx + s * (fw - 4), chin - 10, cx + s * (fw + 1), my - 10], [cx + s * (fw + 3), nose + 20, cx + s * (fw + 1), nose + 6], ...(L.hair === 'largo' ? [[cx + s * (fw + 1), ey + 4, cx + s * fw * 0.95, ey - 6]] : []), ...inner, [cx + s * 1, top0 - 6]]);
    };
    if (m) { g.save(); face(); g.clip(); soft(6, () => ell(cx, chin - 14, fw * 0.75, 20, rgba(sh(skin, 0.7), 0.22))); g.restore(); } // sombra de barba afeitada y mandíbula
    if (m && L.beard && L.beard !== 'no') { const bc = rgba(sh(hair, 0.95), 0.92); g.save(); face(); g.clip(); soft(0.8, () => {
      if (L.beard === 'barba') { g.fillStyle = bc; P([[cx - fw, nose - 4], [cx - fw * 0.9, chin - 6, cx, chin + 4], [cx + fw * 0.9, chin - 6, cx + fw, nose - 4], [cx + fw * 0.6, my + 2], [cx, my + 14, cx - fw * 0.6, my + 2]]); g.fill(); }
      if (L.beard === 'chivita' || L.beard === 'candado' || L.beard === 'barba') { g.fillStyle = bc; P([[cx - 12, my + 9], [cx - 14, chin + 10, cx, chin + 22], [cx + 14, chin + 10, cx + 12, my + 9], [cx, my + 13, cx - 12, my + 9]]); g.fill(); ell(cx, my + 10, 3, 3, bc); }
      if (L.beard === 'bigote' || L.beard === 'candado') { g.fillStyle = bc; P([[cx - 17, my - 3], [cx - 8, my - 11, cx, my - 8], [cx + 8, my - 11, cx + 17, my - 3], [cx, my - 4, cx - 17, my - 3]]); g.fill(); } }); g.restore(); }
    if (corto || atado) { // casquete con la línea del pelo; raya al costado en el atado
      const cap = () => P([[cx - fw - 3, ey - 2], [cx - fw - 6, top0 - 30, cx, top0 - 31], [cx + fw + 6, top0 - 30, cx + fw + 3, ey - 2], [cx + fw - 2, top0 + 8, cx + fw * 0.55, top0 + (corto ? 2 : 4)], [cx + 6, top0 - 4, cx - fw * 0.5, top0 + (corto ? 4 : 2)], [cx - fw + 1, top0 + 10, cx - fw - 3, ey - 2]]);
      const hg = g.createLinearGradient(0, top0 - 32, 0, ey); hg.addColorStop(0, mix(hair, '#ffffff', 0.12)); hg.addColorStop(1, sh(hair, 0.8)); g.fillStyle = hg; cap(); g.fill();
      g.save(); cap(); g.clip(); soft(0.6, () => { for (let i = 0; i < 22; i++) { const t = R() * 2 - 1; g.globalAlpha = 0.3; line(i % 3 ? sh(hair, 0.6) : mix(hair, '#fff', 0.3), 1, () => { g.moveTo(cx + t * fw * 0.6 + (atado ? 8 : 0), top0 + 4); g.quadraticCurveTo(cx + t * fw * 1.1, top0 - 26, cx + t * fw * 1.3, ey); }); } g.globalAlpha = 1; }); g.restore();
      if (atado && L._cola === 'colitaLado') { g.fillStyle = sh(hair, 0.95); for (let i = 0; i < 9; i++) ell(cx + fw + 4 + Math.sin(i * 0.9) * 3, ey + 8 + i * 15, 9 - i * 0.5, 10, i % 2 ? sh(hair, 0.85) : hair); ell(cx + fw + 3, ey + 2, 5, 3, CC.cloth[(L.accC | 0) % CC.cloth.length]); } // colita al costado sobre el hombro
      if (atado && (L._cola === 'rodete' || L._cola === 'mediaCola')) ell(cx, top0 - 30, 16, 12, sh(hair, 0.92));
    } else for (const s of [-1, 1]) {
            g.save(); curtain(s); g.clip();
      const hg = g.createLinearGradient(cx + s * 4, 0, cx + s * (fw + 18), 0); hg.addColorStop(0, sh(hair, 0.95)); hg.addColorStop(0.5, hair); hg.addColorStop(1, sh(hair, 0.62)); g.fillStyle = hg; g.fillRect(0, 0, S, c.height);
      if (L.mechas) soft(4, () => { g.globalAlpha = 0.55; for (const [o, y0] of [[0.55, 130], [0.85, 150], [0.3, 170]]) { g.fillStyle = L.mechas; g.beginPath(); g.ellipse(cx + s * fw * o + s * 6, y0 + 40, 4.5, 60, s * -0.08, 0, 7); g.fill(); } g.globalAlpha = 1; });
      soft(3, () => { g.globalAlpha = 0.45; g.fillStyle = mix(hair, '#c8d0dc', 0.35); g.beginPath(); g.ellipse(cx + s * fw * 0.55, top0 - 6, fw * 0.32, 5, s * 0.5, 0, 7); g.fill(); g.globalAlpha = 1; }); // brillo de la coronilla
      soft(0.7, () => { for (let i = 0; i < 26; i++) { const t = R(), x0 = cx + s * (3 + t * (fw + 10)), lt = i % 3 === 0; g.globalAlpha = lt ? 0.35 : 0.3;
        line(lt ? mix(hair, '#ffffff', 0.25) : sh(hair, 0.55), lt ? 0.9 : 1.2, () => { g.moveTo(cx + s * 1, top0 - 20); if (L.ondas) { g.quadraticCurveTo(x0 + s * 8, top0, x0, ey); for (let y = ey; y < 262; y += 13) g.quadraticCurveTo(x0 + s * (y % 26 < 13 ? 7 : -7), y + 6.5, x0, y + 13); } else g.bezierCurveTo(x0 + s * 10, top0 - 6, x0 + s * 6, ey + 10, x0 + s * (4 + R() * 6), 262); }); } g.globalAlpha = 1; });
      soft(4, () => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(cx + s * (fw - 2), ey + 40, 5, 70, 0, 0, 7); g.fill(); }); // sombra del pelo sobre la cara (lado de adentro)
      g.restore();
    }
    if (L.hair === 'cortina') soft(0.5, () => { for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, t = R(); g.globalAlpha = 0.55 + R() * 0.3; line(sh(hair, 0.9 + R() * 0.4), 1.2 + R(), () => { g.moveTo(cx + s * (1 + t * 4), top0 - 8); g.quadraticCurveTo(cx + s * (4 + t * 10), top0 + 22, cx + s * (5 + t * 16), brow + 3 + R() * 4); }); } g.globalAlpha = 1; }); // flequillo cortina: mechones finos que dejan ver la frente
    if (L.hair === 'raya' || L.hair === 'medio' || L.hair === 'cortina') soft(0.8, () => line(rgba(mix(skin, sh(hair, 0.8), 0.4), 0.9), 1.6, () => { g.moveTo(cx, top0 - 22); g.lineTo(cx + 0.5, top0 - 6); }));
    if (L.anteojos || L.lentes) for (const s of [-1, 1]) { const x = cx + s * ex; if (L.lentes) { g.fillStyle = 'rgba(20,20,28,.85)'; g.beginPath(); g.ellipse(x, ey + 1, 16, 12, 0, 0, 7); g.fill(); } g.strokeStyle = '#1e1a1a'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(x, ey + 1, 16, 12.5, 0, 0, 7); g.stroke(); if (s > 0) { g.beginPath(); g.moveTo(cx - ex + 16, ey); g.quadraticCurveTo(cx, ey - 5, cx + ex - 16, ey); g.stroke(); } g.beginPath(); g.moveTo(x + s * 16, ey - 2); g.lineTo(x + s * (fw + 2), ey - 4); g.stroke(); } // anteojos y lentes de sol en alta
    sombrero(false);
    if (L.aros) for (const s of [-1, 1]) ell(cx + s * (fw + 1), nose + 8, 2.4, 2.4, '#f2c94c');
    g.restore(); if (capa) return c;
    const v = g.createLinearGradient(0, 200, 0, 256); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = v; g.fillRect(0, 0, S, S);
    if (id) cache.set(key, c); return c;
  };
  const viejo = VR.retrato; VR.retrato = (look, id, exp, open, color) => (VR.retratoHD && VR.retratoHD(look, id, exp, open, color)) || viejo(look, id, exp, open, color);
})();
