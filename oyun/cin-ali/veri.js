// sahnelerin üst gök rengi: ekranın oyun dışında kalan kenarları da buna boyanır
const GOK = {okul: '#c3e4f8', mahalle: '#ffecce', dag: '#d3ecfa', sahil: '#ceeafb', gece: '#22306f', volkan: '#5f3e49', kampus: '#c3e4f8', 'kampus-gece': '#22306f', makam: '#eadfc6', koridor: '#e6efdc', 'koridor-gece': '#1f2c55', 'okul-gece': '#22306f', 'mahalle-gece': '#22306f', 'dag-gece': '#22306f', 'sahil-gece': '#22306f'};
// Oyun verileri: güçler, rakipler, duruşlar, vuruşlar. Dengeyi değiştirmek için burası yeterli.
const GY = 440, W = 1000;               // zemin yüksekliği, alan genişliği
const $ = i => document.getElementById(i);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// en: enerji, cd: bekleme (kare), fire: çıkış anı, dur: toplam süre, w/r: hazırlık ve atış duruşu
const POW = {
  cift:    {ad:'Ekstra zıplama', ac:'Havadayken bir kez daha zıpla. Her seviye bir zıplama daha ekler.', fiyat:200, c:'#2f9e8f', pasif:1, ic:'M12 21V11M7 15l5-5 5 5M7 8l5-5 5 5'},
  bicak:   {ad:'Bıçak fırlatma', ac:'Arka arkaya hızlı bıçaklar. Ucuz ve seri.', fiyat:200, c:'#5b6470', en:15, cd:50, fire:10, dur:24, w:'thW', r:'thR', air:1, ic:'M4 20l5-5M8 12l4 4L21 5l-1-2-3 1z'},
  ok:      {ad:'Ok atma', ac:'Yayı gerer, uzaktan sert vurur.', fiyat:300, c:'#8a5a2b', en:20, cd:80, fire:22, dur:36, w:'bow', r:'bowR', ic:'M6 3c9 2 13 9 12 18M6 3l12 18M3 18L18 6M13 6h5v5'},
  kac:     {ad:'Geri kaçış', ac:'Alanın öbür ucuna fırla. Kaçarken vuruş işlemez.', fiyat:350, c:'#2c8a3e', en:18, cd:170, fire:3, dur:12, w:'crouch', r:'kacis', air:1, ic:'M21 5v14M16 12H3M8 7l-5 5 5 5M16 8v8'},
  aduket:  {ad:'Aduket', ac:'İki elinle enerji topu at, rakibi geri savur.', fiyat:400, c:'#1d63c4', en:25, cd:70, fire:16, dur:38, w:'haW', r:'haR', ic:'M15 7a5 5 0 1 1 0 10a5 5 0 1 1 0-10M2 9h5M1 12h6M2 15h5'},
  kilic:   {ad:'Kılıç fırlatma', ac:'Dönerek gider, geri gelirken bir daha keser.', fiyat:500, c:'#7a3fa0', en:28, cd:130, fire:12, dur:28, w:'thW', r:'thR', ic:'M20 3l-11 11M20 3v4L11 16M6 12l6 6M4 20l4-4'},
  isin:    {ad:'Işınlanma', ac:'Bir anda rakibin arkasında belir.', fiyat:550, c:'#0f8fb3', en:18, cd:90, fire:6, dur:14, w:'crouch', r:'idle', air:1, ic:'M13 2L6 13h5l-1 9 8-12h-6z'},
  gorunmez:{ad:'Görünmezlik', ac:'Silik görünürsün, rakip seni bulamaz. Vuruşların daha sert.', fiyat:600, c:'#6d7690', en:30, cd:480, fire:8, dur:16, w:'raise', r:'idle', air:1, ic:'M2 12c5-8 15-8 20 0c-5 8-15 8-20 0M4 20L20 4'},
  hiz:     {ad:'Hızlanma', ac:'Birkaç saniye çok hızlı koşar, vurur ve zıplarsın.', fiyat:650, c:'#e06a00', en:32, cd:520, fire:8, dur:16, w:'charge', r:'idle', air:1, ic:'M3 6l7 6-7 6M11 6l7 6-7 6M21 6v12'},
  hortum:  {ad:'Hortum', ac:'Rakibi içine çeken, havaya kaldırıp çeviren fırtına.', fiyat:700, c:'#3a7f8c', en:38, cd:260, fire:20, dur:40, w:'raise', r:'haR', ic:'M3 4h18M5 8h14M7 12h11M10 16h6M12 20h2'},
  kinetik: {ad:'Kinetik güç', ac:'Etraftaki eşyaları havaya kaldırıp rakibe fırlat.', fiyat:800, c:'#c2408a', en:35, cd:240, fire:14, dur:58, w:'raise', r:'haR', ic:'M4 14h7v7H4zM14 9l5-3 3 5-5 3zM8 10V4M5 6l3-3 3 3'},
  zaman:   {ad:'Zamanı yavaşlat', ac:'Rakip ve attıkları ağır çekime girer, sen normal hızdasın.', fiyat:900, c:'#d07a00', en:45, cd:560, fire:14, dur:26, w:'raise', r:'idle', ic:'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 7v5l4 2'},
  patlama: {ad:'Özel patlama', ac:'Gücünü topla, etrafındaki her şeyi savur.', fiyat:1000, c:'#e0301e', en:50, cd:300, fire:26, dur:54, w:'charge', r:'burst', ic:'M12 2l2.500 6 6-2.500-3 5.500 5 3-6 1 .5 6-5-4-5 4 .5-6-6-1 5-3-3-5.500 6 2.500z'},
  nukleer: {ad:'Nükleer atış', ac:'Gökten füze çağır. İşaretli yerden kaçamayan yanar.', fiyat:2000, c:'#3c3c44', en:90, cd:900, fire:24, dur:44, w:'raise', r:'raise', ic:'M12 10a2 2 0 1 1 0 4a2 2 0 1 1 0-4M9 7L6 3a10 10 0 0 1 12 0l-3 4M7 13H2a10 10 0 0 0 5 8l3-4.500M17 13h5a10 10 0 0 1-5 8l-3-4.500'}
};
// yalnız Hademe Ali'nin güçleri: dükkânda satılmaz, iki kişilik oyunda Hademe Ali seçilince kullanılır
Object.assign(POW, {
  supurge: {ad:'Süpürge fırlatma', ac:'Dönerek gider, geri gelirken bir daha süpürür.', ozel:1, fiyat:0, c:'#b07a1c', en:24, cd:130, fire:12, dur:28, w:'thW', r:'thR', ic:'M21 3L12 12M9 9l6 6-5 6-7-7zM6 12l6 6'},
  ruzgar:  {ad:'Rüzgâr', ac:'Önündeki her şeyi duvara kadar iter.', ozel:1, fiyat:0, c:'#3b86c8', en:26, cd:170, fire:16, dur:36, w:'haW', r:'haR', ic:'M3 9h11a3 3 0 1 0-3-3M3 13h16a3 3 0 1 1-3 3M3 17h7'},
  tukuruk: {ad:'Tükürük', ac:'Değdiği rakibi yapış yapış yavaşlatır.', ozel:1, fiyat:0, c:'#5f9e3a', en:14, cd:80, fire:12, dur:26, w:'haW', r:'idle', air:1, ic:'M12 3c4 6 6 8 6 12a6 6 0 1 1-12 0c0-4 2-6 6-12z'}
});
const STAT = {
  can:{ad:'Sağlam bünye', ac:'Her seviye 15 can ekler.', c:'#e0301e', ic:'M12 20C2 13 4 5 9 5c2 0 3 2 3 3c0-1 1-3 3-3c5 0 7 8-3 15z'},
  kas:{ad:'Demir yumruk', ac:'Her seviye bütün vuruşlara %10 güç ekler.', c:'#d07a00', ic:'M5 10h3V6h3v4-5h3v5-4h3v8c0 4-2 6-6 6s-6-3-6-6z'},
  ene:{ad:'Derin nefes', ac:'Her seviye enerjiyi %15 daha hızlı doldurur.', c:'#1d63c4', ic:'M3 9h11a3 3 0 1 0-3-3M3 13h16a3 3 0 1 1-3 3M3 17h7'}
};
const LVX = [0, 1, 1.35, 1.7];          // güç seviyesi hasar çarpanı

