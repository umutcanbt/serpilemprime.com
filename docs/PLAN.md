# serpilemprime.com — Proje Planı

**Ders:** BİLP2135 Web ve İnternet Programcılığı II — Gerçek Müşteri Web Projesi (bireysel, %20)
**Öğrenci:** Umutcan Batasul · **Müşteri:** Serpil Emprime (tişört, sweat, abiye, kot vb. ürünlere baskı yapan emprime atölyesi)
**Canlı adres:** https://serpilemprime.com · **Sunucu:** Cloudflare arkasında bir sunucu

---

## 1. Müşteri brief'i (özet)

| Konu | Karar |
|---|---|
| İhtiyaç | Müşteri, istediği desen veya modeli boş bir ürünün üzerinde, istediği yerde ve boyutta, farklı baskı teknikleriyle önceden görebilmeli |
| Hedef kitle | Öncelik **bireysel müşteri** (kendi tişörtünü/sweat'ini tasarlayan kişi). İkinci kitle: abiye, tesettür ve kot üreticileri |
| Ürünler | Tişört, sweatshirt, kapüşonlu (hoodie), abiye/elbise, kot ceket |
| Baskı teknikleri | Flok, Varak (folyo), Su bazlı, DTF/Serigrafi, Dijital (normal resim baskısı) |
| Sayfalar | Ana sayfa, Hakkımızda, Referanslar, Baskı önizleme (Tasarla) + yönetim paneli |
| Ekstra | Aynı tasarımı tüm tekniklerde yan yana gösteren **baskı karşılaştırma**, **WhatsApp'a gönder**, atölyenin kendi desenlerinden oluşan **hazır desen kütüphanesi** |
| Görsel stil | 3 hazır tema (Butik / Sokak / Minimal). Temayı **yalnızca admin** panelden değiştirir, ziyaretçi değiştiremez |
| Kanıt | Dükkân sahibiyle yapılan WhatsApp yazışması (ekran görüntüleri `docs/brief/` klasörüne) |

## 2. Teknik mimari

- **Node.js + Express** (MVC düzeni: `routes/` → `controllers/` → `models/` → `views/`)
- **EJS** şablonlar, sunucu tarafında render
- **MySQL 8** (`mysql2/promise`, parametreli sorgular, ORM yok → hocaya satır satır anlatılabilir)
- **Fabric.js** (2D canvas editörü: sürükle, büyüt, döndür, PNG dışa aktar)
- Oturum: `express-session` + `express-mysql-session` · şifre: `bcryptjs` · doğrulama: `express-validator`
- Yükleme: `multer` (yalnızca png/jpg/webp, 5 MB) · güvenlik: `helmet`, CSRF token, `.env`
- Yayın: Cloudflare arkasındaki bir sunucuda; Node `127.0.0.1:3023` portunda (çökerse yeniden başlar), önünde ters vekil; SSL Let's Encrypt

```
serpilemprime.com/
├─ app.js / server.js          Express kurulumu, middleware, route bağlama
├─ config/db.js                MySQL havuzu (pool)
├─ routes/  controllers/  models/
├─ middleware/                 auth, csrf, upload, ayarlar
├─ views/  (layouts, partials, public sayfalar, admin)
├─ public/ css/ js/ img/ garments(SVG) vendor/
├─ uploads/ patterns/ gallery/ requests/
├─ database/ schema.sql  seed.sql
├─ scripts/ create-admin.js  make-zip.ps1
├─ deploy/ web.config  ecosystem.config.js
└─ docs/ PLAN.md  KOD_REHBERI.md  SUNUM.md  brief/
```

## 3. Veritabanı

| Tablo | İçerik | CRUD |
|---|---|---|
| `admins` | kullanıcı adı, bcrypt hash | giriş |
| `products` | ürün adı, slug, SVG anahtarı, açıklama, aktif mi, sıra | ✅ tam |
| `product_colors` | ürüne bağlı renk adı ve hex | ✅ tam |
| `techniques` | flok/varak/su bazlı/dtf/dijital, açıklama, efekt anahtarı | listele, güncelle |
| `patterns` | hazır desenler (başlık, kategori, görsel) | ✅ tam |
| `gallery_items` | referans işler (başlık, teknik, ürün türü, görsel) | ✅ tam |
| `design_requests` | **teklif talebi**: ad, telefon, e-posta, ürün, renk, teknik, adet, bedenler, not, önizleme PNG, tasarım JSON, durum | ✅ tam (müşteri ekler, admin listeler, günceller, siler) |
| `settings` | anahtar/değer: aktif tema, iletişim, WhatsApp, metinler | güncelle |

## 4. Baskı önizleme (sitenin kalbi)

1. Ürün seç (5 ürün, SVG ile çizilir) → renk seç → ön/arka yüz
2. Tasarım ekle: **görsel yükle**, **desen kütüphanesinden seç** veya **yazı ekle**
3. Sürükle, büyüt, döndür; baskı alanı kesik çizgiyle gösterilir; boyut **cm** olarak canlı yazılır
4. Her katman için baskı tekniği seçilir, efekt canvas üzerinde gerçek zamanlı uygulanır:
   - **Flok:** tek renk, kadife doku (gürültü) ve hafif kabartma gölgesi
   - **Varak:** altın/gümüş/bakır/rose metalik gradyan ve parlama
   - **Su bazlı:** kumaşa işlemiş görünüm (multiply karışımı, yumuşak, hafif soluk)
   - **DTF / Serigrafi:** canlı renk, net kenar, hafif parlaklık
   - **Dijital:** fotoğraf baskı, tam renk
5. "Beyaz zemini kaldır" anahtarı: desen dosyalarındaki beyaz arka planı şeffaf yapar
6. **Karşılaştır:** aynı tasarım 5 teknikte yan yana
7. **PNG indir**, **WhatsApp'a gönder** (mobilde görselle paylaşım, masaüstünde özet ve link)
8. **Teklif iste:** doğrulamalı form → `design_requests` + önizleme PNG kaydı → talep numarası
9. (Opsiyonel, vakit kalırsa) Three.js ile 3D görünüm

## 5. Admin paneli (`/admin`)

Giriş → Pano (sayılar, son talepler) → Talepler (filtre/arama, durum güncelle, sil) → Ürünler ve Renkler → Desenler → Referanslar → Teknikler → **Site ayarları** (tema seçimi, iletişim, WhatsApp no, metinler)

## 6. Yayınlama

1. Kod sunucudaki site klasörüne kopyalanır, `npm ci --omit=dev`
2. MySQL: `serpilemprime` veritabanı ve yalnızca bu DB'ye yetkili kullanıcı → `npm run db:init` (şema + başlangıç verisi + migration'lar)
3. `.env` sunucuda elle oluşturulur (repoya girmez)
4. `deploy/install.ps1`: uygulamayı açılışta başlatan görev (`deploy/start.cmd`) + web sunucusunda site
5. Web sunucusu: `serpilemprime.com` + `www` için yeni site, `web.config` ile `127.0.0.1:3023`'e ters vekil. Diğer sitelere dokunulmaz
6. DNS: Cloudflare'de `@` ve `www` A kaydı sunucuya, proxy açık
7. win-acme ile SSL; HTTP→HTTPS ve www yönlendirmesi `web.config`'te

