// Dövüş motoru: hareket, vuruş, güçler, rakip zekâsı, raundlar, kamera.
let G = null, frame = 0, benim = 0;      // benim: bu cihazdaki oyuncunun sırası
const cp = p => ({T: p.T, A: [...p.A], B: [...p.B], L: [...p.L], R: [...p.R]});
function fighter(id, o) {
  return {id, pl: id === 0, ad: o.ad, c: o.c, hat: o.hat, hp: o.hp, max: o.hp, dm: o.dm, reg: o.reg || .1, lv: o.lv || {}, eq: o.eq || [], sk: o.sk ?? .5, bot: o.bot, ek: o.ek,
    x: id ? 690 : 310, y: GY, vx: 0, vy: 0, face: id ? -1 : 1, st: 'free', t: 0, en: 40, cds: {}, cur: cp(POSE.idle), in: {l: 0, r: 0, u: 0, d: 0, g: 0}, buf: {p: 0, k: 0, j: 0, w: 0}, wId: null,
    jumps: 0, chain: 0, chT: 0, inv: 0, slow: 0, hiz: 0, invis: 0, flash: 0, wins: 0, combo: 0, coT: 0, lag: o.hp, ai: {t: 30, seen: 500, dodge: 0, n: 0}, walk: 0, hop: 0, spin: 0};
}
function resetF(f) { Object.assign(f, {x: f.id ? 690 : 310, y: GY, vx: 0, vy: 0, face: f.id ? -1 : 1, st: 'free', t: 0, hp: f.max, lag: f.max, en: 40, cds: {}, inv: 0, slow: 0, hiz: 0, iz: [], invis: 0, combo: 0, chain: 0, vf: undefined, hop: 0, dead: 0, mv: null, cast: null, ofke: 0, sek: 0}); f.ai.kom = null; f.ai.sek = 60; f.buf = {p: 0, k: 0, j: 0, w: 0}; f.ai.t = 40; f.ai.n = 0; }
function newGame(a, b, o = {}) {
  G = {f: [fighter(0, a), fighter(1, b)], sc: o.sc || 'okul', shots: [], fx: [], props: [], demo: o.demo, vs: o.vs, ev: [], foe: o.foe, round: 1, time: 60 * 60, ph: 'intro', pt: 0, stop: 0, shake: 0, white: 0, pts: 0, best: 0, soz: o.soz, cam: null, perfect: 0};
  scene(G.sc); startRound();
}
function startRound() {
  G.f.forEach(resetF); G.shots = []; G.fx = []; G.time = 3600; G.ph = 'intro'; G.pt = 0; G.last = 0;
  G.props = [90, 250, 480, 740, 915].map((x, i) => ({x, y: GY, vy: 0, k: (i + G.round) % 5, z: 0}));
}
const fx0 = (k, x, y, o) => { if (G.fx.length < 160) G.fx.push({k, x, y, t: 0, d: 20, r: 20, a: rnd(-.3, .3), c: '#ffc91f', vx: 0, vy: 0, ...o}); };
const olay = e => { if (G?.vs === 'net' && benim === 0) { G.ev.push([++olay.n, ...e]); if (G.ev.length > 26) G.ev.shift(); } }; olay.n = 0;   // karşı cihaza gidecek efekt ve sesler
const fx = (k, x, y, o) => { fx0(k, x, y, o); if (k !== 'parca') olay(['f', k, x | 0, y | 0, o]); };
const parca = (x, y, c, n = 8, v = 6) => { olay(['p', x | 0, y | 0, c, n | 0, v]); for (let i = 0; i < n; i++) fx0('parca', x, y, {vx: rnd(-v, v), vy: rnd(-v, v * .3), c, r: rnd(3, 7), d: rnd(18, 34), g: .35}); };
const tall = f => f.st === 'down' ? 30 : (f.st === 'free' && f.in.d && f.y >= GY) || (f.mv && f.st === 'atk' && f.mv.low) ? 105 : 148;
const agir = f => f.slow > 0 ? (f.pl || G.vs ? .55 : .3) : f.hiz > 0 ? 1.5 : 1;   // zaman çarpanı: yavaşlatma ve hızlanma
const izBirak = f => { f.iz ??= []; if (frame % 4 === 0) { if ((f.hiz > 0 || f.st === 'kac') && !(f.invis > 0)) f.iz.push({x: f.x, y: f.y, cur: cp(f.cur), face: f.face, hop: f.hop, st: 'free'}); else f.iz.shift(); if (f.iz.length > 4) f.iz.shift(); } };
const other = f => G.f[1 - f.id];

function hurt(a, d, h) {
  if (d.inv > 0 || d.dead || d.st === 'down' || G.ph !== 'fight') return false;
  if (d.st === 'lift' && !h.lift) return false;
  const back = d.in.l !== d.in.r && (d.in.l ? -1 : 1) === -Math.sign((h.x ?? a.x) - d.x), gd = !h.pierce && d.y >= GY && ((d.st === 'free' && (back || d.in.g)) || d.st === 'guard');
  let dmg = h.dmg * a.dm * (a.invis > 0 ? 1.4 : 1); const dir = Math.sign(d.x - (h.x ?? a.x)) || a.face, hy = h.y ?? d.y - 100;
  if (gd) {
    dmg *= .2; d.st = 'guard'; d.t = 14; d.vx = dir * h.kb * .7; fx('halka', d.x - dir * 24, hy, {c: '#1d63c4', r: 40, d: 14}); ses('gard'); G.stop = 3;
  } else {
    d.mv = d.cast = null; d.flash = 7; d.vx = dir * h.kb; d.t = h.stun || 18;
    if (h.up || d.y < GY) { d.st = 'fall'; d.vy = -(h.up || 5); } else d.st = 'hurt';
    if (h.lift) d.st = 'lift';
    fx('yildiz', d.x - dir * 14, hy, {r: 22 + dmg * 1.6, d: 14, c: dmg > 9 ? '#ff8a1f' : '#ffc91f'}); parca(d.x, hy, a.c, 5 + dmg * .4);
    if ((dmg > 7 || h.soz) && !(frame < (a.lafT || 0) - 60)) fx('soz', d.x + dir * 26, hy - 34, {s: h.soz || ['PAT!', 'ÇAT!', 'KÜT!', 'GÜM!'][rnd(4) | 0], r: 26 + dmg, d: 34, c: a.pl ? '#e0301e' : '#1d4fa8'});
    G.stop = Math.max(G.stop, dmg > 8 ? 7 : 4); G.shake = Math.max(G.shake, dmg * .7); ses(h.snd || 'yum');
    a.combo++; a.coT = 70; a.en = Math.min(100, a.en + 5); d.en = Math.min(100, d.en + 4);
    if (a.combo === 2 && !h.t && Math.random() < .4) konus(a, 'vur');
    if (a.combo > 2) G.best = Math.max(G.best, a.pl ? a.combo : 0);
  }
  d.hp = Math.max(0, d.hp - dmg); if (a.pl) G.pts += dmg * 1.5;
  if (d.hp <= 0) { d.dead = 1; d.st = 'fall'; d.vy = Math.min(d.vy, -9); d.vx = dir * 7; d.y -= 1; d.invis = 0; endRound(a); }
  return !gd || 'gard';
}
function endRound(w) {
  if (G.ph !== 'fight') return; G.ph = 'end'; G.pt = 0; G.win = w; G.stop = 12; ses('ko');
  if (w) { w.wins++; if (w.hp >= w.max && w.pl) G.perfect++; }
}

