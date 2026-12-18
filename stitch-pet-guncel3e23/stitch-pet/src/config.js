// TÜM KİŞİSEL İÇERİK BURADA. Sadece bu dosyayı düzenlemen yeterli.
export const SITE = {
  herName: 'Buğlem',
  startDate: '2026-05-19T00:00:00', // 19 Mayıs 2026: birlikte olduğunuz tarih
  subtitle: 'Bazı şeyler kelimelere sığmaz. O yüzden sana küçük bir köşe yaptım.',
  idleNote: 'Canın sıkıldığında bir butona bas, küçük bir not seni bekliyor olabilir.',
  // "Beni gülümset" kutusunda her gün bir not görünür (notes listesinde sırayla döner). Butona basınca rastgele yenisi gelir.
  notes: [
    'Gülüşün günümün en güzel yeri.',
    'Seninle her şey daha kolay, daha güzel.',
    'İyi ki varsın, iyi ki benimlesin.',
    'Bugün de seni düşünerek uyandım.',
    'Sesini duyduğum an günüm yumuşuyor.',
    'Seninle sustuğum anlar bile en huzurlu yerim.',
    'Dünya ne kadar gürültülü olursa olsun, sen aklıma gelince her şey sessizleşiyor.',
    'Bugün yorulduysan bil ki biri seninle gurur duyuyor. O da benim.',
    'Seni sevmek, hayatta yaptığım en kolay ve en doğru şey.',
    'Güzel bir şey gördüğümde ilk aklıma sen geliyorsun, sonra "keşke yanımda olsa" diyorum.',
    'Kalbimin en güvenli yeri senin yanın.',
    'Bir gün her şeyin yoluna gireceğine inanıyorum, çünkü sen varsın.',
    'Gözlerinin içine bakınca zamanın yavaşladığını fark ettim.',
    'Bugün kendine iyi davran, çünkü sen benim için çok kıymetlisin.',
    'Seninle konuşmak, bütün günün yorgunluğunu alıp götürüyor.',
    'İyi ki rastladım sana, iyi ki hiç vazgeçmedim.',
    'Hayat bazen zor, ama sen onu yaşanır kılıyorsun.',
    'Her sabah uyanınca ilk dileğim senin güzel bir gün geçirmen.',
    'Küçük şeylerde saklı en büyük mutluluğum sensin.',
    'Bugün ne olursa olsun, akşam sana dönmek en güzel son.',
    'Yanında olduğum zamanlar kalbim eve dönmüş gibi.',
    'Gülümsediğinde dünyam biraz daha aydınlanıyor.',
    'Seni özlemek bile bir tür sevmek.',
    'Bazı insanlar hayatına renk katar, sen bütün resmi çizdin.',
    'Seninle yaşlanmak istiyorum, bu kadar net.',
    'Sen benim hem en sakin hem en heyecanlı yanımsın.',
    'Hatalarımızla, tatlı kavgalarımızla, hepsiyle seni seçerim.',
    'Tek bir cümle kursam: iyi ki sen.',
    'Yıldızlar güzel ama senin kadar değil.',
    'Bugün sana bir sürü sarılma biriktirdim, hepsi senin.',
    'Ne kadar uzakta olsak da aynı gökyüzünün altındayız.',
    'Seni sevmek gün geçtikçe kolaylaşıyor ve büyüyor.',
    'Sen güldükçe benim de içim gülüyor.',
    'Zor bir gün geçiriyorsan derin bir nefes al. Ben buradayım.',
    'Hayallerimin hepsinde bir yerlerde sen varsın.',
    'Sana yazacak kelime bulamadığım günlerde bile seni çok sevdiğimi unutma.',
    'Her yeni gün seninle biraz daha güzel.',
    'Dünyanın en şanslı insanı olduğumu sen her gülüşünde hatırlatıyorsun.',
    'Kalbimin kapısı sana hep açık.',
    'Bugün de yarın da hep yanındayım.',
    'Seninle bir çay bile başka güzel.',
    'Sen benim "iyi ki"lerimin en büyüğüsün.',
    'Bir gün daha, bir gün daha... Hepsinde seni seçerim.',
    'Gözlerini kapattığında güzel rüyalar görmeni dilerim.',
    'Seni seviyorum. Bunu bugün de söylemek istedim.',
  ],
  letterTo: 'Sevgilim,',
  letterPhoto: null, // mektuptaki fotoğraf: sitede dokunup ekleyebilirsin. Herkesin telefonunda görünsün istersen dosyayı public/photos/ içine at ve burada 'photos/teklif.jpg' yaz
  letter: 'Aşkım, seni çok seviyorum, iyi ki varsın. 🤍\n\nGüldüğün her an dünyamın en güzel yeri. Seninle olmak bana hep evimdeymişim gibi hissettiriyor.\n\nİyi ki hayatımdasın.',
  letterCaption: 'Çıkma teklifi ettiğim gün. Bence çok güzel bir gündü 🥰', // mektuptaki fotoğrafın altındaki yazı
};

