# Kod Savunma Rehberi

Sunumda hoca herhangi bir dosyayı açtırıp "bu ne yapıyor?" diye sorabilir. Bu rehber, projenin her parçasını kısa ve anlaşılır biçimde özetler.

## 1. Bir istek baştan sona nasıl işlenir?

```
Tarayıcı ──HTTPS──▶ Cloudflare ──▶ sunucu (web.config: ters vekil) ──▶ Node.js 127.0.0.1:3023
                                                                     │
app.js: helmet → compression → statik dosyalar → form gövdesi → session → CSRF anahtarı → locals (ayarlar/tema) → CSRF kontrolü
                                                                     │
routes/site.js  veya  routes/admin.js (requireAdmin)
                                                                     │
controller (iş mantığı) ──▶ model (SQL, mysql2) ──▶ MySQL
                                                                     │
res.render('site/...') ──▶ EJS şablonu ──▶ HTML yanıt
```

## 2. Klasörler ve görevleri

| Dosya / klasör | Görevi |
|---|---|
| `server.js` | Uygulamayı 3023 portunda başlatır, hiç yönetici yoksa `.env`'deki bilgilerle ilkini oluşturur |
| `app.js` | Express ara katmanlarının sırası, oturum ayarı, 404 ve hata sayfaları |
| `config/db.js` | MySQL bağlantı havuzu (her istekte yeni bağlantı açılmaz) |
| `config/constants.js` | Tema listesi, ürün kalıpları, talep durumları, desen kategorileri |
| `middleware/csrf.js` | Oturuma rastgele anahtar verir, POST'larda bu anahtarı kontrol eder |
| `middleware/locals.js` | Her istekte site ayarlarını ve temayı şablonlara hazırlar, flash mesajları |
| `middleware/auth.js` | Admin sayfalarını yalnızca giriş yapmış kullanıcıya açar |
| `middleware/upload.js` | multer ile görsel yükleme (tip ve boyut kontrolü) |
| `middleware/rateLimit.js` | Aynı IP'den çok fazla teklif veya giriş denemesini engeller |
| `validators/index.js` | Tüm formların sunucu tarafı doğrulama kuralları |
| `models/*.js` | Her tablo için SQL fonksiyonları: `all`, `findById`, `create`, `update`, `remove` |
| `controllers/*.js` | Sayfaları hazırlar, form verisini doğrular, modeli çağırır, sonucu döner |
| `views/` | EJS şablonları; `partials/` ortak parçalar (head, header, footer, logo) |
| `public/js/garments.js` | Ürün çizimleri (SVG) + fotoğraflı ürünlerin renklendirilmesi, baskı alanları, cm oranı |
| `public/js/effects.js` | Baskı tekniği efektleri (flok, varak, su bazlı, DTF, dijital) |
| `public/js/editor.js` | Fabric.js editörü: ekleme, taşıma, teknik, karşılaştırma, teklif gönderme |
| `public/js/scene.js` | Ana sayfa ve hazır ürünlerde Fabric'siz hızlı çizim |
| `database/` | `schema.sql` (tablolar), `seed*.sql` (başlangıç verisi), `migrations/` (sonradan değişiklik) |
| `deploy/` | Ters vekil ayarı ve sunucu kurulum betikleri |

## 3. Örnek akışlar

### a) Müşteri teklif ister (Create)
1. **`editor.js` → `submitQuote()`**
   - Önce istemcide doğrulama yapılır: ad, telefon biçimi, adet, KVKK onayı.
   - Ön ve arka yüz `canvas.toDataURL()` ile PNG'ye çevrilir.
   - JSON olarak `POST /api/teklif` gönderilir; başlıkta `X-CSRF-Token` vardır.
2. **`routes/site.js`**
   - `rateLimit` (saatte 15 istek)
   - `express.json` (10 MB)
   - `validators.requestRules`
   - `designController.createRequest`
3. **Controller:**
   - Doğrulama hatası varsa **422** ve alan bazlı hatalar döner.
   - Ürün ve teknik veritabanında var mı kontrol eder.
   - `utils/files.savePngDataUrl` gelen verinin gerçekten PNG olduğunu imzasından kontrol eder ve `uploads/requests/` altına kaydeder.
   - `requestModel.create` ile `INSERT ... VALUES (?, ?, ...)` çalışır.
4. **Yanıt:** `{ ok: true, requestNo: 'SE00012' }`. Ekranda talep numarası ve "WhatsApp'a gönder" butonu çıkar.

### b) Admin talebi günceller / siler (Read, Update, Delete)
- **Listeleme:** `GET /admin/talepler` → `requestModel.all({ status, q })`; durum filtresi ve ad/telefon araması `LIKE ?` ile yapılır.
- **Güncelleme:** `POST /admin/talepler/:id` → `requestUpdateRules` → `requestModel.update`.
- **Silme:** `POST /admin/talepler/:id/sil` → kayıt ve önizleme PNG'leri silinir. Silmeden önce `admin.js` onay sorar.

