// Ekranlar, kayıt, ses, klavye ve dokunmatik.
const KEY = 'cin-ali-1';
let S = {pts: 0, lv: {}, eq: [], st: {can: 0, kas: 0, ene: 0}, open: 0, mute: 0, muz: 1};
const load = o => { if (o && typeof o.pts === 'number') S = {...S, ...o, st: {...S.st, ...o.st}}; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} window.Timsah?.kaydet(S); };
try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}

/* ---------- ses ---------- */
let AC = null, out, nb, step16 = 0, nextT = 0;
function sesAc() {
  if (window.siteDurdu) return;
  if (AC) { if (AC.state === 'suspended') AC.resume().catch(() => {}); return; }
  try { AC = new (window.AudioContext || webkitAudioContext)(); out = AC.createGain(); out.gain.value = S.mute ? 0 : .5; out.connect(AC.destination); nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { AC = null; }
}
function ton(f0, f1, d, v = .3, type = 'square', w = 0) { const t = AC.currentTime + w, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d); }
function gur(fr, d, v = .4, w = 0, type = 'lowpass') { const t = AC.currentTime + w, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nb; s.loop = true; f.type = type; f.frequency.setValueAtTime(fr, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, fr * .25), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + d); }
const SES = {tukuruk() { gur(2400, .1, .5, 0, 'bandpass'); ton(420, 130, .12, .2, 'sine', .04); ton(300, 520, .07, .12, 'sine', .15); }, kac() { gur(3200, .3, .4, 0, 'bandpass'); ton(700, 160, .28, .12, 'sine'); }, hiz() { [330, 440, 587, 880].forEach((f, i) => ton(f, f * 1.1, .1, .13, 'square', i * .05)); }, yum() { gur(1800, .09, .6); ton(190, 70, .09, .4, 'triangle'); }, agir() { gur(1200, .18, .8); ton(150, 40, .2, .6, 'triangle'); }, sal() { gur(2600, .07, .1, 0, 'bandpass'); }, gard() { ton(620, 380, .08, .16); gur(3000, .06, .2); }, zip() { ton(240, 520, .12, .12, 'triangle'); }, ayak() { gur(500, .05, .2); }, dus() { gur(400, .2, .7); }, fis() { gur(5200, .16, .28, 0, 'bandpass'); }, sarj() { ton(140, 620, .26, .09, 'sawtooth'); }, aduket() { ton(720, 180, .4, .2, 'sawtooth'); gur(1500, .4, .3); }, isin() { ton(1300, 200, .16, .14, 'sine'); ton(200, 1500, .18, .14, 'sine', .1); }, ruzgar() { gur(1400, 1.1, .5, 0, 'bandpass'); gur(700, 1.2, .4); }, zaman() { ton(900, 90, .8, .16, 'sine'); }, bum() { gur(900, .8, 1); ton(110, 28, .7, .7, 'triangle'); }, bum2() { gur(300, 2, .9, .1); }, siren() { for (let i = 0; i < 4; i++) ton(i % 2 ? 520 : 760, i % 2 ? 760 : 520, .24, .09, 'sawtooth', i * .25); }, ko() { ton(320, 40, .8, .35, 'sawtooth'); gur(700, .6, .8); }, gong() { ton(420, 400, .9, .25, 'triangle'); ton(633, 610, .7, .14, 'sine'); }, bos() { ton(160, 120, .1, .14); }, al() { [523, 659, 784, 1046].forEach((f, i) => ton(f, f, .13, .14, 'triangle', i * .07)); }};
const ses = n => { olay(['s', n]); if (AC && !S.mute && G && !G.demo || AC && !S.mute && n === 'al') SES[n]?.(); };
/* ---------- ekran geçişleri ---------- */
const ilerleme = () => S.pts > 0 || S.open > 0 || Object.keys(S.lv).length > 0 || Object.values(S.st).some(v => v > 0);
let ekran = 'menu', duruk = false, donus = 'menu';
const oynar = () => !ekran && !duruk;
function goster(id) {
  if (!id && document.body.classList.contains('touch')) tamEkran(); ekran = id; zemin(); secS = -1; secG = ''; for (const e of document.querySelectorAll('.scr')) e.hidden = e.id !== id;
  document.body.classList.toggle('idle', !G || !!G.demo); document.body.classList.toggle('anam', id === 'menu'); document.body.classList.toggle('iki', G?.vs === 'yerel'); if (id) $(id).scrollTop = 0; else document.activeElement?.blur();
  if (id === 'menu') $('mOyna').textContent = S.open ? (S.open >= FOES.length ? 'Tekrar dövüş' : 'Devam et') : 'Dövüşe başla'; if (id === 'menu') $('mSil').hidden = !ilerleme(); if (id === 'har') harita(); if (id === 'duk') dukkan(); if (id === 'sec') secCiz(); if (id === 'iki') ikiCiz(); temizle();
}
function demo() {
  const lv = {}; for (const p in POW) lv[p] = 2; const n = 1 + (rnd(FOES.length - 1) | 0), F = FOES[n], all = Object.keys(POW).filter(p => !POW[p].pasif && !POW[p].ozel);
  newGame({ad: 'Cin Ali', c: '#e0301e', hat: 'kirmizi', hp: 130, dm: .8, reg: .3, lv, eq: all, sk: .7, bot: 1}, {ad: F.ad, c: F.c, hat: F.hat, hp: 130, dm: .8, reg: .3, lv, eq: F.pw.length ? F.pw.filter(p => p !== 'cift') : all, sk: .7, bot: 1, ek: F.ek && {...F.ek, of: ''}}, {sc: demo.once ? F.sc : 'okul', demo: 1}); demo.once = 1; G.pt = 60;
}
function dovus(n) {
  sesAc(); const F = FOES[n], lv = {}; F.pw.forEach(p => lv[p] = F.sv || 1 + (n > 7));
  newGame({ad: 'Cin Ali', c: '#e0301e', hat: 'kirmizi', hp: 100 + S.st.can * 15, dm: 1 + S.st.kas * .1, reg: .1 * (1 + S.st.ene * .15), lv: S.lv, eq: [...S.eq]}, {...F, ad: F.kisa || F.ad, lv, eq: F.pw.filter(p => p !== 'cift'), dm: F.dm, reg: F.reg || .06 + F.sk * .05, bot: 1}, {sc: F.sc, foe: n, soz: F.soz});
  benim = 0; duruk = false; slotlar(); goster(''); hud(1);
}
const sira = () => Math.min(S.open, FOES.length - 1);
function finish(won) {
  const n = G.foe, ilk = n >= S.open, d = Math.round(G.pts), b = won ? Math.round((200 + 60 * n) * (ilk ? 1 : .5)) : 0, p = G.perfect * 75, k = G.best * 10, t = d + b + p + k; S.pts += t; if (won && ilk) S.open = n + 1; save();
  $('sBas').textContent = won ? (n === FOES.length - 1 && ilk ? 'Bütün Ali’leri yendin!' : (FOES[n].kisa || FOES[n].ad) + ' yenildi') : 'Bu sefer olmadı'; $('sYazi').textContent = won ? (n === FOES.length - 1 ? 'Aferin Ali, aferin. Diploman hazır, koridor tertemiz.' : n === 9 && ilk ? 'Aferin Ali. Ama bitmedi, ustalar geliyor.' : n === 19 && ilk ? 'Aferin Ali. Ama koridordan bir süpürge sesi geliyor.' : n === 15 && ilk ? 'Aferin Ali. Şimdi sıra okul yönetiminde.' : 'Aferin Ali, aferin.') : 'Kalk Ali, kalk. Güçlen, tekrar dene.';
  $('sDl').innerHTML = [['Vuruş puanı', d], won && [ilk ? 'Galibiyet' : 'Tekrar galibiyeti', b], k && ['En uzun kombo: ' + G.best, k], p && ['Hasarsız raund', p]].filter(Boolean).map(r => `<dt>${r[0]}</dt><dd>+${r[1]}</dd>`).join('') + `<dt class="top">Toplam puanın</dt><dd class="top">${S.pts}</dd>`;
  $('sNext').textContent = won && S.open < FOES.length ? 'Sıradaki rakip' : 'Tekrar dövüş'; $('sNext').hidden = false; $('sNext').onclick = () => dovus(won ? sira() : n); $('sDuk').textContent = 'Güç dükkânı'; $('sDuk').onclick = () => { demo(); goster('duk'); }; if (won && n === FOES.length - 1) sonYazi('say'); else goster('say');
}
const ic = p => `<svg class="ic" viewBox="0 0 24 24"><path d="${p.ic}"/></svg>`;
function puan() { document.querySelectorAll('.puan').forEach(e => e.textContent = S.pts + ' puan'); }
function harita() {
  puan(); $('foes').innerHTML = FOES.map((f, i) => (LIG[i] ? `<h3 class="lig">${LIG[i]}</h3>` : '') + `<button class="foe ${i === S.open ? 'sira' : ''}" data-n="${i}" ${i > S.open ? 'disabled' : ''}><canvas width="336" height="320"></canvas><b>${f.ad}</b><small>${i > S.open ? 'Önce bir öncekini yen' : f.ac}</small></button>`).join('');
  $('foes').querySelectorAll('canvas').forEach((c, i) => { const g = c.getContext('2d'), F = FOES[i], f = fighter(1, F); f.x = 0; f.y = GY; f.cur = cp(POSE[['idle', 'thW', 'bow', 'fly', 'guard', 'thW', 'raise', 'raise', 'charge', 'raise'][i] || F.ps]); g.setTransform(1.62, 0, 0, 1.62, 168, 290 - GY * 1.62); sceneArka(g, F.sc); drawF(g, f, 20); });
  $('hSon').hidden = S.open < FOES.length; $('hSon').onclick = () => sonYazi('har');
  if (S.open > 2) $('foes').querySelectorAll('.foe')[sira()].scrollIntoView({block: 'center'});
}
// final: önde yazı, arkada Cin Ali ve onu alkışlayan bütün rakipler
let sonDon = 'say', sonF = null;
function sonYazi(don) { sonDon = don; sonF = null; goster('son'); if (don === 'say') ses('al'); $('oDevam').textContent = don === 'say' ? 'Puanlarımı gör' : 'Rakiplere dön'; sonCiz(); }
function sonCiz() {
  if (ekran !== 'son') { sonF = null; return; } requestAnimationFrame(sonCiz);
  const c = $('oCiz'), q = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * q) || c.height !== Math.round(h * q)) { c.width = Math.round(w * q); c.height = Math.round(h * q); }
  const g = c.getContext('2d'), t = CALM ? 20 : performance.now() / 16.7, dik = w < h * 1.05, s = dik ? Math.min(w / 330, h * (h < 800 ? .37 : .43) / 228) : h / 320, X = dik ? w / 2 : w * .25, Y = dik ? h * (h < 800 ? .395 : .43) : h * .86, sc = scene('dag');
  sonF ??= {ali: Object.assign(fighter(0, {ad: '', c: '#e0301e', hat: 'kirmizi', hp: 1}), {st: 'win', cur: cp(POSE.win)}), o: [...FOES].reverse().map((F, i) => Object.assign(fighter(1, F), {st: 'win', cur: cp(POSE[i % 2 ? 'raise' : 'win'])})), k: Array.from({length: 46}, (_, i) => ({x: Math.random(), y: Math.random(), v: .0012 + Math.random() * .0016, c: ['#e0301e', '#1d4fa8', '#ffc91f', '#2c8a3e', '#fff'][i % 5], a: Math.random() * 6}))};
  g.setTransform(q * s, 0, 0, q * s, q * (X - 500 * s), q * (Y - GY * s)); g.drawImage(sc.far, BX, BY); g.drawImage(sc.near, 0, BH - 180, BW, 170, BX, BY + BH - 12, BW, 900);
  g.save(); g.translate(500, GY - 120); g.rotate(t * .002); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.fillStyle = '#ffe27a66'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, -900); g.lineTo(34, -900); g.fill(); } g.restore(); g.drawImage(sc.near, BX, BY);
  sonF.o.forEach((f, i) => { const y = i % 2 ? 1 : -1, n = i >> 1, ar = n % 2; g.save(); g.translate(500 + y * (94 + n * 27), GY - (ar ? 4 : 26)); g.scale(.56, .56); f.x = 0; f.y = 0; f.face = -y; f.hop = CALM ? 0 : Math.max(0, Math.sin(t * .11 + i * 1.7)) * 26; drawF(g, f, t); g.restore(); });
  const a = sonF.ali; a.x = 500; a.y = GY + 6; a.face = 1; a.hop = CALM ? 0 : Math.max(0, Math.sin(t * .07)) * 7; g.fillStyle = '#17171c40'; g.beginPath(); g.ellipse(500, GY + 9, 42, 7, 0, 0, TAU); g.fill(); drawF(g, a, t);
  g.setTransform(q, 0, 0, q, 0, 0); for (const k of sonF.k) { if (!CALM) { k.y += k.v; if (k.y > 1.05) k.y = -.05; } g.save(); g.translate((k.x + Math.sin(t * .02 + k.a) * .02) * w, k.y * h); g.rotate(t * .04 + k.a); g.fillStyle = k.c; g.strokeStyle = INK; g.lineWidth = 1.5; g.fillRect(-5, -8, 10, 16); g.strokeRect(-5, -8, 10, 16); g.restore(); }
}
$('oDevam').onclick = () => goster(sonDon);
const LIG = {0: 'Mahalle', 10: 'Ustalar', 16: 'Okul yönetimi', 20: 'Son patron'};
const bedel = id => { const l = S.lv[id] || 0; return Math.round(POW[id].fiyat * [1, .6, 1][l] / 10) * 10; };
const nokta = (l, n) => `<span class="lv" aria-label="Seviye ${l}/${n}">${Array.from({length: n}, (_, i) => `<u class="${i < l ? 'on' : ''}"></u>`).join('')}</span>`;
// tuş düzeni: S.eq[i] = i+1. tuştaki güç, boşsa null. secS: seçili tuş, secG: yer bekleyen güç
let secS = -1, secG = '';
const bosTus = () => { for (let i = 0; i < 6; i++) if (!S.eq[i]) return i; return -1; };
function koy(id, i) { const e = S.eq.indexOf(id), eski = S.eq[i] || null; if (e > -1) S.eq[e] = eski; S.eq[i] = id; for (let k = 0; k < 6; k++) S.eq[k] ??= null; secS = -1; secG = ''; }
function duzen() {
  $('dSlot').innerHTML = Array.from({length: 6}, (_, i) => { const p = S.eq[i]; return `<button class="ds ${i === secS ? 'on' : ''} ${secG ? 'bekle' : ''}" data-ds="${i}" aria-pressed="${i === secS}" aria-label="${i + 1}. tuş: ${p ? POW[p].ad : 'boş'}"><span class="kk" ${p ? `style="background:${POW[p].c}"` : ''}>${p ? ic(POW[p]) : ''}</span><b>${i + 1}</b></button>`; }).join('');
  const p = S.eq[secS]; $('dMsj').textContent = secG ? `${POW[secG].ad} hangi tuşa gelsin? Bir tuşa dokun.` : secS < 0 ? 'Yerini değiştirmek için bir tuşa dokun.' : p ? `${secS + 1}. tuşta ${POW[p].ad} var. Başka bir tuşa dokunursan yer değiştirirler; aşağıdan güç seçersen onun yerine geçer.` : `${secS + 1}. tuş boş. Aşağıdan bir güç seç.`;
  document.querySelector('.duz').classList.toggle('acik', !!secG || secS > -1); $('duk').style.setProperty('--bas', $('duk').querySelector('header').offsetHeight + 'px'); $('dCik').hidden = !secG && !p; $('dCik').textContent = secG ? 'Vazgeç' : 'Tuştan çıkar';
}
$('dSlot').onclick = e => { const b = e.target.closest('[data-ds]'); if (!b) return; const i = +b.dataset.ds; if (secG) koy(secG, i); else if (secS === i) secS = -1; else if (secS > -1 && (S.eq[secS] || S.eq[i])) { const a = S.eq[secS] || null; S.eq[secS] = S.eq[i] || null; S.eq[i] = a; secS = -1; } else secS = i; save(); dukkan(); $('dSlot').children[i].focus({preventScroll: true}); };
$('dCik').onclick = () => { if (secG) secG = ''; else { S.eq[secS] = null; secS = -1; } save(); dukkan(); };
function dukkan() {
  puan(); duzen(); $('dSira').textContent = S.open >= FOES.length ? 'Son rakiple dövüş' : 'Dövüş: ' + (FOES[sira()].kisa || FOES[sira()].ad);
  $('pows').innerHTML = Object.entries(POW).filter(([, p]) => !p.ozel).map(([id, p]) => { const l = S.lv[id] || 0, b = bedel(id), e = S.eq.indexOf(id); return `<div class="pw" style="--c:${p.c}"><div class="k">${ic(p)}</div><div><h3>${p.ad}${nokta(l, 3)}</h3><p>${p.ac}${p.pasif ? '' : ` ${p.en} enerji.`}</p></div><div class="alt">${l < 3 ? `<button data-al="${id}" ${S.pts < b ? 'disabled' : ''}>${l ? 'Güçlendir' : 'Al'}: ${b}</button>` : '<button disabled>En üst seviye</button>'}${l && !p.pasif ? `<button class="eq ${e > -1 ? 'on' : ''}" data-eq="${id}">${secG === id ? 'Tuş seç' : secS > -1 && e !== secS ? (secS + 1) + '. tuşa koy' : e > -1 ? 'Tuş ' + (e + 1) : 'Tuşa koy'}</button>` : ''}</div></div>`; }).join('');
  $('stats').innerHTML = Object.entries(STAT).map(([id, p]) => { const l = S.st[id], b = 150 * (l + 1); return `<div class="pw" style="--c:${p.c}"><div class="k">${ic(p)}</div><div><h3>${p.ad}${nokta(l, 5)}</h3><p>${p.ac}</p></div><div class="alt">${l < 5 ? `<button data-st="${id}" ${S.pts < b ? 'disabled' : ''}>Çalış: ${b}</button>` : '<button disabled>En üst seviye</button>'}</div></div>`; }).join('');
}
$('duk').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const {al, eq, st} = b.dataset; if (!al && !eq && !st) return; sesAc();
  if (al && S.pts >= bedel(al) && (S.lv[al] || 0) < 3) { S.pts -= bedel(al); S.lv[al] = (S.lv[al] || 0) + 1; if (!POW[al].pasif && !S.eq.includes(al)) { if (bosTus() > -1) koy(al, bosTus()); else { secG = al; secS = -1; } } ses('al'); }
  if (st && S.st[st] < 5 && S.pts >= 150 * (S.st[st] + 1)) { S.pts -= 150 * (S.st[st] + 1); S.st[st]++; ses('al'); }
  if (eq) { const i = S.eq.indexOf(eq); if (secS > -1 && i !== secS) koy(eq, secS); else if (i > -1) { secS = secS === i ? -1 : i; secG = ''; } else if (bosTus() > -1) koy(eq, bosTus()); else secG = secG === eq ? '' : eq; }
  save(); dukkan(); $('duk').querySelector(al ? `[data-al=${al}]` : eq ? `[data-eq=${eq}]` : `[data-st=${st}]`)?.focus({preventScroll: true});
});
$('foes').addEventListener('click', e => { const b = e.target.closest('.foe'); if (b && !b.disabled) dovus(+b.dataset.n); });

