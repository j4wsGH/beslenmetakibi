# Android uygulaması kurulum rehberi

Bu paket iki yol sunar. **Yol A** en hızlısıdır, **Yol B** gerçek bir APK üretir ve uygulama kapalıyken de su hatırlatması gönderir.

## Yol A: Telefona doğrudan kur (PWA, 5 dakika)
1. `www` klasörünün içindekileri bir web adresine yükle (GitHub Pages, Netlify veya Cloudflare Pages ücretsizdir). Adres HTTPS olmalı.
2. Telefonda Chrome ile adresi aç.
3. Menüden **Uygulamayı yükle** (ya da **Ana ekrana ekle**) seçeneğine dokun.
Uygulama kendi ikonuyla, tam ekran ve internetsiz açılır. Not: Bu yolda hatırlatma sadece uygulama açıkken çalışır.

## Yol B: APK üret (Capacitor, Android Studio)
Gerekenler: Node.js 18+, Android Studio.
1. `com.senin.takip` değerini `capacitor.config.json` içinde kendi paket adınla değiştir (örn. `com.adin.takip`).
2. Bu klasörde terminal aç:
```
npm install
npx cap add android
npx cap sync android
npx cap open android
```
3. Android Studio açılınca: **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. Çıkan `app-debug.apk` dosyasını telefona gönderip kurabilirsin. Play Store için **Build > Generate Signed Bundle** kullan.
5. Uygulama ikonunu Android Studio'da **File > New > Image Asset** ile `www/icons/icon-512.png` dosyasından üretebilirsin.

Bildirim: Android 13 ve üstünde uygulama içindeki "Hatırlatıcı bildirimi" düğmesine basıp izin ver. Hatırlatma son su kaydından 2 saat sonra, saat 07:00-23:00 arasında gönderilir.

## Yol C: Kodsuz APK
https://www.pwabuilder.com adresine Yol A'daki web adresini gir, **Package for stores > Android** ile APK üret.

## Yedek
Veriler telefonda saklanır. Uygulamayı silersen kaybolur. Hedefler sekmesindeki **Yedek İndir** ile düzenli yedek al.