### c) Admin desen yükler (dosyalı form)
- **Sıra:** `imageUpload('patterns')` (multer) → `verifyCsrf` → `patternRules` → `patternController.create`.
- **Neden CSRF multer'dan sonra?** Dosyalı formlarda gövde, multer okuyana kadar boştur.
- **Hata olursa:** yüklenen dosya geri silinir (`removeUpload`).

### d) Tema nasıl değişir?
- **Seçim:** admin "Site ayarları"nda temayı seçer; `settings` tablosunda `theme` güncellenir.
- **Uygulama:** `middleware/locals.js` temayı okur → `<html data-theme="butik">`.
- **CSS:** `site.css` içinde `[data-theme="butik"] { --bg: ...; --font-head: ... }` değişkenleri tüm sayfayı değiştirir.
- **Demo/sunum:** adrese `?tema=sokak` eklenirse o tema oturumda saklanır; `?tema=varsayilan` sıfırlar.

## 4. Baskı önizleme nasıl çalışıyor?

### Katmanlar
1. **Alt katman:** ürün, seçilen renkte. Çizimlerde SVG, fotoğraflı ürünlerde fotoğraf maskesi düz renkle doldurulur.
2. **Orta katman:** müşterinin tasarımları (Fabric.js nesneleri).
3. **Üst katman (gölge):** kumaşın kırışık ve gölgeleri. Tasarımın da üstüne bindiği için baskı kumaşa basılmış gibi görünür.

### Fotoğraflı ürünler
- **Hazırlık (Python):** stok veya yapay zekâ fotoğrafının arka planı kaldırıldı, gri tonlu PNG'ye çevrildi.
- **Gölge katmanı:** tarayıcıda her piksel için `s = parlaklık / ortalama parlaklık` hesaplanır.
  - `s < 1` ise siyah, saydamlık `1 - s`.
  - `s > 1` ise beyaz parlama.
- **Sonuç:** düz renk ile bu katman üst üste gelince "renk × fotoğraftaki ışık" elde edilir.

### Efektler (`effects.js`)
- **Beyaz zemin kaldırma:** beyaza yakın, renksiz pikseller şeffaf yapılır.
- **Flok:** tasarım tek renge boyanır (`source-in`), gren dokusu ve kabarıklık gölgesi eklenir.
- **Varak:** tasarımın şekli metal gradyanla doldurulur, parlama bandı ve ince gölge eklenir.
- **Su bazlı:** renkler biraz soldurulur. Açık kumaşta `multiply` ile kumaş rengini alır, koyu kumaşta soluk görünür (gerçekte de öyledir).
- **DTF / dijital:** canlı renk, hafif parlaklık ya da yumuşaklık.

### Baskı alanı
- **Kare alan:** tasarım dikdörtgen `clipPath` ile kırpılır.
- **Tüm ürün:** `clipPath` ürünün silüetidir (SVG yolu ya da fotoğraf maskesi). Tasarım kollara taşabilir ama ürün dışında görünmez.

### Ölçü
Her ürün için `pxPerCm` tanımlı; nesnenin genişliği bu orana bölünerek cm olarak gösterilir.

## 5. CRUD tablosu

| Varlık | Ekle | Listele | Güncelle | Sil |
|---|---|---|---|---|
| Teklif talebi | `POST /api/teklif` (müşteri) | `GET /admin/talepler` | `POST /admin/talepler/:id` | `POST /admin/talepler/:id/sil` |
| Ürün | `POST /admin/urunler` | `GET /admin/urunler` | `POST /admin/urunler/:id` | `POST /admin/urunler/:id/sil` |
| Renk | `POST /admin/urunler/:id/renkler` | ürün sayfasında | `POST /admin/renkler/:id` | `POST /admin/renkler/:id/sil` |
| Hazır ürün | `POST /admin/hazir-urunler` | `GET /admin/hazir-urunler` | `POST /admin/hazir-urunler/:id` | `POST .../sil` |
| Desen | `POST /admin/desenler` | `GET /admin/desenler` | `POST /admin/desenler/:id` | `POST .../sil` |
| Referans | `POST /admin/referanslar` | `GET /admin/referanslar` | `POST /admin/referanslar/:id` | `POST .../sil` |

HTML formları yalnızca GET ve POST desteklediği için güncelleme ve silme de POST ile, anlamlı adreslerle yapılır.

## 6. Hocanın sorabileceği sorular