// STITCH GÖRSELLERİ: şeffaf PNG/WebP dosyalarını public/stitch/ klasörüne at, adlarını yaz.
// Boş bırakılan durum için 'idle' görseli kullanılır. Hiç görsel yoksa yer tutucu çizim görünür.
export const STITCH_IMAGES = {
  // idle: 'stitch/idle.png',
  // walk: 'stitch/walk.png',
  // sit: 'stitch/sit.png',
  // look: 'stitch/look.png',
  // wave: 'stitch/wave.png',
  // sleep: 'stitch/sleep.png',
  // eat: 'stitch/eat.png',
  // happy: 'stitch/happy.png',
  // react: 'stitch/react.png',
};

// MÜZİK: mp3 dosyalarını public/music/ klasörüne at. Liste boşsa müzik bölümü görünmez.
export const MUSIC = [
  // { id: 'kevifli', label: 'Keyifli', tracks: [{ title: 'Şarkı adı', file: 'music/sarki1.mp3' }] },
  // { id: 'asik', label: 'Aşık', tracks: [{ title: 'Şarkı adı', file: 'music/sarki2.mp3' }] },
];

// GİRİŞ HİKAYESİ: siteye girmeden önce sırayla açılan ekranlar. Fotoğraflar: 'photos/xx.jpg' (null = boş çerçeve).
export const INTRO = {
  letterText: ['Sevgilim lilyumum 😊', 'Sana küçük bi sürprizim var.', 'Evet, baya beklettim, beklettiğim için özür dilerim.', 'Neyse, geçelimmm... 🤍'], // zarf açılınca mektubun içinde yazar
  heroTitle: 'Mutlu Aylığımız',
  heroSub: 'Sevgilim!',
  heroPhoto: null,
  msgTitle: 'Sevgilim, 7 ayımız kutlu olsun! 🤍',
  msgText: `Hayatım, aşkım, bu 7 ayda hissettiklerimi ne kadar anlatsam da sana tam olarak anlatamayacağımı biliyorum. Bana ne kadar iyi geldiğini kelimelere sığdırmak mümkün değil. Bazen en güzel cümleleri bile kursam yine eksik kalıyor, çünkü senin bende bıraktığın his o kadar büyük ki. Bu 7 ay içinde bazı kötü günlerimiz de oldu, çok güzel günlerimiz de. Ama ben hepsinde seninle olmaktan memnundum, çünkü iyi günde de kötü günde de yanımda olan, beni anlamaya çalışan sendin. İyi ki varsın sevgilim.

Dürüst olmam gerekirse, 7 ay öncesine kadar birinin beni bu kadar düşünebileceğine, benim birini bu kadar sevebileceğime, birinin bana bu kadar iyi gelebileceğine inanmıyordum. Böyle bir şeyin bana göre olmadığını düşünüyordum. Hayatım o kadar kötü gidiyordu ki, o kapkaranlık günlerde bir ışık olacağını bile hayal etmiyordum. Sonra sen girdin hayatıma, melek gibi geldin. Her şeyi değiştirdin, farkında bile olmadan. Bana yeniden gülmeyi, yeniden umut etmeyi, yarın için bir şeyler beklemeyi sen öğrettin. Bunu sana nasıl anlatsam, hangi kelimelerle teşekkür etsem bilemiyorum aşkım.

Şu son 3 gün ise benim için çok ayrıydı. Her telefona bakışımda "Acaba o mu yazdı? Senden mi geldi? İyi mi, nasıl?" diye düşündüm durdum. Seni düşünmeden, merak etmeden geçen bir an olmadı. Şu an yazdığım cümleler belki biraz karışık, belki saçma geliyor, biliyorum. Ama hepsi içimden geldiği gibi. Çünkü sana karşı en samimi halimle olmak istiyorum.

Bu siteyi hazırlarken de biraz geciktim, kaç ay oldu fark ediyorum. Belki senin beklediğin kadar büyük, kusursuz bir şey olmadı. Ama elimden gelenin en iyisini yapmaya çalıştım, bunu bilmeni istiyorum. Umarım beğenirsin, umarım bir yerinde gülümsersin. Senin bir gülümsemen benim için bu emeğe değer.

Ben normalde kimseyle çok yakın, çok samimi olabilen biri değilim. Ama seninle öyle değil. Sanki hep eksik olan yarımı bulmuşum gibi hissediyorum. Seninle konuşurken, seninle susarken bile huzurluyum. Sen sadece sevgilim değilsin, ailemden biri gibisin, bana ait olan, kalbimin en güvenli yerinde duran biri gibisin. Seni kaybetmekten korkmuyorum desem yalan olur çünkü sen benim için bu kadar kıymetlisin aşkım.

İnşallah bu 7 ay, daha nice aylarımızın yıllarımızın sadece başlangıcıdır. Seninle daha çok güzel günlerimiz, daha çok anımız, daha çok kahkahamız olsun istiyorum. Zor günler gelirse de el ele geçirelim, birbirimizin elini hiç bırakmayalım.

İyi ki varsın, iyi ki sevgilimsin, iyi ki beraberiz. 7 ayımız bir kez daha kutlu olsun hayatım. Seni çok ama çok ama çok seviyorum, biriciğim, tanem, her şeyim. Seni çok çok öpüyorum. 💕`,
  msgPhotos: [null, null],
  polaroids: [null, null, null, null, null, null, null, null],
  filmTitle: 'EN SEVDİĞİM KİŞİ',
  filmPhotos: [null, null],
  filmCaption: 'SENİ ÇOK SEVİYORUM!',
  cameraHint: 'Fotoğraf makinesine dokun',
  cameraPhotos: [null, null, null],
};

