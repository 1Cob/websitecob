// İki kişilik oyun: karakter seçimi, aynı klavye ve iki cihaz arası bağlantı.
// Bağlantıda oyunu odayı kuran cihaz hesaplar (rol 'h'); katılan cihaz (rol 'g') tuşlarını yollar, gelen durumu çizer.
const vs = {mod: 'yerel', c: [0, 4], sc: 0, skor: [0, 0], m: 0};
const ag = {room: null, rol: '', faz: 'sec', oda: 0, es: '', yok: 0, bekle: false, son: 0, say: {p: 0, k: 0, j: 0, w: 0}, gor: null, gid: '', sonM: 0, sonEv: 0, hal: 'yukleniyor', msj: '', liste: ''};
const YON = {sol: '<svg class="ic" viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg>', sag: '<svg class="ic" viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg>'};
$('yA').innerHTML = YON.sol; $('yB').innerHTML = YON.sag;
const say = (v, a, b) => clamp(Math.round(+v) || 0, a, b), num = v => { v = +v; return Number.isFinite(v) ? v : 0; };

/* ---------- karakter seçimi ---------- */
const yetki = n => vs.mod === 'yerel' || n === benim;
function secCiz() {
  $('cOyn').innerHTML = [0, 1].map(n => { const k = KADRO[vs.c[n]]; return `<div class="oyn"><canvas width="540" height="400"></canvas><div class="ust"><button class="ok2" data-o="${n}" data-y="-1" aria-label="Önceki karakter" ${yetki(n) ? '' : 'disabled'}>${YON.sol}</button><b>${k.ad}${vs.mod === 'net' ? `<br><small>${n === benim ? 'Sen' : 'Arkadaşın'}</small>` : ''}</b><button class="ok2" data-o="${n}" data-y="1" aria-label="Sonraki karakter" ${yetki(n) ? '' : 'disabled'}>${YON.sag}</button></div><ul>${k.pw.map(p => `<li><span style="background:${POW[p].c}">${ic(POW[p])}</span>${POW[p].ad}</li>`).join('')}</ul></div>`; }).join('');
  $('cOyn').querySelectorAll('canvas').forEach((c, n) => { const g = c.getContext('2d'), f = fighter(n, {...KADRO[vs.c[n]], hp: 1}); f.x = 0; f.y = GY; g.setTransform(1.95, 0, 0, 1.95, 270, 355 - GY * 1.95); sceneArka(g, YER[vs.sc][0]); drawF(g, f, 20); });
  $('yAd').textContent = YER[vs.sc][1]; $('yA').disabled = $('yB').disabled = $('cBas').disabled = ag.rol === 'g'; $('cBas').textContent = ag.rol === 'g' ? 'Oda sahibi başlatır' : 'Dövüş';
}
const degis = (n, y) => { if (!yetki(n)) return; vs.c[n] = (vs.c[n] + y + KADRO.length) % KADRO.length; secCiz(); };
const yerDegis = y => { if (ag.rol === 'g') return; vs.sc = (vs.sc + y + YER.length) % YER.length; secCiz(); };
$('cOyn').onclick = e => { const b = e.target.closest('[data-o]'); if (b) { const {o, y} = b.dataset; degis(+o, +y); $('cOyn').querySelector(`[data-o="${o}"][data-y="${y}"]`)?.focus(); } };
$('yA').onclick = () => yerDegis(-1); $('yB').onclick = () => yerDegis(1);
addEventListener('keydown', e => { if (ekran !== 'sec' || e.ctrlKey || e.metaKey) return; const net = vs.mod === 'net', d = {KeyA: [net ? benim : 0, -1], KeyD: [net ? benim : 0, 1], ArrowLeft: [net ? benim : 1, -1], ArrowRight: [net ? benim : 1, 1]}[e.code]; if (d) { e.preventDefault(); degis(...d); } });
function vsBasla() {
  sesAc(); if (ag.rol !== 'g') vs.m++; const lv = n => Object.fromEntries([...KADRO[vs.c[n]].pw, 'cift'].map(p => [p, 1])), k = n => ({...KADRO[vs.c[n]], hp: 130, dm: .9, reg: .13, lv: lv(n), eq: KADRO[vs.c[n]].pw});
  newGame(k(0), k(1), {sc: YER[vs.sc][0], vs: vs.mod}); if (vs.mod === 'yerel') benim = 0; ag.faz = 'oyun'; ag.gor = null; duruk = false; slotlar(); goster(''); hud(1);
}
function vsBitti(n) {
  if (ag.rol !== 'g') vs.skor[n]++; ag.faz = 'son'; const net = vs.mod === 'net', ad = KADRO[vs.c[n]].ad;
  $('sBas').textContent = net ? (n === benim ? 'Kazandın!' : 'Arkadaşın kazandı') : `${n + 1}. oyuncu kazandı!`; $('sYazi').textContent = net && n !== benim ? 'Kalk Ali, kalk. Bir daha dene.' : `Aferin ${ad}, aferin.`;
  $('sDl').innerHTML = [0, 1].map(i => `<dt>${net ? (i === benim ? 'Sen' : 'Arkadaşın') : i + 1 + '. oyuncu'}: ${KADRO[vs.c[i]].ad}</dt><dd>${vs.skor[i]} galibiyet</dd>`).join('');
  const g = ag.rol === 'g'; $('sDuk').textContent = g ? 'Odadan çık' : 'Rövanş'; $('sDuk').onclick = g ? () => cik('') : vsBasla; $('sNext').hidden = g; $('sNext').textContent = 'Karakter seç'; $('sNext').onclick = () => { ag.faz = 'sec'; demo(); goster('sec'); }; goster('say');
}
$('cBas').onclick = () => { if (ag.rol !== 'g') vsBasla(); }; $('cGeri').onclick = () => cik('');
$('mIki').onclick = () => { sesAc(); goster('iki'); }; $('iYerel').onclick = () => { agBirak(); vs.mod = 'yerel'; vs.skor = [0, 0]; benim = 0; goster('sec'); };
function cik(m) { agBirak(); ag.msj = m; duruk = false; if (!G.demo) demo(); goster('iki'); }