// Herkesin mesleğine uygun sözleri (başlığına göre). Güç adı: o gücü kullanırken. vur: yumruk tekme tutunca.
// kazan: raundu alınca, yen: raundu verince söyler. Birden çok söz varsa sırayla ya da rastgele seçilir.
const LAF = {
  kirmizi:{vur:['AL SANA!','HOP HOP!'], kazan:['Baba bana bak. Kazandım.','Ali yendi. Yaşa Ali.'], yen:['Topum da kaçtı zaten.','Dur, bağcığım çözüldü.']},
  kep:{vur:['USTAM ÖĞRETTİ!','OLDU MU USTA?'], kazan:['Usta, gördün mü beni?','Artık kalfa oldum.'], yen:['Ustama söyleyeceğim.','Daha ilk günümdü.']},
  bandana:{bicak:['TAZE BİLENDİ!','İNCE DİLİM!','KUŞBAŞI OLSUN MU?'], vur:['PİRZOLA ÇIKAR!'], kazan:['Bir kilo Ali tarttım.','Sıradaki müşteri gelsin.'], yen:['Bıçak körelmiş.','Dükkânı erken kapatıyorum.']},
  tuy:{ok:['TAM ON İKİDEN!','YAYDAN ÇIKTI!'], kac:['MENZİLE ÇIKTIM!'], vur:['YAYI BIRAKTIM!'], kazan:['Attığımı vururum.','Hedef düştü.'], yen:['Rüzgâr hesaba katılmadı.','Ok bitti, moral bitti.']},
  bant:{aduket:['ENERJİ TOPLADIM!'], vur:['HAAY YAA!','KİYAAA!'], kazan:['Önce selam, sonra tekme.','Kuşağım boşuna siyah değil.'], yen:['Kuşağı geri verdim.','Hocam bunu öğretmedi.']},
  kukuleta:{gorunmez:['YOKUM BEN!','GÖREMEZSİN!'], isin:['BÖÖÖ!'], bicak:['KİM ATTI?'], vur:['HUUU!'], kazan:['Korkudan mı bayıldın?','Kapıyı açmadan çıkarım.'], yen:['Zaten ölmüştüm.','Çarşafım kirlendi.']},
  topuz:{kilic:['KINDAN ÇIKTI!','GERİ GELECEK!'], isin:['RÜZGÂR GİBİ!'], vur:['ONUR İÇİN!'], kazan:['Kılıç konuştu, Ali sustu.','Şimdi çay içebiliriz.'], yen:['Onurumu yerde unuttum.','Kılıcı ters tutmuşum.']},
  sac:{hortum:['HAVA BOZUYOR!','ŞEMSİYEN VAR MI?'], aduket:['YILDIRIM!'], hiz:['RÜZGÂR ARKAMDA!'], vur:['GÖK GÜRLEDİ!'], kazan:['Yarın da fırtınalı.','Hava raporu: Ali yerde.'], yen:['Fırtına dindi.','Saçım bozuldu.']},
  gozluk:{zaman:['SAAT KAÇ OLDU?','ZAMAN GÖRELİDİR!'], kinetik:['DENEY BAŞLASIN!','YER ÇEKİMİ İPTAL!'], isin:['FORMÜL TUTTU!'], vur:['İSPATLADIM!'], kazan:['Sonuç: Ben haklıyım.','Deney başarılı, Ali yatay.'], yen:['Hesapta hata yaptım.','Bunu makaleye yazmayacağım.']},
  fitil:{patlama:['BOM DEDİM!','KULAKLARINI KAPA!'], kinetik:['KARGO GELDİ!'], ok:['FİTİLLİ OK!'], vur:['PAT PAT PAT!'], kazan:['Ben demiştim, kaç diye.','Biraz fazla koymuşum.'], yen:['Fitilim ıslandı.','Ben patladım bu sefer.']},
  baret:{nukleer:['BARET TAKIN!','GERİ SAYIM BİTTİ!'], aduket:['REAKTÖR AÇIK!'], isin:['SIZINTI VAR!'], hortum:['BACA TEMİZLİĞİ!'], vur:['ENERJİM BOL!'], kazan:['İş güvenliği şart.','Mahallenin elektriği benden.'], yen:['Sigortalar attı.','Santrali kim kapattı?']},
  maske:{bicak:['SESSİZ OL!','GÖLGEDEN GELDİ!'], isin:['ARKANA BAK!'], kac:['DUMAN OLDUM!'], vur:['ŞŞŞT!'], kazan:['Beni görmedin, tamam mı?','Sessizce kazandım.'], yen:['Maskem kaydı, göremedim.','Bu kadar ses çıkmazdı.']},
  avci:{ok:['KIPIRDAMA!','AV MEVSİMİ AÇILDI!'], bicak:['TUZAĞA DÜŞTÜ!'], kac:['PUSUYA YATTIM!'], vur:['KAÇ TAVŞAN!'], kazan:['Bu av anlatılır.','Fotoğraf çekelim mi?'], yen:['Av beni avladı.','Tavşan daha kolaydı.']},
  silindir:{kinetik:['HOKUS POKUS!','ABRAKADABRA!'], isin:['TA-DAAA!'], gorunmez:['ŞİMDİ YOKUM!'], bicak:['GÖNÜLLÜ LAZIM!'], vur:['EL ÇABUKLUĞU!'], kazan:['Alkış yok mu?','Ali gitti, tavşan geldi.'], yen:['Şapkadan sen çıktın.','Sihrin sırrı kaçtı.']},
  pilot:{hortum:['TÜRBÜLANS!','KEMERLERİ BAĞLA!'], ok:['BAGAJIN GELDİ!'], hiz:['KALKIŞA HAZIR!'], vur:['PİST BENİM!'], kazan:['İniş başarılı.','Bizi seçtiğin için teşekkürler.'], yen:['Zorunlu iniş yaptım.','Kuleden izin çıkmadı.']},
  robot:{hiz:['TURBO AÇIK!'], aduket:['ŞARJ YÜZDE YÜZ!'], kinetik:['MIKNATIS AÇIK!'], bicak:['YEDEK PARÇA!'], vur:['BİP! BİP!','HEDEF BULUNDU!'], kazan:['Görev tamam. Bip.','Ali silindi. Geri dönüşüm kutusunda.'], yen:['Pil yüzde bir. Biiip.','Yeniden başlatılıyorum.']},
  golge:{kilic:['KARANLIK KESER!'], isin:['ARKANDAYIM!','GÖLGENE BAK!'], gorunmez:['IŞIĞI KAPAT!'], kac:['SİLİNDİM!'], bicak:['KARANLIKTAN GELDİ!'], vur:['HİSSETTİN Mİ?'], kazan:['Güneş battı, Ali battı.','Karanlık kazandı.'], yen:['Biri ışığı açtı.','Öğlen oldu, kısaldım.']},
  mudur:{bicak:['CETVELE BAK!','SIRAYA GEÇ!'], patlama:['ZİL ÇALDI!'], kinetik:['KİTABINI AÇ!'], isin:['KORİDORDA KOŞMA!'], vur:['VELİN GELSİN!','SAÇINI KES!'], kazan:['Yarın velinle gel.','Tek ayak üstünde bekle.'], yen:['Teneffüse çıkıyorum.','Bu tutanağa geçecek.']},
  dekan:{ok:['KIRMIZI KALEM!','NOTUN DÜŞTÜ!'], zaman:['DERS BİTMEDİ!'], hortum:['SINIFTA KAL!'], isin:['YOKLAMA VAR!'], kac:['OFİS SAATİM BİTTİ!'], vur:['DEVAMSIZSIN!'], kazan:['Seneye tekrar alırsın.','Yaz okulunda görüşürüz.'], yen:['Çan eğrisi beni de vurdu.','İtiraz dilekçesi yazacağım.']},
  rektor:{kilic:['TÖREN BAŞLADI!'], aduket:['SIFIR ALDIN!'], kinetik:['KAYNAKÇA!'], isin:['SENATO KARARI!'], hiz:['CÜPPEM UÇUYOR!'], vur:['HARCINI YATIR!','TEZİN REDDEDİLDİ!'], kazan:['Mezuniyetin ertelendi.','Kep atamazsın, sen atıldın.'], yen:['Cüppeme bastım.','Tamam, tezini kabul ettim.']},
  bakan:{nukleer:['SINAV VAR!'], zaman:['DERS UZADI!'], patlama:['TATİL BİTTİ!'], kinetik:['KİTAPLAR GELDİ!'], ok:['GENELGE ÇIKTI!'], bicak:['CETVEL DAĞITIYORUM!'], hortum:['SİSTEM DEĞİŞTİ!'], isin:['TEFTİŞE GELDİM!'], kac:['TOPLANTIM VAR!'], vur:['ÖDEVİN NEREDE?','TELAFİ DERSİ!'], kazan:['Yaz tatili iptal.','Bir sınav daha koydum.'], yen:['Yarın okullar tatil.','Ali’ye takdir belgesi verin.']},
  hademe:{supurge:['SÜPÜRÜRÜM!','AYAĞINI KALDIR!'], tukuruk:['TÜÜÜ!'], ruzgar:['CEREYAN YAPTI!','PENCEREYİ AÇTIM!'], hortum:['TOZ ALIYORUM!'], isin:['PASPAS YAPTIM!'], kac:['KAYGAN ZEMİN!'], patlama:['ÇÖPÜ ATTIM!'], vur:['BASMA DEDİM!','TERLİKLE GEZ!'], kazan:['Seni de süpürdüm.','Yerler tertemiz oldu, Ali hariç.'], yen:['Süpürgem kırıldı.','Emekliliğime üç gün vardı.']}
};
const lafSec = (hat, k, n) => { const L = LAF[hat]?.[k]; return L ? L[n === undefined ? Math.random() * L.length | 0 : n % L.length] : ''; };

