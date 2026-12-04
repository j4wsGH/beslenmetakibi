# Su • Beslenme • Aktivite Takip Sistemi — V27

## Kurulum (GitHub Pages)
1. V25/V26 deposunun tamamını ayrıca yedekleyin.
2. Bu klasörün **içindeki tüm dosya ve klasörleri** GitHub deposunun kök dizinine yükleyin. `index.html` kökte kalmalı.
3. `css/` ve `js/` klasör yapısını bozmayın.
4. GitHub Pages adresini açın. İlk açılışta eski veriler aynı alan adında ve aynı tarayıcıda ise localStorage'dan okunur.
5. Her yükseltmeden önce uygulama içinden JSON yedeği alın.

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
