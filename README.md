# Su • Beslenme • Aktivite Takip Sistemi — V27.1

## GitHub Pages'e doğru yükleme
1. Bu zip'i bilgisayarında **aç**. Zip dosyasının kendisini GitHub'a yükleme; GitHub zip'i açmaz.
2. GitHub'da depoyu aç, **Add file → Upload files** de.
3. Açtığın klasörün **içindeki her şeyi** seç (`index.html`, `sw.js`, `manifest.json`, `.nojekyll`, `css`, `js`, `icons`) ve penceren sürükle. `css`, `js` ve `icons` klasörlerini **klasör olarak** sürükle; dosyalarını tek tek seçme, yoksa klasör yapısı bozulur.
4. Doğru yapı şöyle görünmeli:
```
depo/
├─ index.html          (kökte olmalı)
├─ sw.js
├─ manifest.json
├─ .nojekyll
├─ css/styles.css
├─ js/app.js  js/calculations.js  js/storage.js
└─ icons/icon-192.png  icons/icon-512.png
```
5. **Settings → Pages** bölümünde Source olarak `Deploy from a branch`, branch olarak `main` ve `/ (root)` seç. Yayına girmesi 1-2 dakika sürebilir.
6. Adres: `https://KULLANICIADIN.github.io/DEPO-ADI/`

## Sorun giderme
- **Sayfa stilsiz ya da butonlar çalışmıyor:** Ekranın üstünde kırmızı bir uyarı eksik dosyaları listeler. `css`, `js` ve `icons` klasörleri depoda gerçekten var mı kontrol et.
- **Yeni sürümü yükledim ama eski hâli görüyorum:** V27.1 ile bu sorun giderildi. Eski V27'den güncelliyorsan telefonda bir kez sayfayı kapatıp aç. Yine eskiyse: tarayıcı ayarlarında siteye ait verileri değil, yalnızca "önbellek ve site dosyaları"nı temizle. Kayıtlarını silmemek için önce uygulamadan JSON yedeği al.
- **Verilerim görünmüyor:** Veriler tarayıcıda, adres bazında saklanır. `kullanici.github.io` altındaki her proje aynı alanı paylaşır; farklı adrese ya da farklı tarayıcıya geçersen veriler görünmez. Yedek dosyasıyla taşıyabilirsin.

## Dosya yapısı
- `index.html`: Arayüz ve sayfa iskeleti
- `css/styles.css`: Görsel tasarım
- `js/app.js`: Arayüz olayları ve uygulama akışı
- `js/calculations.js`: Saf hesaplama motoru
- `js/storage.js`: Merkezi tarayıcı depolama ve şema geçişi

## Veri ve gizlilik
Veriler bu tarayıcının localStorage alanında tutulur; bu sürümde bulut senkronizasyonu yoktur. Tarayıcı verileri temizlenirse kayıtlar kaybolabilir. Düzenli JSON yedeği alın.

## Hesaplamalar
Kalori, su ve aktivite harcamaları yaklaşık tahminlerdir. Egzersiz sıklığı seçeneği haftalık ortalama egzersiz enerjisine çevrilir; iş yükü, sedanter taban seviyesinin üzerindeki tahmini enerjiyle eklenir. Bu değerler tıbbi öneri veya kesin ölçüm değildir. 18 yaş altı için yetişkin denklemleri kullanılmaz.

## Testler
`tests/calculations.test.js` Node.js ile saf hesaplama motorunu test eder:

```bash
node tests/calculations.test.js
```

Not: Tarayıcıda gerçek kullanım, Android/iOS ana ekrana ekleme, bildirim ve service worker testleri ayrıca yapılmalıdır.

Ek depolama testi:

```bash
node tests/storage.test.js
```
