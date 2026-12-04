# V27.1 değişiklikleri (GitHub Pages düzeltmesi)

- **Sorun:** Service worker JS ve CSS dosyalarını önbellekten, sabit önbellek adıyla sunuyordu. GitHub'a yeni sürüm yüklenince `index.html` güncelleniyor ama `app.js` ve `styles.css` eski hâliyle kalıyordu; yeni HTML ile eski JS karışınca uygulama bozuluyordu.
- Service worker "önce ağ, çevrimdışıysa önbellek" yöntemine geçti ve dosyaları her seferinde sunucuyla doğruluyor.
- Kurulumda tek bir dosya 404 olsa bile service worker artık kurulmaya devam ediyor.
- CSS ve JS bağlantılarına sürüm parametresi (`?v=27.1`) eklendi; GitHub Pages'in 10 dakikalık önbelleği yüzünden eski dosya gelmesi engellendi.
- Yeni service worker devreye girince sayfa bir kez otomatik yenileniyor.
- Eksik dosya denetimi eklendi: klasörler yanlış yüklenirse ekranın üstünde hangi dosyaların eksik olduğu yazıyor.
- `.nojekyll` dosyası eklendi.
- Kurulum ve sorun giderme rehberi README'de güncellendi.

# V27 değişiklikleri

- V26'nın tek parça HTML yapısı `index.html`, `css/styles.css`, `js/app.js`, `js/calculations.js` ve `js/storage.js` olarak ayrıldı.
- Hesaplama motoru arayüzden ayrıldı ve saf fonksiyonlar için otomatik test eklendi.
- Egzersiz kalorisi sabit günlük ekler yerine seçilen haftalık sıklık, seans süresi, MET varsayımı ve vücut ağırlığıyla haftalık ortalamaya dönüştürüldü.
- İş kaynaklı enerji, BMR×1.2 tabanındaki sedanter hareketin üzerindeki tahmini net enerji olarak hesaplanıyor.
- Makro kalorisi 4/4/9 katsayılarıyla hesaplanıyor; günlük makro hedefi kaloriyle çok farklıysa kaydetmeden önce uyarı veriliyor.
- Hesaplayıcı yetişkin denklemi kullandığı için yaş aralığı 18–90 olarak sınırlandı.
- Sağlık alışkanlık puanı, uyku kaydı yokken eksik uyku verisini sıfır gibi cezalandırmıyor; veri kapsamını ayrıca bildiriyor.
- Bugünün hedef snapshot'ı hedef değiştiğinde güncelleniyor; önceki günlerin snapshot'ları korunuyor.
- localStorage işlemleri merkezi depolama katmanına alındı; şema 3 geçişi eklendi.
- PWA manifesti, temel offline shell service worker ve 192/512 ikonlar eklendi.
- Su ve aktivite hedefleri için üst sınır kontrolleri eklendi; kayıt mesajı düzeltildi.

## Bilinen sınırlar

- Kalori, su ve MET tabanlı aktivite harcamaları tahmindir; giyilebilir cihaz ölçümü veya klinik değerlendirme değildir.
- Veriler hâlâ tarayıcıdaki localStorage alanında tutulur. Bulut senkronizasyonu yoktur.
- Bildirimlerin sayfa kapalıyken kesin çalışması garanti edilmez; gerçek push altyapısı eklenmemiştir.
- Bu ortamda gerçek Android/iOS cihaz testi tamamlanmadı.