// Ustalar ve okul yönetimi: güçleri kombo halinde kullanır, vuruştan sıyrılır.
// ek.kom: [en az uzaklık, en çok uzaklık, adımlar]. Adım: güç adı, y1-y3 yumruk, t tekme, c çelme, a aparkat, j zıpla, g yaklaş, s geri sıçra
// ek.cv: sıyrılma olasılığı, ek.of: canı yarıya inince söylediği söz (öfkelenir), ek.laf: güç kullanırken söylediği
const USTA = [
  {ad:'Ninja Ali',    ac:'Bıçak atar, arkanda belirir.',   soz:'Ali sessiz geldi. Ali arkanda.',        hp:156, sk:0.67, dm:1.0, reg:0.2, sv:1,c:'#3d4a63',hat:'maske',  sc:'mahalle-gece',ps:'thW', pw:['bicak','isin','kac'],
    ek:{cv:.3, kom:[[190,999,'bicak','isin','y3'],[230,999,'bicak','bicak'],[0,150,'t','s','bicak'],[0,190,'y2','kac','bicak']]}},
  {ad:'Avcı Ali',     ac:'Yaklaştırmaz, kaçar ve ok atar.',soz:'Kaç tavşan, kaç. Avcı Ali geldi.',     hp:160, sk:0.69, dm:1.05, reg:0.22, sv:1,c:'#6b7a2a',hat:'avci',   sc:'dag',    ps:'bow', pw:['ok','bicak','kac'],
    ek:{cv:.36,kom:[[180,999,'ok','bicak'],[260,999,'bicak','ok'],[0,170,'c','kac','ok'],[0,150,'t','s','ok']]}},
  {ad:'Sihirbaz Ali', ac:'Sandalye uçurur, sonra kaybolur.',soz:'Şapkada ne var? Şapkada Ali var.',    hp:162, sk:0.7, dm:0.98, reg:0.24, sv:1,c:'#7a3fa0',hat:'silindir',sc:'gece',  ps:'raise',pw:['kinetik','isin','gorunmez','bicak'],
    ek:{cv:.38,kom:[[180,999,'kinetik','isin','a'],[200,999,'gorunmez','isin','y3'],[200,999,'bicak','isin','t'],[0,160,'c','s','bicak']]}},
  {ad:'Pilot Ali',    ac:'Hortuma sokar, okla vurur.',     soz:'Uç uç uçak. Ali uçaktan indi.',        hp:176, sk:0.73, dm:1.14, reg:0.26, sv:1,c:'#c26a1c',hat:'pilot',  sc:'sahil',  ps:'fly', pw:['hortum','ok','hiz','cift'],
    ek:{cv:.4, kom:[[170,999,'hortum','ok'],[180,999,'hiz','g','y3','s','ok'],[90,260,'j','t','s','ok'],[0,150,'t','s','ok'],[260,999,'ok']]}},
  {ad:'Robot Ali',    ac:'Hiç durmaz, seri kombo yapar.',  soz:'Bip Ali, bip. Robotun pili dolu.',     hp:186, sk:0.73, dm:1.12, reg:0.28, sv:1,c:'#4f86a6',hat:'robot',  sc:'okul-gece',ps:'haR',pw:['hiz','aduket','bicak','kinetik'],
    ek:{cv:.42,kom:[[190,999,'kinetik','aduket'],[150,999,'hiz','g','y3','aduket'],[220,999,'bicak','aduket'],[0,130,'y2','a','s','bicak'],[0,130,'c','s','aduket']]}},
  {ad:'Gölge Ali',    ac:'Kılıcı önünde, kendisi arkanda.',soz:'Işık söndü. Gölge Ali güldü.',         hp:190, sk:0.75, dm:1.12, reg:0.3, sv:1,c:'#5a3b8a',hat:'golge',  sc:'volkan', ps:'thR', pw:['kilic','isin','kac','gorunmez','bicak'],
    ek:{cv:.46,kom:[[170,999,'kilic','isin','y3'],[170,999,'isin','t','kac','bicak'],[220,999,'gorunmez','bicak','isin','a'],[0,150,'c','kac','kilic'],[0,130,'y2','s','bicak']]}},
  {ad:'Müdür Ali',    ac:'Patron. Cetveli var, zili çalar.',soz:'Zil çaldı Ali. Müdür seni bekliyor.', hp:196, sk:0.75, dm:0.68, reg:0.3, sv:2,c:'#7a4b2a',hat:'mudur',  sc:'okul',   ps:'thW', pw:['bicak','kinetik','isin','patlama'],sarki:'patron',
    ek:{cv:.46,of:'DİSİPLİNE GEL!',kom:[[180,999,'bicak','isin','y3'],[200,999,'kinetik','bicak'],[180,999,'isin','patlama'],[0,140,'t','s','bicak'],[0,140,'y2','a','s','kinetik']]}},
  {ad:'Dekan Ali',    ac:'Patron. Kalemi ok gibi atar.',   soz:'Ders zor Ali. Dekan Ali daha zor.',    hp:226, sk:0.77, dm:1.2, reg:0.33, sv:2,c:'#1d63c4',hat:'dekan',  sc:'kampus', ps:'bow', pw:['ok','hortum','isin','zaman','kac'],sarki:'patron',
    ek:{cv:.5, of:'BÜTÜNLEMEYE KALDIN!',kom:[[180,999,'hortum','ok'],[190,999,'zaman','ok','isin','y3'],[170,999,'ok','isin','a'],[0,150,'c','kac','ok'],[0,130,'t','s','ok']]}},
  {ad:'Rektör Ali',   ac:'Patron. Kürsüden kılıç savurur.',soz:'Cüppe uçtu. Rektör Ali indi.',         hp:230, sk:0.78, dm:0.65, reg:0.34, sv:2,c:'#b3212e',hat:'rektor', sc:'kampus-gece',ps:'raise',pw:['kilic','kinetik','isin','aduket','hiz'],sarki:'patron',
    ek:{cv:.54,of:'KAYDIN SİLİNDİ!',kom:[[170,999,'kilic','isin','y3'],[190,999,'kinetik','aduket'],[150,999,'hiz','g','y3','s','aduket'],[170,999,'isin','t','s','kilic'],[0,140,'y2','a','aduket'],[0,140,'c','s','kinetik']]}},
  {ad:'Milli Eğitim Bakanı Ali',kisa:'Bakan Ali',ac:'Patron. Her şeyi bilir.',soz:'Bütün okullar sustu. Bakan Ali konuştu.', hp:262, sk:0.8, dm:.86, reg:0.38, sv:2,c:'#c99a00',hat:'bakan', sc:'makam', ps:'win', pw:['nukleer','ok','bicak','hortum','isin','kinetik','zaman','kac','patlama','cift'],sarki:'final',
    ek:{cv:.58,of:'MÜFREDAT DEĞİŞTİ!',kom:[[180,999,'nukleer','hortum'],[180,999,'hortum','ok'],[170,999,'bicak','isin','y3'],[190,999,'zaman','kinetik','ok'],[180,999,'isin','patlama'],[170,999,'ok','isin','t','kac','bicak'],[0,150,'c','kac','ok'],[0,140,'y2','a','s','bicak']]}},
  {ad:'Hademe Ali',   ac:'Son patron. Sildiği yere basma.', soz:'Yerler ıslak Ali. Basma Ali, basma.', hp:290, sk:.83, dm:.99, reg:.42, sv:2,c:'#2f8a78',hat:'hademe', sc:'koridor', ps:'guard', pw:['supurge','ruzgar','tukuruk','hortum','isin','kac'],sarki:'final',
    ek:{cv:.6, esik:.5,of:'YENİ SİLDİM ORAYI!',kom:[[180,999,'tukuruk','supurge','isin','y3'],[180,999,'ruzgar','hortum'],[180,999,'hortum','supurge'],[170,999,'tukuruk','isin','t','s','supurge'],[200,999,'supurge','ruzgar'],[0,160,'c','ruzgar','supurge'],[0,140,'y2','a','s','tukuruk'],[0,150,'t','kac','tukuruk','hortum']]}}
];

