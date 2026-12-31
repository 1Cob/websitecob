// Bütün çizimler: pastel boya arka planlar, çöp adamlar, eşyalar, mermiler, efektler.
const cv = $('c'), cx = cv.getContext('2d');
const INK = '#17171c', TAU = Math.PI * 2, D = Math.PI / 180;
let boil = 0;
const jit = n => CALM ? 0 : (Math.sin(n * 127.1 + boil * 311.7) * 43758.5) % 1 * .9;

/* ---------- arka plan ---------- */
const BX = -400, BY = -700, BW = 1800, BH = 1500;
// '-gece' ile biten adlar aynı yerin gece hali. Bellek için en çok 3 tam sahne tutulur, küçük resimler kalır.
const cache = new Map(), kucuk = {};
const karart = c => { if (c[0] !== '#') return c; if (c.length < 7) c = '#' + [...c.slice(1, 4)].map(x => x + x).join(''); const n = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return `rgb(${n[0] * .4 + 8 | 0},${n[1] * .44 + 12 | 0},${n[2] * .6 + 34 | 0})`; };
function sceneThumb(ad) {
  if (kucuk[ad]) return kucuk[ad]; const s = scene(ad), t = document.createElement('canvas'); t.width = 560; t.height = 420; const g = t.getContext('2d');
  g.setTransform(2, 0, 0, 2, 280, 370 - GY * 2); g.drawImage(s.far, BX - 500, BY); g.drawImage(s.near, BX - 500, BY); return kucuk[ad] = t;
}
const sceneArka = (g, ad) => g.drawImage(sceneThumb(ad), -140, GY - 185, 280, 210);
function scene(ad) {
  const v = cache.get(ad); if (v) { cache.delete(ad); cache.set(ad, v); return v; }
  while (cache.size > 2) { const [k, o] = cache.entries().next().value; o.far.width = o.near.width = 0; cache.delete(k); }
  const gc = ad.endsWith('-gece'), kind = ad.replace('-gece', '');
  const far = document.createElement('canvas'), near = document.createElement('canvas');
  for (const c of [far, near]) { c.width = BW; c.height = BH; }
  let s = 7; const R = (a = 1, b) => { s = (s * 16807) % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  let g = far.getContext('2d'); const gn = near.getContext('2d');
  g.translate(-BX, -BY); gn.translate(-BX, -BY);
  for (const q of [g, gn]) { q.lineCap = q.lineJoin = 'round'; }
  g.fillStyle = '#fff'; g.fillRect(BX, BY, BW, BH);
  const grid = (q, a) => { q.globalAlpha = a; q.strokeStyle = '#a9cbea'; q.lineWidth = 1; q.beginPath(); for (let x = BX; x < BX + BW; x += 28) { q.moveTo(x, BY); q.lineTo(x, BY + BH); } for (let y = BY + 12; y < BY + BH; y += 28) { q.moveTo(BX, y); q.lineTo(BX + BW, y); } q.stroke(); q.globalAlpha = 1; };
  // pastel boya dolgusu: düz renk + taramalı çizgiler
  const boya = (pts, col, o = {}) => {
    if (gc && !o.isik) { col = karart(col); if (o.o) o = {...o, o: karart(o.o)}; }
    const p = new Path2D();
    if (typeof pts === 'function') pts(p); else { pts.forEach((v, i) => i ? p.lineTo(v[0], v[1]) : p.moveTo(v[0], v[1])); p.closePath(); }
    const b = o.b || [BX, BY, BX + BW, BY + BH], a = (o.a ?? 62) * D, gap = o.gap || 7;
    g.save(); g.clip(p); g.fillStyle = col; g.globalAlpha = o.f ?? .62; g.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
    g.globalAlpha = o.h ?? .55; g.strokeStyle = col;
    const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, r = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2;
    const c = Math.cos(a), n = Math.sin(a);
    for (let t = -r; t < r; t += gap * R(.6, 1.4)) { g.lineWidth = gap * R(.35, .8); g.beginPath(); g.moveTo(mx - n * t - c * r, my + c * t - n * r); g.quadraticCurveTo(mx - n * t + R(-6, 6), my + c * t + R(-6, 6), mx - n * (t + R(-7, 7)) + c * r, my + c * (t + R(-7, 7)) + n * r); g.stroke(); }
    g.restore();
    if (o.o !== 0) { g.globalAlpha = .9; g.strokeStyle = o.o || INK; g.lineWidth = o.w || 3.5; g.stroke(p); g.globalAlpha = 1; }
  };
  const kutu = (x, y, w, h, col, o = {}) => boya([[x + R(-2, 2), y + R(-2, 2)], [x + w + R(-2, 2), y + R(-2, 2)], [x + w, y + h], [x, y + h]], col, {b: [x - 4, y - 4, x + w + 4, y + h + 4], ...o});
  const daire = (x, y, r, col, o = {}) => boya(p => p.arc(x, y, r, 0, TAU), col, {b: [x - r, y - r, x + r, y + r], ...o});
  const cizgi = (pts, col, w, isik) => { g.strokeStyle = gc && !isik ? karart(col) : col; g.lineWidth = w; g.beginPath(); pts.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.stroke(); };
  const yildizlar = () => { for (let i = 0; i < 90; i++) { const x = R(BX, 1400), y = R(-680, 200), r = R(2, 6); cizgi([[x - r, y], [x + r, y]], '#fff1b0', 2.5, 1); cizgi([[x, y - r], [x, y + r]], '#fff1b0', 2.5, 1); } };
  const gok = (col, y0 = -700, o = {}) => { if (gc) { gokC('#1b2a6b', y0, {f: .92, h: .6, isik: 1}); yildizlar(); } else gokC(col, y0, o); };
  const gokC = (col, y0, o) => boya([[BX, y0], [BX + BW, y0], [BX + BW, GY], [BX, GY]], col, {b: [BX, y0, BX + BW, GY], a: 14, gap: 15, f: .3, h: .3, o: 0, ...o});
  const gunes = (x, y, r = 52, col = '#ffc91f') => { if (gc) { daire(x, y, r, '#fff1b0', {f: 1, o: '#e0c050', isik: 1}); daire(x - r * .3, y - r * .2, r * .18, '#e8d68c', {o: 0, isik: 1}); daire(x + r * .3, y + r * .3, r * .24, '#e8d68c', {o: 0, isik: 1}); return; } for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; cizgi([[x + Math.cos(a) * (r + 13), y + Math.sin(a) * (r + 13)], [x + Math.cos(a) * (r + R(32, 48)), y + Math.sin(a) * (r + R(32, 48))]], '#f5a800', 7); } daire(x, y, r, col, {f: .95, o: '#e08e00'}); };
  const bulut = (x, y, k = 1) => boya(p => { p.arc(x, y, 30 * k, Math.PI * .5, Math.PI * 1.45); p.arc(x + 38 * k, y - 24 * k, 34 * k, Math.PI, TAU * .93); p.arc(x + 82 * k, y - 2 * k, 30 * k, Math.PI * 1.4, Math.PI * .5); p.closePath(); }, '#fff', {f: 1, o: '#6f9fcc', b: [x - 40, y - 70, x + 130, y + 40]});
  const agac = (x, y, k = 1, col = '#3f9b45') => { kutu(x - 11 * k, y - 95 * k, 22 * k, 95 * k, '#8a5a2b'); boya(p => { for (const [a, b, r] of [[-34, -112, 36], [30, -116, 38], [0, -152, 42]]) { p.moveTo(x + a * k + r * k, y + b * k); p.arc(x + a * k, y + b * k, r * k, 0, TAU); } }, col, {b: [x - 80 * k, y - 200 * k, x + 80 * k, y - 60 * k], f: .85, o: '#25672b'}); };
  const cam = (x, y, k = 1) => { kutu(x - 7 * k, y - 26 * k, 14 * k, 26 * k, '#8a5a2b'); for (let i = 0; i < 3; i++) boya([[x - (52 - i * 11) * k, y - (22 + i * 36) * k], [x + (52 - i * 11) * k, y - (22 + i * 36) * k], [x, y - (88 + i * 36) * k]], '#2b7d4a', {b: [x - 60 * k, y - 180 * k, x + 60 * k, y], f: .85, o: '#174c2b'}); };
  const zemin = (col, koyu) => { g = gn; boya([[BX, GY - 8], [0, GY - 4], [300, GY - 9], [620, GY - 5], [1000, GY - 8], [BX + BW, GY - 5], [BX + BW, BY + BH], [BX, BY + BH]], col, {b: [BX, GY - 12, BX + BW, BY + BH], f: .94, a: 6, gap: 11, o: koyu, w: 5}); for (let i = 0; i < 46; i++) { const x = R(BX, BX + BW), y = R(GY + 12, GY + 220); g.globalAlpha = .4; cizgi([[x, y], [x + R(14, 46), y + R(-3, 3)]], koyu, 4); g.globalAlpha = 1; } };
  const ev = (x, w, h, duv, cati) => { kutu(x, GY - h, w, h + 4, duv, {f: .85}); boya([[x - 14, GY - h], [x + w + 14, GY - h], [x + w / 2, GY - h - w * .36]], cati, {b: [x - 20, GY - h - w * .4, x + w + 20, GY - h + 4], f: .9}); for (let yy = GY - h + 22; yy < GY - 80; yy += 62) for (let xx = x + 18; xx < x + w - 34; xx += 56) { kutu(xx, yy, 32, 36, kind === 'gece' || (gc && R() < .75) ? '#ffd84a' : '#a9dbf5', {f: .95, w: 3, isik: gc && 1}); cizgi([[xx + 16, yy], [xx + 16, yy + 36]], INK, 2.5); } kutu(x + w / 2 - 17, GY - 56, 34, 58, '#7a4b2a', {f: .95}); };

  if (kind === 'okul') {
    gok('#8cc9f2'); gunes(865, 60); bulut(90, 40, 1.2); bulut(560, -40); bulut(-240, 90); bulut(1130, 150, .8);
    g.save(); boya([[BX, 380], [200, 330], [600, 372], [1000, 325], [1400, 370], [1400, GY], [BX, GY]], '#8fcf6a', {b: [BX, 320, 1400, GY], f: .8, o: '#4f8f35'}); g.restore();
    kutu(300, 190, 400, 254, '#ffd97a', {f: .9}); boya([[278, 192], [722, 192], [660, 118], [340, 118]], '#d8402b', {b: [270, 110, 730, 196], f: .9});
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) if (!(r && (i === 2 || i === 3))) { kutu(322 + i * 61, 214 + r * 92, 40, 52, gc ? (R() < .55 ? '#ffd84a' : '#34508f') : '#a9dbf5', {f: .95, w: 3, isik: 1}); cizgi([[342 + i * 61, 214 + r * 92], [342 + i * 61, 266 + r * 92]], INK, 2.5); }
    kutu(462, 330, 76, 112, '#7a4b2a', {f: .95}); cizgi([[500, 332], [500, 440]], INK, 3);
    kutu(436, 134, 128, 36, '#fff', {f: 1}); g.fillStyle = INK; g.font = "800 26px 'Playpen Sans','Comic Sans MS',sans-serif"; g.textAlign = 'center'; g.fillText('OKUL', 500, 162);
    cizgi([[780, 440], [780, 120]], '#5b6470', 7); kutu(784, 124, 96, 62, '#e0201b', {f: 1, o: '#a5120e'});
    g.fillStyle = '#fff'; g.beginPath(); g.arc(819, 155, 16, 0, TAU); g.fill(); g.fillStyle = '#e0201b'; g.beginPath(); g.arc(823, 155, 12.8, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, q = i % 2 ? 3.3 : 8.3; g.lineTo(843 + Math.cos(a) * q, 155 + Math.sin(a) * q); } g.fill();
    agac(170, 442, 1.15); agac(1000, 442, 1.3); agac(-120, 442, 1.2); agac(1240, 442, 1); zemin('#e2c796', '#a98953');
  } else if (kind === 'mahalle') {
    gok('#ffd9a0'); gunes(180, 90, 46, '#ff9d3c'); bulut(520, 0, 1.1); bulut(900, 70); bulut(-200, 0);
    const re = [['#f28b82', '#a53a2b'], ['#8ec5e8', '#7a4b2a'], ['#fbd35a', '#c2482b'], ['#b9dd8a', '#8a3a2b'], ['#e7b6dc', '#6b3f86'], ['#f5f0e6', '#c2482b']];
    let x = -390, i = 0; while (x < 1390) { const w = R(150, 200), h = R(170, 300); ev(x, w, h, ...re[i++ % 6]); x += w + R(26, 50); }
    cizgi([[70, 250], [220, 268], [380, 250]], INK, 2.5); ['#e0301e', '#fff', '#3b86e8', '#ffc91f'].forEach((c, j) => kutu(120 + j * 52, 262, 32, 44, c, {f: 1, w: 3}));
    cizgi([[905, 440], [905, 200], [868, 190]], INK, 7); if (gc) { const l = g.createRadialGradient(862, 200, 8, 862, 200, 190); l.addColorStop(0, '#ffe27acc'); l.addColorStop(1, '#ffe27a00'); g.fillStyle = l; g.fillRect(660, 0, 400, 400); } daire(862, 200, 13, '#ffe27a', {f: 1, isik: 1}); zemin('#b9bcc4', '#7c808a');
  } else if (kind === 'dag') {
    gok('#a8dbf5'); gunes(500, 118, 60); bulut(60, 0, 1.2); bulut(830, 10); bulut(1160, 80);
    for (const [x, w, h, c] of [[-190, 330, 330, '#8b7fb8'], [260, 330, 370, '#7a86b8'], [740, 340, 400, '#8b7fb8'], [1190, 320, 330, '#7a86b8']]) { boya([[x - w, GY], [x - w * .45, GY - h * .52], [x, GY - h], [x + w * .5, GY - h * .47], [x + w, GY]], c, {b: [x - w, GY - h, x + w, GY], f: .8, o: '#4c4a7a'}); boya([[x - w * .26, GY - h * .72], [x, GY - h], [x + w * .28, GY - h * .7], [x + w * .12, GY - h * .77], [x, GY - h * .68], [x - w * .12, GY - h * .79]], '#fff', {b: [x - w, GY - h, x + w, GY], f: 1, o: '#4c4a7a'}); }
    boya([[BX, 390], [150, 350], [500, 396], [900, 352], [1400, 388], [1400, GY], [BX, GY]], '#7cc05c', {b: [BX, 340, 1400, GY], f: .9, o: '#3f7f2f'});
    for (const [x, k] of [[60, 1.1], [150, .8], [860, 1], [950, 1.25], [-160, 1.2], [1140, .9], [1280, 1.2], [-300, .9]]) cam(x, 440, k); zemin('#9ed27a', '#4f8f35');
  } else if (kind === 'sahil') {
    gok('#9ed8f7'); gunes(150, 50); bulut(430, 40, 1.2); bulut(820, -30); bulut(1200, 60);
    boya([[BX, 268], [BX + BW, 268], [BX + BW, GY], [BX, GY]], '#2f8fd0', {b: [BX, 268, BX + BW, GY], a: 3, gap: 9, f: .75, o: '#1a5f94'});
    for (let i = 0; i < 40; i++) { const x = R(BX, 1400), y = R(290, 425); g.strokeStyle = '#e4f5ff'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 12, Math.PI * 1.1, Math.PI * 1.9); g.arc(x + 22, y, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    if (gc) for (let i = 0; i < 16; i++) { const w = R(12, 46), y = 278 + i * 10; cizgi([[150 - w + R(-8, 8), y], [150 + w, y]], '#fff1b0', 4, 1); }
    boya([[640, 296], [810, 296], [776, 338], [672, 338]], '#c2482b', {b: [640, 290, 812, 340], f: 1}); cizgi([[720, 296], [720, 130]], INK, 6); boya([[728, 140], [728, 284], [808, 284]], '#fff', {b: [720, 130, 812, 290], f: 1}); boya([[712, 160], [712, 284], [648, 284]], '#ffc91f', {b: [640, 150, 716, 290], f: 1});
    boya([[-60, 280], [60, 238], [180, 280]], '#6fb06a', {b: [-60, 230, 180, 282], f: .9, o: '#3a6f38'});
    cizgi([[1000, 440], [960, 230]], '#8a5a2b', 9); boya(p => { p.moveTo(856, 256); p.quadraticCurveTo(930, 130, 1064, 216); p.quadraticCurveTo(960, 206, 856, 256); }, '#e0301e', {b: [850, 150, 1070, 260], f: 1}); zemin('#f7dc8c', '#c79f45');
  } else if (kind === 'gece') {
    gok('#1b2a6b', -700, {f: .92, h: .6}); daire(790, 70, 58, '#fff1b0', {f: 1, o: '#e0c050'}); daire(772, 58, 10, '#e8d68c', {o: 0}); daire(808, 88, 14, '#e8d68c', {o: 0});
    for (let i = 0; i < 90; i++) { const x = R(BX, 1400), y = R(-680, 230), r = R(2, 6); cizgi([[x - r, y], [x + r, y]], '#fff1b0', 2.5); cizgi([[x, y - r], [x, y + r]], '#fff1b0', 2.5); }
    let x = -390, i = 0; while (x < 1390) { const w = R(130, 190), h = R(130, 250); ev(x, w, h, ['#4b4f8f', '#3c4a86', '#5a4a8a'][i++ % 3], '#2a2558'); x += w + R(20, 60); }
    zemin('#6a72a8', '#353c70');
  } else if (kind === 'kampus') {
    gok('#8cc9f2'); gunes(120, 40, 50); bulut(300, -20, 1.2); bulut(820, 10); bulut(-230, 60); bulut(1150, 60);
    boya([[BX, 385], [250, 350], [700, 380], [1400, 345], [1400, GY], [BX, GY]], '#8fcf6a', {b: [BX, 340, 1400, GY], f: .8, o: '#4f8f35'});
    const sari = () => gc ? '#ffd84a' : '#a9dbf5';
    for (const x of [-60, 790]) { kutu(x, 214, 230, 230, '#e8b98a', {f: .9}); kutu(x - 10, 196, 250, 22, '#b5653a', {f: .95}); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) kutu(x + 18 + i * 52, 232 + r * 64, 32, 42, sari(), {f: .95, w: 3, isik: gc && 1}); }
    kutu(462, -60, 76, 180, '#e8b98a', {f: .95}); boya([[450, -58], [550, -58], [500, -140]], '#b5653a', {b: [440, -144, 560, -54], f: .95}); daire(500, -14, 27, '#fff', {f: 1, isik: 1}); cizgi([[500, -14], [500, -32]], INK, 4, 1); cizgi([[500, -14], [513, -8]], INK, 4, 1);
    kutu(236, 200, 528, 244, '#fff0cf', {f: .95}); boya([[214, 202], [786, 202], [500, 96]], '#f2d79c', {b: [210, 90, 790, 206], f: .95}); kutu(382, 150, 236, 38, '#fff', {f: 1});
    g.fillStyle = INK; g.font = "800 27px 'Playpen Sans','Comic Sans MS',sans-serif"; g.textAlign = 'center'; g.fillText('ÜNİVERSİTE', 500, 179);
    kutu(456, 300, 88, 142, '#7a4b2a', {f: .95}); cizgi([[500, 302], [500, 440]], INK, 3); for (const x of [262, 338, 408, 562, 632, 708]) { kutu(x, 224, 30, 202, '#fff', {f: 1}); kutu(x - 7, 214, 44, 14, '#f2d79c', {f: 1, w: 3}); }
    for (let i = 0; i < 3; i++) kutu(226 - i * 14, 410 + i * 11, 548 + i * 28, 12, '#e5dcc8', {f: 1, w: 3});
    agac(200, 442, .8); agac(-150, 442, 1.2); agac(1080, 442, 1.2); agac(1290, 442, 1); zemin('#c9c3b4', '#8c8473');
  } else if (kind === 'makam') {
    gokC('#f1e2bd', -700, {f: .75, h: .35}); kutu(BX, 296, BW, 150, '#a86a3a', {f: .92}); for (let x = BX + 20; x < 1390; x += 92) kutu(x, 314, 72, 112, '#b97a48', {f: .9, w: 3}); kutu(BX, 286, BW, 14, '#7a4b2a', {f: 1, w: 3});
    for (const x of [40, 820]) { kutu(x, 40, 150, 200, '#a9dbf5', {f: .95}); cizgi([[x + 75, 40], [x + 75, 240]], INK, 4); cizgi([[x, 120], [x + 150, 120]], INK, 4); for (const y of [-1, 1]) { const q = x + 75 + y * 92; boya([[q - 26, 22], [q + 26, 22], [q + 26 + y * 6, 262], [q - 18 + y * 6, 262]], '#b3212e', {b: [q - 40, 20, q + 40, 266], f: .95}); } cizgi([[x - 50, 22], [x + 200, 22]], '#c99a00', 9); }
    kutu(308, 60, 384, 58, '#fff', {f: 1}); g.fillStyle = INK; g.font = "800 27px 'Playpen Sans','Comic Sans MS',sans-serif"; g.textAlign = 'center'; g.fillText('MİLLİ EĞİTİM BAKANLIĞI', 500, 99);
    for (const x of [-250, 1070]) { kutu(x, 90, 190, 352, '#7a4b2a', {f: .95}); for (let r = 0; r < 4; r++) { let q = x + 12; while (q < x + 168) { const w = R(12, 22), h = R(44, 62); kutu(q, 172 + r * 84 - h, w, h, ['#e0301e', '#1d63c4', '#2c8a3e', '#ffc91f', '#7a3fa0', '#fff'][R(6) | 0], {f: 1, w: 2.5}); q += w + 2; } cizgi([[x, 174 + r * 84], [x + 190, 174 + r * 84]], INK, 5); } }
    kutu(350, 336, 300, 106, '#8a4f28', {f: 1}); kutu(332, 318, 336, 22, '#6b3a1c', {f: 1}); kutu(440, 356, 120, 60, '#a86a3a', {f: 1, w: 3}); kutu(376, 296, 60, 22, '#fff', {f: 1, w: 3}); kutu(380, 280, 52, 17, '#e0301e', {f: 1, w: 3}); cizgi([[610, 318], [610, 276]], '#c99a00', 6); boya([[584, 280], [636, 280], [624, 254], [596, 254]], '#2c8a3e', {b: [580, 250, 640, 284], f: 1});
    cizgi([[735, 440], [735, 130]], '#c99a00', 7); daire(735, 124, 8, '#ffc91f', {f: 1}); boya([[738, 140], [796, 152], [788, 268], [738, 250]], '#e0201b', {b: [734, 136, 800, 272], f: 1, o: '#a5120e'}); g.fillStyle = '#fff'; g.beginPath(); g.arc(760, 194, 13, 0, TAU); g.fill(); g.fillStyle = '#e0201b'; g.beginPath(); g.arc(764, 194, 10.3, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, q = i % 2 ? 2.8 : 7; g.lineTo(779 + Math.cos(a) * q, 194 + Math.sin(a) * q); } g.fill();
    cizgi([[500, -700], [500, -60]], '#c99a00', 6); for (const x of [-90, -45, 0, 45, 90]) { cizgi([[500, -60], [500 + x, -22]], '#c99a00', 5); daire(500 + x, -12, 13, '#ffe27a', {f: 1}); }
    zemin('#b5443a', '#7d2a24');
  } else if (kind === 'koridor') {
    gokC('#f3f0d8', -700, {f: .8, h: .35}); kutu(BX, 250, BW, 196, '#9ccfae', {f: .9}); kutu(BX, 242, BW, 13, '#5e9a77', {f: 1, w: 3});
    const yaz = (t, x, y, s) => { g.fillStyle = INK; g.font = `800 ${s}px 'Playpen Sans','Comic Sans MS',sans-serif`; g.textAlign = 'center'; g.fillText(t, x, y); };
    for (const [x, t] of [[-250, '1-A'], [250, '2-B'], [690, '3-C'], [1190, 'MÜDÜR']]) { kutu(x - 8, 152, 126, 292, '#6b3a1c', {f: 1}); kutu(x, 162, 110, 282, '#c98a45', {f: .95}); kutu(x + 30, 188, 50, 70, gc ? '#34508f' : '#a9dbf5', {f: 1, w: 3}); daire(x + 94, 316, 6, '#ffc91f', {f: 1}); kutu(x + 14, 112, 82, 32, '#fff', {f: 1, w: 3}); yaz(t, x + 55, 136, t.length > 3 ? 18 : 22); }
    kutu(410, 96, 236, 126, '#d9a55b', {f: .95}); for (const [x, y, c] of [[424, 110, '#fff'], [486, 116, '#ffc91f'], [548, 108, '#8ec5e8'], [596, 160, '#fff'], [430, 164, '#f28b82'], [500, 166, '#b9dd8a']]) { kutu(x, y, 42, 46, c, {f: 1, w: 2.5}); cizgi([[x + 8, y + 16], [x + 32, y + 16]], INK, 2); cizgi([[x + 8, y + 27], [x + 28, y + 27]], INK, 2); }
    for (const x0 of [-60, 850, 960]) for (let i = 0; i < 2; i++) { const x = x0 + i * 52; if (x > 940 && x0 === 850) continue; kutu(x, 232, 50, 212, ['#3b86e8', '#e0563e'][i], {f: .92}); for (let k = 0; k < 3; k++) cizgi([[x + 12, 254 + k * 10], [x + 38, 254 + k * 10]], INK, 2.5); cizgi([[x + 40, 330], [x + 40, 350]], INK, 4); }
    daire(170, 120, 38, '#fff', {f: 1}); cizgi([[170, 120], [170, 96]], INK, 4); cizgi([[170, 120], [188, 128]], INK, 4);
    for (const x of [-150, 170, 530, 900, 1250]) { cizgi([[x, -700], [x, -46]], '#7c808a', 4); kutu(x - 70, -46, 140, 20, gc ? '#ffe27a' : '#fff', {f: 1, isik: 1}); }
    kutu(120, 384, 62, 56, '#3b86e8', {f: 1}); boya([[112, 384], [190, 384], [184, 372], [118, 372]], '#8ec5e8', {b: [110, 370, 192, 386], f: 1, w: 3}); cizgi([[156, 376], [206, 200]], '#8a5a2b', 7);
    boya([[600, 442], [622, 352], [650, 352], [672, 442]], '#ffd21f', {b: [598, 350, 674, 444], f: 1}); yaz('!', 636, 418, 46);
    zemin('#cfd8dc', '#8b999f'); for (let i = 0; i < 9; i++) { const x = R(BX, 1350), y = R(GY + 26, GY + 150); g.globalAlpha = .6; cizgi([[x, y], [x + R(50, 110), y]], '#fff', 6); g.globalAlpha = 1; }
  } else {
    gok('#f2643c', -700, {f: .72, h: .6}); boya([[BX, -700], [1400, -700], [1400, -120], [900, -60], [400, -130], [BX, -70]], '#5a2438', {b: [BX, -700, 1400, -50], f: .8, o: 0});
    boya([[40, GY], [300, 220], [420, 90], [580, 90], [700, 220], [960, GY]], '#5b3a44', {b: [40, 80, 960, GY], f: .95, o: '#2a161c'});
    boya([[420, 90], [580, 90], [552, 150], [566, 250], [520, 196], [500, 330], [470, 190], [440, 240], [446, 140]], '#ffb020', {b: [420, 88, 590, 332], f: 1, o: '#c43a12'});
    for (let i = 0; i < 5; i++) daire(470 + i * 26 + R(-14, 14), 50 - i * 46, 34 + i * 13, '#7a5560', {f: .85, o: '#3d2630'});
    for (const [x, h] of [[-180, 190], [1180, 210], [-340, 250], [1350, 240]]) boya([[x - 170, GY], [x, GY - h], [x + 170, GY]], '#74404a', {b: [x - 170, GY - h, x + 170, GY], f: .9, o: '#2a161c'});
    zemin('#6b4a4f', '#2f1c21'); for (let i = 0; i < 14; i++) { const x = R(BX, 1400), y = R(GY + 30, GY + 160); cizgi([[x, y], [x + 24, y + 7], [x + 44, y - 3], [x + 72, y + 6]], '#ff9d2e', 5); }
  }
  g = gn; grid(far.getContext('2d'), gc || kind === 'gece' || kind === 'volkan' ? .16 : .5); grid(gn, 0);
  const son = {far, near}; cache.set(ad, son); return son;
}