/* ---------- güçler ---------- */
const canUse = (f, id) => f.lv[id] && !POW[id].pasif && !(f.cds[id] > 0) && f.en >= POW[id].en;
// konuşma: art arda söz yığılmasın diye arada bekler
function konus(f, k) { const s = lafSec(f.hat, k); if (!s || G.demo || frame < (f.lafT || 0)) return; f.lafT = frame + 95; fx('soz', clamp(f.x + f.face * 50, 170, W - 170), f.y - 168, {s, r: 25, d: 58, c: f.c === '#17171c' ? '#e0301e' : f.c}); }
function usePow(f, id) {
  if (!canUse(f, id) || (f.y < GY && !POW[id].air)) { if (f.pl && !f.bot && f.lv[id] && !(f.cds[id] > 0) && f.en < POW[id].en) ses('bos'); return false; }
  f.en -= POW[id].en; f.cds[id] = POW[id].cd; f.st = 'cast'; f.t = 0; f.cast = {id, done: 0}; f.vx *= .3; if (id !== 'bicak' && id !== 'isin') ses('sarj'); return true;
}
function fire(f, id) {
  const o = other(f), m = LVX[f.lv[id]] || 1, d = f.face, L = f.lv[id], shot = s => G.shots.push({own: f, t: id, x: f.x + d * 50, y: f.y - 118, vx: 0, vy: 0, dmg: 8, r: 10, life: 200, kb: 5, stun: 18, a: 0, ...s});
  if (!f.pl || G.vs) konus(f, id);
  if (id === 'bicak') { for (let i = 0; i < 2 + L; i++) shot({x: f.x + d * (44 - i * 34), vx: d * 13, vy: f.y < GY ? 3.5 : 0, y: f.y - 120, dmg: 4.5 * m, kb: 2, stun: 14}); ses('fis'); }
  if (id === 'ok') { shot({vx: d * 20, vy: 0, dmg: 14 * m, kb: 7, stun: 22}); ses('fis'); }
  if (id === 'aduket') { shot({vx: d * 9.5, dmg: 15 * m, r: 17 + L * 3, kb: 10, up: L > 1 ? 6 : 0, stun: 24, soz: 'ADUKET!'}); ses('aduket'); if (f.pl) fx('soz', f.x, f.y - 190, {s: 'ADUKET!', r: 30, d: 40, c: '#1d63c4'}); }
  if (id === 'kilic') { shot({vx: d * 15, dmg: 9 * m, r: 24, y: f.y - 112, kb: 4, stun: 18, multi: 1, hitCd: 0}); ses('fis'); }
  if (id === 'supurge') { shot({vx: d * 16, dmg: 10 * m, r: 30, y: f.y - 108, kb: 6, stun: 20, multi: 1, hitCd: 0, soz: 'SÜPÜR!', yan: f.ofke ? 1 : 0}); ses('fis'); ses('ruzgar'); }
  if (id === 'ruzgar') { shot({vx: d * 11, dmg: 7 * m, r: 38, y: GY - 62, kb: 19, stun: 26, life: 95}); fx('halka', f.x + d * 50, f.y - 70, {c: '#8fc4e8', r: 90, d: 18}); ses('ruzgar'); }
  if (id === 'tukuruk') { for (let i = 0; i < 1 + L; i++) shot({x: f.x + d * (34 - i * 40), y: f.y - 126 - i * 3, vx: d * (12.5 - i * .4), vy: 0, dmg: 4 * m, r: 11 - i * 2, kb: 1, stun: 12}); ses('tukuruk'); }
  if (id === 'hortum') { shot({x: f.x + d * 60, y: GY, vx: d * 4.6, dmg: 20 * m, life: 190}); ses('ruzgar'); }
  if (id === 'isin') { fx('duman', f.x, f.y, {c: '#7fd4ea', d: 24, r: 34}); let nx = o.x - o.face * 72; if (nx < 40 || nx > W - 40) nx = o.x + o.face * 72; f.x = clamp(nx, 36, W - 36); f.y = Math.min(GY, o.y); f.vy = f.vx = 0; f.face = Math.sign(o.x - f.x) || 1; f.inv = 10 + L * 5; fx('duman', f.x, f.y, {c: '#7fd4ea', d: 24, r: 34}); ses('isin'); }
  if (id === 'gorunmez') { f.invis = 180 + L * 70; o.ai.seen = f.x; fx('duman', f.x, f.y, {c: '#c9cede', d: 26, r: 40}); ses('isin'); }
  if (id === 'hiz') { f.hiz = 220 + L * 70; fx('halka', f.x, f.y - 80, {c: '#e06a00', r: 150, d: 24}); fx('soz', f.x, f.y - 190, {s: 'HIZLAN!', r: 26, d: 36, c: '#e06a00'}); ses('hiz'); }
  if (id === 'kac') { const uc = v => v > 0 ? W - 60 : 60; let y = f.x < o.x ? -1 : 1; if (Math.abs(uc(y) - f.x) < 170) y = -y; f.st = 'kac'; f.sek = 0; f.t = 0; f.kx = uc(y); f.kd = y; f.inv = 12 + L * 4; f.cast = null; fx('duman', f.x, f.y, {c: '#fff', r: 40, d: 24}); ses('kac'); }
  if (id === 'zaman') { o.slow = 120 + L * 50; fx('halka', f.x, f.y - 90, {c: '#d07a00', r: 700, d: 40}); ses('zaman'); }
  if (id === 'patlama') { const R = 160 + L * 25; fx('patlama', f.x, f.y - 70, {r: R, d: 34}); fx('halka', f.x, f.y - 70, {r: R * 1.4, d: 26, c: '#e0301e'}); G.shake = 18; ses('bum'); if (Math.hypot(o.x - f.x, o.y - f.y) < R) hurt(f, o, {dmg: 25 * m, kb: 15, up: 10, stun: 30, pierce: 1, snd: 'agir', soz: 'BOM!'}); }
  if (id === 'nukleer') { shot({x: o.invis > 0 ? f.ai.seen : o.x, y: -420, vy: 7, dmg: 44 * m, R: 150 + L * 20, life: 400}); ses('siren'); }
  if (id === 'kinetik') {
    let near = G.props.filter(p => !p.z).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x)).slice(0, 2 + L);
    near.forEach((p, i) => { p.z = 420 + i * 60; shot({t: 'obj', k: p.k, x: p.x, y: GY - 18, ty: GY - 105 - i * 44, wait: 26 + i * 9, dmg: 9.5 * m, r: 18, kb: 5, stun: 20, life: 260}); });
    for (let i = near.length; i < 2; i++) shot({t: 'obj', k: 4, x: f.x + d * (50 + i * 40), y: GY - 10, ty: GY - 105 - i * 44, wait: 26 + i * 9, dmg: 9 * m, r: 18, kb: 5, stun: 20, life: 260}); ses('zaman');
  }
}
function stepShot(s) {
  const f = s.own, o = other(f), k = agir(f); s.life -= k;
  if (s.t === 'nukleer') {
    s.y += s.vy * k; s.vy += .09 * k; if (s.y > 0 && rnd() < .5) fx('parca', s.x + rnd(-8, 8), s.y - 70, {c: '#ff9d2e', r: 7, d: 24});
    if (s.y >= GY - 30) { s.life = 0; fx('patlama', s.x, GY - 40, {r: s.R * 1.35, d: 30}); fx('mantar', s.x, GY, {d: 95}); fx('halka', s.x, GY - 30, {r: 600, d: 34, c: '#ff8a1f'}); G.shake = 30; G.white = CALM ? 0 : 10; ses('bum'); ses('bum2'); if (Math.abs(o.x - s.x) < s.R) hurt(f, o, {dmg: s.dmg, kb: 13, up: 14, stun: 40, pierce: 1, x: s.x, soz: 'NÜKLEER!', snd: 'agir'}); }
    return;
  }
  if (s.t === 'hortum') {
    if (s.got) {
      s.gt += k; const v = s.got; if (v.st !== 'lift' || v.dead) { s.life = 0; return; }
      v.x = s.x + Math.sin(s.gt * .35) * 26; v.y = GY - Math.min(130, s.gt * 5); v.vf = Math.sin(s.gt * .5) > 0 ? 1 : -1; v.vy = 0;
      if ((s.gt | 0) % 12 === 0 && s.hc !== (s.gt | 0) && G.ph === 'fight') { s.hc = s.gt | 0; const q = s.dmg / 6 * f.dm; v.hp = Math.max(1, v.hp - q); v.flash = 4; if (f.pl) G.pts += q * 1.5; ses('yum'); }
      if (s.gt > 72) { v.vf = undefined; v.st = 'fall'; v.vy = -7; v.vx = Math.sign(s.vx) * 9; s.life = 0; }
      return;
    }
    s.x += s.vx * k; if (rnd() < .5) fx('parca', s.x + rnd(-20, 20), GY - 4, {c: '#a98953', vx: rnd(-4, 4), vy: rnd(-5, -1), r: 5, d: 22});
    if (Math.abs(o.x - s.x) < 44 && o.y > GY - 190 && G.ph === 'fight' && !o.dead && o.inv <= 0 && o.st !== 'down') { s.got = o; s.gt = 0; s.life = 200; o.st = 'lift'; o.mv = o.cast = null; f.combo++; f.coT = 90; ses('ruzgar'); }
    if (s.x < -60 || s.x > W + 60) s.life = 0; return;
  }
  if (s.t === 'obj' && s.wait > 0) { s.wait -= k; s.y += (s.ty - s.y) * .14 * k; s.a += .06 * k; if (s.wait <= 0) { const dx = o.x - s.x, dy = o.y - 80 - s.y, q = Math.hypot(dx, dy) || 1; s.vx = dx / q * 16; s.vy = dy / q * 16; ses('fis'); } return; }
  s.x += s.vx * k; s.y += s.vy * k; s.a += .35 * k * (Math.sign(s.vx) || 1);
  if (s.t === 'ruzgar') { if (rnd() < .5) fx('parca', s.x + rnd(-30, 30), GY - rnd(8, 110), {c: ['#a98953', '#fff', '#8fc4e8'][rnd(3) | 0], vx: s.vx * .5, vy: rnd(-2, 1), r: 5, d: 20}); for (const z of G.shots) if (z.own !== f && z.life > 0 && z.t !== 'nukleer' && !z.got && z.t !== 'ruzgar' && Math.abs(z.x - s.x) < 55 && z.y > GY - 180) { z.life = 0; parca(z.x, z.y, '#8fc4e8', 7); ses('gard'); } }
  if (s.t === 'supurge' && s.yan && frame % 3 === 0) fx('parca', s.x + rnd(-20, 20), s.y + rnd(-20, 20), {c: ['#ff8a1f', '#e0301e', '#ffc91f'][rnd(3) | 0], vy: -1.5, r: 7, d: 20});
  if (s.t === 'kilic' || s.t === 'supurge') { s.vx -= Math.sign(s.vx0 ??= s.vx) * .42 * k; s.hitCd -= k; if (Math.sign(s.vx) !== Math.sign(s.vx0)) { if (!s.ret) { s.ret = 1; s.hitCd = 0; } s.y += (f.y - 105 - s.y) * .06; if (Math.abs(s.x - f.x) < 30) s.life = 0; } }
  if (s.x < -80 || s.x > W + 80 || s.y > GY + 10) { if (s.t === 'obj') parca(s.x, s.y, '#c98a45', 7); s.life = 0; return; }
  for (const z of G.shots) if (z.own !== f && z.life > 0 && s.t !== 'ruzgar' && z.t !== 'ruzgar' && z.r && !['hortum', 'nukleer'].includes(z.t) && !(z.wait > 0) && Math.hypot(z.x - s.x, z.y - s.y) < z.r + s.r + 6) { fx('yildiz', (s.x + z.x) / 2, s.y, {r: 34, c: '#fff'}); ses('gard'); const a = s.dmg, b = z.dmg; if (a <= b * 1.3) s.life = 0; if (b <= a * 1.3) z.life = 0; if (s.life <= 0) return; }
  if (!(s.hitCd > 0) && Math.abs(s.x - o.x) < 24 + s.r && s.y + s.r * .45 > o.y - tall(o) && s.y - s.r * .45 < o.y) {
    const r = hurt(f, o, {...s, x: s.x - s.vx * 2, y: s.y, snd: s.dmg > 9 ? 'agir' : 'yum'});
    if (r === true && s.t === 'tukuruk' && !o.dead) { o.slow = Math.max(o.slow, 75); fx('soz', o.x, o.y - 178, {s: 'IYYY!', r: 26, d: 36, c: '#5f9e3a'}); parca(o.x, o.y - 120, '#a8dc7a', 9); }
    if (r) { if (s.multi) s.hitCd = 24; else { s.life = 0; if (s.t === 'obj') parca(s.x, s.y, '#c98a45', 9); } }
  }
}