// sk: zekâ 0-1, dm: hasar çarpanı
const FOES = [
  {ad:'Çırak Ali',     ac:'Daha yeni başladı.',        soz:'Bak Ali, bak. Çırak Ali geldi.',         hp:80,  sk:.02,dm:.55,c:'#3a7fd5',hat:'kep',    sc:'okul',   pw:[]},
  {ad:'Bıçakçı Ali',   ac:'Seri bıçak atar, eğil.',    soz:'Eğil Ali, eğil. Bıçak geliyor.',         hp:92,  sk:.14,dm:.62,c:'#7a4b2a',hat:'bandana',sc:'mahalle',pw:['bicak']},
  {ad:'Okçu Ali',      ac:'Uzak durmayı sever.',       soz:'Ali ok atar. Ok hızlı gider.',           hp:100, sk:.24,dm:.68,c:'#2c8a3e',hat:'tuy',    sc:'dag',    pw:['ok','kac']},
  {ad:'Karateci Ali',  ac:'Aduket ve uçan tekme.',     soz:'Uç Ali, uç. Tekme at Ali.',              hp:112, sk:.36,dm:.74,c:'#17171c',hat:'bant',   sc:'sahil',  pw:['aduket','cift']},
  {ad:'Hayalet Ali',   ac:'Kaybolur, arkanda belirir.',soz:'Ali nerede? Ali burada.',                hp:118, sk:.46,dm:.8, c:'#7c86ad',hat:'kukuleta',sc:'gece',  pw:['gorunmez','isin','bicak']},
  {ad:'Samuray Ali',   ac:'Kılıcı gider ve geri gelir.',soz:'Kılıç gitti. Kılıç geri geldi.',        hp:130, sk:.55,dm:.86,c:'#b3212e',hat:'topuz',  sc:'dag-gece', pw:['kilic','isin']},
  {ad:'Fırtına Ali',   ac:'Hortum çıkarır.',           soz:'Rüzgâr esti. Ali uçtu.',                 hp:134, sk:.57,dm:.8,c:'#1597b8',hat:'sac',    sc:'sahil-gece', pw:['hortum','aduket','cift','hiz']},
  {ad:'Profesör Ali',  ac:'Zamanı büker, eşya fırlatır.',soz:'Saat durdu. Sandalye uçtu.',           hp:140, sk:.62,dm:.84,c:'#8b8f99',hat:'gozluk', sc:'okul-gece', pw:['zaman','kinetik','isin']},
  {ad:'Bombacı Ali',   ac:'Yanına yaklaşırsan patlar.',soz:'Kaç Ali, kaç. Fitil yandı.',             hp:148, sk:.67,dm:.86, c:'#d9480f',hat:'fitil',  sc:'mahalle-gece',pw:['patlama','kinetik','ok']},
  {ad:'Nükleer Ali',   ac:'Mahallenin en güçlüsü. Göğe dikkat et.',soz:'Gökte ne var? Gökte füze var.',          hp:165, sk:.74,dm:.9,c:'#c9a400',hat:'baret',  sc:'volkan', pw:['nukleer','aduket','isin','hortum','cift']},
  ...USTA
];