// KİMLER: iki kişi de siteyi kullanır. "İyi geceler" sekmesinde herkes kendini seçer.
export const COUPLE = {
  her: { id: 'her', name: 'Buğlem' },
  him: { id: 'him', name: 'Arda' }, // ismi buradan değiştirebilirsin
};

// KİLİT: siteye girmeden önce çözülecek bulmaca.
// Her sorunun doğru cevabı bir "parça" açar (piece). Hepsi bitince, finalCode varsa o şifre sorulur (parçalardan çıkar).
// Cevaplar büyük/küçük harf, boşluk ve Türkçe karakter farkına bakmadan karşılaştırılır.
// UYARI: Bu bir oyun kilididir, gerçek güvenlik değildir (cevaplar sitenin kodunda durur).
export const LOCK = {
  enabled: false, // eski soru-cevap bulmacası; şifre kilidi (GATE) varken kapalı
  remember: true, // doğru çözünce bu cihazda bir daha sorma
  title: 'Önce küçük bir bulmaca',
  intro: 'Sorulara doğru cevap ver, kapı açılsın.',
  questions: [
    // ÖRNEK sorular: kendi sorularınla değiştir. piece: doğru cevaba karşılık açılan harf/kelime.
    { q: 'ÖRNEK: Stitch hangi renk?', answers: ['mavi'], piece: 'S', hint: 'Denizin rengi.' },
    { q: 'ÖRNEK: Sitedeki küçük dostun adı ne? (ilk ekranda yazıyor)', answers: ['stitch'], piece: 'E', hint: 'Mavi bir uzaylı.' },
    { q: 'ÖRNEK: 2 + 3 kaç eder?', answers: ['5', 'beş', 'bes'], piece: 'V', hint: 'Bir elin parmakları.' },
  ],
  finalCode: 'SEV', // parçalardan oluşan son şifre. Boş bırakırsan ('') son adım yoktur.
  finalHint: 'Açılan harfleri sırayla birleştir.',
};

// BULUT SENKRON (İyi geceler bildirimleri iki cihaz arasında çalışsın diye).
// Boş bırakırsan "demo modu" çalışır: sadece aynı cihazda/tarayıcıda. Kurulum README'de.
export const SYNC = {
  firebase: null,
  // firebase: { apiKey: '...', authDomain: '...', projectId: '...', appId: '...' },
};

// ŞİFRE KİLİDİ: siteye girmeden önce 4 haneli kombinasyon kilidi çevrilir.
// Rakamları yukarı/aşağı kaydırarak, sürükleyerek, fare tekerleğiyle ya da ok tuşlarıyla çevir.
// UYARI: Sunucu olmadığı için bu bir kapı kilididir, gerçek güvenlik değildir (şifre sitenin kodunda durur).
export const GATE = {
  enabled: true,
  code: '1905',
  remember: false, // false: site her açıldığında kilit sorulur. true: bir cihazda açılınca bir daha sorulmaz
  title: 'Kilidi çevir',
  hint: 'Dört haneli şifreyi rakamları çevirerek bul.',
};