/* ---------- dövüşçü ---------- */
function attack(f, id) { f.st = 'atk'; f.t = 0; f.mv = MOVE[id]; f.mid = id; f.hitD = 0; if (id === 'fly') { f.vx = f.face * 10.5; f.vy = Math.max(f.vy, 1.5); } else if (id !== 'ap') f.vx = f.face * (id === 'p1' || id === 'p2' ? 2.6 : 3.4); ses('sal'); }
function jump(f, n) { f.vy = n ? -12.5 : -14.5; f.st = 'air'; f.y = Math.min(f.y, GY - 1); f.jumps = n; f.buf.j = 0; fx('duman', f.x, f.y + 34, {c: '#fff', r: 16, d: 16}); ses('zip'); }
function stepF(f) {
  const k = agir(f), k1 = Math.min(1, k), o = other(f), i = f.in, b = f.buf, fight = G.ph === 'fight';
  for (const n of ['inv', 'flash', 'invis', 'chT']) if (f[n] > 0) f[n] -= k1; if (f.slow > 0) f.slow--; if (f.hiz > 0) f.hiz--; izBirak(f);
  for (const c in f.cds) if (f.cds[c] > 0) f.cds[c] -= k1;
  for (const n in b) if (b[n] > 0) b[n]--;
  if (f.coT > 0 && --f.coT <= 0) f.combo = 0;
  if (fight && !(i.g && f.st === 'free')) f.en = Math.min(100, f.en + f.reg * k1);
  f.lag += (f.hp - f.lag) * .06;
  const g = f.y >= GY; let pose = 'idle', sp = .3; const dir = fight ? i.r - i.l : 0;
  if (f.st === 'free' && !g) f.st = 'air';
  if (f.st === 'free') {
    if (G.ph !== 'intro' || 1) f.face = Math.sign(o.x - f.x) || f.face; f.jumps = 0;
    if (fight && b.w && usePow(f, f.wId)) b.w = 0;
    else if (fight && b.j) jump(f, 0);
    else if (fight && b.p) { b.p = 0; if (i.d) attack(f, 'up'); else { f.chain = f.chT > 0 ? f.chain % 3 + 1 : 1; attack(f, 'p' + f.chain); } }
    else if (fight && b.k) { b.k = 0; attack(f, i.d ? 'sweep' : 'kick'); }
    if (f.st === 'free') { if (i.d && fight) { f.vx = 0; pose = 'crouch'; } else if (i.g && fight) { f.vx *= .6; pose = 'guard'; sp = .5; } else { f.vx += (dir * (dir === f.face ? 5 : 3.9) - f.vx) * .35; if (dir && dir !== f.face && o.st === 'atk' && Math.abs(o.x - f.x) < 190) pose = 'guard'; } }
  } else if (f.st === 'air') {
    pose = 'jump'; f.vx += (dir * 5.2 - f.vx) * .06 * k;
    if (fight && b.w && usePow(f, f.wId)) b.w = 0;
    else if (fight && b.j && f.jumps < (f.lv.cift || 0)) jump(f, f.jumps + 1);
    else if (fight && b.k) { b.k = 0; f.face = Math.sign(o.x - f.x) || f.face; attack(f, 'fly'); }
    else if (fight && b.p) { b.p = 0; attack(f, 'ap'); }
  }
  if (f.st === 'atk') {
    const m = f.mv; f.t += k; pose = f.t < m.hit[0] - 2 ? m.w : f.t < m.hit[1] + 5 ? m.r : 'idle'; sp = .55;
    if (!f.hitD && f.t >= m.hit[0] && f.t <= m.hit[1]) { const dx = (o.x - f.x) * f.face, lo = f.y - m.y[1], hi = f.y - m.y[0]; if (dx > -18 && dx < m.x + 16 && hi > o.y - tall(o) && lo < o.y) { const r = hurt(f, o, {...m, y: clamp((lo + hi) / 2, o.y - 130, o.y - 14)}); if (r) f.hitD = 1; } }
    if (f.hitD && m === MOVE.fly && f.t > 3) { f.vx = -f.face * 3; f.vy = -6; f.st = 'air'; f.mv = null; }
    else if (f.hitD && (m === MOVE.p1 || m === MOVE.p2) && b.p && f.t > m.hit[1] + 2) { b.p = 0; f.chain++; attack(f, 'p' + f.chain); }
    else if (f.t >= m.dur || (m.air && g && f.t > 2)) { f.st = g ? 'free' : 'air'; f.mv = null; if (f.mid === 'p3') f.chT = 0; else f.chT = 16; }
  } else if (f.st === 'cast') {
    const p = POW[f.cast.id]; f.t += k; pose = f.t < p.fire ? p.w : p.r; sp = .4; if (f.y < GY) f.vy *= .8;
    if (f.cast.id === 'patlama' && f.t < p.fire && rnd() < .6) { const a = rnd(TAU); fx('parca', f.x + Math.cos(a) * 80, f.y - 70 + Math.sin(a) * 80, {vx: -Math.cos(a) * 5, vy: -Math.sin(a) * 5, c: '#ff8a1f', d: 14, r: 6}); }
    if (f.cast.id === 'aduket' && f.t < p.fire) fx('parca', f.x - f.face * 6 + rnd(-10, 10), f.y - 80 + rnd(-10, 10), {c: '#3b9cff', d: 8, r: 6});
    if (!f.cast.done && f.t >= p.fire) { f.cast.done = 1; if (fight) fire(f, f.cast.id); }
    if (f.t >= p.dur) { f.st = f.y >= GY ? 'free' : 'air'; f.cast = null; }
  } else if (f.st === 'hurt' || f.st === 'guard') { pose = f.st; f.t -= k; sp = .5; if (f.t <= 0) f.st = 'free'; }
  else if (f.st === 'fall') { pose = 'fall'; if (g && f.vy >= 0) { f.st = 'down'; f.t = f.dead ? 1e9 : 26; f.vx *= .5; f.vy = 0; fx('duman', f.x, f.y + 34, {c: '#fff', r: 34, d: 18}); ses('dus'); G.shake = Math.max(G.shake, 5); } }
  else if (f.st === 'down') { pose = 'down'; f.t -= k; if (f.t <= 0) { f.st = 'free'; f.inv = 34; } }
  else if (f.st === 'lift') { pose = 'fall'; if (!G.shots.some(s => s.got === f)) { f.st = 'fall'; f.vf = undefined; } }
  else if (f.st === 'kac') {      // geri kaçış: varana kadar vurulmaz
    pose = 'kacis'; sp = .5; f.t += k1; if (!f.sek) f.face = -f.kd; f.vx = f.kd * 34 / k; f.vy = 0; f.inv = Math.max(f.inv, 6);
    if ((f.kx - f.x) * f.kd < 34 || f.t > 45) { f.x = f.kx; f.vx = 0; f.st = g ? 'free' : 'air'; f.sek = 0; f.face = Math.sign(o.x - f.x) || f.face; fx('duman', f.x, f.y + 20, {c: '#fff', r: 26, d: 18}); }
  }
  else if (f.st === 'win') { pose = 'win'; }
  // fizik
  if (f.st !== 'lift') {
    f.x += f.vx * k; if (f.y < GY || f.vy < 0) { f.y += f.vy * k; f.vy += .72 * k; } if (f.y >= GY) { if (f.st === 'air') { f.st = 'free'; ses('ayak'); } f.y = GY; if (f.vy > 0) f.vy = 0; }
    if (g && f.st !== 'free') f.vx *= Math.pow(.86, k);
  }
  f.x = clamp(f.x, 36, W - 36);
  f.pose = pose; f.sp = sp; animate(f, k, pose, sp);
}
// duruş: Ryu gibi seken gard
function animate(f, k, pose, sp) {
  const g = f.y >= GY;
  const P = cp(Object.hasOwn(POSE, pose) ? POSE[pose] : POSE.idle); let hop = 0;
  if (f.st === 'free' && pose !== 'crouch') {
    f.walk += k * (Math.abs(f.vx) > 1 ? .21 * Math.sign(f.vx * f.face) : 0); const w = (frame * .17 + f.id * 2) * agir(f), s = Math.sin(w), up = Math.max(0, s);
    if (Math.abs(f.vx) > 1) { const q = Math.sin(f.walk), q2 = Math.cos(f.walk); P.L = [10 + q * 30, 10 + q * 30 - 16 - Math.max(0, q2) * 34]; P.R = [8 - q * 30, 8 - q * 30 - 16 - Math.max(0, -q2) * 34]; hop = Math.abs(q2) * 3; }
    else if (pose !== 'guard') { P.L[0] += -s * 6; P.L[1] += s * 6; P.R[0] += s * 4; P.R[1] += s * 7; hop = up * 5; sp = .5; }
    P.T += s * 2; P.A[0] += s * 5; P.A[1] += Math.cos(w) * 6; P.B[0] -= s * 5; P.B[1] += s * 5;
  }
  if (f.st === 'win' && g) hop = Math.abs(Math.sin(frame * .13)) * 16;
  f.hop = hop; sp = 1 - Math.pow(1 - sp, k); const c = f.cur; c.T += (P.T - c.T) * sp; for (const n of ['A', 'B', 'L', 'R']) for (const q of [0, 1]) c[n][q] += (P[n][q] - c[n][q]) * sp;
}
function push() { const [a, b] = G.f; if (a.dead || b.dead || a.st === 'down' || b.st === 'down' || a.st === 'lift' || b.st === 'lift' || a.st === 'kac' || b.st === 'kac' || Math.abs(a.y - b.y) > 90) return; const dx = b.x - a.x, m = 50 - Math.abs(dx); if (m > 0) { const s = (dx || (a.id ? 1 : -1)) > 0 ? 1 : -1; a.x = clamp(a.x - s * m / 2, 36, W - 36); b.x = clamp(b.x + s * m / 2, 36, W - 36); if (Math.abs(b.x - a.x) < 49) { if (a.x <= 37 || a.x >= W - 37) b.x = a.x + s * 50; else a.x = b.x - s * 50; } } }

