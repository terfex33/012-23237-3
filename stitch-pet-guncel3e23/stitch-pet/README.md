# Buğlem'e özel site

## Çalıştırma
```
npm install
npm run dev        # http://localhost:5173
npm test           # mantık testleri
```

## Giriş kilidi
Site açılınca 4 haneli bir kombinasyon kilidi çıkar, rakamlar çevrilerek açılır. Şifre `src/config.js` > `GATE.code` (şu an 1905). Kapatmak için `GATE.enabled: false`. Site her açıldığında kilit sorulur (`GATE.remember: false`).

## Neyi nereden değiştiririm?
Hepsi `src/config.js` içinde:
- `startDate`: birlikte olduğunuz tarih (sayaç buna göre çalışır)
- `LOCK`: açılış bulmacası (sorular, cevaplar, her cevapta açılan harf, son şifre)
- `COUPLE`: iki kişinin adı (İyi geceler sekmesi için)
- `SYNC`: iki cihaz arası bildirim için Firebase ayarı (aşağıda)
- `startDate`: 19 Mayıs 2026 olarak ayarlı (sayaç ve "Birlikte X Ay" buradan hesaplanır)
- `INTRO`: giriş hikayesindeki tüm yazılar ve fotoğraflar (zarf mektubu, kapak, mesaj, polaroidler, film şeridi, kamera)
- `subtitle`, `notes`, `memories`, `strip`, `letter`: tüm yazılar
- Fotoğraf: dosyayı `public/photos/` klasörüne at, adını `memories` / `strip` içine yaz
- Stitch görselleri: şeffaf PNG'leri `public/stitch/` klasörüne at, `STITCH_IMAGES` içine yaz
- Müzik: mp3'leri `public/music/` klasörüne at, `MUSIC` içine yaz

## Yayınlama: GitHub Pages (en kolayı)
1. github.com'da yeni bir depo (repository) aç, bu klasörün içindekileri (node_modules hariç) yükle. Dosyalar deponun en üstünde olsun, `package.json` ana klasörde görünmeli.
2. Depoda **Settings > Pages > Build and deployment > Source** kısmını **GitHub Actions** yap.
3. Her yüklemede site kendiliğinden derlenip yayınlanır. Link: `https://KULLANICIADIN.github.io/DEPOADI/` (Actions sekmesinde yeşil tik çıkınca hazır).
Not: Ücretsiz hesapta Pages sitesi herkese açık olur. Linki bilen herkes girebilir ve kilit şifresi sitenin kodunda durur. Linki sadece Buğlem'le paylaş.

## Yayınlama (Firebase Hosting, sunucu gerekmez)
```
npm run build
npm install -g firebase-tools
firebase login
firebase init hosting     # public klasörü: dist, single-page: hayır, GitHub deploy: hayır
firebase deploy
```
(`firebase.json` hazır. `init` sırasında mevcut dosyanın üzerine yazma sorusuna "No" de.)

## Notlar
- Ruh hali sayfasındaki takvim, notlar ve listeler sadece ziyaretçinin tarayıcısında (localStorage) saklanır, hiçbir yere gönderilmez.
- Stitch zamanla kirlenir (6 saat sonra başlar), `Yıka` ile temizlenir. Süreler `src/pet/petState.js` içinde.

## Kilit bulmacası
`src/config.js` > `LOCK.questions` içindeki sorular ÖRNEKTİR, kendi sorularınla değiştir.
Her sorunun doğru cevabı bir `piece` (harf/kelime) açar, hepsi bitince `finalCode` sorulur. `finalCode: ''` yaparsan son adım olmaz.
Kilidi kapatmak için `enabled: false`. 
Bu bir oyun kilididir, gerçek güvenlik değildir: cevaplar sitenin kodunda durur.

## Stitch'in ölümü
Şu sınırlardan biri aşılırsa Stitch ölür (`src/pet/petState.js` > `LIMITS`): 4 gün yemek yememek, 96 saat yıkanmamak, 96 saat uyutulmamak.
%60'a gelince uyarı çıkar ve Stitch sekmesinde kırmızı rozet görünür. "Geri getir" ile dirilir (seri sıfırlanır).

## İyi geceler bildirimleri (iki cihaz arası)
Ayar yapmazsan "demo modu" çalışır: haber sadece aynı tarayıcıda görünür. Gerçek iki cihaz için:
1. https://console.firebase.google.com adresinde proje aç, **Firestore Database**'i oluştur.
2. Proje ayarlarından bir **Web uygulaması** ekle, çıkan `firebaseConfig` değerlerini `SYNC.firebase` içine yapıştır.
3. Firestore kuralları (sadece bu belgeye izin verir):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /couple/status { allow read, write: if true; }
  }
}
```
4. Bildirim sadece site bir sekmede açıkken görünür. Site kapalıyken telefona bildirim göndermek için Cloud Functions ve FCM gerekir, bu pakette yok.

## Fotoğraflar
"Fotoğraf buraya" yazan her yere (giriş ekranları, kamera, mektup, Okul programı) dokununca telefonun galerisi açılır.
Anılar sayfasında birden fazla fotoğraf seçebilirsin. Fotoğraflar küçültülüp bu cihazın tarayıcısında (IndexedDB) kalıcı saklanır.
Önemli: Başka bir telefonda ya da bilgisayarda görünmezler, tarayıcı verisi silinirse gider. İki cihazda ortak görünmesi için Firebase Storage gerekir (pakette yok).

## Okul
Okul sekmesinde Arda ve Buğlem arasında geçiş yapılır. Her kişi için program fotoğrafı eklenir, dersler gün gün yazılır (ders ya da kurs).
Şu anki ders, okul çıkışına kalan süre ve sıradaki ders otomatik hesaplanır. "Okuldayım / Kurstayım / Yoldayım" durumu diğerine haber gider (Firebase kuruluysa).
