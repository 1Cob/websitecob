// En son yüklenir: kaydı alır ve oyunu açar.
function basla(d) { load(d?.S); sesIk(); slotlar(); demo(); goster('menu'); requestAnimationFrame(dongu); }
if (window.Timsah) {
  // timsah.pro: kayıt siteden gelir, reklam ya da uyarı açılınca oyun ve ses durur
  Timsah.durdugunda(() => { window.siteDurdu = true; mola(); AC?.suspend(); });
  Timsah.devamEttiginde(() => { window.siteDurdu = false; AC?.resume().catch(() => {}); });
  Timsah.basla().then(({kayit}) => { basla({S: kayit}); Timsah.hazir(); }).catch(e => Timsah.hata(e?.message ?? e));
} else {
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({S})); if (hot?.ready) hot.ready(basla); else basla(hot?.data);
}