/* ---------- bağlantı ---------- */
const ben = () => ag.room?.peers().find(p => p.sameTab)?.peer, esi = id => ag.room?.peers().find(p => p.peer === id), yolla = o => ag.room?.presence(o).catch(() => {});
const odalar = () => ag.room ? ag.room.peers().filter(p => !p.sameTab && p.kind === 'viewer' && p.presence.oda && !p.presence.opp) : [];
(async () => { try { ag.room = window.claude?.use ? await window.claude.use('room') : null; } catch (e) {} ag.hal = ag.room ? 'var' : 'yok'; if (ag.room) { ag.room.onPeers(() => { if (ekran === 'iki') ikiCiz(); }, () => { ag.room = null; ag.hal = 'yok'; if (ag.rol) cik('Bağlantı kapandı.'); else if (ekran === 'iki') ikiCiz(); }); } if (ekran === 'iki') ikiCiz(); })();
function ikiCiz() {
  const l = odalar().map(p => [p.peer, say(p.presence.oda, 1000, 9999)]), im = JSON.stringify([ag.hal, ag.rol, ag.oda, ag.msj, l]); if (im === ag.liste) return; ag.liste = im; const el = $('iNet'); el.textContent = '';
  const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; el.append(e); return e; };
  if (ag.msj) E('p', '', ag.msj).style.fontWeight = 800;
  if (ag.hal === 'yukleniyor') return void E('p', '', 'Bağlantı hazırlanıyor…');
  if (ag.hal === 'yok') return void E('p', '', 'Bu cihazda bağlantı kurulamadı. Claude hesabınla giriş yapıp sayfayı yeniden aç. Aynı klavyede oynamak her zaman açık.');
  if (ag.rol === 'h') { E('p', '', 'Odan hazır. Arkadaşın bu ekranda oda numaranı görüp dokunsun:'); E('div', 'oda', String(ag.oda)); const r = E('div', 'row'), b = document.createElement('button'); b.className = 'big'; b.textContent = 'Vazgeç'; b.onclick = () => { agBirak(); ikiCiz(); }; r.append(b); return; }
  if (ag.rol === 'g') return void E('p', '', 'Odaya giriliyor…');
  const r = E('div', 'row'), b = document.createElement('button'); b.className = 'big go'; b.textContent = 'Oda kur'; b.onclick = odaKur; r.append(b);
  for (const [id, no] of l) { const q = document.createElement('button'); q.className = 'big'; q.style.background = 'var(--sun)'; q.textContent = 'Oda ' + no + ': katıl'; q.onclick = () => katil(id); r.append(q); }
  if (!l.length) E('p', '', 'Arkadaşın oda kurunca burada görünür.').style.margin = '12px 0 0';
}
function odaKur() { sesAc(); Object.assign(ag, {rol: 'h', oda: 1000 + (rnd(9000) | 0), es: '', faz: 'sec', msj: '', yok: 0}); benim = 0; vs.mod = 'net'; vs.skor = [0, 0]; yolla({oda: ag.oda, opp: null, h: null, git: null, i: null}); ikiCiz(); }
function katil(id) { sesAc(); Object.assign(ag, {rol: 'g', es: id, faz: '', msj: '', sonM: 0, sonEv: 0, yok: performance.now(), say: {p: 0, k: 0, j: 0, w: 0}}); benim = 1; vs.mod = 'net'; vs.c = [0, 4]; yolla({git: id, oda: null, opp: null, h: null}); ikiCiz(); }
function agBirak() { if (ag.rol) yolla({oda: null, opp: null, h: null, git: null, i: null}); Object.assign(ag, {rol: '', es: '', oda: 0, bekle: false, liste: '', msj: ''}); benim = 0; vs.mod = 'yerel'; }
function agTik(t) {
  if (!ag.rol || !ag.room || t - ag.son < 48) return; ag.son = t; const h = ag.rol === 'h';
  if (h && !ag.es) { const id = ben(), p = id && ag.room.peers().find(p => p.presence.git === id && !p.sameTab && p.kind === 'viewer'); if (!p) return; ag.es = p.peer; ag.yok = t; ag.gor = null; yolla({opp: p.peer}); goster('sec'); }
  const p = esi(ag.es), P = p?.presence, bagli = h ? P?.git === ben() : !!P?.oda;
  if (bagli) ag.yok = t; else if (t - ag.yok > 3500) return cik('Arkadaşın odadan ayrıldı.');
  ag.bekle = !bagli || Date.now() - p.updatedAt > 1500; if (ag.bekle && p && Date.now() - p.updatedAt > 25000) return cik('Bağlantı koptu.');
  if (!bagli) return;
  if (h) {
    const i = P.i; if (i && ag.faz === 'sec') { const c = say(i.c, 0, KADRO.length - 1); if (c !== vs.c[1]) { vs.c[1] = c; if (ekran === 'sec') secCiz(); } }
    if (i && ag.faz === 'oyun' && G?.vs === 'net') girdiAl(i);
    yolla({h: paket()});
  } else {
    if (P.opp && P.opp !== ben()) return cik('Bu oda dolu.'); if (P.opp && P.h) paketAl(P.h);
    const f = G?.vs ? G.f[1].in : {}; yolla({i: {c: vs.c[1], b: (f.l ? 1 : 0) + (f.r ? 2 : 0) + (f.u ? 4 : 0) + (f.d ? 8 : 0) + (f.g ? 16 : 0), ...ag.say, g: ag.gid, n: Math.round(t)}});
  }
}
function girdiAl(i) { const f = G.f[1], b = say(i.b, 0, 31); f.in = {l: b & 1, r: b >> 1 & 1, u: b >> 2 & 1, d: b >> 3 & 1, g: b >> 4 & 1}; for (const k of ['p', 'k', 'j', 'w']) if (ag.gor && num(i[k]) > ag.gor[k]) { if (k === 'w') { if (!f.eq.includes(i.g)) continue; f.wId = i.g; } f.buf[k] = 9; } ag.gor = {p: num(i.p), k: num(i.k), j: num(i.j), w: num(i.w)}; }
const y1 = v => Math.round(v * 10) / 10; let atisNo = 0;
function paket() {
  const o = {e: ag.faz, m: vs.m, c: vs.c, y: vs.sc, k: vs.skor, n: Math.round(performance.now())}; if (!G?.vs || ag.faz === 'sec') return o; if (ag.faz === 'son') { o.w = G.f[0].wins > 1 ? 0 : 1; return o; }
  o.g = [G.round, G.ph, G.pt, G.time, G.win ? G.win.id : -1, G.sure ? 1 : 0, Math.round(G.shake), G.white];
  o.f = G.f.map(f => [y1(f.x), y1(f.y), f.st === 'lift' ? 0 : y1(f.vx * agir(f)), f.y < GY && f.st !== 'lift' ? y1(f.vy) : 0, f.face, f.st, f.pose || 'idle', f.sp || .3, y1(f.hp), y1(f.en), Math.max(0, f.invis | 0), f.slow, Math.max(0, f.inv | 0), Math.max(0, f.flash | 0), f.dead ? 1 : 0, f.wins, f.combo, f.vf || 0, f.cast ? f.cast.id : 0, f.cast?.done ? 1 : 0, Math.max(0, f.hiz | 0)]);
  o.d = G.f[1].eq.map(p => Math.max(0, G.f[1].cds[p] | 0));
  o.s = G.shots.slice(0, 16).map(s => [s.no ??= ++atisNo, s.t, y1(s.x), y1(s.y), s.wait > 0 || s.got ? 0 : y1(s.vx * agir(s.own)), s.wait > 0 || s.got ? 0 : y1(s.vy * agir(s.own)), y1(s.a), s.k ?? 0, s.wait > 0 ? 1 : 0, s.r, s.R || 0]);
  o.p = G.props.map(p => p.z ? 0 : [p.x | 0, p.y | 0, p.k]); o.v = G.ev.slice(); while (o.v.length && JSON.stringify(o).length > 3300) o.v.shift(); return o;
}
const FXT = ['yildiz', 'soz', 'halka', 'duman', 'patlama', 'mantar'], RENK = c => /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#ffc91f';
function paketAl(h) {
  if (typeof h !== 'object' || h.n === ag.sonN) return; ag.sonN = h.n; const m = num(h.m), sc = say(h.y, 0, YER.length - 1), c0 = say(h.c?.[0], 0, KADRO.length - 1); vs.skor = [num(h.k?.[0]), num(h.k?.[1])];
  if (h.e === 'sec') { const yeni = ag.faz !== 'sec', fark = vs.sc !== sc || vs.c[0] !== c0; vs.sc = sc; vs.c[0] = c0; if (yeni) { ag.faz = 'sec'; if (!G.demo) demo(); goster('sec'); } else if (fark && ekran === 'sec') secCiz(); return; }
  if (h.e === 'son') { if (ag.faz === 'oyun') vsBitti(say(h.w, 0, 1)); return; }
  if (h.e !== 'oyun' || !Array.isArray(h.g) || !Array.isArray(h.f)) return;
  if (m !== ag.sonM || !G?.vs) { ag.sonM = m; vs.sc = sc; vs.c = [c0, say(h.c?.[1], 0, KADRO.length - 1)]; vsBasla(); G.shots = []; ag.sonEv = Math.max(0, ...(h.v || []).map(e => num(e[0]))); }
  const [r, ph, pt, tm, w, su, sh, wh] = h.g; if (r !== G.round) hud(1); Object.assign(G, {round: num(r), ph: String(ph), pt: num(pt), time: num(tm), win: G.f[w] || null, sure: su, shake: Math.max(G.shake, clamp(num(sh), 0, 40)), white: CALM ? 0 : clamp(num(wh), 0, 10)});
  h.f.slice(0, 2).forEach((a, i) => { const f = G.f[i]; if (!Array.isArray(a)) return; const x = num(a[0]), y = num(a[1]); if (Math.hypot(x - f.x, y - f.y) > 170) { f.x = x; f.y = y; } Object.assign(f, {tx: x, ty: y, vx: num(a[2]), vy: num(a[3]), face: a[4] < 0 ? -1 : 1, st: String(a[5]), pose: String(a[6]), sp: clamp(num(a[7]), .1, .9), hp: clamp(num(a[8]), 0, f.max), en: clamp(num(a[9]), 0, 100), invis: num(a[10]), slow: num(a[11]), inv: num(a[12]), flash: num(a[13]), dead: a[14] ? 1 : 0, wins: num(a[15]), combo: num(a[16]), vf: a[17] || undefined, cast: {id: a[18], done: a[19]}, hiz: num(a[20])}); });
  if (Array.isArray(h.d)) G.f[1].eq.forEach((p, i) => G.f[1].cds[p] = num(h.d[i]));
  const eski = new Map(G.shots.map(s => [s.no, s])); G.shots = (h.s || []).slice(0, 16).filter(Array.isArray).map(a => { const s = eski.get(a[0]) || {no: a[0], x: num(a[2]), y: num(a[3])}; return Object.assign(s, {t: a[1], tx: num(a[2]), ty: num(a[3]), vx: num(a[4]), vy: num(a[5]), a: num(a[6]), k: say(a[7], 0, 4), wait: num(a[8]), r: clamp(num(a[9]), 1, 60), R: clamp(num(a[10]), 0, 400)}); });
  G.props = (h.p || []).slice(0, 8).map(p => Array.isArray(p) ? {x: num(p[0]), y: num(p[1]), k: say(p[2], 0, 4), z: 0} : {z: 1});
  for (const e of h.v || []) { if (!Array.isArray(e) || !(num(e[0]) > ag.sonEv)) continue; ag.sonEv = e[0]; if (e[1] === 's' && Object.hasOwn(SES, e[2])) ses(e[2]); if (e[1] === 'p') parca(num(e[2]), num(e[3]), RENK(e[4]), clamp(num(e[5]), 0, 24), clamp(num(e[6]), 0, 12)); if (e[1] === 'f' && FXT.includes(e[2])) { const o = e[5] || {}; fx0(e[2], num(e[3]), num(e[4]), {c: RENK(o.c), r: clamp(num(o.r) || 20, 1, 800), d: clamp(num(o.d) || 20, 1, 120), s: String(o.s ?? '').slice(0, 14)}); } }
}
// katılan cihaz: hesap yapmaz, gelen konumlara yumuşakça yaklaşır
function uzakAdim() {
  frame++; if (frame % 9 === 0) boil = (boil + 1) % 97; G.pt++;
  for (const e of G.fx) { e.t++; e.x += e.vx; e.y += e.vy; if (e.g) e.vy += e.g; } G.fx = G.fx.filter(e => e.t < e.d); G.shake *= .86; if (G.white > 0) G.white--;
  if (ag.bekle) return;
  for (const f of G.f) { if (f.tx !== undefined) { f.tx = clamp(f.tx + f.vx, 36, W - 36); f.ty = Math.min(GY, f.ty + f.vy); if (f.vy) f.vy += .72; f.x += (f.tx - f.x) * .4; f.y += (f.ty - f.y) * .45; if (GY - f.y < 1) f.y = GY; } f.lag += (f.hp - f.lag) * .06; if (f.flash > 0) f.flash--; izBirak(f); animate(f, agir(f), f.pose || 'idle', f.sp || .3); }
  for (const s of G.shots) { s.tx += s.vx; s.ty += s.vy; s.x += (s.tx - s.x) * .5; s.y += (s.ty - s.y) * .5; if (s.t === 'kilic' || s.t === 'supurge' || s.t === 'obj') s.a += .35 * (Math.sign(s.vx) || 0); }
}
// oyun kendi adresinde açıldıysa cihazlar arası oda yok: o bölümü gösterme
if (!window.claude) { $('iNet').closest('.kart').hidden = true; document.body.classList.add('tek'); }