/* ---------- çöp adam ---------- */
const LEN = {t: 36, s: 36, b: 52, u: 27, f: 27, h: 17};
const at = (o, a, l, d) => ({x: o.x + Math.sin(a * D) * l * d, y: o.y + Math.cos(a * D) * l});
const ext = l => Math.cos(l[0] * D) * LEN.t + Math.cos(l[1] * D) * LEN.s;
function joints(f) {
  const p = f.cur, d = f.vf ?? f.face, hip = {x: f.x, y: f.y - Math.max(ext(p.L), ext(p.R), 13) - (f.hop || 0)};
  const j = {hip}; j.neck = {x: hip.x + Math.sin(p.T * D) * LEN.b * d, y: hip.y - Math.cos(p.T * D) * LEN.b};
  const ha = p.T * .7; j.head = {x: j.neck.x + Math.sin(ha * D) * 20 * d, y: j.neck.y - Math.cos(ha * D) * 20};
  j.sh = {x: j.neck.x + (hip.x - j.neck.x) * .1, y: j.neck.y + (hip.y - j.neck.y) * .1};
  for (const [k, o, a, b] of [['A', j.sh, LEN.u, LEN.f], ['B', j.sh, LEN.u, LEN.f], ['L', hip, LEN.t, LEN.s], ['R', hip, LEN.t, LEN.s]]) { j[k + 1] = at(o, p[k][0], a, d); j[k + 2] = at(j[k + 1], p[k][1], b, d); }
  return j;
}
// alev dilleri: Hademe Ali kızınca bedeninden ve süpürgesinden çıkar
function alev(g, x, y, h, w, now, n) {
  for (const [k, c] of [[1, '#e0301e'], [.72, '#ff8a1f'], [.42, '#ffd21f']]) { const q = CALM ? 0 : Math.sin(now * .31 + n * 2.3), z = CALM ? 0 : Math.sin(now * .19 + n * 4.1), H = h * k * (1 + q * .18), v = w * k, u = z * h * .2 * k; g.beginPath(); g.moveTo(x - v, y); g.quadraticCurveTo(x - v * 1.2, y - H * .45, x - v * .3 + u * .5, y - H * .62); g.quadraticCurveTo(x - v * .1 + u, y - H * .8, x + u, y - H); g.quadraticCurveTo(x + v * .5 + u * .6, y - H * .7, x + v * .45, y - H * .5); g.quadraticCurveTo(x + v * 1.3, y - H * .4, x + v, y); g.quadraticCurveTo(x, y + v * .7, x - v, y); g.fillStyle = c; g.fill(); if (k === 1) { g.strokeStyle = '#7d1a10'; g.lineWidth = 2.5; g.stroke(); } }
}
const kizgin = f => f.hat === 'hademe' && !f.dead && f.hp < f.max * .5 && (!f.ek || f.ofke) && !(f.invis > 0);
// a: elden fırça ucuna doğru açı, arka/on: elin iki yanındaki sap boyu
function supurgeCiz(g, x, y, a, arka, on, yan, now) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineCap = g.lineJoin = 'round';
  for (const [c, w] of [['#fff', 12], [INK, 8], ['#c98a45', 4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-arka, 0); g.lineTo(on - 26, 0); g.stroke(); }
  g.fillStyle = '#f0b93a'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(on - 32, -7); g.lineTo(on, -20); g.lineTo(on + 4, -7); g.lineTo(on, 0); g.lineTo(on + 5, 9); g.lineTo(on, 20); g.lineTo(on - 32, 7); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 2; g.beginPath(); for (const q of [-9, 0, 9]) { g.moveTo(on - 22, q * .5); g.lineTo(on - 4, q); } g.stroke(); g.strokeStyle = '#e0301e'; g.lineWidth = 5; g.beginPath(); g.moveTo(on - 28, -8); g.lineTo(on - 28, 8); g.stroke(); g.restore();
  if (yan) for (const i of [0, 1, 2]) alev(g, x + Math.cos(a) * (on - 6 - i * 9), y + Math.sin(a) * (on - 6 - i * 9) + 4, 34 - i * 5, 9, now, i + 7);
}
function drawF(g, f, now) {
  const j = joints(f), d = f.vf ?? f.face, c = f.c; let i = 0;
  for (const k in j) { j[k].x += jit(++i + f.id * 9); j[k].y += jit(++i + f.id * 9); }
  g.save(); g.lineCap = g.lineJoin = 'round';
  if (f.invis > 0) { g.globalAlpha = G?.vs === 'net' ? (f.id === benim ? .34 : .05) : G?.vs ? .17 : f.pl ? .34 : .13; g.setLineDash([7, 9]); }
  const arm = k => [j.sh, j[k + 1], j[k + 2]], foot = k => ({x: j[k + 2].x + (Math.abs(f.cur[k][1]) > 60 ? 2 : 11) * d, y: j[k + 2].y - (Math.abs(f.cur[k][1]) > 60 ? 10 : 0)});
  const leg = k => [j.hip, j[k + 1], j[k + 2], foot(k)];
  const all = [arm('B'), leg('R'), [j.hip, j.neck], leg('L'), arm('A')];
  const line = (p, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); p.forEach((v, n) => n ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y)); g.stroke(); };
  if (!(f.invis > 0)) { all.forEach(p => line(p, 14, '#ffffffd8')); g.fillStyle = '#ffffffd8'; for (const q of [[j.head, LEN.h + 6], [j.A2, 13], [j.B2, 13]]) { g.beginPath(); g.arc(q[0].x, q[0].y, q[1], 0, TAU); g.fill(); } }
  const ink = f.flash > 0 ? '#e0301e' : INK;
  const glove = q => { g.fillStyle = c; g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, 8.5, 0, TAU); g.fill(); g.stroke(); };
  if (f.hat === 'rektor') { const s = Math.sin(now * .12) * 7; g.beginPath(); g.moveTo(j.neck.x + 7 * d, j.neck.y + 2); g.lineTo(j.hip.x + 14 * d, j.hip.y + 14); g.lineTo(j.hip.x - 40 * d + s, j.hip.y + 26); g.lineTo(j.neck.x - 9 * d, j.neck.y + 2); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.stroke(); }
  const kz = kizgin(f);
  if (kz) { g.save(); g.globalAlpha *= .3; const q = g.createRadialGradient(j.hip.x, j.hip.y - 20, 10, j.hip.x, j.hip.y - 20, 125); q.addColorStop(0, '#ffb020'); q.addColorStop(1, '#ffb02000'); g.fillStyle = q; g.fillRect(j.hip.x - 130, j.hip.y - 150, 260, 260); g.restore();
    [[j.head, 62, 17, 8], [j.neck, 58, 16, 20], [j.hip, 60, 17, 8], [j.L1, 44, 12, 6], [j.R1, 44, 12, 6], [j.L2, 36, 12, 0], [j.R2, 36, 12, 0], [j.B1, 36, 10, 6], [j.A1, 36, 10, 6]].forEach(([p, h, w, y], n) => alev(g, p.x - (n < 3 ? 9 * d : 0), p.y + y, h, w, now, n)); }
  line(all[0], 7, ink); glove(j.B2); line(all[1], 7.5, ink); line(all[2], 8, ink);
  // kuşak
  const bx = j.hip.x + (j.neck.x - j.hip.x) * .1, by = j.hip.y + (j.neck.y - j.hip.y) * .1, w = Math.sin(now * .13 + f.id) * 4;
  line([{x: bx - 8, y: by}, {x: bx + 8, y: by}], 6, c); line([{x: bx - 3 * d, y: by}, {x: bx - 13 * d, y: by + 14 + w}], 4, c);
  if (f.hat === 'hademe') { const s = Math.sin(now * .12 + 1) * 3; g.beginPath(); g.moveTo(j.neck.x + 8 * d, j.neck.y + 10); g.lineTo(j.hip.x + 15 * d, j.hip.y - 6); g.lineTo(j.hip.x + (17 + s) * d, j.hip.y + 26); g.lineTo(j.hip.x - (9 - s) * d, j.hip.y + 26); g.lineTo(j.hip.x - 8 * d, j.hip.y - 6); g.lineTo(j.neck.x - 6 * d, j.neck.y + 10); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.stroke(); line([{x: j.hip.x + 1 * d, y: j.hip.y + 6}, {x: j.hip.x + 12 * d, y: j.hip.y + 6}], 3, '#fff'); }
  if (KRAVAT[f.hat]) { const ux = (j.hip.x - j.neck.x) / LEN.b, uy = (j.hip.y - j.neck.y) / LEN.b, T = (a, b) => [j.neck.x + ux * a - uy * b * d + 3 * d, j.neck.y + uy * a + ux * b * d]; g.fillStyle = KRAVAT[f.hat]; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for (const p of [[4, -5], [4, 5], [10, 3], [32, 7], [40, 0], [32, -7], [10, -3]]) g.lineTo(...T(...p)); g.closePath(); g.fill(); g.stroke(); }
  line(all[3], 7.5, ink); kafa(g, f, j.head, d, ink, now);
  if (f.hat === 'hademe' && f.st !== 'fall' && f.st !== 'down' && f.st !== 'lift' && !(typeof G === 'object' && G?.shots.some(s => s.t === 'supurge' && (!s.own || s.own.id === f.id)))) {
    const h = j.A2, uz = (f.st === 'atk' && !/kick|sweep|fly/.test(f.pose || '')) || f.st === 'cast', hed = uz ? Math.atan2(h.y - j.A1.y, h.x - j.A1.x) : d > 0 ? 1.2 : Math.PI - 1.2;
    let fark = hed - (f.sa ?? hed); while (fark > Math.PI) fark -= TAU; while (fark < -Math.PI) fark += TAU; f.sa = (f.sa ?? hed) + fark * .35; const yer = clamp((f.y - h.y) / Math.max(.5, Math.sin(f.sa)), 50, 104);
    supurgeCiz(g, h.x, h.y, f.sa, uz ? 58 : 46, uz ? 62 : yer, kz, now); }
  line(all[4], 7, ink); glove(j.A2);
  if (kz) [[j.L2, 20, 7], [j.R2, 20, 7], [j.sh, 22, 7]].forEach(([p, h, w], n) => alev(g, p.x - 7 * d, p.y + 4, h, w, now, n + 20));
  if (f.st === 'cast' && f.cast.id === 'ok' && !f.cast.done) { const h = j.A2, b = j.B2; g.strokeStyle = '#8a5a2b'; g.lineWidth = 5; g.beginPath(); g.moveTo(h.x - 14 * d, h.y - 42); g.quadraticCurveTo(h.x + 22 * d, h.y, h.x - 14 * d, h.y + 42); g.stroke(); line([{x: h.x - 14 * d, y: h.y - 42}, b, {x: h.x - 14 * d, y: h.y + 42}], 1.8, INK); line([b, {x: h.x + 16 * d, y: h.y}], 3.5, INK); }
  g.restore(); return j;
}
const KRAVAT = {mudur: '#7a4b2a', dekan: '#1d63c4', bakan: '#e0301e'};
function kafa(g, f, h, d, ink, now) {
  const r = LEN.h, c = f.c, P = (x, y) => [h.x + x * d, h.y + y], poly = (pts, col, w = 3) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...P(...p)) : g.moveTo(...P(...p))); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = ink; g.lineWidth = w; g.stroke(); };
  const ln = (pts, col, w) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...P(...p)) : g.moveTo(...P(...p))); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  const w = Math.sin(now * .16) * 5, w2 = Math.cos(now * .13) * 5, hat = f.hat;
  if (hat === 'kirmizi' || hat === 'bant' || hat === 'bandana') { ln([[-14, -5], [-30, -3 + w * .6], [-44, 2 + w]], c, 5.5); ln([[-14, -3], [-27, 6 + w2 * .6], [-38, 13 + w2]], c, 5.5); }
  if (hat === 'sac') for (let i = 0; i < 7; i++) { const a = -2.9 + i * .43; ln([[Math.cos(a) * 14, Math.sin(a) * 14], [Math.cos(a) * 31 - 5, Math.sin(a) * 31 + w * .4]], c, 6); }
  if (hat === 'gozluk') for (const [x, y] of [[-16, -9], [-19, 0], [-10, -17], [8, -18]]) { g.fillStyle = '#e6e8ec'; g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.arc(...P(x, y), 8, 0, TAU); g.fill(); g.stroke(); }
  g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(h.x, h.y, r, 0, TAU); g.fill(); g.stroke();
  // yüz
  const bad = f.st === 'hurt' || f.st === 'fall' || f.st === 'lift' || f.st === 'down';
  g.setLineDash([]);
  if (bad) { for (const x of [1, 10]) { ln([[x - 3, -4], [x + 3, 2]], ink, 2.4); ln([[x + 3, -4], [x - 3, 2]], ink, 2.4); } g.beginPath(); g.arc(...P(5, 9), 3.2, 0, TAU); g.strokeStyle = ink; g.lineWidth = 2.4; g.stroke(); }
  else { g.fillStyle = ink; for (const x of [2, 10]) { g.beginPath(); g.arc(...P(x, -1), 2.4, 0, TAU); g.fill(); } ln([[-2, -8], [5, -5]], ink, 2.6); ln([[13, -7], [8, -5]], ink, 2.6); if (f.st === 'win') { g.beginPath(); g.arc(h.x + 5 * d, h.y + 5, 5, 0, Math.PI); g.stroke(); } else ln([[2, 8], [10, 7]], ink, 2.6); }
  // ustaların ve patronların başları
  const yay = (a, b, col, rr = r) => { g.beginPath(); g.arc(h.x, h.y, rr, a, b); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.stroke(); }, gozluk = col => { for (const x of [1, 12]) { g.beginPath(); g.arc(...P(x, -1), 5.5, 0, TAU); g.strokeStyle = col; g.lineWidth = 2.4; g.stroke(); } }, biyik = col => { ln([[-1, 5], [6, 3], [14, 5]], col, 5); };
  const kepli = (col, pus) => { poly([[-15, -8], [-14, -19], [12, -19], [15, -8]], col); poly([[-27, -20], [-2, -30], [25, -20], [0, -11]], col); ln([[0, -20], [-21, -15], [-23 + w * .4, -1]], pus, 3.5); };
  if (hat === 'maske') { g.save(); g.beginPath(); g.arc(h.x, h.y, r - 1, 0, TAU); g.clip(); g.fillStyle = c; g.fillRect(h.x - 20, h.y - 20, 40, 13); g.fillRect(h.x - 20, h.y + 4, 40, 20); g.restore(); ln([[-16, -4], [-31, 2 + w * .5], [-42, 0 + w]], c, 5); ln([[-16, -2], [-28, 11 + w2 * .5]], c, 5); }
  if (hat === 'golge') { g.beginPath(); g.moveTo(...P(17, -9)); g.quadraticCurveTo(...P(4, -30), ...P(-32, -22)); g.quadraticCurveTo(...P(-25, 8), ...P(-10, 19)); g.lineTo(...P(12, 15)); g.quadraticCurveTo(...P(20, 4), ...P(17, -9)); g.fillStyle = '#2a1d42'; g.fill(); g.lineWidth = 3; g.strokeStyle = c; g.stroke(); for (const x of [1, 11]) ln(bad ? [[x - 3, -3], [x + 3, 3]] : [[x - 3, -3], [x + 3, 0]], '#ff5a3c', 4); }
  if (hat === 'robot') { g.fillStyle = '#d5e0e8'; g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.rect(h.x - 18, h.y - 17, 36, 34); g.fill(); g.stroke(); g.fillStyle = ink; g.fillRect(h.x - 13 + 3 * d, h.y - 9, 26, 11); for (const x of [-2, 9]) { g.fillStyle = bad ? '#ffc91f' : '#ff5a3c'; g.fillRect(h.x + x * d - 3, h.y - 6, 6, 5); } for (const x of [-7, 0, 7]) ln([[x + 2, 7], [x + 2, 12]], ink, 2.5); ln([[0, -18], [0, -30]], ink, 3.5); g.fillStyle = c; g.beginPath(); g.arc(...P(0, -33), 5, 0, TAU); g.fill(); g.lineWidth = 2.5; g.stroke(); }
  if (hat === 'avci') { poly([[-18, -5], [-17, -20], [0, -26], [15, -20], [18, -7]], c); poly([[-20, -12], [18, -14], [20, -5], [-20, -3]], '#d9a55b'); poly([[-19, -4], [-8, -5], [-9, 13], [-17, 12]], '#d9a55b'); }
  if (hat === 'silindir') { poly([[-14, -11], [-16, -42], [13, -42], [12, -11]], '#2a2433'); poly([[-14, -13], [-15, -20], [12, -20], [12, -13]], c); ln([[-25, -11], [23, -11]], ink, 6); }
  if (hat === 'pilot') { yay(Math.PI * .97, TAU * 1.015, '#8a5a2b'); poly([[-18, -2], [-9, -3], [-9, 12], [-15, 12]], '#8a5a2b'); for (const x of [-1, 12]) { g.beginPath(); g.arc(...P(x, -12), 6.5, 0, TAU); g.fillStyle = '#a9dbf5'; g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.stroke(); } ln([[-6, 18], [-24, 20 + w * .6], [-40, 17 + w]], c, 7); }
  if (hat === 'mudur') { for (const [x, y] of [[-16, -4], [-17, 4], [-14, -11]]) { g.fillStyle = '#6b5a4a'; g.beginPath(); g.arc(...P(x, y), 6, 0, TAU); g.fill(); } gozluk(ink); biyik('#4a3a2c'); }
  if (hat === 'dekan') { kepli('#24386b', '#ffc91f'); gozluk('#e0301e'); }
  if (hat === 'rektor') { poly([[-6, 6], [15, 5], [13, 20], [4, 27], [-6, 17]], '#fff', 2.5); ln([[2, 9], [10, 8]], ink, 2.6); kepli('#6b1420', '#ffc91f'); }
  if (hat === 'bakan') { g.beginPath(); g.moveTo(...P(-18, 2)); g.quadraticCurveTo(...P(-24, -22), ...P(-2, -25)); g.quadraticCurveTo(...P(16, -26), ...P(18, -8)); g.quadraticCurveTo(...P(6, -10), ...P(1, -15)); g.quadraticCurveTo(...P(-8, -8), ...P(-12, 1)); g.closePath(); g.fillStyle = '#50545e'; g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.stroke(); poly([[-14, -25], [-9, -41], [-3, -30], [2, -44], [7, -30], [13, -41], [16, -24]], '#ffc91f'); }
  if (hat === 'hademe') { biyik('#3a3a40'); poly([[-19, -7], [-17, -18], [-4, -25], [12, -22], [18, -9]], '#5b6470'); ln([[6, -9], [28, -6]], ink, 7); ln([[8, -9], [27, -6]], '#5b6470', 3.5); }
  // başlık
  if (hat === 'kirmizi' || hat === 'bant') ln([[-16, -7], [0, -10], [15, -8]], c, 6.5);
  if (hat === 'bandana') poly([[-17, -6], [-12, -17], [0, -20], [12, -16], [17, -7], [0, -9]], c);
  if (hat === 'kep') { poly([[-17, -7], [-14, -19], [0, -23], [13, -18], [16, -8]], c); ln([[10, -8], [28, -5]], ink, 7); ln([[11, -8], [27, -5]], c, 3.5); }
  if (hat === 'tuy') { poly([[-20, -7], [-4, -27], [12, -14], [27, -8]], c); ln([[-6, -18], [-22, -36 + w * .4]], '#e0301e', 5); }
  if (hat === 'kukuleta') { g.beginPath(); g.moveTo(...P(8, -17)); g.quadraticCurveTo(...P(-10, -30), ...P(-30, -19)); g.quadraticCurveTo(...P(-22, 6), ...P(-12, 19)); g.quadraticCurveTo(...P(-10, -10), ...P(8, -17)); g.fillStyle = c; g.fill(); g.lineWidth = 3; g.strokeStyle = ink; g.stroke(); }
  if (hat === 'topuz') { g.fillStyle = ink; g.beginPath(); g.arc(...P(-7, -24), 8, 0, TAU); g.fill(); g.beginPath(); g.arc(h.x, h.y, r, Math.PI * 1.1, Math.PI * 1.9); g.fill(); ln([[-12, -18], [-1, -19]], c, 4); }
  if (hat === 'gozluk') { for (const x of [1, 12]) { g.beginPath(); g.arc(...P(x, -1), 5.5, 0, TAU); g.strokeStyle = '#1d63c4'; g.lineWidth = 2.6; g.stroke(); } }
  if (hat === 'fitil') { g.fillStyle = c; g.beginPath(); g.arc(h.x, h.y, r, Math.PI * 1.08, Math.PI * 1.92); g.fill(); g.lineWidth = 3; g.strokeStyle = ink; g.stroke(); ln([[0, -17], [3, -27], [-5, -34]], '#8a5a2b', 4); g.fillStyle = '#ffc91f'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + now * .1, q = i % 2 ? 4 : 10; g.lineTo(h.x - 5 * d + Math.cos(a) * q, h.y - 38 + Math.sin(a) * q); } g.fill(); }
  if (hat === 'baret') { g.fillStyle = '#ffd21f'; g.beginPath(); g.arc(h.x, h.y - 5, 19, Math.PI, TAU); g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = ink; g.stroke(); ln([[-22, -5], [26, -5]], ink, 5); g.fillStyle = ink; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(h.x, h.y - 13); g.arc(h.x, h.y - 13, 7, -Math.PI / 2 - .5 + i * TAU / 3, -Math.PI / 2 + .5 + i * TAU / 3); g.fill(); } }
}

