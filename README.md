# Serpil Emprime — Baskı Önizleme ve Teklif Sitesi

**BİLP2135 Web ve İnternet Programcılığı II — Gerçek Müşteri Web Projesi**
Öğrenci: **Umutcan Batasul** · Müşteri: **Serpil Emprime** (tişört, sweatshirt, abiye ve kot ürünlere baskı yapan emprime atölyesi)

- **Canlı site:** https://serpilemprime.com
- **Yönetim paneli:** https://serpilemprime.com/admin
- **GitHub:** https://github.com/umutcanbt/serpilemprime.com

---

## Tema bağlantıları

Sitenin varsayılan teması yönetim panelinden (Site ayarları) seçilir. Sunum ya da demo için adrese `?tema=` eklemek yeterli. Seçilen tema o tarayıcı oturumu boyunca diğer sayfalarda da korunur; `?tema=varsayilan` admin'in seçtiği temaya geri döndürür.

| Sayfa | Butik | Sokak | Minimal |
|---|---|---|---|
| Ana sayfa | [/?tema=butik](https://serpilemprime.com/?tema=butik) | [/?tema=sokak](https://serpilemprime.com/?tema=sokak) | [/?tema=minimal](https://serpilemprime.com/?tema=minimal) |
| Baskı önizleme | [/tasarla?tema=butik](https://serpilemprime.com/tasarla?tema=butik) | [/tasarla?tema=sokak](https://serpilemprime.com/tasarla?tema=sokak) | [/tasarla?tema=minimal](https://serpilemprime.com/tasarla?tema=minimal) |
| Hazır ürünler | [/hazir-urunler?tema=butik](https://serpilemprime.com/hazir-urunler?tema=butik) | [/hazir-urunler?tema=sokak](https://serpilemprime.com/hazir-urunler?tema=sokak) | [/hazir-urunler?tema=minimal](https://serpilemprime.com/hazir-urunler?tema=minimal) |
| Referanslar | [/referanslar?tema=butik](https://serpilemprime.com/referanslar?tema=butik) | [/referanslar?tema=sokak](https://serpilemprime.com/referanslar?tema=sokak) | [/referanslar?tema=minimal](https://serpilemprime.com/referanslar?tema=minimal) |
| Hakkımızda | [/hakkimizda?tema=butik](https://serpilemprime.com/hakkimizda?tema=butik) | [/hakkimizda?tema=sokak](https://serpilemprime.com/hakkimizda?tema=sokak) | [/hakkimizda?tema=minimal](https://serpilemprime.com/hakkimizda?tema=minimal) |

Varsayılana dönüş: https://serpilemprime.com/?tema=varsayilan

**Hazır bağlantı örnekleri (editör parametreleri):**

| Parametre | Örnek | Açıklama |
|---|---|---|
| `urun` | `/tasarla?urun=abiye-foto` | Ürün (slug): `tisort-foto`, `sweatshirt-foto`, `kapusonlu-foto`, `abiye-foto`, `kot-ceket-foto`, `tisort`, `sweatshirt`, `kapusonlu`, `abiye`, `kot-ceket` |
| `desen` | `/tasarla?desen=1` | Hazır desen numarası; açılışta ürüne yerleşir |
| `teknik` | `/tasarla?teknik=varak` | `flok`, `varak`, `su_bazli`, `dtf`, `dijital` |
| `renk` | `/tasarla?renk=1D1D1F` | Ürün rengi (# olmadan renk kodu) |
| `secenek` | `/tasarla?teknik=varak&secenek=gumus` | Varak metali (`altin`, `gumus`, `bakir`, `rose`) ya da flok rengi (`F4EBDD`) |

Örnek: [Siyah tişörtte gümüş varak şal deseni (Sokak teması)](https://serpilemprime.com/tasarla?urun=tisort-foto&renk=1D1D1F&desen=1&teknik=varak&secenek=gumus&tema=sokak)

## Ne yapar?

Müşteri, boş bir ürünün (tişört, sweatshirt, kapüşonlu, abiye, kot ceket) üzerine kendi görselini, atölyenin hazır desenlerini ya da yazısını **istediği yere ve boyuta** yerleştirir. Ardından tasarımın **flok, varak, su bazlı, DTF/serigrafi ve dijital baskıda** nasıl duracağını anında görür, beş tekniği yan yana karşılaştırır ve teklif ister ya da WhatsApp'tan gönderir.

### Özellikler
- **Baskı önizleme editörü** (`/tasarla`):
  - Ürün seçimi: gerçek fotoğraflı ve çizim ürünler; renk, ön ve arka yüz.
  - Tasarım ekleme: görsel yükleme, hazır desen kütüphanesi, yazı (4 yazı tipi).
  - Düzenleme: sürükle, büyüt, döndür, aynala, katman sırası; ölçüler **santimetre** olarak gösterilir.
  - **Baskı alanı:** "Kare alan" ya da "Tüm ürün (kollar dahil)" seçilebilir. Tüm ürün modunda tasarım ürün silüetine göre kırpılır; sol kol, sağ kol ve sol göğüs için hazır yerleşimler var.
  - **5 baskı tekniği simülasyonu:**
    - Flok: kadife dokusu ve kabarıklık.
    - Varak: altın, gümüş, bakır ve rose metalik.
    - Su bazlı: kumaşa işlemiş görünüm.
    - DTF: canlı ve parlak.
    - Dijital: fotoğraf baskı.
  - **Karşılaştır:** aynı tasarım 5 teknikte yan yana.
  - **Paylaşım:** PNG indir, WhatsApp'a gönder, doğrulamalı **teklif formu**.
- **Hazır ürünler** (`/hazir-urunler`): hazır tasarımlı ürünler; renk, beden ve adet seçilip WhatsApp'tan sipariş verilir ya da önizlemede düzenlenir.
- **Referanslar** (`/referanslar`): teknik ve ürün türüne göre filtrelenebilir galeri.
- **Hakkımızda ve KVKK aydınlatma metni.**
- **3 tema:** Butik, Sokak, Minimal.
  - Varsayılan tema admin panelinden seçilir.
  - Sunum için adrese `?tema=sokak` gibi bir parametre eklenebilir (oturum boyunca geçerli); `?tema=varsayilan` sıfırlar.
- **Yönetim paneli:**
  - Teklif talepleri: listele, ara/filtrele, durum güncelle, sil.
  - Ürünler ve renkler, hazır ürünler, desenler, referanslar: tam CRUD.
  - Baskı teknikleri, site ayarları ve tema, şifre değiştirme.

## Teknolojiler

| Katman | Kullanılan |
|---|---|
| Sunucu | Node.js 20+, Express 4 (MVC düzeni) |
| Görünüm | EJS şablonları, saf CSS (tema = CSS değişkenleri) |
| Veritabanı | MySQL 8, `mysql2/promise`, parametreli SQL (ORM yok) |
| Oturum / güvenlik | `express-session` + `express-mysql-session`, `bcryptjs`, `helmet` (CSP), CSRF anahtarı, istek sınırlama |
| Doğrulama | `express-validator` (sunucu) + istemci tarafı kontroller |
| Dosya yükleme | `multer` (yalnızca PNG/JPG/WEBP, 6 MB) |
| Editör | Fabric.js 6.9.1 (`public/vendor`), Canvas 2D efektleri |
| Yayın | Cloudflare arkasında bir sunucu (ters vekil → Node.js), Let's Encrypt SSL |

## Klasör yapısı

```
app.js / server.js        Express kurulumu ve başlatma
config/                   veritabanı havuzu, yollar, sabit listeler (tema, kalıp, durum)
routes/                   site.js (herkese açık), admin.js (yönetim)
controllers/              site, design (editör + teklif API), ready (hazır ürünler), admin/*
models/                   her tablo için SQL fonksiyonları
middleware/               csrf, auth, locals (ayarlar/tema), upload, rateLimit
validators/               express-validator kuralları
views/                    EJS: site/*, admin/*, partials/*
public/js/                garments.js (ürünler), effects.js (baskı efektleri), editor.js, scene.js, home.js, ready.js
public/img/garments/      fotoğraflı ürünlerin gri tonlu, arka planı kaldırılmış PNG'leri
public/seed/              atölyenin desenleri ve referans fotoğrafları
database/                 schema.sql, seed.sql, seed-ready.sql, migrations/*.sql
scripts/                  db-init.js, create-admin.js, make-zip.ps1
deploy/                   ters vekil ayarı (web.config) ve sunucu kurulum betikleri
docs/                     PLAN.md, KOD_REHBERI.md, SUNUM.md, brief/
```

## Yerelde çalıştırma

1. Gereksinimler: Node.js 20+ ve MySQL 8.
2. Bağımlılıklar:
   ```bash
   npm install
   ```
3. MySQL'de veritabanı ve kullanıcı oluşturun:
   ```sql
   CREATE DATABASE serpilemprime CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;
   CREATE USER 'serpilemprime'@'localhost' IDENTIFIED BY 'guclu-bir-sifre';
   GRANT ALL PRIVILEGES ON serpilemprime.* TO 'serpilemprime'@'localhost';
   ```
4. `.env.example` dosyasını `.env` olarak kopyalayıp değerleri doldurun. Yerelde `NODE_ENV=development` ve `SITE_URL=http://127.0.0.1:3023` kullanın.
5. Tabloları, başlangıç verilerini ve taşımaları yükleyin:
   ```bash
   npm run db:init
   ```
6. Başlatın ve http://127.0.0.1:3023 adresini açın:
   ```bash
   npm start
   ```
7. Yönetim paneli: `/admin/giris`. İlk yönetici, `.env`'deki `ADMIN_USERNAME` / `ADMIN_PASSWORD` ile ilk açılışta otomatik oluşur.
   - Şifreyi değiştirmek için: `npm run create-admin -- admin YeniSifre123`

## Veritabanı

| Tablo | Açıklama | İşlemler |
|---|---|---|
| `products`, `product_colors` | Önizlemedeki boş ürünler ve renkleri | Tam CRUD (admin) |
| `ready_products` | Hazır ürünler (ürün + desen + teknik + bedenler) | Tam CRUD (admin) |
| `patterns` | Hazır desen kütüphanesi | Tam CRUD (görsel yüklemeli) |
| `gallery_items` | Referans işler | Tam CRUD (görsel yüklemeli) |
| `design_requests` | Teklif talepleri | Ekleme (müşteri formu), listeleme/güncelleme/silme (admin) |
| `techniques` | Baskı teknikleri | Listeleme, güncelleme |
| `settings` | Tema, iletişim, sayfa metinleri | Güncelleme |
| `admins`, `sessions`, `schema_migrations` | Yönetici, oturum, uygulanan taşımalar | — |

Şema `database/schema.sql`, başlangıç verileri `seed.sql` ve `seed-ready.sql`, sonradan eklenen değişiklikler `database/migrations/` klasöründe. `npm run db:init` hepsini sırayla ve yalnızca bir kez uygular.

## Canlıya alma

Site Cloudflare arkasındaki bir sunucuda çalışır.

1. Kod sunucudaki site klasörüne kopyalanır, ardından `npm ci --omit=dev` ve `.env` oluşturulur (repoda yok).
2. `node scripts\db-init.js` çalıştırılır.
3. `deploy\install.ps1` iki şey kurar:
   - Uygulamayı açılışta başlatan, çökerse yeniden açan zamanlanmış görev (`deploy\start.cmd`).
   - Web sunucusunda yalnızca `serpilemprime.com` ve `www` adlarına cevap veren site. `deploy\web.config` istekleri `127.0.0.1:3023`'e iletir; HTTP→HTTPS ve www yönlendirmesi de buradadır.
4. DNS: Cloudflare'de `@` ve `www` A kaydı sunucu IP'sine, proxy açık.
5. SSL: win-acme ile Let's Encrypt sertifikası, SNI ile bağlı, otomatik yenilenir.
6. Güncelleme: dosyalar kopyalanır, gerekirse `node scripts\db-init.js`, sonra `deploy\restart.ps1`.

## Güvenlik notları
- **Gizli bilgiler:** `.env` repoya ve teslim ZIP'ine konmaz; örnek değerler `.env.example`'da.
- **SQL:** tüm sorgular parametreli (`?`); SQL enjeksiyonuna kapalı.
- **Şifreler:** bcrypt ile özetlenir. Giriş denemeleri sınırlıdır; girişte oturum yenilenir.
- **CSRF:** her POST formunda ve API isteğinde CSRF anahtarı zorunlu.
- **HTTP başlıkları:** `helmet` ile Content-Security-Policy ve diğer güvenlik başlıkları.
- **Dosya yükleme:** yalnızca görsel MIME tipleri ve boyut sınırı. Teklif önizlemeleri PNG imzasıyla doğrulanır.

## Yapay zekâ kullanımı
- **Claude Code (Anthropic):**
  - Planlama, kodun yazılması ve gözden geçirilmesi.
  - SVG ürün çizimleri ve baskı efekti algoritmaları.
  - Sunucu kurulumu, dokümanlar.
- **Görsel üretim aracı:** gerçekçi kapüşonlu, abiye ve kot ceket fotoğrafları. Tişört ve sweatshirt fotoğrafları Unsplash lisanslı stok görsellerdir.
- **İnceleme:** kodun tamamı incelendi ve açıklanabilir durumda. Ayrıntılar için `docs/KOD_REHBERI.md`.

## Görseller ve lisanslar
- **Desenler ve referans fotoğrafları:** Serpil Emprime'nin kendi işleri, müşteri izniyle.
- **Tişört ve sweatshirt fotoğrafları:** Unsplash Lisansı, ticari kullanım serbest.
- **Kapüşonlu, abiye ve kot ceket görselleri:** yapay zekâ ile üretildi.
- **Fabric.js:** MIT lisanslı.
- **Yazı tipleri:** Google Fonts, OFL lisanslı.

## Teslim (Blackboard)
`scripts/make-zip.ps1 -OgrenciNo 123456789 -AdSoyad Umutcan_Batasul` komutu `OgrenciNo_Ad_Soyad.zip` dosyasını üretir.
- ZIP'e girenler: kaynak kod, SQL dosyaları, `.env.example`, README, `docs/` (brief kanıtı dahil).
- ZIP'e girmeyenler: `node_modules`, `.git`, `.env`, `uploads`, `logs`.
