// 8-bit atari tarzı müzikler: menü ve her dövüş yeri için ayrı, sabit tempolu özgün parça.
// davul: 16 adım, k kick, s trampet, h zil. bas: hangi adımda kalın(1) ya da ince(2) ses.
// notalar kök sese göre yarım ses. '.' sus, '-' uzat.
const n16 = s => s.trim().split(/\s+/);
const SARKI = {
  sokak: {kok: 329.63, bpm: 150, olcu: [
    // [kök, minör mü, ezgi]
    [0, 1, '0 . 0 3 . 0 5 . 6 5 3 0 . -2 0 .'], [0, 1, '0 . 0 3 . 0 7 . 10 7 5 3 5 - 3 .'],
    [-4, 0, '8 . 8 7 . 5 7 . 8 - 10 - 12 - 10 8'], [-2, 0, '10 . 10 7 . 5 7 . 10 - 12 - 14 - 12 10'],
    [0, 1, '12 . 12 10 . 7 10 . 6 5 3 0 . -2 0 .'], [0, 1, '0 . 3 5 . 7 10 . 12 10 7 5 7 - - .'],
    [-4, 0, '8 - 7 8 - 10 12 - 15 - 12 - 10 - 8 -'], [-5, 0, '11 . 11 14 . 11 7 . 11 14 17 14 11 - 14 -'],
    [5, 1, '12 - - - 15 - - - 17 - 15 - 12 - 10 -'], [0, 1, '7 - - - 10 - - - 12 - - - - . 10 11'],
    [-4, 0, '12 - - 10 12 - 15 - 19 - - - 17 - 15 -'], [-5, 0, '14 - - - 11 - - - 14 - 15 - 17 - 18 -'],
    [5, 1, '17 - 15 12 . 12 15 17 . 17 15 12 10 - 12 -'], [0, 1, '19 - 17 15 . 12 15 . 12 10 7 5 3 - 5 -'],
    [-4, 0, '8 10 12 15 8 10 12 15 10 12 14 17 10 12 14 17'], [-5, 0, '11 14 17 23 . 23 . 23 23 - 21 - 19 - 17 -']]},
  final: {kok: 293.66, bpm: 164, olcu: [
    [0, 1, '0 0 . 0 1 . 0 . 0 0 . 0 5 . 3 1'], [0, 1, '0 0 . 0 1 . 0 . 7 . 8 . 7 5 3 1'],
    [1, 0, '1 1 . 1 5 . 1 . 8 . 10 . 8 5 3 1'], [-2, 1, '10 - 8 7 . 5 3 . 5 . 3 . 1 - 0 -'],
    [0, 1, '12 12 . 12 13 . 12 . 12 12 . 10 8 . 7 5'], [-4, 0, '8 - 12 - 15 - 12 - 8 7 8 10 12 - - .'],
    [1, 0, '13 - - 12 13 - 17 - 20 - 17 - 13 - 12 -'], [-5, 0, '11 11 . 11 14 . 11 . 7 11 14 17 19 - 23 -'],
    [5, 1, '17 - - - 12 - 13 - 12 - 8 - 5 - 8 -'], [0, 1, '7 - - - 12 - 13 - 12 - 7 - 3 - 7 -'],
    [-4, 0, '8 12 15 12 8 12 15 20 19 - 15 - 12 - 8 -'], [-5, 0, '7 11 14 11 7 11 14 19 17 - 14 - 13 - 11 -']]},
  mahalle: {kok: 293.66, bpm: 138, davul: 'k.hks.h.k.hks.hh', bas: '1..1..2.1..1..2.', olcu: [
    [0, 0, '0 . 1 4 . 5 4 1 0 . 4 . 5 4 1 0'], [0, 0, '0 . 1 4 . 5 7 . 8 7 5 4 5 - 4 .'],
    [1, 0, '8 . 8 7 . 5 8 . 10 - 8 - 5 - 8 -'], [0, 0, '7 8 7 5 4 5 4 1 0 - - . 0 1 4 5'],
    [5, 1, '12 - 8 - 5 . 8 12 . 13 12 8 10 8 7 5'], [0, 0, '7 . 7 8 . 7 4 . 12 - 10 8 7 - 4 -'],
    [-2, 1, '10 . 10 13 . 10 5 . 10 12 13 12 10 8 7 5'], [0, 0, '4 5 7 8 7 5 4 1 0 - 0 . 0 - - .']]},
  dag: {kok: 261.63, bpm: 132, davul: 'k.hhs.h.k.k.s.ss', bas: '1.111.111.111.22', olcu: [
    [0, 1, '0 - - 0 3 - 7 - 12 - - - 10 - 8 -'], [-4, 0, '8 - - 8 7 - 5 - 3 - - - - - 0 3'],
    [3, 0, '7 - - 7 10 - 15 - 14 - 12 - 10 - 7 -'], [-2, 0, '10 - - - 14 - 10 - 5 - - - 2 - 5 -'],
    [0, 1, '12 . 12 12 15 - 12 - 19 - - - 17 - 15 -'], [-4, 0, '15 - 12 - 8 - 12 - 15 - - - 17 - 15 -'],
    [5, 1, '17 - - 15 12 - 8 - 12 - 15 - 17 - 20 -'], [-5, 0, '19 - - - 14 - 11 - 7 - 11 - 14 - 17 -']]},
  sahil: {kok: 293.66, bpm: 156, davul: 'k.h.s.hkk.h.s.h.', bas: '1.1.2.1.1.1.2.2.', olcu: [
    [0, 0, '12 . 12 . 7 . 9 . 12 . 14 16 . 14 12 .'], [5, 0, '9 . 9 . 12 . 14 . 17 - 16 - 14 - 12 -'],
    [0, 0, '7 . 7 9 . 7 4 . 7 9 12 9 7 . 4 .'], [7, 0, '2 . 7 . 11 . 14 . 11 - - - 7 9 11 -'],
    [-3, 1, '16 . 16 14 . 12 9 . 12 14 16 . 12 - 9 -'], [5, 0, '17 . 17 16 . 14 12 . 9 12 14 12 9 - - .'],
    [2, 1, '14 - 17 - 21 - 17 - 14 - 12 - 9 - 5 -'], [7, 0, '11 . 11 . 14 . 11 . 19 19 . 19 19 - - .']]},
  gece: {kok: 220, bpm: 126, davul: 'k..h..k.s..h..h.', bas: '1.....1.1...2...', olcu: [
    [0, 1, '0 . . 3 . . 2 . 0 . . 7 . . 8 .'], [0, 1, '7 . . 8 . . 7 . 3 - 2 - 0 - - .'],
    [-4, 0, '8 . . 12 . . 11 . 8 . . 3 . . 2 .'], [-5, 0, '7 . . 11 . . 14 . 13 - 14 - 11 - - .'],
    [5, 1, '12 - - - 17 - - - 20 - 19 - 17 - 15 -'], [0, 1, '15 - - - 12 - - - 19 - 15 - 14 - 12 -'],
    [1, 0, '13 - - - 17 - - - 20 - 17 - 13 - 12 -'], [-5, 0, '11 - 14 - 17 - 14 - 19 - - - . . 7 8']]},
  patron: {kok: 246.94, bpm: 144, davul: 'k.hks.h.k.kks.ss', bas: '1.1.1.121.1.1.22', olcu: [
    [0, 1, '0 - 0 0 3 - 0 - 6 - 5 - 3 - 0 -'], [0, 1, '0 - 0 0 3 - 0 - 7 - 6 - 5 - 3 -'],
    [-4, 0, '8 - 8 8 12 - 8 - 7 - 5 - 3 - 0 -'], [-5, 0, '11 - 11 11 14 - 11 - 7 - - - . . . .'],
    [0, 1, '12 . 15 . 12 . 15 . 12 . 15 . 12 - - -'], [1, 0, '13 . 17 . 13 . 17 . 13 . 17 . 13 - - -'],
    [5, 1, '12 - 8 - 5 - 8 - 12 - 15 - 17 - 15 -'], [-5, 0, '14 - 11 - 7 - 11 - 14 - 17 - 19 - 23 -'],
    [0, 1, '24 - 22 - 19 - 15 - 19 - 15 - 12 - 7 -'], [-4, 0, '20 - 19 - 15 - 12 - 15 - 12 - 8 - 3 -'],
    [5, 1, '17 17 . 17 20 - 17 - 15 15 . 15 17 - 15 -'], [-5, 0, '14 14 . 14 17 - 14 - 11 - 7 - 11 - 14 -']]},
  menu: {kok: 261.63, bpm: 92, yumusak: 1, davul: '....h.......h...', bas: '1.......1.....2.', olcu: [
    [0, 0, '7 - - - 4 - 7 - 12 - - - - - 11 -'], [-3, 1, '9 - - - 4 - 9 - 12 - - - - - . .'],
    [5, 0, '9 - - - 12 - 14 - 16 - 14 - 12 - 9 -'], [7, 0, '11 - - - 7 - - - 14 - - - - - . .'],
    [0, 0, '16 - - 14 12 - 7 - 12 - - - 14 - 16 -'], [4, 1, '11 - - - 14 - 11 - 7 - - - - - 4 7'],
    [5, 0, '9 - 12 - 17 - 16 - 14 - 12 - 9 - - -'], [7, 0, '11 - - - 14 - - - 12 - 11 - 7 - - -']]}
};
SARKI.sokak.davul = 'k.h.s.k.k.h.s.h.'; SARKI.final.davul = 'k.h.s.k.k.hks.h.'; SARKI.sokak.bas = SARKI.final.bas = '1.1.2.1.1.2.1.2.';
const YERSARKI = {okul: 'sokak', mahalle: 'mahalle', dag: 'dag', sahil: 'sahil', gece: 'gece', volkan: 'final', kampus: 'dag', makam: 'patron', koridor: 'final'};
const EZGI = {}; for (const k in SARKI) EZGI[k] = SARKI[k].olcu.flatMap(o => n16(o[2]));
let mz = 0, mzT = 0, mzS = '', mzG = null, kare = null;
function nota(f, d, v, w, tip) {      // tip: 'darbe' ince kare dalga, yoksa düz dalga adı
  const o = AC.createOscillator(), g = AC.createGain(); if (tip === 'darbe') o.setPeriodicWave(kare); else o.type = tip;
  o.frequency.setValueAtTime(f, w); if (d > .22) for (let i = 1; i < 6; i++) o.frequency.setValueAtTime(f * (i % 2 ? 1.007 : .994), w + .12 + i * .05);
  g.gain.setValueAtTime(v, w); g.gain.setValueAtTime(v * .75, w + d * .6); g.gain.linearRampToValueAtTime(.0001, w + d); o.connect(g).connect(mzG); o.start(w); o.stop(w + d + .01);
}
function vur(tip, w) {
  if (tip === 'kick') { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(170, w); o.frequency.exponentialRampToValueAtTime(42, w + .11); g.gain.setValueAtTime(.5, w); g.gain.linearRampToValueAtTime(.0001, w + .13); o.connect(g).connect(mzG); o.start(w); o.stop(w + .14); return; }
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), d = tip === 'trampet' ? .11 : .03; s.buffer = nb; s.loop = true; f.type = 'highpass'; f.frequency.value = tip === 'trampet' ? 1400 : 7500; g.gain.setValueAtTime(tip === 'trampet' ? .22 : .07, w); g.gain.linearRampToValueAtTime(.0001, w + d); s.connect(f).connect(g).connect(mzG); s.start(w, rnd(.5)); s.stop(w + d + .01);
}
function muzAdim(ad, i, w, dt, tur = 0) {
  const P = SARKI[ad], e = EZGI[ad], y = P.yumusak, hz = n => P.kok * 2 ** (n / 12), [k, min] = P.olcu[i >> 4], q = i & 15, akor = [0, min ? 3 : 4, 7, 12], b = P.bas[q], v = P.davul[q];
  if (e[i] !== '.' && e[i] !== '-') { let n = 1; while (e[i + n] === '-') n++; const d = dt * n * .92; nota(hz(+e[i]), d, y ? .2 : .15, w, y ? 'triangle' : 'darbe'); if (tur % 2) nota(hz(+e[i] - 12), d, y ? .035 : .05, w, 'square'); }   // ikinci turda alt ses eklenir
  if (!y || q % 2 === 0) nota(hz(k + akor[(y ? q / 2 : q) % 4]), dt * (y ? 1.7 : .55), y ? .022 : .04, w, 'square');
  if (b !== '.') nota(hz(k - (b === '2' ? 12 : 24)), dt * (y ? 5 : 1.6), y ? .2 : .3, w, 'triangle');
  if (v === 'k') vur('kick', w); if (v === 's' || (!y && (i >> 4) % 4 === 3 && q > 13)) vur('trampet', w); if (v !== '.' && (!y || q === 4)) vur('zil', w);
}
// şu an hangi parça çalmalı: menülerde yumuşak parça, dövüşte yerin parçası, molada sessizlik
function hangiSarki() {
  if (duruk || !G) return ''; const net = G.vs === 'net' && ag.faz === 'oyun';
  return G.demo || G.ph === 'over' || (ekran && !net) ? 'menu' : FOES[G.foe]?.sarki ? FOES[G.foe].sarki : G.foe === 8 ? 'final' : YERSARKI[G.sc.replace('-gece', '')] || 'sokak';
}
function muzikKur() { mzG = AC.createGain(); mzG.gain.value = .85; mzG.connect(out); const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) { re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * .5); im[i] = 2 / (i * Math.PI) * (1 - Math.cos(i * Math.PI * .5)); } kare = AC.createPeriodicWave(re, im); }
let mzTur = 0;
setInterval(() => {
  const ad = AC && AC.state === 'running' && !S.mute && S.muz && !document.hidden ? hangiSarki() : ''; if (!ad) { mzT = 0; return; }
  if (!mzG) muzikKur(); if (ad !== mzS) { mzS = ad; mz = mzTur = 0; mzT = 0; } if (mzT < AC.currentTime) mzT = AC.currentTime + .06;
  const dt = 15 / SARKI[ad].bpm; while (mzT < AC.currentTime + .28) { muzAdim(ad, mz, mzT, dt, mzTur); if (++mz >= EZGI[ad].length) { mz = 0; mzTur++; } mzT += dt; }
}, 80);