/* ---------- gösterge ---------- */
const E = [0, 1].map(i => { const s = $('s' + i); return {s, hp: s.querySelector('.hp'), lag: s.querySelector('.lag'), en: s.querySelector('.en i'), w: s.querySelectorAll('.win u')}; }); let grup = [];
const TUS = [['1', '2', '3', '4', '5', '6'], ['U', 'I', 'O', 'P', 'Ğ', 'Ü']];
function slotlar() {
  grup = (G?.vs === 'yerel' ? [0, 1] : [benim]).map((n, g) => { const el = $(g ? 'slots2' : 'slots'), eq = G?.f[n].eq || []; el.innerHTML = Array.from({length: 6}, (_, i) => { const p = eq[i]; return p ? `<button class="slot" data-i="${i}" data-n="${n}" tabindex="-1" aria-label="${POW[p].ad}" style="color:${POW[p].c}"><s>${TUS[g][i]}</s>${ic(POW[p])}<span class="cd"></span></button>` : `<div class="slot bos"></div>`; }).join(''); return {n, eq, el: [...el.children]}; });
}
function hud(full) {
  if (!G || G.demo) return; if (full) $('hud').classList.toggle('koyu', /gece|volkan/.test(G.sc)); G.f.forEach((f, i) => { const e = E[i]; e.hp.style.transform = `scaleX(${f.hp / f.max})`; e.lag.style.transform = `scaleX(${f.lag / f.max})`; e.en.style.transform = `scaleX(${f.en / 100})`; e.s.classList.toggle('low', f.hp < f.max * .3); e.w.forEach((u, n) => u.classList.toggle('on', f.wins > n)); if (full) e.s.querySelector('b span').textContent = f.ad; });
  $('time').textContent = Math.ceil(G.time / 60); for (const q of grup) { const f = G.f[q.n]; q.eq.forEach((p, i) => { const e = q.el[i]; if (!e || !p) return; e.classList.toggle('az', f.en < POW[p].en); const c = clamp((f.cds[p] || 0) / POW[p].cd, 0, 1), x = e.lastChild; x.style.transform = `scaleY(${c})`; x.style.setProperty('--cd', c); }); }
}