/* ---------- eşyalar ve mermiler ---------- */
function drawProp(g, t, x, y, a = 0, glow) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = INK;
  if (glow) { g.fillStyle = '#e264b04d'; g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill(); }
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.rect(x, y, w, h); g.fill(); g.stroke(); };
  if (t === 0) { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#e0301e'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 16.5, 0, TAU / 4); g.closePath(); g.moveTo(0, 0); g.arc(0, 0, 16.5, TAU / 2, TAU * .75); g.fill(); }
  else if (t === 1) { R(-17, -14, 34, 32, '#3b86e8'); R(-11, 0, 22, 13, '#ffc91f'); g.beginPath(); g.arc(0, -15, 8, Math.PI, TAU); g.stroke(); }
  else if (t === 2) { g.lineWidth = 6; g.strokeStyle = INK; const s = () => { g.beginPath(); g.moveTo(-14, -26); g.lineTo(-14, 20); g.moveTo(-14, -2); g.lineTo(15, -2); g.lineTo(15, 20); g.moveTo(-14, -20); g.lineTo(-14, -8); g.stroke(); }; g.lineWidth = 10; s(); g.strokeStyle = '#c98a45'; g.lineWidth = 5; s(); }
  else if (t === 3) { R(-19, -17, 38, 36, '#d9a55b'); g.beginPath(); g.moveTo(-19, -17); g.lineTo(19, 19); g.moveTo(19, -17); g.lineTo(-19, 19); g.stroke(); }
  else if (t === 5) { R(-19, -14, 38, 28, '#1d63c4'); R(-14, -14, 5, 28, '#ffc91f'); R(-2, -7, 14, 8, '#fff'); }
  else { g.fillStyle = '#9aa0ab'; g.beginPath(); g.moveTo(-19, 8); g.lineTo(-10, -14); g.lineTo(9, -16); g.lineTo(20, 2); g.lineTo(10, 17); g.lineTo(-10, 18); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
const OKUL = {mudur: 1, dekan: 1, rektor: 1, bakan: 1};
function drawShot(g, s, now) {
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; const d = Math.sign(s.vx) || 1;
  if (s.t === 'obj') { drawProp(g, OKUL[s.own?.hat] ? 5 : s.k, s.x, s.y, s.a, s.wait > 0); g.restore(); return; }
  g.translate(s.x, s.y);
  // okul patronlarının eşyaları: cetvel, kalem, sıfır
  if (OKUL[s.own?.hat] && ['bicak', 'ok', 'aduket'].includes(s.t)) {
    if (s.t === 'bicak') { g.rotate(Math.atan2(s.vy, s.vx)); g.lineWidth = 2.5; g.fillStyle = '#ffc91f'; g.fillRect(-26, -6, 52, 12); g.strokeRect(-26, -6, 52, 12); g.lineWidth = 2; g.beginPath(); for (let i = -20; i < 24; i += 7) { g.moveTo(i, -6); g.lineTo(i, i % 2 ? 0 : -2); } g.stroke(); }
    if (s.t === 'ok') { g.rotate(Math.atan2(s.vy, s.vx)); g.lineWidth = 3; const R = (x, w, c) => { g.fillStyle = c; g.fillRect(x, -7, w, 14); g.strokeRect(x, -7, w, 14); }; R(-36, 9, '#ff8fa3'); R(-27, 6, '#cfd5de'); R(-21, 40, '#2c8a3e'); g.fillStyle = '#f1d2a0'; g.beginPath(); g.moveTo(19, -7); g.lineTo(38, 0); g.lineTo(19, 7); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.moveTo(31, -3); g.lineTo(40, 0); g.lineTo(31, 3); g.fill(); }
    if (s.t === 'aduket') { const r = s.r + 7 + Math.sin(now * .5) * 2; g.globalAlpha = .25; g.fillStyle = '#e0301e'; for (const i of [1, 2]) { g.beginPath(); g.arc(-d * i * 17, 0, r - i * 4, 0, TAU); g.fill(); } g.globalAlpha = 1; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff'; g.font = `800 ${r * 1.5}px 'Playpen Sans','Comic Sans MS',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('0', 0, 2); }
    g.restore(); return;
  }
  if (s.t === 'bicak') { g.rotate(Math.atan2(s.vy, s.vx)); g.lineWidth = 2.5; g.fillStyle = '#dfe5ee'; g.beginPath(); g.moveTo(-4, -5); g.lineTo(24, 0); g.lineTo(-4, 5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#7a4b2a'; g.fillRect(-18, -4, 14, 8); g.strokeRect(-18, -4, 14, 8); }
  if (s.t === 'ok') { g.rotate(Math.atan2(s.vy, s.vx)); g.lineWidth = 7; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-32, 0); g.lineTo(26, 0); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#8a5a2b'; g.stroke(); g.fillStyle = INK; g.beginPath(); g.moveTo(36, 0); g.lineTo(20, -8); g.lineTo(20, 8); g.fill(); g.strokeStyle = '#e0301e'; g.beginPath(); for (const x of [-30, -23]) { g.moveTo(x, 0); g.lineTo(x - 8, -8); g.moveTo(x, 0); g.lineTo(x - 8, 8); } g.stroke(); }
  if (s.t === 'aduket') { const r = s.r + Math.sin(now * .5) * 2; for (let i = 3; i > 0; i--) { g.globalAlpha = .22; g.fillStyle = '#3b9cff'; g.beginPath(); g.arc(-d * i * 15, Math.sin(now * .4 + i) * 4, r - i * 3, 0, TAU); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#2f86ee'; g.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + now * .12, q = i % 2 ? r : r + 9; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.lineWidth = 3; g.strokeStyle = '#0c3f86'; g.stroke(); g.fillStyle = '#e2f3ff'; g.beginPath(); g.arc(d * 3, 0, r * .55, 0, TAU); g.fill(); }
  if (s.t === 'kilic') { g.rotate(s.a); g.lineWidth = 3; g.fillStyle = '#e8edf5'; g.beginPath(); g.moveTo(-10, -5); g.lineTo(38, -4); g.lineTo(46, 0); g.lineTo(38, 5); g.lineTo(-10, 5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffc91f'; g.fillRect(-15, -13, 6, 26); g.strokeRect(-15, -13, 6, 26); g.fillStyle = '#7a3fa0'; g.fillRect(-32, -4, 17, 8); g.strokeRect(-32, -4, 17, 8); g.rotate(-s.a); g.globalAlpha = .4; g.strokeStyle = '#7a3fa0'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 46, s.a - 1.6, s.a - .3); g.stroke(); }
  if (s.t === 'supurge') supurgeCiz(g, 0, 0, s.a, 48, 50, s.yan, now);
  if (s.t === 'ruzgar') { g.scale(d, 1); for (const [c, w] of [['#fff', 10], ['#3b86c8', 5]]) { g.strokeStyle = c; g.lineWidth = w; for (let i = 0; i < 5; i++) { const y = -48 + i * 25, z = Math.sin(now * .3 + i * 1.7) * 9, L = 74 + (i % 2) * 26; g.globalAlpha = .9; g.beginPath(); g.moveTo(-L + z, y + 5); g.quadraticCurveTo(-30, y - 9, 22 + z, y); g.arc(22 + z, y - 11, 11, Math.PI / 2, -Math.PI * .85, true); g.stroke(); } } }
  if (s.t === 'tukuruk') { const r = s.r + 2, q = Math.sin(now * .5) * 1.5; g.scale(d, 1); g.lineWidth = 3; g.fillStyle = '#a8dc7a'; g.beginPath(); g.moveTo(-r * 3, 0); g.quadraticCurveTo(-r, -r - q, r * .3, -r); g.arc(r * .3, 0, r, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-r, r + q, -r * 3, 0); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(r * .5, -r * .35, r * .3, 0, TAU); g.fill(); for (const [x, y] of [[-r * 3.6, 5], [-r * 2.6, 11]]) { g.fillStyle = '#a8dc7a'; g.beginPath(); g.arc(x, y + q, 3.5, 0, TAU); g.fill(); g.lineWidth = 2; g.stroke(); } }
  if (s.t === 'hortum') { for (let i = 0; i < 13; i++) { const y = -i * 19, w = 15 + i * 7.5 + Math.sin(now * .3 + i) * 5, x = Math.sin(now * .16 + i * .5) * (4 + i * 1.6); g.globalAlpha = .75; g.strokeStyle = ['#3a7f8c', '#7fb9c4', '#2a5f6a'][i % 3]; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y - 6, w, 8, 0, now * .35 + i, now * .35 + i + 4.9); g.stroke(); } }
  if (s.t === 'nukleer') { if (s.y < GY) { g.save(); g.translate(0, GY - s.y); g.globalAlpha = .55 + Math.sin(now * .4) * .3; g.strokeStyle = '#e0301e'; g.lineWidth = 6; g.setLineDash([18, 12]); g.beginPath(); g.ellipse(0, 6, s.R, 17, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(-18, -2); g.lineTo(18, 14); g.moveTo(18, -2); g.lineTo(-18, 14); g.stroke(); g.restore(); } g.lineWidth = 4; g.fillStyle = '#ff9d2e'; g.beginPath(); g.moveTo(-12, -46); g.lineTo(0, -84 - rnd(22)); g.lineTo(12, -46); g.fill(); g.fillStyle = '#e0301e'; g.beginPath(); g.moveTo(-15, -20); g.lineTo(-29, -50); g.lineTo(29, -50); g.lineTo(15, -20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(-16, -44); g.lineTo(-16, 10); g.quadraticCurveTo(-14, 34, 0, 44); g.quadraticCurveTo(14, 34, 16, 10); g.lineTo(16, -44); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0, -8); g.arc(0, -8, 11, i * TAU / 3 - .5, i * TAU / 3 + .5); g.fill(); } }
  g.restore();
}
function drawFx(g, e) {
  const q = e.t / e.d; g.save(); g.lineCap = g.lineJoin = 'round'; g.translate(e.x, e.y);
  if (e.k === 'yildiz') { g.globalAlpha = 1 - q * q; g.rotate(e.a); const r = e.r * (.5 + q * .7); g.fillStyle = e.c; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, z = i % 2 ? r * .45 : r; g.lineTo(Math.cos(a) * z, Math.sin(a) * z); } g.closePath(); g.fill(); g.stroke(); }
  if (e.k === 'soz') { g.globalAlpha = q > .7 ? (1 - q) / .3 : 1; g.rotate(e.a); const s = e.r * Math.min(1, .5 + q * 4); g.font = `800 ${s}px 'Playpen Sans','Comic Sans MS',sans-serif`; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#fff'; g.strokeText(e.s, 0, -q * 24); g.fillStyle = e.c; g.fillText(e.s, 0, -q * 24); }
  if (e.k === 'parca') { g.globalAlpha = 1 - q; g.fillStyle = e.c; g.beginPath(); g.arc(0, 0, e.r * (1 - q * .5), 0, TAU); g.fill(); }
  if (e.k === 'halka') { g.globalAlpha = 1 - q; g.strokeStyle = e.c; g.lineWidth = 10 * (1 - q) + 2; g.beginPath(); g.arc(0, 0, e.r * (1 - (1 - q) ** 3), 0, TAU); g.stroke(); }
  if (e.k === 'duman') { g.globalAlpha = (1 - q) * .8; g.fillStyle = e.c; g.strokeStyle = INK; g.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + e.a, z = e.r * (.3 + q * .8); g.beginPath(); g.arc(Math.cos(a) * z, -40 + Math.sin(a) * z * 1.3, 17 * (1 - q * .5), 0, TAU); g.fill(); g.stroke(); } }
  if (e.k === 'patlama') { const r = e.r * (1 - (1 - q) ** 3); g.globalAlpha = 1 - q * q; for (const [m, c] of [[1, '#e0301e'], [.75, '#ff8a1f'], [.48, '#ffd21f'], [.24, '#fff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + m * 3, z = r * m * (i % 2 ? .78 : 1.05); g.lineTo(Math.cos(a) * z, Math.sin(a) * z); } g.fill(); } }
  if (e.k === 'mantar') { const u = 1 - (1 - q) ** 3, al = q > .6 ? (1 - q) / .4 : 1; g.globalAlpha = al; const b = (x, y, r, c) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); }; for (const [x, r] of [[-120, 34], [120, 34], [-70, 44], [70, 44]]) b(x * u, -14, r * u, '#c9a27a'); g.fillStyle = '#ff9d2e'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-46 * u, 0); g.quadraticCurveTo(-18, -110 * u, -34 * u, -215 * u); g.lineTo(34 * u, -215 * u); g.quadraticCurveTo(18, -110 * u, 46 * u, 0); g.fill(); g.stroke(); for (const [x, y, r, c] of [[-92, -228, 52, '#d9480f'], [92, -228, 52, '#d9480f'], [-50, -272, 60, '#f2643c'], [50, -272, 60, '#f2643c'], [0, -240, 66, '#ff8a1f'], [0, -306, 50, '#ffb020']]) b(x * u, y * u, r * u, c); }
  g.restore();
}