// Açılar: 0 aşağı, 90 ileri, 180 yukarı, -90 geri. T gövde eğimi, A/B ön-arka kol, L/R ön-arka bacak
const POSE = {
  idle:  {T:9,  A:[46,138], B:[18,126], L:[31,2],   R:[-14,-38]},
  guard: {T:0,  A:[68,166], B:[56,160], L:[31,2],   R:[-20,-42]},
  crouch:{T:22, A:[58,142], B:[34,132], L:[85,-10], R:[40,-75]},
  jump:  {T:12, A:[66,128], B:[-30,58], L:[78,-12], R:[22,-52]},
  p1:    {T:17, A:[92,91],  B:[14,130], L:[40,4],   R:[-28,-42]},
  p2:    {T:27, A:[26,140], B:[95,92],  L:[43,2],   R:[-33,-50]},
  upW:   {T:30, A:[10,80],  B:[30,130], L:[62,-6],  R:[10,-60]},
  up:    {T:-8, A:[138,174],B:[4,112],  L:[18,2],   R:[-12,-24]},
  kW:    {T:-6, A:[44,130], B:[4,110],  L:[98,12],  R:[-3,-10]},
  kick:  {T:-25,A:[34,112], B:[-34,40], L:[101,98], R:[-3,-9]},
  sweep: {T:34, A:[-30,10], B:[40,130], L:[80,84],  R:[58,-70]},
  fly:   {T:-24,A:[44,126], B:[-64,-24],L:[82,79],  R:[72,-58]},
  hurt:  {T:-24,A:[-16,38], B:[-44,8],  L:[22,-6],  R:[-8,-32]},
  fall:  {T:-62,A:[100,120],B:[60,90],  L:[76,50],  R:[48,20]},
  down:  {T:-88,A:[-104,-84],B:[-66,-94],L:[88,86], R:[80,72]},
  thW:   {T:-16,A:[70,104], B:[214,172],L:[32,2],   R:[-22,-44]},
  thR:   {T:28, A:[10,90],  B:[96,84],  L:[44,2],   R:[-34,-50]},
  bow:   {T:-4, A:[91,91],  B:[-84,88], L:[34,4],   R:[-26,-40]},
  bowR:  {T:-6, A:[91,91],  B:[-92,-60],L:[34,4],   R:[-26,-40]},
  haW:   {T:22, A:[-12,58], B:[-36,44], L:[50,-4],  R:[-24,-56]},
  haR:   {T:27, A:[90,90],  B:[82,93],  L:[52,-2],  R:[-40,-52]},
  raise: {T:-6, A:[140,166],B:[222,192],L:[20,2],   R:[-20,-30]},
  kacis: {T:26, A:[112,96], B:[84,70],  L:[66,40],  R:[34,-6]},
  charge:{T:18, A:[30,140], B:[16,140], L:[62,-12], R:[-2,-66]},
  burst: {T:-14,A:[112,112],B:[-112,-112],L:[34,6], R:[-34,-40]},
  win:   {T:-6, A:[140,168],B:[-36,44], L:[14,3],   R:[-14,-5]}
};
// hit: vuruş aralığı, x: menzil, y: yerden yükseklik [alt, üst]
const MOVE = {
  p1:   {dur:15,hit:[3,7],  x:84, y:[108,132],dmg:5, kb:3,  stun:15,w:'idle',r:'p1',snd:'yum'},
  p2:   {dur:17,hit:[4,8],  x:88, y:[106,132],dmg:6, kb:4,  stun:17,w:'idle',r:'p2',snd:'yum'},
  p3:   {dur:27,hit:[6,11], x:78, y:[60,178], dmg:10,kb:7,  up:8, stun:26,w:'upW',r:'up',snd:'agir'},
  up:   {dur:32,hit:[6,12], x:76, y:[60,200], dmg:10,kb:4,  up:11,stun:26,w:'upW',r:'up',snd:'agir'},
  kick: {dur:25,hit:[7,12], x:102,y:[62,120], dmg:9, kb:8,  stun:19,w:'kW',r:'kick',snd:'agir'},
  sweep:{dur:29,hit:[7,12], x:104,y:[0,34],   dmg:8, kb:3,  up:5, stun:20,w:'crouch',r:'sweep',snd:'yum',low:1},
  ap:   {dur:20,hit:[4,14], x:78, y:[40,130], dmg:7, kb:5,  stun:18,w:'jump',r:'p2',snd:'yum',air:1},
  fly:  {dur:60,hit:[4,50], x:88, y:[24,100], dmg:12,kb:11, up:5, stun:22,w:'fly',r:'fly',snd:'agir',air:1}
};