## 7. Teslim (Blackboard + GitHub)

- GitHub reposu Umutcan'ın hesabında, herkese açık
- ZIP adı `OgrenciNo_Ad_Soyad.zip`: kaynak kod, `database/*.sql`, `.env.example`, `README.md` (GitHub ve canlı link içinde), `docs/brief/`
  - ZIP'e girmeyecekler: `node_modules`, `.git`, `.env`
- `scripts/make-zip.ps1` paketi otomatik hazırlar

## 8. Sunum (5–7 dk) ve savunma

- `docs/SUNUM.md`: yönergedeki 7 adıma göre konuşma metni (Müşteri → Brief → Çözüm → Canlı demo → Teknik yapı → AI kullanımı → Değer katma)
- `docs/KOD_REHBERI.md`: her dosyanın görevi, bir isteğin baştan sona akışı, CRUD ve doğrulama nerede, hocanın sorabileceği sorular ve cevapları

## 9. Eksik bilgiler (kodlamayı durdurmaz, admin panelden girilir)

- Dükkânın telefonu / WhatsApp numarası, adresi, Instagram'ı, varsa logosu
- Umutcan'ın öğrenci numarası ve GitHub kullanıcı adı
- WhatsApp brief yazışmasının ekran görüntüleri
- Dükkân sahibinden desenlerin sitede yayınlanması için onay
- ~~DNS yönlendirmesi~~ (tamamlandı: Cloudflare)

## 10. Sıra

1. İskelet + DB şeması + seed (desenler ve referans fotoğrafları dahil)
2. Public sayfalar + 3 tema
3. Editör + efektler + karşılaştırma + WhatsApp + teklif formu
4. Admin paneli ve tüm CRUD'lar
5. Sunucuya kurulum, canlıda deneme
6. README, kod rehberi, sunum metni, ZIP
