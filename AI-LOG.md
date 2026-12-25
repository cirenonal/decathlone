# AI-LOG — 210101037 Decathlon Clone

Bu günlük, ajanın proje kapanışında yaptığı işleri kaydeder.

## 1. Gereksinim taraması

PDF minima ve mevcut Vue/Vite + SQLite yığını karşılaştırıldı. Nuxt 3, TypeScript strict, Pinia, Express JSON API ve Firebase hedefi netleştirildi.

## 2. Katalog aktarımı

SQLite katalog JSON’a aktarıldı. `server-api/` altında json-server olmadan Express GET uçları kuruldu. Filtre, sıralama ve sayfalama ürün listesinde çalışıyor.

## 3. Nuxt iskeleti

Nuxt 3, `@pinia/nuxt`, layout’lar, middleware (`auth`, `guest`, `cart-not-empty`) ve `routeRules` (SSR / prerender / CSR) eklendi.

## 4. Atomic Design portu

Atom, molecule ve organism bileşenleri TypeScript’e taşındı. Overlay’ler `app.vue` içinde organism olarak bağlandı.

## 5. Firebase ve demo depo

Auth/Firestore eklentileri yazıldı. Anahtarlar boşken `demoDb` kullanılır. Bu yol Firebase teslim şartının yerine geçmez.

## 6. Canlı varlıklar

Ana sayfa ve katalog görselleri `public/images/` altına indirildi. API, dosya varsa yerel yolu döndürür.

## 7. Tip denetimi

`nuxt typecheck` hataları giderildi. Strict TypeScript açık bırakıldı.

## 8. Derleme

`nuxt build` ve `nuxt generate` çalıştırıldı. Generate sırasında katalog API’si `scripts/with-api.mjs` ile ayağa kalkar.

## 9. Tarayıcı doğrulaması

Ana sayfa, PLP, arama, mağaza, hesap, sipariş, adres modalı, giriş modalı, hızlı bakış, mobil menü, mobil filtre ve 404 akışları kontrol edildi.

## 10. Katman düzeltmeleri

`PromoBanner` organism klasörüne alındı. Ürün kartına hızlı bakış eklendi. Overlay `z-index` değerleri sabit header’ın üstüne çıkarıldı.

## 11. 404 durumu

Bilinmeyen rota artık HTTP 404 döner. Hata sayfası Pinia payload hatası üretmeyecek şekilde sadeleştirildi.

## 12. Eski yığın

SQLite dosyası ve kullanılmayan `client/` / `server/` klasörleri çalışma ağacından kaldırıldı. Katalog `server-api/data/` JSON dosyalarındadır.

## 13. Firestore kuralları

Kurallar yayınlandıktan sonra test hesabıyla profil, sepet, favori, adres, sipariş ve yorum yazıldı. Sayfa yenilemesinden sonra kayıtlar durdu. `firestore.rules` kullanıcıyı yalnızca kendi belgelerine bağlar.

## 14. Son kontrol ve düzeltmeler (Claude)

Uygulama demo depoyla tarayıcıda denendi: misafir sepeti, giriş, ödeme, sipariş, favori ve çıkış. Bulunan hatalar düzeltildi:

- Girişte misafir sepetinin kaybolması (demo depo)
- Çıkıştan sonra sepet ve favorilerin ekranda kalması
- Ürün sayfasında ve girişli kullanıcıda hydration uyumsuzluğu
- Mobil başlığın içerikle çakışması
- Git LFS yüzünden yazı tiplerinin yüklenmemesi
- Ürünsüz `/r/` adresi, İngilizce sipariş durumu, katalog adlarındaki boşluklar

Firebase bu turda denenmedi; `.env` anahtarları yoktu.

## 15. Yeni özellikler (Claude)

- Firebase giriş, kayıt ve şifre sıfırlama hataları Türkçe gösterilir (`utils/authError.ts`). Gerçek Firebase ile denenmedi.
- Ödemede kart numarası (Luhn), son kullanma tarihi ve CVC doğrulanır (`utils/card.ts`).
- Ürün sayfasındaki favori düğmesi seçili durumu gösterir; kayıt başarısız olursa eski haline döner.

## 16. Otomatik testler (Claude)

Vitest ile kart kontrolü, sepet, oturum ve sipariş için testler yazıldı (`npm test`). Testler demo depoyla çalışır; Firebase ve arayüz testi içermez.

## 17. Stok sınırı (Claude)

Sepetteki adet artık varyantın stokunu geçemez: fazla ekleme reddedilir, adet değişikliği ve sepet birleştirme stokla sınırlanır.

## 18. İyileştirmeler (Claude)

- Yeni varsayılan adres eskisinin yerini alır.
- Siparişler en yeniden eskiye sıralanır.
- Sepet ve siparişteki alt çizgili renk adları düzeltildi.
- Ürün sayfasındaki kategori bağlantısı kategori sayfasını açar.
- Ürün kartlarına favori düğmesi eklendi; giriş yapılmamışsa giriş penceresi açılır.
- Hızlı bakıştan renk ve beden seçilip sepete ürün eklenebilir.
- Kart numarası yazılırken dörderli gruplanır.
- Giriş ve hızlı bakış pencereleri Esc ile kapanır.
- Adet düğmeleri ve sayfa yolu etiketleri Türkçeleştirildi.
- Yorumlar Firestore’dan ürüne veya kullanıcıya göre sorgulanır. Gerçek Firebase ile denenmedi.
- Katalog API’sinin filtre, sıralama ve sayfalama testleri yazıldı.
- Sipariş özetinde satır toplamı gösterilir.
- Sipariş kaydedilirken onay düğmesi kapanır.
- Sipariş yalnızca sahibine açılır.
- Adres kaydedilince form temizlenir.
- Siparişlerim altındaki siparişte tarih, teslimat ve ürün fiyatları gösterilir.
- Kategori, spor ve marka sayfaları gerçek adı gösterir.
- Varsayılan adres işaretli görünür ve değiştirilebilir.
- Son kullanma tarihi yazılırken AA/YY biçimine getirilir.
- Kullanılmayan `addItem` silindi.
- GitHub Actions her gönderimde tip denetimini ve testleri çalıştırır. GitHub üzerinde henüz denenmedi.