/* ---------- rakip zekâsı ---------- */
// kısa sıçrama: ustaların bedava sıyrılması. y: yön
function sekme(f, y, u = 170) { if (f.x + y * 90 < 40 || f.x + y * 90 > W - 40) y = -y; f.st = 'kac'; f.sek = 1; f.t = 0; f.kd = y; f.kx = clamp(f.x + y * u, 45, W - 45); f.inv = Math.max(f.inv, 10); f.mv = f.cast = null; fx('duman', f.x, f.y + 20, {c: '#fff', r: 24, d: 16}); ses('kac'); }
const bosta = f => f.st === 'free' || f.st === 'air';
function komboSec(f, d) {
  const L = f.ek.kom.filter(([a, b, ...q]) => { const g = q.filter(x => POW[x]); return d >= a && d <= b && (!g.length || f.en >= .75 * g.reduce((t, x) => t + POW[x].en, 0)) && (!POW[q[0]] || canUse(f, q[0])); });
  if (!L.length) return false; let n = rnd(L.length) | 0; if (L.length > 1 && L[n] === f.ai.sonK) n = (n + 1) % L.length; f.ai.sonK = L[n]; f.ai.kom = L[n].slice(2); f.ai.kw = 0; return true;
}
// sıradaki kombo adımı. true dönerse bu karede başka karar verilmez
function komboAdim(f, k, d, to, go) {
  const a = f.ai, i = f.in, b = f.buf; if (!a.kom) return false;
  if (['hurt', 'fall', 'down', 'lift', 'guard'].includes(f.st)) { a.kom = null; a.n = 0; a.t = 14; i.d = 0; return false; }
  a.kw -= k; if (a.kw > 0 || !bosta(f) || a.n > 0) return true;
  i.d = 0; const s = a.kom[0];
  if (s === undefined) { a.kom = null; a.t = 62 - f.sk * 40 - (f.ofke ? 12 : 0) + rnd(20); go(0); return true; }       // kombo bitti: oyuncuya açık kapı
  if (s === 'g') { if (d > 92 && (a.gy = (a.gy || 0) + k) < 70) { go(to); return true; } a.gy = 0; a.kom.shift(); return true; }
  a.kom.shift(); go(0); a.kw = 6;
  if (POW[s]) { if (canUse(f, s) && (f.y >= GY || POW[s].air)) { f.wId = s; b.w = 10; } else a.kw = 0; }
  else if (s[0] === 'y') { if (d < 150) { a.n = +s[1]; a.n2 = 0; go(to); } }
  else if (s === 't') { if (d < 170 || f.y < GY) { b.k = 6; go(d > 100 ? to : 0); } }
  else if (s === 'c') { i.d = 1; b.k = 6; a.kw = 9; }
  else if (s === 'a') { if (d < 130) { i.d = 1; b.p = 6; a.kw = 9; } }
  else if (s === 'j') { b.j = 6; go(to); a.kw = 11; }
  else if (s === 's') sekme(f, -to);
  return true;
}
function usta(f, k, d, to, go) {      // ustaların kararları: true dönerse iş bitti
  const o = other(f), a = f.ai, e = f.ek; a.sek -= k;
  if (e.of && !f.ofke && f.hp < f.max * (e.esik || .45) && bosta(f)) { f.ofke = 1; f.en = 100; f.hiz = 210; f.reg0 ??= f.reg; f.inv = 45; a.kom = null; a.t = 24; fx('halka', f.x, f.y - 80, {c: f.c, r: 260, d: 34}); fx('soz', clamp(f.x + f.face * 50, 230, W - 230), f.y - 172, {s: e.of, r: 34, d: 80, c: f.c}); G.shake = 14; ses('hiz'); ses('bum'); }
  f.reg0 ??= f.reg; f.reg = f.reg0 * (f.ofke ? 1.3 : 1);
  if (a.sek <= 0 && bosta(f) && !(o.invis > 0)) {
    const m = G.shots.find(q => q.own !== f && q.t !== 'nukleer' && !q.got && !(q.wait > 0) && Math.sign(q.vx) === Math.sign(f.x - q.x) && Math.abs(q.x - f.x) < 50 + Math.abs(q.vx) * 6), nk = G.shots.find(q => q.t === 'nukleer' && q.own !== f && q.y > 40 && Math.abs(q.x - f.x) < q.R + 10);
    const y = o.st === 'atk' && d < 130 && o.t < 6 || o.st === 'cast' && o.cast?.id === 'patlama' && o.t > 14 && d < 200;
    if (m || y || nk) {
      if (rnd() < e.cv * (f.slow > 0 ? .4 : 1) + (f.ofke ? .06 : 0)) {
        a.sek = 105 - e.cv * 40; a.kom = null; a.n = 0; f.in.d = 0; a.t = 8;
        if (m && canUse(f, 'isin') && f.lv.isin && rnd() < .35) { a.kom = ['isin', rnd() < .5 ? 'y2' : 't']; a.kw = 0; }
        else if (nk) sekme(f, f.x < nk.x ? -1 : 1, 260); else sekme(f, m && d > 240 && rnd() < .5 ? to : -to);
        return true;
      }
      a.sek = 38;
    }
  }
  if (komboAdim(f, k, d, to, go)) return true;
  if (a.t > 0 || !bosta(f)) return false;
  if (rnd() < .5 + f.sk * .4 && komboSec(f, d)) return true;
  // enerji bekliyor: uzak dur, köşeye sıkışınca vur
  if (d < 190 && f.en < 45 && rnd() < .55) { if ((to > 0 ? f.x < 110 : f.x > W - 110)) return false; go(-to); a.t = 18; return true; }
  if (d > 330 && rnd() < .5) { go(rnd() < .5 ? to : 0); a.t = 16; return true; }
  return false;
}
function think(f) {
  const o = other(f), a = f.ai, i = f.in, s = f.sk; if (G.ph !== 'fight') { i.l = i.r = i.d = i.u = 0; return; }
  const k = agir(f); a.t -= k; a.dodge -= k; if (!(o.invis > 0)) a.seen = o.x;
  const tx = o.invis > 0 ? a.seen + Math.sin(frame * .03) * 170 : a.seen, dx = tx - f.x, d = Math.abs(dx), to = Math.sign(dx) || 1;
  const go = v => { i.l = +(v < 0); i.r = +(v > 0); }, hold = (v, n) => { go(v); a.t = n; };
  if (f.ek && usta(f, k, d, to, go)) { if (a.n > 0) { a.n2 -= k; if (a.n2 <= 0) { f.buf.p = 6; a.n--; a.n2 = 9; if (!a.n) a.kw = 12; } } return; }
  if (a.dodge <= 0) {
    const nk = G.shots.find(q => q.t === 'nukleer' && q.own !== f && Math.abs(q.x - f.x) < q.R + 30 && q.y > -300);
    if (nk) { a.dodge = 26; if (rnd() < .35 + s * .5) { i.d = 0; hold(f.x < nk.x ? -1 : 1, 26); if (f.x < 80) go(1); if (f.x > W - 80) go(-1); return; } }
    const in_ = G.shots.find(q => q.own !== f && q.t !== 'nukleer' && !q.got && !(q.wait > 0) && Math.sign(q.vx) === Math.sign(f.x - q.x) && Math.abs(q.x - f.x) < 80 + Math.abs(q.vx) * 11);
    if (in_) { a.dodge = 34; if (rnd() < .12 + s * .6) { if (in_.t === 'hortum' || rnd() < .4) f.buf.j = 6; else if (rnd() < .6) { go(0); i.d = 1; a.t = 20; } else hold(-to, 20); return; } }
    if (o.st === 'atk' && d < 135 && o.t < 5) { a.dodge = 16; if (rnd() < .06 + s * .5) { i.d = 0; hold(-to, 20); return; } }
  }
  if (a.n > 0) { a.n2 -= k; if (a.n2 <= 0) { f.buf.p = 6; a.n--; a.n2 = 9; } }
  if (f.y < GY && f.st === 'air' && d < 230 && d > 60 && rnd() < .03 + s * .09) f.buf.k = 4;
  if (a.t > 0) return;
  i.d = 0; a.t = 32 - s * 21 + rnd(12); const r = rnd();
  // güç kullan
  const P = f.eq.filter(p => canUse(f, p) && (p === 'patlama' ? d < 150 : p === 'isin' ? d > 190 : p === 'kac' ? d < 120 && (f.hp < f.max * .5 || rnd() < .3) : p === 'hiz' ? d > 90 && !(f.hiz > 0) : p === 'gorunmez' || p === 'zaman' || p === 'nukleer' ? d > 90 : d > 130));
  if (P.length && rnd() < .3 + s * .45) { f.wId = P[rnd(P.length) | 0]; f.buf.w = 12; go(0); return; }
  if (d < 98) {
    if (r < .22 - s * .1) return hold(-to, 22); if (r < .3 && s < .5) return go(0);
    if (r < .62) { go(0); a.n = 1 + (rnd() < s + .15) + (rnd() < s); a.n2 = 0; a.t += a.n * 9; } else if (r < .8) { go(0); f.buf.k = 6; } else if (r < .92) { go(0); i.d = 1; f.buf[rnd() < .6 ? 'k' : 'p'] = 6; a.t = 16; } else { f.buf.j = 6; go(rnd() < .5 ? to : -to); }
  } else if (d < 250) { if (r < .5 + s * .1) go(to); else if (r < .62) { go(to); f.buf.k = d < 125 ? 6 : 0; } else if (r < .8 + s * .08) { f.buf.j = 6; go(to); } else go(r < .92 ? -to : 0); }
  else go(r < .74 ? to : r < .84 ? 0 : -to), r > .95 && (f.buf.j = 6);
}