/* ---------- tuşlar ---------- */
const DIRK = {ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', Space: 'u', ArrowDown: 'd', KeyS: 'd', KeyL: 'g', KeyC: 'g'}, held = {};
const DIR1 = {KeyA: 'l', KeyD: 'r', KeyW: 'u', Space: 'u', KeyS: 'd', KeyH: 'g'};           // iki kişide 1. oyuncu
const DIR2 = {ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', Semicolon: 'g'};     // iki kişide 2. oyuncu
let gardBas = 0;
const me = (n = benim) => G && !G.demo && !ekran && !duruk ? G.f[n] : null;
const bas = (b, n = benim) => { const f = me(n); if (!f) return; if (ag.rol === 'g') ag.say[b]++; else f.buf[b] = 9; };
const guc = (i, n = benim) => { const f = me(n), p = f?.eq[i]; if (!p) return; if (ag.rol === 'g') { ag.say.w++; ag.gid = p; } else { f.wId = p; f.buf.w = 9; } };
function yon() {
  if (!G || G.demo) return; const iki = G.vs === 'yerel';
  for (const n of iki ? [0, 1] : [benim]) for (const d of 'lrudg') { const f = G.f[n], T = iki ? (n ? DIR2 : DIR1) : DIRK, v = +(Object.keys(held).some(c => held[c] && T[c] === d) || (!iki && !!(d === 'g' ? gardBas : pd[d]))); if (d === 'u' && v && !f.in.u) bas('j', n); f.in[d] = v; }
}
let pd = {}; function temizle() { for (const c in held) held[c] = 0; pd = {}; gardBas = 0; ok_(); yon(); }
const ok_ = () => { document.querySelectorAll('#jt path').forEach(a => a.classList.toggle('on', !!pd[a.dataset.d])); if (!pd.l && !pd.r && !pd.u && !pd.d) $('jk').style.transform = ''; };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { if (ekran === 'dur') devam(); else if (ekran === 'yar') $('yTamam').click(); else if (ekran === 'sil') goster('menu'); else if (ekran === 'son') goster(sonDon); else mola(); return; } if (!me()) return; const c = e.code;
  if (G.vs === 'yerel' ? DIR1[c] || DIR2[c] : DIRK[c]) { e.preventDefault(); if (!e.repeat) { held[c] = 1; yon(); } return; } if (e.repeat) return;
  if (G.vs === 'yerel') {
    const a = {KeyF: 'p', KeyG: 'k'}[c], b = {KeyK: 'p', KeyL: 'k'}[c], m = /^Digit([1-6])$/.exec(c), q = /^Numpad([1-6])$/.exec(c), i = q ? q[1] - 1 : ['KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight'].indexOf(c);
    if (a) bas(a, 0); else if (b) bas(b, 1); else if (m) guc(m[1] - 1, 0); else if (i > -1) guc(i, 1); else return; e.preventDefault(); return;
  }
  if (c === 'KeyJ' || c === 'KeyZ') bas('p'); else if (c === 'KeyK' || c === 'KeyX') bas('k'); else { const m = /^(?:Digit|Numpad)([1-6])$/.exec(c), i = m ? m[1] - 1 : ['KeyU', 'KeyI', 'KeyO'].indexOf(c); if (i > -1) guc(i); else return; } e.preventDefault();
});
addEventListener('keyup', e => { if (e.code in held) { held[e.code] = 0; yon(); } });
// joystick: sol tarafta nereye basılırsa merkez oraya gelir
const joy = $('joy'), jt = $('jt'); let joyId = null, joyM = null;
function joyOyna(e) {
  const [x, y] = [e.clientX, e.clientY], R = jt.offsetWidth / 2; let dx = (x - joyM[0]) / R, dy = (y - joyM[1]) / R; const m = Math.hypot(dx, dy);
  pd = {l: dx < -.3, r: dx > .3, u: dy < -.5, d: dy > .5}; if (m > .75) { dx *= .75 / m; dy *= .75 / m; } ok_(); $('jk').style.transform = `translate(${dx * R}px,${dy * R}px)`; yon();
}
joy.addEventListener('pointerdown', e => {
  e.preventDefault(); if (joyId !== null) return; joyId = e.pointerId; try { joy.setPointerCapture(joyId); } catch (x) {}
  const [x, y] = [e.clientX, e.clientY], R = jt.offsetWidth / 2, H = $('app').offsetHeight; joyM = [Math.max(x, R + 4), clamp(y, H - joy.offsetHeight + R, H - R - 4)]; jt.style.left = joyM[0] - R + 'px'; jt.style.bottom = H - joyM[1] - R + 'px'; joyOyna(e);
});
joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyOyna(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) joy.addEventListener(n, e => { if (e.pointerId === joyId) { joyId = null; pd = {}; jt.style.left = jt.style.bottom = ''; ok_(); yon(); } });
// ekran yerleşimi: dik, yan ve tablet için kendiliğinden seçilir; dövüş ortasında çevrilse de sürer
const guvenli = () => { const c = getComputedStyle($('olcu')); return [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map(v => parseFloat(v) || 0); };   // [üst, sağ, alt, sol]
function yerlesim() {
  const b = document.body, {clientWidth: w, clientHeight: h} = document.documentElement, k = guvenli(), tl = k[3], tr = k[1], dik = b.classList.contains('touch') && h > w, ust = w > h && k[0] >= 40;
  if (w > h) { if (window.orientation === 90) k[1] *= .45; if (window.orientation === -90) k[3] *= .45; }   // çentik olmayan tarafta boşluk daha az
  const u = dik ? clamp(w / 412, .74, 1.45) : clamp((h - (ust ? k[0] * .5 : 0)) / 370, .74, 1.3); b.style.setProperty('--u', u + 'px');
  if (b.classList.contains('dikey') !== dik && G) G.cam = null;
  b.classList.toggle('dikey', dik); b.classList.toggle('kisa', h < 500 && w > 560); b.classList.toggle('ustbar', ust); window.dikZemin = dik ? 1 - (u * 262 + k[2] * .6) / h : 0;
  const d = document.documentElement.style; ['--st', '--sr', '--sb', '--sl'].forEach((n, i) => d.setProperty(n, k[i] + 'px')); d.setProperty('--slt', tl + 'px'); d.setProperty('--srt', tr + 'px');
}
// sayfanın dışında kalan kenarlar da sahnenin gök rengini alsın
function zemin() { const c = ['duk', 'har', 'sec'].includes(ekran) || !G ? '#1d4fa8' : ekran === 'son' ? GOK.dag : GOK[G.sc] || '#cfe6f5'; document.body.style.background = c; document.querySelector('meta[name=theme-color]').content = c; }
// iPhone, iki elle oynarken bunu yakınlaştırma sanıyor ve maximum-scale'i dinlemiyor: hareketi burada kes
for (const n of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(n, e => e.preventDefault(), {passive: false});
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, {passive: false});
document.addEventListener('dblclick', e => e.preventDefault());
// yine de büyümüş kaldıysa (telefon çevrilince olabiliyor) sayfayı eski boyuna döndür
let duzT = 0; const gorunum = document.querySelector('meta[name=viewport]'), gorunumYazi = gorunum.content;
function duzelt() { clearTimeout(duzT); duzT = setTimeout(() => { if (!window.visualViewport || visualViewport.scale < 1.02) return; gorunum.content = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'; scrollTo(0, 0); setTimeout(() => { gorunum.content = gorunumYazi; yerlesim(); }, 80); }, 250); }
window.visualViewport?.addEventListener('resize', duzelt);
addEventListener('orientationchange', () => { duzelt(); setTimeout(yerlesim, 120); setTimeout(yerlesim, 500); });
addEventListener('resize', yerlesim);
const tamVar = () => document.fullscreenEnabled && document.documentElement.requestFullscreen;
function tamEkran() { if (!tamVar() || document.fullscreenElement) return; document.documentElement.requestFullscreen({navigationUI: 'hide'}).catch(() => {}); }
$('bTam').hidden = !tamVar(); $('bTam').onclick = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else tamEkran(); $('bTam').blur(); };
$('bY').addEventListener('pointerdown', e => { e.preventDefault(); bas('p'); }); $('bT').addEventListener('pointerdown', e => { e.preventDefault(); bas('k'); });
const gb = $('bG'); gb.addEventListener('pointerdown', e => { e.preventDefault(); try { gb.setPointerCapture(e.pointerId); } catch (x) {} gardBas = 1; yon(); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) gb.addEventListener(n, () => { gardBas = 0; yon(); });
$('pad').addEventListener('pointerdown', e => { const b = e.target.closest('[data-i]'); if (b) { e.preventDefault(); guc(+b.dataset.i, +b.dataset.n); } });
document.addEventListener('contextmenu', e => { if (!ekran) e.preventDefault(); });
const dokun = () => { document.body.classList.add('touch'); yerlesim(); }; if (matchMedia('(pointer:coarse)').matches) dokun(); addEventListener('touchstart', dokun, {once: true, passive: true}); yerlesim();

/* ---------- düğmeler ---------- */
for (const n of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(n, sesAc, {capture: true, passive: true});   // tarayıcı sesi ilk dokunuştan sonra açar
function mola() { if (!me() || G.ph === 'over') return; duruk = G.vs !== 'net'; goster('dur'); $('pNet').hidden = duruk; $('pBas').hidden = !duruk; } function devam() { duruk = false; goster(''); }
function sesIk() { $('bMuz').innerHTML = `<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0a2.500 2.500 0 1 1 5 0M19 16a2.500 2.500 0 1 1-5 0a2.500 2.500 0 1 1 5 0${S.muz ? '' : 'M3 3l18 18'}"/></svg>`; $('bSes').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z${S.mute ? 'M17 9l5 6M22 9l-5 6' : 'M17 9a4 4 0 0 1 0 6M19.500 6a8 8 0 0 1 0 12'}"/></svg>`; }
$('bDur').onclick = mola; $('pDevam').onclick = devam; $('pCik').onclick = () => { duruk = false; const v = G.vs; agBirak(); demo(); goster(v ? 'iki' : 'har'); };
$('bSes').onclick = () => { S.mute = +!S.mute; if (out) out.gain.value = S.mute ? 0 : .5; sesIk(); save(); $('bSes').blur(); };
$('bMuz').onclick = () => { S.muz = +!S.muz; sesIk(); save(); $('bMuz').blur(); };
$('mOyna').onclick = () => { if (!S.open && !S.pts && !S.gordu) { S.gordu = 1; save(); donus = 'ilk'; goster('yar'); } else dovus(sira()); };
$('pBas').onclick = () => { duruk = false; G.vs ? vsBasla() : dovus(G.foe); };
$('mSil').onclick = () => { $('silMsj').textContent = `${S.pts} puanın, ${Object.keys(S.lv).length} gücün, antrenmanların ve açtığın rakipler silinir. Bu geri alınamaz.`; goster('sil'); $('silHayir').focus(); };
$('silHayir').onclick = () => goster('menu');
$('silEvet').onclick = () => { S = {...S, pts: 0, lv: {}, eq: [], st: {can: 0, kas: 0, ene: 0}, open: 0}; save(); demo(); goster('menu'); };
$('mHar').onclick = () => goster('har'); $('mDuk').onclick = () => goster('duk'); $('mYar').onclick = () => { donus = 'menu'; goster('yar'); }; $('pYar').onclick = () => { donus = 'dur'; goster('yar'); };
$('yTamam').onclick = () => donus === 'ilk' ? dovus(0) : goster(donus); $('dSira').onclick = () => dovus(sira());
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { if (!G.demo) demo(); goster(b.dataset.go); });
addEventListener('blur', () => { temizle(); if (G?.vs !== 'net') mola(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && G?.vs !== 'net') mola(); });

/* ---------- başlat ---------- */
let son = 0, bir = 0; const DT = 1000 / 60;
function dongu(t) { requestAnimationFrame(dongu); const d = Math.min(100, t - son); son = t; agTik(t); if (duruk || (ekran && ekran !== 'menu' && !(G?.vs === 'net' && (ekran === 'dur' || ekran === 'yar')))) return; bir += d; let n = 0; while (bir >= DT && n++ < 5) { ag.rol === 'g' && G.vs ? uzakAdim() : step(); bir -= DT; if (ekran && ekran !== 'menu') break; } if (n > 4) bir = 0; render(); hud(); }