1. **Neden ORM kullanmadın?**
   Ham SQL'i (mysql2) seçtim; her sorgu açıkça görülüyor ve anlatılabiliyor. Parametreli sorgularla güvenli.
2. **SQL enjeksiyonuna karşı ne yaptın?**
   Tüm sorgularda kullanıcı verisi `?` yer tutucusuyla ayrı gönderiliyor, metin birleştirme yok.
3. **Şifreler nasıl saklanıyor?**
   bcrypt (12 tur) ile tek yönlü özetleniyor. Girişte `bcrypt.compare` kullanılıyor, düz şifre hiçbir yerde tutulmuyor.
4. **CSRF nedir, nasıl engelledin?**
   Başka bir sitenin, kullanıcının oturumunu kullanarak istek atmasıdır. Her oturuma rastgele bir anahtar veriyorum; her POST bu anahtarı taşımak zorunda (`middleware/csrf.js`).
5. **Validation nerede?**
   İki katmanda:
   - Tarayıcıda: hızlı geri bildirim için.
   - Sunucuda: asıl güvenlik, `express-validator`, `validators/index.js`.
   Hatalı veri 422 ile alan bazlı mesajla döner.
6. **Dosya yüklemede neyi kontrol ediyorsun?**
   - Yükleme formlarında: MIME tipi (PNG/JPG/WEBP), 6 MB sınırı ve rastgele dosya adı.
   - Teklif önizlemelerinde: base64 verinin gerçekten PNG olduğunu dosya imzasından kontrol ediyorum.
7. **Oturumlar nerede tutuluyor?**
   MySQL'deki `sessions` tablosunda (`express-mysql-session`). Uygulama yeniden başlasa da kullanıcı oturumu düşmez.
8. **Tema nasıl değişiyor?**
   `settings.theme` → `data-theme` niteliği → CSS değişkenleri. Kodda tek bir CSS dosyası var, temalar değişken setleri.
9. **Varak efekti nasıl yapılıyor?**
   - Tasarım canvas'a çiziliyor.
   - `source-in` ile sadece tasarımın olduğu piksellere altın gradyan boyanıyor.
   - Üstüne parlama bandı ve ince gölge ekleniyor.
10. **Tasarım tişörtün dışına nasıl taşmıyor?**
    Fabric.js `clipPath` kullanıyorum.
    - "Kare alan" modunda dikdörtgen.
    - "Tüm ürün" modunda ürünün silüeti: SVG yolu ya da fotoğrafın saydamlık maskesi.
11. **Gerçek fotoğrafın rengini nasıl değiştiriyorsun?**
    - Fotoğrafı gri tona çevirip arka planını kaldırdım.
    - Ürün şekli seçilen renkle düz boyanıyor.
    - Fotoğraftaki ışık/gölge ayrı bir katman olarak üstüne biniyor.
12. **Site canlıda nasıl çalışıyor?**
    - Site Cloudflare arkasındaki bir sunucuda; Node uygulaması yalnızca 127.0.0.1:3023'te dinliyor.
    - Önündeki web sunucusu ters vekil olarak istekleri ona iletiyor.
    - DNS ve proxy Cloudflare'de; SSL Let's Encrypt sertifikası.
13. **Uygulama çökerse ne olur?**
    - `deploy/start.cmd` bir döngü: node kapanırsa 3 saniye sonra yeniden başlatıyor.
    - Zamanlanmış görev sunucu açılışında bu betiği SYSTEM hesabıyla çalıştırıyor.
14. **Gizli bilgileri nasıl korudun?**
    - Şifreler ve oturum anahtarı `.env` dosyasında; o dosya `.gitignore`'da.
    - Repoda yalnızca örnek `.env.example` var.
    - Sunucudaki `.env` sadece yöneticiler tarafından okunabiliyor.
15. **Veritabanını nasıl kuruyorsun?**
    `npm run db:init` sırasıyla şunları yapar:
    - `schema.sql`'i çalıştırır.
    - Tablolar boşsa başlangıç verilerini yükler.
    - `migrations/` klasöründeki değişiklikleri (yalnızca bir kez) uygular; uygulananlar `schema_migrations` tablosunda tutulur.
16. **Yapay zekâyı nerede kullandın?**
    - Plan ve kod üretiminde, SVG ürün çizimleri ve efekt algoritmalarında, sunucu kurulumunda Claude Code.
    - Kapüşonlu, abiye ve kot ceket görselleri bir görsel üretim aracından.
    - Kodu satır satır inceledim; bu rehber de o incelemenin sonucu.
17. **Projeye eklediğin değer ne?**
    - Müşteri sipariş vermeden önce baskıyı ürünün üstünde gerçek ölçüde görüyor ve 5 tekniği karşılaştırıyor.
    - Atölye, teklif taleplerini görselleriyle birlikte tek panelden takip ediyor.
