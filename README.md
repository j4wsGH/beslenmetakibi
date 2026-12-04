# Su • Beslenme • Aktivite Takip Sistemi — V2.1


## Veri ve gizlilik
Veriler bu tarayıcının localStorage alanında tutulur; bu sürümde bulut senkronizasyonu yoktur. Tarayıcı verileri temizlenirse kayıtlar kaybolabilir. Düzenli JSON yedeği alın.

## Hesaplamalar
Kalori, su ve aktivite harcamaları yaklaşık tahminlerdir. Egzersiz sıklığı seçeneği haftalık ortalama egzersiz enerjisine çevrilir; iş yükü, sedanter taban seviyesinin üzerindeki tahmini enerjiyle eklenir. Bu değerler tıbbi öneri veya kesin ölçüm değildir. 18 yaş altı için yetişkin denklemleri kullanılmaz.

## Testler
`tests/calculations.test.js` Node.js ile saf hesaplama motorunu test eder:

```bash
node tests/calculations.test.js
```