// İki kişilik kadro: herkesin altı tuşluk hazır güç takımı var, hepsi eşit can ve güçte.
const KADRO = [
  {ad:'Cin Ali', c:'#e0301e', hat:'kirmizi', pw:['aduket','ok','isin','hortum','kinetik','nukleer']},
  ...[['bicak','kac','aduket','hiz','zaman','patlama'], ['bicak','kilic','isin','gorunmez','patlama','nukleer'], ['ok','kac','gorunmez','hortum','zaman','nukleer'], ['aduket','kilic','hiz','patlama','kac','nukleer'], ['gorunmez','isin','bicak','hortum','patlama','nukleer'], ['kilic','isin','kac','aduket','patlama','nukleer'], ['hortum','aduket','hiz','kinetik','isin','nukleer'], ['zaman','kinetik','isin','aduket','hortum','nukleer'], ['patlama','kinetik','ok','bicak','zaman','nukleer'], ['nukleer','aduket','isin','hortum','patlama','zaman'],
    ['bicak','isin','kac','kilic','gorunmez','patlama'], ['ok','bicak','kac','aduket','hiz','nukleer'], ['kinetik','isin','gorunmez','bicak','zaman','patlama'], ['hortum','ok','hiz','aduket','kac','nukleer'], ['hiz','aduket','bicak','kinetik','patlama','nukleer'], ['kilic','isin','kac','gorunmez','bicak','nukleer'],
    ['bicak','kinetik','isin','patlama','zaman','nukleer'], ['ok','hortum','isin','zaman','kac','nukleer'], ['kilic','kinetik','isin','aduket','hiz','nukleer'], ['ok','bicak','hortum','isin','kinetik','nukleer'], ['supurge','ruzgar','tukuruk','hortum','isin','patlama']].map((pw, i) => ({ad: FOES[i].kisa || FOES[i].ad, c: FOES[i].c, hat: FOES[i].hat, pw}))
];
const YER = [['okul', 'Okul bahçesi'], ['mahalle', 'Mahalle'], ['dag', 'Dağ'], ['sahil', 'Sahil'], ['gece', 'Gece'], ['volkan', 'Yanardağ'], ['kampus', 'Üniversite'], ['kampus-gece', 'Üniversite, gece'], ['makam', 'Bakanlık'], ['koridor', 'Okul koridoru'], ['koridor-gece', 'Okul koridoru, gece'],
  ['okul-gece', 'Okul bahçesi, gece'], ['mahalle-gece', 'Mahalle, gece'], ['dag-gece', 'Dağ, gece'], ['sahil-gece', 'Sahil, gece']];