/* ---------- döngü ---------- */
function step() {
  frame++; if (frame % 9 === 0) boil = (boil + 1) % 97;
  if (!G) return; G.pt++;
  for (const e of G.fx) { e.t++; e.x += e.vx; e.y += e.vy; if (e.g) e.vy += e.g; } G.fx = G.fx.filter(e => e.t < e.d);
  G.shake *= .86; if (G.white > 0) G.white--;
  if (G.stop > 0) { G.stop--; return; }
  if (G.ph === 'end' && G.pt < 70 && frame % 2) return;           // nakavtta ağır çekim
  if (G.ph === 'intro' && G.pt === 60) ses('gong'); if (G.ph === 'intro' && G.pt > 95) G.ph = 'fight';
  for (const f of G.f) if (f.bot) think(f); G.f.forEach(stepF); push();
  G.shots.forEach(s => s.life > 0 && stepShot(s)); G.shots = G.shots.filter(s => s.life > 0);
  for (const p of G.props) if (p.z) { if (--p.z <= 0) { p.z = 0; p.y = -300; p.vy = 0; p.x = rnd(70, W - 70); p.k = rnd(5) | 0; } } else if (p.y < GY) { p.vy += .7; p.y = Math.min(GY, p.y + p.vy); }
  if (G.ph === 'fight' && !--G.time) { const [a, b] = G.f, p = a.hp / a.max, q = b.hp / b.max; endRound(p === q ? null : p > q ? a : b); G.sure = 1; }
  if (G.ph === 'end') { if (G.pt > 100 && G.win && G.win.st === 'free') G.win.st = 'win'; if (G.pt > 215) nextRound(); }
}
function nextRound() {
  const w = G.f.find(f => f.wins >= 2); G.sure = 0;
  if (G.demo) return demo(); if (w) { G.ph = 'over'; return G.vs ? vsBitti(w.id) : finish(w.pl); } G.round++; startRound(); hud(1);
}
function size() { const r = {width: cv.clientWidth, height: cv.clientHeight}, q = Math.min(devicePixelRatio || 1, 2); cv.width = Math.max(2, r.width * q); cv.height = Math.max(2, r.height * q); render(); }
new ResizeObserver(size).observe(cv); size();
function render() {
  if (!G) return; const w = cv.width, h = cv.height, asp = w / h, [a, b] = G.f, portrait = asp < (G.demo ? 1.5 : 1.1), touch = document.body.classList.contains('touch') && !document.body.classList.contains('iki');
  const anc = G.demo ? (asp < .8 ? .54 : portrait ? .5 : .74) : touch ? window.dikZemin || .72 : .79;
  const top = Math.min(a.y, b.y) - 175, dik = touch && !G.demo && window.dikZemin, tel = touch && !G.demo && !dik, need = Math.max(tel ? (Math.abs(a.x - b.x) + 190) / .6 : (Math.abs(a.x - b.x) + (dik ? 210 : 330)) * (G.demo && !portrait ? 1.5 : 1), 400 * asp, (GY - top + 50) / anc * asp), vw = Math.min(need, Math.max(tel ? 1650 : dik ? W + 140 : G.demo && !portrait ? 1300 : W, 400 * asp, (GY - top + 50) / anc * asp)), mid = tel ? clamp((a.x + b.x) / 2, .46 * vw - 390, 1390 - .54 * vw) : dik ? vw >= W + 140 ? W / 2 : clamp((a.x + b.x) / 2, vw / 2 - 70, W + 70 - vw / 2) : vw >= W ? W / 2 : clamp((a.x + b.x) / 2, vw / 2, W - vw / 2);
  const c = G.cam ??= {w: vw, x: mid}; c.w += (vw - c.w) * .08; c.x += (mid - c.x) * .1; const s = w / c.w, sh = CALM ? 0 : G.shake, ox = rnd(-sh, sh), oy = rnd(-sh, sh) * .6, sc = scene(G.sc);
  const mx = G.demo && !portrait && w / devicePixelRatio > 640 ? w * .68 : tel ? w * .46 : w / 2;
  const T = p => cx.setTransform(s, 0, 0, s, mx - (c.x * p + 500 * (1 - p) + ox) * s, h * anc - (GY + oy) * s);
  T(.72); cx.drawImage(sc.far, BX, BY); T(1); cx.drawImage(sc.near, 0, BH - 180, BW, 170, BX, BY + BH - 12, BW, 900); cx.drawImage(sc.near, BX, BY);
  for (const p of G.props) if (!p.z) drawProp(cx, p.k, p.x, p.y - 18 + 4);
  cx.fillStyle = '#17171c40'; for (const f of G.f) { const z = clamp(1 - (GY - f.y) / 330, .3, 1); if (!(f.invis > 0)) { cx.beginPath(); cx.ellipse(f.x, GY + 5, (f.st === 'down' ? 66 : 40) * z, 7 * z, 0, 0, TAU); cx.fill(); } }
  for (const s of G.shots) if (s.t === 'hortum') drawShot(cx, s, frame);
  const fr = a.st === 'atk' || a.st === 'cast' ? [b, a] : [a, b]; for (const f of fr) { if (f.slow > 0) { cx.strokeStyle = '#d07a00'; cx.lineWidth = 4; cx.beginPath(); cx.arc(f.x, f.y - 78, 82, 0, TAU); cx.moveTo(f.x, f.y - 78); cx.lineTo(f.x + Math.cos(frame * .05) * 66, f.y - 78 + Math.sin(frame * .05) * 66); cx.globalAlpha = .55; cx.stroke(); cx.globalAlpha = 1; } for (const [i, z] of (f.iz || []).entries()) { cx.globalAlpha = .1 + i * .07; drawF(cx, {...f, invis: 0, flash: 0, vf: undefined, ...z}, frame); cx.globalAlpha = 1; } if (!(f.inv > 0 && !f.dead && f.st !== 'kac' && frame % 6 < 2)) drawF(cx, f, frame); if (f.pose === 'guard' && !(f.invis > 0)) { const a = f.face > 0 ? 0 : Math.PI; cx.lineCap = 'round'; for (const [c, l] of [['#fff', 11], ['#1d63c4', 6]]) { cx.strokeStyle = c; cx.lineWidth = l; cx.beginPath(); cx.arc(f.x, f.y - 84, 60, a - .75, a + .75); cx.stroke(); } } }
  for (const s of G.shots) if (s.t !== 'hortum') drawShot(cx, s, frame); G.fx.forEach(e => drawFx(cx, e));
  cx.setTransform(1, 0, 0, 1, 0, 0);
  if (G.f.some(f => f.slow > 0)) { cx.fillStyle = '#d07a0022'; cx.fillRect(0, 0, w, h); }
  if (G.white) { cx.fillStyle = `rgba(255,255,255,${G.white / 13})`; cx.fillRect(0, 0, w, h); }
  if (!G.demo) {
    const u = Math.min(w / (dik ? 520 : 700), h / 420), txt = (t, y, z, col, font = "800 {}px 'Playpen Sans','Comic Sans MS',sans-serif") => { cx.font = font.replace('{}', z * u); cx.textAlign = 'center'; cx.lineJoin = 'round'; const m = cx.measureText(t).width, q = Math.min(1, w * .92 / m); cx.save(); cx.translate(w / 2, h * y); cx.scale(q, q); cx.strokeStyle = '#fff'; cx.lineWidth = z * u * .28; cx.strokeText(t, 0, 0); cx.fillStyle = col; cx.fillText(t, 0, 0); cx.restore(); };
    if (G.ph === 'intro') { if (G.pt < 60) { txt(G.round + '. raund', .33, 62, INK); if (G.round === 1 && G.soz) txt(G.soz, .43, 22, INK, "400 {}px 'Playwrite TR','Playpen Sans',cursive"); } else txt('Dövüş!', .42, 84, '#e0301e'); }
    if (G.ph === 'end' && G.pt > 14) txt(G.sure ? (G.win ? 'Süre bitti!' : 'Berabere!') : 'Nakavt!', .4, 84, '#e0301e');
    if (G.ph === 'end' && G.pt > 26 && G.win) { const f = G.vs ? G.win : b, s = lafSec(f.hat, f === G.win ? 'kazan' : 'yen', G.round + (G.foe || 0)); if (s) txt(f.ad + ': ' + s, .49, 25, f.c); }
    if (G.vs === 'net' && ag.bekle) txt('Bağlantı bekleniyor', .6, 30, '#e0301e');
    for (const [f, sag] of G.vs ? [[a, 0], [b, 1]] : [[a, 0]]) if (f.combo > 1 && G.ph === 'fight') { cx.textAlign = sag ? 'right' : 'left'; const xx = sag ? w - 18 * u : 18 * u; cx.font = `800 ${32 * u}px 'Playpen Sans','Comic Sans MS',sans-serif`; cx.strokeStyle = '#fff'; cx.lineWidth = 9 * u; const t = f.combo + ' vuruş'; cx.strokeText(t, xx, h * .36); cx.fillStyle = f.c; cx.fillText(t, xx, h * .36); }
  }
}
