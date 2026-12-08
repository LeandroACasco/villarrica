// Cuerpo entero en alta (08/12/2026): la persona de frente, quieta, con el mismo estilo que el retrato en alta
// (curvas y sombras suaves) y la cabeza del retrato encima. Para el ropero, la tienda y «Mi personaje».
// La calle sigue con los píxeles de avatar2. Etapa 1: de frente, quieta, ropa básica por tipo de prenda.
(function () {
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const sh = (a, k) => '#' + hex(a).map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('');
  const LARGA = { camisa: 1, buzo: 1, campera: 1, puffer: 1, hoodieAbierto: 1, sueter: 1 }, SIN = { musculosa: 1, top: 1 }, ABIERTA = { campera: 1, puffer: 1, hoodieAbierto: 1 };
  const W = 300, H = 680, cx = 150, K = 0.6;
  // Estilo historieta (08/12/2026): cada forma opaca lleva contorno oscuro; los degradés pasan a dos tonos con corte
  // (color y sombra) y las sombras suaves pierden el desenfoque. Se activa con look.comic.
  VR.comicCtx = (g, w) => {
    if (g._comic) return; g._comic = true; const fill0 = g.fill.bind(g), NO = /^(#fff|#ffffff|#f2efe8|#f6f0ea|#f8f4ee|#fbf6ee|#efe6e0)$/i;
    g.fill = (...a) => { fill0(...a); const fs = g.fillStyle; if (g._skip || g.filter !== 'none' || g.globalAlpha < 1 || (typeof fs === 'string' && (fs.startsWith('rgba') || NO.test(fs)))) return; g.save(); g.strokeStyle = '#2a1c1c'; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(...a.filter((x) => typeof x !== 'string')); g.restore(); };
    const lg0 = g.createLinearGradient.bind(g); g.createLinearGradient = (...a) => { const gr = lg0(...a), st = []; const add = gr.addColorStop.bind(gr); gr.addColorStop = (p, c) => { st.push([p, c]); if (st.length === 1) add(0, c); if (p <= 0.5) { add(0.001, c); add(0.62, c); } else { add(0.621, c); add(1, c); } }; return gr; };
    const blur = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'filter'); Object.defineProperty(g, 'filter', { get: () => 'none', set: () => {} });
  };
  const rgba2 = (a, al) => 'rgba(' + hex(a).join(',') + ',' + al + ')'; // K: escala de la cabeza del retrato (su cara mide 88 px → 44 px)
  // ---------- perfil (08/12/2026): mirando a la derecha (o espejado a la izquierda), con la silueta de la hoja de referencia ----------
  function perfil(L, exp, izq) {
    const C = VR.AV2_CAT, f = L.gender === 'f', c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    if (izq) { g.translate(W, 0); g.scale(-1, 1); }
    const skin = L.pielHD || C.skin[L.skin], hair = L.peloHD || C.hairColor[L.hairColor], top = L.topHD || C.cloth[L.topColor % C.cloth.length];
    const den = L.bottom === 'jean', bot = den ? C.denim[L.bottomColor % C.denim.length] : C.cloth[L.bottomColor % C.cloth.length], shoe = C.cloth[(L.shoesColor | 0) % C.cloth.length];
    const gr = L.relleno != null ? L.relleno : { curvy: 1, panza: 1, fornido: 0.6, atletico: 0.3, normal: 0, esbelta: -0.5, flaco: -0.7 }[L.build] || 0;
    const yS = 130, yB = 176, yW = 230, yHp = 276, yC = 312, yK = 432, yA = 574, yF = 596, bu = f ? 12 + gr * 5 : 3, bt = 10 + gr * 7 + (f ? 4 : 0), bl = gr * 4; // pecho, cola, panza
    const P = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 6) g.bezierCurveTo(...p); else if (p.length === 4) g.quadraticCurveTo(...p); else g.lineTo(p[0], p[1]); } g.closePath(); };
    const ell = (x, y, rx, ry, col, r = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); };
    const soft = (b, fn) => { g.save(); g.filter = 'blur(' + b + 'px)'; fn(); g.restore(); };
    const line = (col, w, fn) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); fn(); g.stroke(); };
    const grad = (col, x0, x1, a = 0.78, b = 1.1) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, sh(col, a)); q.addColorStop(0.55, col); q.addColorStop(1, sh(col, b)); return q; }; // luz de adelante
    const largo = { jean: yA - 4, cargo: yA - 4, jogging: yA - 8, vestir: yA - 2, calza: yA - 12, bermuda: yK + 18, cargoShort: yK - 8, short: yC + 26, pollera: yK - 30 }[L.bottom] || yA;
    const ondas = L.hair === 'ondCortina' || L.hair === 'ondulado' || L.hair === 'onduladoFlequillo', hb = L.hair === 'medio' || L.hair === 'bob' ? 196 : 262;
    // pelo de atrás: cae por la espalda (la cabeza se agranda un 12 % alrededor del cuello para que coincida con la de frente)
    const HS = (fn) => { g.save(); g.translate(150, yS + 6); g.scale(1.12, 1.12); g.translate(-150, -yS); fn(); g.restore(); };
    const hairBack = () => P([[150, 12], [178, 12, 180, 36], [172, 70, 160, 104], [146, 136, 142, hb - 40, 126, hb], [104, hb + 8, 90, hb - 24], [80, 200, 92, 140], [86, 88, 100, 46], [116, 12, 150, 14]]);
    HS(() => { g.fillStyle = grad(hair, 86, 194, 0.7, 1.05); hairBack(); g.fill(); });
    // pierna de atrás (más oscura) y la de adelante
    const legP = (dx) => P([[150 + dx + 24, yC - 30], [150 + dx + 30, yK - 70, 150 + dx + 17, yK], [150 + dx + 19, yK + 40, 150 + dx + 13, yA - 10], [150 + dx - 4, yA], [150 + dx - 8, yA - 56, 150 + dx - 30 - gr * 3, yK + 46, 150 + dx - 15, yK], [150 + dx - 28 - bt * 0.7, yC + 40, 150 + dx - 30 - bt * 0.8, yC - 6]]);
    for (const [dx, k] of [[-5, 0.85], [3, 1]]) { g.fillStyle = grad(sh(skin, k), 120, 180); legP(dx); g.fill(); soft(3, () => { g.save(); legP(dx); g.clip(); ell(150 + dx - 8, yK + 6, 5, 8, 'rgba(90,40,30,.15)'); g.restore(); });
      const sx = 150 + dx; g.fillStyle = sh(shoe, k); P([[sx - 12, yA - 8], [sx + 8, yA - 8], [sx + 30, yA - 2, sx + 34, yF - 4], [sx + 34, yF], [sx - 14, yF], [sx - 16, yA - 2, sx - 12, yA - 8]]); g.fill();
      g.fillStyle = '#f2efe8'; g.fillRect(sx - 15, yF - 6, 50, 6); line(sh(shoe, 0.55), 1, () => { g.moveTo(sx + 2, yA - 6); g.lineTo(sx + 16, yA - 2); g.moveTo(sx + 4, yA - 2); g.lineTo(sx + 18, yA + 2); }); }
    // torso de costado: pecho adelante, panza suave, cola atrás
    const torso = (w = 0, yb = yHp + 6) => P([[158 + w, yS - 8], [170 + w, yS + 6, 170 + w + bu * 0.3, yB - 18], [174 + w + bu, yB - 4, 170 + w + bu * 0.7, yB + 14], [164 + w, yB + 26, 164 + w + bl, yW], [170 + w + bl, yHp - 10, 168 + w + bl * 0.6, yb], [124 - w - bt * 0.6, yb], [110 - w - bt, yHp - 4, 124 - w - bt * 0.3, yW + 6], [134 - w, yW - 10, 130 - w, yB], [120 - w, yS + 10, 134 - w, yS - 6]]);
    g.fillStyle = grad(skin, 120, 175); torso(); g.fill();
    // short / pantalón de costado
    const bottomP = () => P([[126 - bt * 0.3, yW + 4], [168 + bl * 0.6, yW + 4], [176 + bl * 0.6, yHp, 180, largo], [110 - bt * 0.5, largo + 2], [96 - bt * 0.7, yHp + 20, 110 - bt, yHp - 4], [118 - bt * 0.4, yW + 10, 126 - bt * 0.3, yW + 4]]);
    if (largo > yK) { for (const [dx, k] of [[-5, 0.85], [3, 1]]) { g.fillStyle = grad(sh(bot, k), 120, 180); P([[150 + dx + 22, yW + 6], [150 + dx + 26, yK - 60, 150 + dx + 16, yK], [150 + dx + 14, yK + 40, 150 + dx + 14, largo], [150 + dx - 4, largo], [150 + dx - 10, yA - 70, 150 + dx - 19, yK + 50, 150 + dx - 13, yK], [150 + dx - 24 - bt * 0.6, yC + 30, 150 + dx - 28 - bt * 0.5, yW + 6]]); g.fill(); } }
    else { g.fillStyle = grad(bot, 110, 175); bottomP(); g.fill(); }
    if (L.bottom === 'short') { line('#f4f2ee', 1.6, () => { g.moveTo(146, yW + 8); g.quadraticCurveTo(144, yHp, 140, largo - 12); g.lineTo(146, largo); g.moveTo(140, largo - 12); g.lineTo(132, largo + 1); }); line('#f4f2ee', 1.2, () => { g.moveTo(110 - bt * 0.5, largo + 2); g.lineTo(180, largo); }); soft(4, () => { g.save(); bottomP(); g.clip(); ell(112 - bt * 0.6, yHp + 10, 10, 26, 'rgba(0,0,0,.18)'); g.restore(); }); }
    if (den) line('rgba(235,190,110,.7)', 0.8, () => { g.setLineDash([2, 2]); g.moveTo(148, yW + 10); g.lineTo(146, largo); g.setLineDash([]); });
    // remera / buzo / campera
    const crop = L.top === 'top' ? yW - 6 : yHp - 2;
    const sl2 = ({ sueter: 1, buzo: 1, puffer: 1, campera: 1, hoodieAbierto: 1, camisa: 1 })[L.top] ? 1 : 0;
    const topP = (yb) => sl2 ? P([[158, yS - 10], [172, yS + 4, 172 + bu * 0.3, yB - 18], [178 + bu, yB - 2, 174 + bu * 0.85, yB + 16], [172 + bu * 0.6, yW, 172 + bl, yb], [116 - bt * 0.5, yb], [116 - bt * 0.3, yW, 120, yB], [116, yS + 8, 132, yS - 8]]) : torso(2.5, yb);
    if (!({ musculosa: 1, top: 1 })[L.top]) { g.save(); topP(crop); g.clip(); g.fillStyle = grad(top, 116, 180); g.fillRect(0, 0, W, crop); g.restore();
      if (sl2) { g.fillStyle = grad(sh(top, 0.92), 118, 176); g.fillRect(118 - bt * 0.5, crop - 10, 56 + bt * 0.5 + bl, 11); g.strokeStyle = rgba2(sh(top, 0.7), 0.5); g.lineWidth = 0.8; g.beginPath(); for (let x = 120 - bt * 0.5; x < 172 + bl; x += 3) { g.moveTo(x, crop - 9); g.lineTo(x, crop); } g.stroke();
        line(rgba2(sh(top, 0.72), 0.6), 1.2, () => { g.moveTo(170 + bu * 0.6, yB + 22); g.quadraticCurveTo(160, yW, 150, crop - 14); g.moveTo(124, yB + 10); g.quadraticCurveTo(130, yW, 128, crop - 14); }); }
      else line(sh(top, 0.7), 1.2, () => { g.moveTo(124 - bt * 0.6, crop - 3); g.lineTo(166 + bl, crop - 3); }); }
    soft(5, () => { g.save(); topP(crop); g.clip(); ell(170 + bu, yB + 16, 14, 6, 'rgba(0,0,0,.15)'); ell(128, yW, 8, 40, 'rgba(0,0,0,.12)'); g.restore(); });
    // brazo de adelante: cuelga al costado, apenas por delante del cuerpo
    const larga = ({ camisa: 1, buzo: 1, campera: 1, puffer: 1, hoodieAbierto: 1, sueter: 1 })[L.top], sin = ({ musculosa: 1, top: 1 })[L.top];
    const arm = (w, col, hasta) => { g.save(); g.beginPath(); g.rect(0, 0, W, hasta); g.clip(); g.fillStyle = grad(col, 130, 170); P([[130 - w, yS - 2], [164 + w, yS - 6, 166 + w, yS + 24], [164 + w, yW - 30, 161 + w, yW], [162 + w, yHp, 159 + w, yHp + 30], [142 - w, yHp + 30], [139 - w, yHp, 140 - w, yW], [130 - w, yB, 130 - w, yS - 2]]); g.fill(); g.restore(); };
    arm(0, skin, H);
    g.fillStyle = grad(skin, 140, 166); P([[144, yHp + 26], [158, yHp + 26], [162, yHp + 44, 158, yHp + 58], [150, yHp + 62, 144, yHp + 52], [140, yHp + 40, 144, yHp + 26]]); g.fill(); line(rgba2(sh(skin, 0.6), 0.6), 0.9, () => { g.moveTo(156, yHp + 40); g.quadraticCurveTo(158, yHp + 50, 154, yHp + 58); });
    if (!sin) { arm(2.5 + (larga ? 3 : 0), top, larga ? yHp + 18 : yS + 50); if (larga) { g.fillStyle = sh(top, 0.88); g.fillRect(141, yHp + 14, 20, 11); g.strokeStyle = rgba2(sh(top, 0.68), 0.6); g.lineWidth = 0.8; g.beginPath(); for (let x = 142; x < 161; x += 2.6) { g.moveTo(x, yHp + 15); g.lineTo(x, yHp + 24); } g.stroke(); } line(sh(top, 0.7), 1, () => { g.moveTo(146, yW - 4); g.quadraticCurveTo(152, yW, 158, yW - 3); }); }
    HS(() => {
    // cuello y cabeza de perfil
    g.fillStyle = grad(skin, 134, 166); P([[136, 100], [162, 106], [164, yS - 4], [134, yS]]); g.fill(); soft(3, () => ell(156, 116, 10, 5, rgba2(sh(skin, 0.6), 0.5)));
    const face = () => P([[150, 22], [172, 22, 177, 50], [178, 61], [176.5, 66], [180, 74, 183, 80], [186, 85, 180, 88], [177.5, 89], [179.5, 92.5, 179, 95], [176.5, 96.5], [179.5, 99, 177.5, 102.5], [174, 104], [176, 112, 168, 116], [158, 120, 148, 114], [136, 104, 134, 70], [134, 30, 150, 22]]);
    g.fillStyle = skin; face(); g.fill();
    g.save(); face(); g.clip(); soft(6, () => { ell(138, 84, 12, 36, rgba2(sh(skin, 0.72), 0.45)); ell(164, 86, 10, 8, rgba2(mix(skin, '#e07078', 0.5), 0.5)); ell(160, 104, 10, 6, rgba2(sh(skin, 0.8), 0.35)); ell(166, 40, 12, 10, rgba2(mix(skin, '#fff6ee', 0.5), 0.5)); }); g.restore();
    // ojo, ceja, nariz y boca de costado
    const ey = 72, E = exp === 'feliz';
    if (E) line('#241614', 2.4, () => { g.moveTo(162, ey + 1); g.quadraticCurveTo(167, ey - 4, 172, ey); });
    else { g.fillStyle = '#f6f0ea'; P([[163, ey], [168, ey - 5, 173, ey - 2], [171, ey + 3, 163, ey]]); g.fill(); ell(169, ey - 0.5, 2.6, 3.2, L.ojos || '#2a1a12'); ell(168.5, ey - 1.5, 1, 1, '#fff'); line('#241614', 1.8, () => { g.moveTo(162, ey); g.quadraticCurveTo(168, ey - 6, 174, ey - 2); g.lineTo(176, ey - 4); }); }
    line(rgba2(L.cejaC || sh(hair, 0.9), 0.75), 2.4, () => { g.moveTo(160, ey - 10); g.quadraticCurveTo(168, ey - 13, 175, ey - 10); });
    g.save(); face(); g.clip(); soft(1.2, () => { ell(177.5, 85, 2.6, 1.6, rgba2(sh(skin, 0.55), 0.6)); ell(181, 79, 2.2, 2, rgba2(mix(skin, '#fff', 0.4), 0.5)); }); g.restore(); line(rgba2(sh(skin, 0.6), 0.7), 1, () => { g.moveTo(176, 86); g.quadraticCurveTo(172, 85, 173, 82); });
    const lc = L.labioC ? mix(L.labioC, skin, 0.3) : mix(skin, '#c0506a', 0.4); g.fillStyle = lc; P([[176.5, 90], [180, 92.5, 179, 95.5], [173, 96], [174, 92]]); g.fill(); g.fillStyle = sh(lc, 1.05); P([[176.5, 96.5], [180, 99, 177.5, 102.5], [172.5, 101], [173, 97]]); g.fill();
    line(sh(lc, 0.55), 1, () => { g.moveTo(178.5, 96); g.quadraticCurveTo(175, 96.5, E ? 169 : 170, E ? 94 : 96); });
    if (L.pecas) for (let i = 0; i < 6; i++) ell(166 + (i % 3) * 3, 80 + (i >> 1) * 1.5, 0.7, 0.7, rgba2(sh(skin, 0.7), 0.4));
    // pelo de adelante: tapa la oreja, flequillo sobre la frente
    const hairFront = () => P([[150, 14], [172, 14, 177, 34], [170, 42, 160, 48], [148, 58, 146, 86], [140, 120, 132, 160], [120, 158, 122, 110], [116, 60, 126, 30], [134, 14, 150, 14]]);
    g.fillStyle = grad(hair, 118, 180, 0.75, 1.15); hairFront(); g.fill();
    g.save(); hairFront(); g.clip(); g.filter = 'blur(0.7px)'; g.globalAlpha = 0.2; for (let i = 0; i < 10; i++) { const x0 = 130 + i * 4; g.strokeStyle = i % 3 ? sh(hair, 0.6) : mix(hair, '#ffffff', 0.3); g.lineWidth = 1.1; g.beginPath(); g.moveTo(150, 16); if (ondas) { g.quadraticCurveTo(x0 + 10, 40, x0, 70); for (let y = 70; y < 160; y += 16) g.quadraticCurveTo(x0 + (y % 32 < 16 ? 5 : -5), y + 8, x0, y + 16); } else g.quadraticCurveTo(x0 + 10, 60, x0 - 6, 160); g.stroke(); } g.restore();
    if (L.hair === 'cortina' || L.hair === 'ondCortina' || L.hair === 'largo') { g.fillStyle = hair; P([[158, 20], [176, 22, 179, 44], [179, ey - 10], [175, ey - 8], [173, ey - 12, 168, 48], [160, 40]]); g.fill(); g.globalAlpha = 0.85; for (const [x, y] of [[174, ey - 7], [170, ey - 9], [166, ey - 13]]) line(hair, 1.6, () => { g.moveTo(x - 6, 44); g.quadraticCurveTo(x, 56, x, y); }); g.globalAlpha = 1; } // flequillo que cae sobre la frente en mechones
    });
    return c;
  }
  VR.cuerpoHD = (look, exp, pose, dir) => { const atras = dir === 'up'; // de espaldas: sin cara ni detalles del frente; el pelo de atrás va encima
    const L = Object.assign({}, VR.AV2_DEFAULT, look), C = VR.AV2_CAT, f = L.gender === 'f'; pose = pose || L.pose || 'relajada';
    if (dir === 'right' || dir === 'left') return perfil(L, exp, dir === 'left');
    const head = VR.retratoHD && VR.retratoHD(look, null, exp || 'neutral', false, null, { capa: 'adelante' }); if (!head) return null;
    const back = VR.retratoHD(look, null, exp || 'neutral', false, null, { capa: 'atras' });
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); if (L.comic) VR.comicCtx(g, 2.2);
    const skin = L.pielHD || C.skin[L.skin], top = L.topHD || C.cloth[L.topColor % C.cloth.length], top2 = C.cloth[(L.topColor2 | 0) % C.cloth.length];
    const den = L.bottom === 'jean', bot = den ? C.denim[L.bottomColor % C.denim.length] : C.cloth[L.bottomColor % C.cloth.length], shoe = C.cloth[(L.shoesColor | 0) % C.cloth.length];
    const gr = L.relleno != null ? L.relleno : { curvy: 1, panza: 1, fornido: 0.6, atletico: 0.3, normal: 0, esbelta: -0.5, flaco: -0.7 }[L.build] || 0; // cuánto relleno
    // medidas (px): hombros, pecho, cintura, cadera, entrepierna, rodilla, tobillo
    const yS = 130, yB = 176, yW = 230, yHp = 276, yC = 312, yK = 432, yA = 574, yF = 596;
    const sw = (f ? 46 : 54) + gr * 3, bw = (f ? 44 : 48) + gr * 4, ww = (f ? 32 : 40) + gr * 5, hw = (f ? 47 : 42) + gr * 6;
    const P = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 6) g.bezierCurveTo(...p); else if (p.length === 4) g.quadraticCurveTo(...p); else g.lineTo(p[0], p[1]); } g.closePath(); };
    const ell = (x, y, rx, ry, col, r = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); };
    const soft = (b, fn) => { g.save(); g.filter = 'blur(' + b + 'px)'; fn(); g.restore(); };
    const line = (col, w, fn, dash) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); fn(); g.stroke(); g.setLineDash([]); };
    const grad = (col, x0, x1, a = 1.12, b = 0.72) => { const gr2 = g.createLinearGradient(x0, 0, x1, 0); gr2.addColorStop(0, sh(col, a)); gr2.addColorStop(0.45, col); gr2.addColorStop(1, sh(col, b)); return gr2; };
    // pierna: contorno de afuera y de adentro por alturas (distancia al centro), suavizado
    const FL = 1 + gr * 0.12, KEY = [[yW + 6, ww + 2, 0], [yHp, hw, 0], [yC, hw - 1, 2], [yC + 60, hw - 7, 4], [yK - 24, 33, 5], [yK, 31.5, 6], [yK + 46, 33.5 + gr * 2, 6], [yA - 60, 26, 7], [yA, 19, 8]];
    const at = (y, k) => { for (let i = 1; i < KEY.length; i++) if (y <= KEY[i][0]) { const a = KEY[i - 1], b = KEY[i], t = (y - a[0]) / (b[0] - a[0]), u = (1 - Math.cos(Math.PI * t)) / 2; return a[k] + (b[k] - a[k]) * u; } return KEY[KEY.length - 1][k]; };
    const leg = (s, ext, yb, y0 = yW + 6) => { g.beginPath(); g.moveTo(cx, y0); for (let y = y0; y <= yb; y += 6) g.lineTo(cx + s * (at(y, 1) * (1 + (FL - 1) * Math.min(1, Math.max(0, (y - yW) / 60))) + ext), y); for (let y = yb; y >= y0; y -= 6) g.lineTo(cx + s * Math.max(0, at(y, 2) - ext * 0.5), y); g.closePath(); };
    const limb = (x0, y0, x1, y1, w0, w1, col, fs) => { const dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy), nx = -dy / n, ny = dx / n; g.fillStyle = fs || grad(col, Math.min(x0, x1) - w0, Math.max(x0, x1) + w0); g.beginPath(); g.moveTo(x0 + nx * w0, y0 + ny * w0); g.lineTo(x1 + nx * w1, y1 + ny * w1); g.arc(x1, y1, w1, Math.atan2(ny, nx), Math.atan2(ny, nx) - Math.PI, true); g.lineTo(x0 - nx * w0, y0 - ny * w0); g.arc(x0, y0, w0, Math.atan2(ny, nx) + Math.PI, Math.atan2(ny, nx), true); g.closePath(); g.fill(); }; // una sola forma con puntas redondas (así el contorno no marca las articulaciones)
    // sombra en el piso
    soft(6, () => ell(cx, yF + 6, 66, 10, 'rgba(0,0,0,.35)'));
    // pelo de atrás
    if (back && !atras) g.drawImage(back, cx - 128 * K, 20 - 14 * K, 256 * K, 420 * K);
    // piernas (piel) y calzado
    for (const s of [-1, 1]) {
      g.fillStyle = grad(skin, cx + s * 2, cx + s * (hw + 6)); leg(s, 0, yA); g.fill();
      soft(3, () => { g.save(); leg(s, 0, yA); g.clip(); ell(cx + s * 10, yK, 6, 10, 'rgba(90,40,30,.12)'); g.restore(); });
      const sx = cx + s * 13; g.fillStyle = L.shoes === 'chinelas' ? skin : shoe;
      P([[sx - 13, yA - 6], [sx + 13, yA - 6], [sx + 17, yF - 7, sx + 15, yF], [sx - 15, yF], [sx - 17, yF - 7, sx - 13, yA - 6]]); g.fill();
      if (L.shoes === 'zapatillas' || L.shoes === 'botitas') { g.fillStyle = '#f2efe8'; g.fillRect(sx - 16, yF - 6, 32, 6); g.strokeStyle = sh(shoe, 0.6); g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(sx - 5, yA + 1 + k * 4); g.lineTo(sx + 5, yA + 1 + k * 4); g.stroke(); } }
      if (L.shoes === 'chinelas') { g.fillStyle = shoe; g.fillRect(sx - 15, yF - 3, 30, 3); g.fillRect(sx - 2, yA - 2, 4, 9); }
    }
    // pantalón, short o pollera
    const largo = { jean: yA - 4, cargo: yA - 4, jogging: yA - 8, vestir: yA - 2, calza: yA - 12, bermuda: yK + 18, cargoShort: yK - 8, short: yC + 26, pollera: yK - 30 }[L.bottom] || yA;
    if (L.bottom === 'short') { for (const s of [-1, 1]) { g.fillStyle = grad(bot, cx + s * 2, cx + s * (hw + 12)); P([[cx, yW + 6], [cx + s * (ww + 2), yW + 6], [cx + s * (hw + 3), yHp - 6, cx + s * (hw + 4), yHp + 8], [cx + s * (hw + 9), largo - 6, cx + s * (hw + 11), largo], [cx + s * 22, largo + 3, cx + s * 2, largo + 1], [cx, largo - 4]]); g.fill(); // la entrepierna queda adentro del short (antes, cada pierna era una pieza y se veía piel en el medio)
        soft(2, () => ell(cx + s * 16, largo + 1, 12, 2.5, 'rgba(0,0,0,.35)')); // sombra de la boca de la pierna
        line('#f4f2ee', 1.6, () => { g.moveTo(cx + s * (ww + 1), yW + 8); g.quadraticCurveTo(cx + s * (hw + 4), yHp - 4, cx + s * (hw + 7), largo - 12); g.lineTo(cx + s * (hw + 3), largo - 2); g.lineTo(cx + s * (hw + 11), largo); }); // vivo y tajito
        line('#f4f2ee', 1.2, () => { g.moveTo(cx + s * (hw + 11), largo); g.quadraticCurveTo(cx + s * 22, largo + 3.5, cx + s * 2, largo + 1); });
        soft(4, () => { g.save(); g.beginPath(); g.rect(cx + (s > 0 ? 0 : -W), 0, W, H); g.clip(); ell(cx + s * 8, yC + 10, 7, 20, 'rgba(0,0,0,.2)'); g.restore(); }); }
      line(rgba2(sh(bot, 0.7), 0.45), 1, () => { g.moveTo(cx, yC - 12); g.quadraticCurveTo(cx + 1, yC + 4, cx, largo - 4); }); soft(3, () => ell(cx, largo - 8, 4, 12, 'rgba(0,0,0,.18)')); // costura del medio
      line('#f4f2ee', 1.3, () => { g.moveTo(cx - 3, yW + 9); g.quadraticCurveTo(cx - 6, yW + 22, cx - 4, yW + 30); g.moveTo(cx + 3, yW + 9); g.quadraticCurveTo(cx + 7, yW + 21, cx + 5, yW + 28); }); } // cordón
    else if (L.bottom === 'pollera') { g.fillStyle = grad(bot, cx - hw - 14, cx + hw + 14); P([[cx - ww - 2, yW + 6], [cx + ww + 2, yW + 6], [cx + hw + 4, yHp, cx + hw + 16, largo], [cx - hw - 16, largo], [cx - hw - 4, yHp, cx - ww - 2, yW + 6]]); g.fill(); }
    else for (const s of [-1, 1]) {
      const wk = L.bottom === 'calza' ? 0 : L.bottom === 'jogging' || L.bottom === 'cargo' ? 4 : 2;
      g.fillStyle = grad(bot, cx + s * 2, cx + s * (hw + 8)); leg(s, wk, largo); g.fill();
      if (den) { g.strokeStyle = sh(bot, 1.35); g.lineWidth = 0.8; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(cx + s * (hw - 6), yHp - 18); g.quadraticCurveTo(cx + s * (hw - 16), yHp - 6, cx + s * (ww - 4), yHp - 20); g.stroke(); g.setLineDash([]); }
      if (L.bottom === 'cargo' || L.bottom === 'cargoShort') { g.fillStyle = sh(bot, 0.85); { const px = at(yC + 60, 1) * FL + wk; g.fillRect(cx + s * (px - 2) - (s > 0 ? 15 : 0), yC + 50, 15, 24); } }
      soft(4, () => { g.save(); leg(s, wk, largo); g.clip(); ell(cx + s * 6, yC + 40, 6, 70, 'rgba(0,0,0,.16)'); g.restore(); });
    }
    if (L.bottom !== 'pollera' && L.bottom !== 'short') { g.strokeStyle = sh(bot, 0.6); g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, yW + 10); g.lineTo(cx, yC - 4); g.stroke(); }
    g.fillStyle = sh(bot, 0.8); g.fillRect(cx - ww - 3, yW + 4, (ww + 3) * 2, 6);                                              // pretina
    const hand = (s, x, y, rot) => { if (rot) { g.save(); g.translate(x, y); g.rotate(rot); hand(s, 0, 0); g.restore(); return; } // palma, cuatro dedos juntos un poco curvos, pulgar adelante y uñas
      g.fillStyle = grad(skin, x - 9, x + 9); P([[x - 7.5, y], [x + 7.5, y], [x + s * 2 + 8, y + 14, x + s * 2 + 6.5, y + 24], [x + s * 1, y + 30, x - s * 1 - 2, y + 26], [x - 8, y + 14, x - 7.5, y]]); g.fill();
      line(rgba2(sh(skin, 0.62), 0.7), 0.9, () => { for (const d of [-3, 0, 3]) { g.moveTo(x + d + s * 0.5, y + 14); g.quadraticCurveTo(x + d + s * 1.5, y + 21, x + d + s * 1, y + 27); } });
      g.fillStyle = sh(skin, 1.04); P([[x - s * 6, y + 4], [x - s * 10, y + 12, x - s * 7, y + 18], [x - s * 4, y + 16], [x - s * 5, y + 10, x - s * 6, y + 4]]); g.fill();
      line(rgba2(sh(skin, 0.6), 0.6), 0.8, () => { g.moveTo(x - s * 6, y + 5); g.quadraticCurveTo(x - s * 9.5, y + 12, x - s * 7, y + 18); });
      for (const d of [-3, 0, 3]) ell(x + d + s * 1, y + 27.5, 1.2, 1, mix(skin, '#ffffff', 0.35));
      soft(1.5, () => ell(x + s * 3, y + 8, 3, 6, rgba2(sh(skin, 0.6), 0.35)));
    };
    const dk = (c, k = 0.6) => rgba2(sh(c, k), 0.75), lt = (c) => rgba2(mix(c, '#ffffff', 0.4), 0.55);
    if (L.bottom !== 'pollera' && L.bottom !== 'short') for (const s of [-1, 1]) {
      const ob = (y) => cx + s * (at(y, 1) * (1 + (FL - 1) * Math.min(1, Math.max(0, (y - yW) / 60))) + 2);
      line(den ? 'rgba(235,190,110,.7)' : dk(bot), 0.8, () => { g.moveTo(ob(yHp + 6) - s * 3, yHp + 6); for (let y = yHp + 6; y < largo - 4; y += 8) g.lineTo(ob(y) - s * 3, y); }, [3, 2]);              // costura del costado
      for (const y of (largo > yK ? [yK - 10, yK - 2, yK + 6] : [])) line(dk(bot, 0.7), 1, () => { g.moveTo(cx + s * 10, y); g.quadraticCurveTo(cx + s * 18, y + 4, cx + s * 26, y - 1); });   // arrugas de la rodilla
      line(dk(bot, 0.55), 1.2, () => { g.moveTo(cx + s * 8, largo - 1); g.lineTo(ob(largo) - s * 1, largo - 1); });
      if (L.bottom === 'short' || L.bottom === 'bermuda') { g.fillStyle = sh(bot, 0.9); g.beginPath(); g.moveTo(cx + s * 5, largo - 9); g.lineTo(ob(largo - 9) + s * 2, largo - 9); g.lineTo(ob(largo) + s * 2, largo + 1); g.lineTo(cx + s * 6, largo + 1); g.closePath(); g.fill(); } // doblez del ruedo                                                               // ruedo
      for (const y of [yC + 30, yC + 70]) line(dk(bot, 0.75), 0.9, () => { g.moveTo(cx + s * 4, y); g.quadraticCurveTo(cx + s * 9, y + 5, cx + s * 14, y + 2); });                      // pliegues de la entrepierna
      if (den) { for (const x of [ww - 2, 12]) { g.fillStyle = sh(bot, 0.7); g.fillRect(cx + s * x - 1.5, yW + 2, 3, 9); } ell(cx + s * (hw - 12), yHp - 8, 1.4, 1.4, '#d8b060'); }      // presillas y remache
      if (L.bottom === 'cargo' || L.bottom === 'cargoShort') { const px = at(yC + 60, 1) * FL; g.fillStyle = sh(bot, 0.72); g.fillRect(cx + s * px - (s > 0 ? 17 : -2), yC + 48, 15, 6); ell(cx + s * (px - 9), yC + 51, 1.3, 1.3, sh(bot, 0.5)); }
    }
    if (den) { line('rgba(235,190,110,.7)', 0.8, () => { g.moveTo(cx + 4, yW + 12); g.lineTo(cx + 4, yC - 14); g.quadraticCurveTo(cx + 4, yC - 6, cx - 1, yC - 4); }, [2, 2]); g.fillStyle = '#d8c070'; g.fillRect(cx - 2, yW + 5, 4, 4); }  // bragueta y botón
    else if (L.bottom === 'jogging') line(dk(bot), 1, () => { g.moveTo(cx - 4, yW + 8); g.lineTo(cx - 6, yW + 22); g.moveTo(cx + 4, yW + 8); g.lineTo(cx + 6, yW + 22); });                        // cordón
    // brazos (piel): un poco separados del cuerpo, codo afuera
    const aw = 12 + gr * 2.4, fw2 = 9.6 + gr * 1.8, el = (s) => pose === 'saludo' && s > 0 ? [cx + s * (sw + 24), yS + 4] : pose === 'cara' && s > 0 ? [cx + s * (sw + 8), yW - 30] : pose === 'manos' ? [cx + s * (sw + 3), yW - 4] : pose === 'cadera' && s > 0 ? [cx + s * (sw + 26), yW - 10] : [cx + s * (sw + 10 + (s < 0 ? 2 : 0)), yW + 2], wr = (s) => pose === 'saludo' && s > 0 ? [cx + s * (sw + 22), yS - 52] : pose === 'cara' && s > 0 ? [cx + s * 24, yS - 30] : pose === 'manos' ? [cx + s * 9, yHp + 22] : pose === 'cadera' && s > 0 ? [cx + s * (hw + 2), yHp - 14] : [cx + s * (sw + 7 + (s < 0 ? 5 : 0)), yHp + 28]; // poses: relajada, manos (juntas adelante, como en la foto de Sofi), cadera (mano en la cintura)
    const ext = (L.top && LARGA[L.top]) ? 0 : 1;
    const armG = (s, col) => grad(col, Math.min(cx + s * (sw - 10), cx + s * (sw + 26)), Math.max(cx + s * (sw - 10), cx + s * (sw + 26)));
    const upper = (s, w, col) => { const E = el(s), d = Math.atan2(E[1] - yS - 26, E[0] - (cx + s * (sw + 4))), ox = Math.sin(d), oy = -Math.cos(d), r = fw2 + 0.5 + w; // de la punta del hombro al codo, sin costura
      g.fillStyle = armG(s, col); g.beginPath(); g.moveTo(cx + s * (sw - 14), yS - 3); g.quadraticCurveTo(cx + s * (sw + 8 + w), yS - 2, cx + s * (sw + 9 + w), yS + 26);
      g.lineTo(E[0] + s * r, E[1]); g.arc(E[0], E[1], r, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : 0, s < 0); g.quadraticCurveTo(cx + s * (bw - 6), yB + 10, cx + s * (bw - 8), yB - 6); g.lineTo(cx + s * (sw - 14), yS + 12); g.closePath(); g.fill(); };
    const fore = (s, w, col) => { const E = el(s), Wr = wr(s); limb(E[0], E[1], Wr[0], Wr[1] - (w ? 2 : 0), fw2 + 0.5 + w, fw2 - 2 + w, col, armG(s, col)); };
    for (const s of [-1, 1]) { const Wr = wr(s); upper(s, 0, skin); fore(s, 0, skin); if (!(s > 0 && (pose === 'saludo' || pose === 'cara'))) hand(s, Wr[0], Wr[1]); }
    // torso (remera / campera)
    const torso = (w = 0, yb = yHp - 2) => P([[cx - 18, yS - 6], [cx - sw + 4 - w, yS + 1], [cx - sw - 4 - w, yS + 12, cx - bw - w, yB], [cx - ww - 8 - w, yW - 22, cx - ww - 3 - w, yW], [cx - hw + 4 - w, yb - 22, cx - hw + 2 - w, yb], [cx + hw - 2 + w, yb], [cx + hw - 4 + w, yb - 22, cx + ww + 3 + w, yW], [cx + ww + 8 + w, yW - 22, cx + bw + w, yB], [cx + sw + 4 + w, yS + 12, cx + sw - 4 + w, yS + 1], [cx + 18, yS - 6]]);
    const SUELTA = { sueter: 1, buzo: 1, puffer: 1, campera: 1, hoodieAbierto: 1, camisa: 1, remera: 0.5, camiseta: 0.5, polo: 0.5, camisaCorta: 0.5 }, sl = SUELTA[L.top] || 0;
    const topShape = (w = 0, yb = yHp - 2) => !sl ? torso(w, yb) : P([[cx - 18, yS - 6], [cx - sw + 4 - w, yS + 1], [cx - sw - 5 - w, yS + 12, cx - bw - 2 - w, yB], [cx - bw - 2 - w - sl * 2, yW - 10, cx - ww - 4 - w - sl * 8, yW + 6], [cx - hw + 2 - w - sl * 2, yb - 16, cx - hw + 5 - w, yb], [cx + hw - 5 + w, yb], [cx + hw - 2 + w + sl * 2, yb - 16, cx + ww + 4 + w + sl * 8, yW + 6], [cx + bw + 2 + w + sl * 2, yW - 10, cx + bw + 2 + w, yB], [cx + sw + 5 + w, yS + 12, cx + sw - 4 + w, yS + 1], [cx + 18, yS - 6]]);
    const crop = L.top === 'top' ? yW - 6 : yHp - 2, abierta = ABIERTA[L.top] && !atras, inner = abierta ? top2 : top;
    if (SIN[L.top]) { g.fillStyle = grad(skin, cx - sw, cx + sw); torso(-2, yHp - 30); g.fill(); }
    g.fillStyle = grad(inner, cx - sw, cx + sw); g.save(); topShape(0, crop); g.clip(); g.fillRect(0, SIN[L.top] ? yS + 14 : 0, W, H); g.restore();
    if (L.top === 'camiseta') { g.save(); topShape(0, crop); g.clip(); g.fillStyle = top2; for (let x = -6; x <= 6; x++) g.fillRect(cx - 4 + x * 15, yS, 7, 200); g.restore(); g.strokeStyle = '#2e6fc8'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 15, yS - 4); g.quadraticCurveTo(cx, yS + 12, cx + 15, yS - 4); g.stroke(); }
    if (L.print && L.top === 'remera') { g.fillStyle = top2; g.beginPath(); g.arc(cx, yB + 8, 12, 0, 7); g.fill(); }
    soft(5, () => { g.save(); topShape(0, crop); g.clip(); ell(cx + 32, yW, 18, 90, 'rgba(0,0,0,.18)'); if (f) { for (const s of [-1, 1]) ell(cx + s * 17, yB + 14, 16, 6, 'rgba(0,0,0,.16)'); for (const s of [-1, 1]) ell(cx + s * 17, yB - 4, 12, 9, 'rgba(255,255,255,.08)'); } g.restore(); });
    if (sl === 1 && !abierta && L.top !== 'camisa') { // buzo: puño acanalado abajo, la tela se abolsa encima, pliegues que bajan del pecho
      const yb = crop, bw2 = hw - 6; soft(3, () => { g.save(); topShape(0, crop); g.clip(); ell(cx, yb - 14, bw2 + 4, 7, 'rgba(255,255,255,.14)'); ell(cx, yb - 6, bw2 + 4, 4, 'rgba(0,0,0,.2)'); g.restore(); });
      g.fillStyle = grad(sh(inner, 0.93), cx - bw2, cx + bw2); g.beginPath(); g.roundRect ? g.roundRect(cx - bw2, yb - 9, bw2 * 2, 11, 3) : g.rect(cx - bw2, yb - 9, bw2 * 2, 11); g.fill();
      line(rgba2(sh(inner, 0.7), 0.55), 0.8, () => { for (let x = -bw2 + 2; x < bw2; x += 3) { g.moveTo(cx + x, yb - 8); g.lineTo(cx + x, yb + 1); } });
      for (const s of [-1, 1]) { line(rgba2(sh(inner, 0.72), 0.6), 1.3, () => { g.moveTo(cx + s * (bw - 4), yB + 14); g.quadraticCurveTo(cx + s * (ww + 2), yW, cx + s * (ww - 8), yb - 12); }); line(rgba2(mix(inner, '#fff', 0.35), 0.4), 1.1, () => { g.moveTo(cx + s * (bw - 8), yB + 18); g.quadraticCurveTo(cx + s * (ww - 2), yW + 4, cx + s * (ww - 12), yb - 14); }); }
    }
    if (abierta) {
      for (const s of [-1, 1]) { g.save(); topShape(3, yHp + 6); g.clip(); g.fillStyle = grad(top, cx + s * 8, cx + s * (sw + 6)); P([[cx + s * 7, yS - 8], [cx + s * (sw + 10), yS - 4], [cx + s * (hw + 12), yHp + 10], [cx + s * 13, yHp + 10], [cx + s * 16, yB, cx + s * 7, yS - 8]]); g.fill(); g.restore();
        g.strokeStyle = sh(top, 0.55); g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + s * 8, yS - 6); g.quadraticCurveTo(cx + s * 16, yB, cx + s * 13, yHp + 8); g.stroke(); }
      if (L.top === 'puffer') { g.strokeStyle = sh(top, 0.7); g.lineWidth = 1; for (let y = yB - 20; y < yHp; y += 22) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 15, y); g.lineTo(cx + s * (bw + 4), y); g.stroke(); } }
    }
    // mangas
    if (!SIN[L.top]) for (const s of [-1, 1]) { const col = abierta ? top : inner, E = el(s), Wr = wr(s);
      if (ext) { g.save(); g.beginPath(); g.rect(0, 0, W, yS + 50); g.clip(); upper(s, 2.5, col); g.restore(); }   // manga corta: el mismo hombro, cortado arriba del codo
      else { upper(s, 2.5 + sl * 1.2, col); const E = el(s), Wr = wr(s); limb(E[0], E[1], Wr[0], Wr[1] - 9, fw2 + 3 + sl * 1.4, fw2 + 2 + sl, col, armG(s, col)); } } // la manga termina en el puño
    if (pose !== 'relajada') for (const s of [-1, 1]) { const E = el(s), Wr = wr(s); if (s > 0 && pose === 'cadera') continue; if (s < 0 && (pose === 'saludo' || pose === 'cara')) continue; if (ext || SIN[L.top]) fore(s, 0, skin); hand(s, Wr[0], Wr[1], s > 0 && pose === 'saludo' ? Math.PI : s > 0 && pose === 'cara' ? Math.PI * 0.8 : 0); } // brazos que pasan por delante del cuerpo
    if (L.mochila) for (const s of [-1, 1]) { g.fillStyle = sh(C.cloth[(L.packColor | 0) % C.cloth.length], 0.8); g.fillRect(cx + s * 28 - 3, yS - 2, 6, 80); }
    // ---------- detalles (08/12/2026): costuras, cierres, bolsillos, pliegues, cordones y textura ----------
    if (!SIN[L.top] && L.top !== 'top') {
      line(dk(inner, 0.7), 1, () => { g.moveTo(cx - hw + 4, crop - 3); g.lineTo(cx + hw - 4, crop - 3); }, abierta ? [3, 2] : null);                                                    // ruedo de la remera
      for (const s of [-1, 1]) line(dk(inner, 0.78), 1, () => { g.moveTo(cx + s * (ww - 2), yW - 6); g.quadraticCurveTo(cx + s * (ww - 10), yW - 1, cx + s * (ww - 18), yW - 4); });       // pliegue en la cintura
      if (!abierta && (L.top === 'remera' || L.top === 'camiseta' || L.top === 'sueter' || L.top === 'buzo')) line(dk(inner, 0.75), 2, () => { g.moveTo(cx - 15, yS - 5); g.quadraticCurveTo(cx, yS + 11, cx + 15, yS - 5); }); // cuello acanalado
    }
    if (abierta) {
      for (const s of [-1, 1]) { line(sh(top, 0.45), 2.4, () => { g.moveTo(cx + s * 9, yS - 4); g.quadraticCurveTo(cx + s * 16, yB + 4, cx + s * 13.5, yHp + 6); }); line('rgba(210,215,225,.9)', 1, () => { g.moveTo(cx + s * 9, yS - 2); g.quadraticCurveTo(cx + s * 16, yB + 4, cx + s * 13.5, yHp + 4); }, [1.5, 1.5]); } // cierre
      for (const s of [-1, 1]) { g.fillStyle = sh(top, 0.85); P([[cx + s * 6, yS - 10], [cx + s * 22, yS - 6], [cx + s * 18, yS + 18], [cx + s * 10, yS + 6]]); g.fill(); }                 // cuello de la campera
      for (const s of [-1, 1]) { line(dk(top, 0.62), 1.2, () => { g.moveTo(cx + s * 24, yW + 16); g.lineTo(cx + s * 38, yW + 22); }); line(dk(top, 0.75), 0.9, () => { g.moveTo(cx + s * 25, yW + 18); g.lineTo(cx + s * 25, yW + 34); }); } // bolsillos con ribete
      for (const s of [-1, 1]) line(dk(top, 0.7), 1, () => { g.moveTo(cx + s * (sw - 6), yS + 2); g.quadraticCurveTo(cx + s * (sw + 2), yS + 8, cx + s * (sw + 8), yS + 22); }, [3, 2]);    // costura del hombro
    }
    if (!SIN[L.top]) for (const s of [-1, 1]) { const E = el(s), Wr = wr(s), col = abierta ? top : inner;
      if (!ext) { g.fillStyle = sh(col, 0.88); g.save(); g.translate(Wr[0], Wr[1] - 4); g.rotate(-s * 0.04); g.fillRect(-fw2 - 1, -7, (fw2 + 1) * 2, 9); g.strokeStyle = rgba2(sh(col, 0.68), 0.6); g.lineWidth = 0.8; g.beginPath(); for (let x = -fw2; x < fw2; x += 2.6) { g.moveTo(x, -6); g.lineTo(x, 1.5); } g.stroke(); soft(2, () => ell(0, -10, fw2 + 2, 3, 'rgba(0,0,0,.2)')); g.restore(); for (const k of [0, 6]) line(dk(col, 0.72), 1, () => { g.moveTo(E[0] - 6, E[1] - 4 + k); g.quadraticCurveTo(E[0], E[1] + k, E[0] + 6, E[1] - 3 + k); }); } // puño y arrugas del codo
      else { g.save(); g.beginPath(); g.rect(0, yS + 44, W, 6); g.clip(); upper(s, 2.5, sh(col, 0.85)); g.restore(); } }  // ruedo de la manga corta
    for (const s of [-1, 1]) { const sx = cx + s * 13;                                                                                                                                         // calzado
      if (L.shoes === 'zapatillas' || L.shoes === 'botitas') { line('#ffffff', 1.1, () => { for (let k = 0; k < 4; k++) { g.moveTo(sx - 5, yA - 3 + k * 3.5); g.lineTo(sx + 5, yA - 0.5 + k * 3.5); g.moveTo(sx + 5, yA - 3 + k * 3.5); g.lineTo(sx - 5, yA - 0.5 + k * 3.5); } }); line(dk(shoe, 0.55), 1, () => { g.moveTo(sx - 15, yF - 9); g.quadraticCurveTo(sx, yF - 13, sx + 15, yF - 9); }); line('rgba(0,0,0,.25)', 1, () => { g.moveTo(sx - 16, yF - 6); g.lineTo(sx + 16, yF - 6); }); }
      if (L.shoes === 'zapatos') ell(sx - 4, yA + 4, 5, 2, 'rgba(255,255,255,.35)');
    }
    if (L.cadenita) line('#e8c860', 1, () => { g.moveTo(cx - 11, yS - 6); g.quadraticCurveTo(cx, yS + 14, cx + 11, yS - 6); });
    if (L.reloj) { const Wr = wr(-1); g.fillStyle = '#2a2a30'; g.fillRect(Wr[0] - 7, Wr[1] - 3, 14, 6); ell(Wr[0], Wr[1], 3.5, 3.5, '#d8dce2'); }
    { // textura de tela: puntitos y brillo apenas visibles sobre la ropa (no sobre la piel)
      const tx = document.createElement('canvas'); tx.width = W; tx.height = H; const t = tx.getContext('2d'); let sd = 17;
      for (let i = 0; i < 9000; i++) { sd = (sd * 16807) % 2147483647; const x = sd % W; sd = (sd * 16807) % 2147483647; const y = sd % H; t.fillStyle = (i & 1) ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.08)'; t.fillRect(x, y, 1, 1); }
      g.save(); g.globalCompositeOperation = 'source-atop'; if (L.bottom !== 'pollera') for (const s of [-1, 1]) { leg(s, 4, largo); g.save(); g.clip(); g.drawImage(tx, 0, 0); g.restore(); } topShape(0, crop); g.clip(); g.drawImage(tx, 0, 0); g.restore();
    }
    // cabeza (retrato en alta, sin fondo ni ropa)
    if (atras) { // nuca, cuello y pelo por encima
      g.fillStyle = grad(skin, cx - 14, cx + 14); g.fillRect(cx - 12, yS - 30, 24, 30); g.drawImage(back, cx - 128 * K, 20 - 14 * K, 256 * K, 420 * K); return c;
    }
    const tilt = (L.inclina || 0) * Math.PI / 180; g.save(); g.translate(cx, yS - 8); g.rotate(tilt); g.translate(-cx, -(yS - 8)); g.drawImage(head, cx - 128 * K, 20 - 14 * K, 256 * K, 420 * K); g.restore();
    return c;
  };
})();
