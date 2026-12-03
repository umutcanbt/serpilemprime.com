# Sunum Metni (5–7 dakika)

Canlı site: https://serpilemprime.com. Sunumdan önce iki sekme açık olsun: ana sayfa ve `/admin` (giriş yapılmış).
Temayı göstermek için adrese `?tema=sokak` ve `?tema=minimal` eklemek yeterli; `?tema=varsayilan` ile geri dönülür.

---

## 01 · Müşteri (~40 sn)
> "Müşterim **Serpil Emprime**; tişört, sweatshirt, abiye, tesettür ve kot ürünlere **flok, varak, su bazlı, DTF ve dijital** baskı yapan bir emprime atölyesi. Bir web siteleri yoktu; müşterileriyle tasarımları WhatsApp'tan fotoğraf göndererek konuşuyorlardı. Müşteri baskının ürün üzerinde nasıl duracağını sipariş vermeden göremiyordu."

## 02 · Brief (~40 sn)
> "Dükkân sahibiyle WhatsApp'tan görüştüm (ekran görüntüleri `docs/brief/` klasöründe). İstenenler:
> 1. Müşteri boş bir ürüne istediği modeli **istediği yerde ve boyutta** görebilsin.
> 2. Aynı modelin **flok, varak, su bazlı** gibi baskılarda nasıl duracağı da görülebilsin.
> 3. Hedef kitlede öncelik **bireysel müşteri**.
> 4. Sayfalar: ana sayfa, hakkımızda, referanslar ve baskı önizleme ekranı."

## 03 · Çözüm (~50 sn)
> "Aldığım kararlar:
> - **Baskı önizleme editörü:** gerçek fotoğraflı ürünler ve renk seçimi; tasarım santimetre ölçüsüyle gösteriliyor.
> - **Baskı alanı:** 'kare alan' ya da 'tüm ürün' modu; tüm ürün modunda kollara da baskı yapılabiliyor, ürün dışı otomatik kırpılıyor.
> - **5 tekniğin simülasyonu** ve hepsini yan yana gösteren **Karşılaştır** ekranı.
> - **Hazır desen kütüphanesi:** atölyenin kendi 20 deseni.
> - **Sipariş yolları:** **Hazır ürünler** sayfası, **WhatsApp'tan sipariş** ve doğrulamalı **teklif formu**.
> - **Tema:** müşteriye 3 tasarım sundum (Butik, Sokak, Minimal); temayı yönetim panelinden kendisi seçiyor."

## 04 · Canlı demo (~2 dk)
1. **Ana sayfa:** kahraman alanında tişört teknikler arasında dönüyor. Teknik kartlarını ve hazır ürünleri göster.
2. **Baskı Önizleme:**
   - Tişört (gerçekçi) seç, renk olarak **Siyah**.
   - **Desen seç** → "Şal Deseni Buket". Köşeden büyüt ve döndür; cm göstergesine dikkat çek.
   - Teknik: **Varak** → metal rengini **Gümüş** yap.
   - **Tüm ürün** → **Yazı ekle**, yazıyı "Serpil" yap → seçili tasarım panelinde **Sol kol**.
   - **Karşılaştır:** 5 tekniği yan yana göster, birini seç.
3. **Teklif iste:**
   - Önce telefonu `123` yazıp hatayı göster (doğrulama).
   - Sonra doğru bilgilerle gönder → talep numarası.
   - "WhatsApp'a gönder" butonunu göster.
4. **Hazır Ürünler:** renk ve beden değiştir → "WhatsApp'tan sipariş ver" mesajını göster.
5. **Admin paneli:**
   - Talepler → az önceki talebi aç, durumu "Teklif verildi" yap, kaydet.
   - **Desenler** → yeni desen ekle (CRUD).
   - **Site ayarları** → temayı **Sokak** yap → siteyi yenile.

## 05 · Teknik yapı (~50 sn)
> "Node.js ve Express ile MVC düzeni kurdum: rotalar, controller'lar, modeller ve EJS görünümler. Veritabanı MySQL; ORM yerine **parametreli SQL** kullandım.
> - **CRUD:** ürünler, renkler, hazır ürünler, desenler, referanslar ve teklif talepleri tam CRUD.
> - **Güvenlik:**
>   - Doğrulama hem tarayıcıda hem sunucuda (express-validator).
>   - Şifreler bcrypt ile özetleniyor; CSRF koruması ve dosya tipi kontrolü var.
> - **Editör:** Fabric.js ve Canvas üzerinde; baskı efektlerini piksel işleyerek kendim yazdım.
> - **Yayın:** site Cloudflare arkasındaki bir sunucuda çalışıyor; HTTPS Let's Encrypt ile."

## 06 · Yapay zekâ kullanımı (~30 sn)
> "**Claude Code**'u planlama, kod yazma, SVG ürün çizimleri, efekt algoritmaları ve sunucu kurulumunda kullandım. Kapüşonlu, abiye ve kot ceket görsellerini bir görsel üretim aracına ürettirdim; tişört ve sweatshirt fotoğrafları lisanslı stok görseller. Kodun her bölümünü inceledim; `docs/KOD_REHBERI.md` bu incelemenin özeti."

## 07 · Değer katma (~30 sn)
> "Önceden müşteri baskıyı ancak üretimden sonra görüyordu. Şimdi:
> - Siparişten önce ürün üzerinde, **gerçek ölçüde** görüyor ve tekniği bilerek seçiyor.
> - Atölye, gelen talepleri **önizleme görseliyle birlikte** tek panelden takip ediyor; WhatsApp'taki fotoğraf karmaşası azalıyor.
> - Hazır ürünler sayfası yeni bir satış kanalı oldu."
>
> *(Varsa: müşterinin kısa geri bildirimini burada göster.)*
