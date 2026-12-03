-- Başlangıç verileri: ürünler, renkler, baskı teknikleri, desenler, referanslar, ayarlar.
-- Admin kullanıcısı burada DEĞİL, .env'deki ADMIN_USERNAME / ADMIN_PASSWORD ile ilk açılışta oluşturulur.

SET NAMES utf8mb4;

INSERT INTO products (id, name, slug, shape, description, sort_order) VALUES
 (1, 'Tişört',       'tisort',     'tshirt',     'Bisiklet yaka, %100 pamuk. Ön ve arka yüze baskı.', 1),
 (2, 'Sweatshirt',   'sweatshirt', 'sweatshirt', 'Uzun kollu, şardonlu iç yüzey. Ön ve arka yüze baskı.', 2),
 (3, 'Kapüşonlu',    'kapusonlu',  'hoodie',     'Kanguru cepli, kapüşonlu sweatshirt.', 3),
 (4, 'Abiye / Elbise','abiye',     'abiye',      'Uzun kollu abiye ve elbiselere göğüs, etek ve sırt baskısı.', 4),
 (5, 'Kot Ceket',    'kot-ceket',  'kot',        'Kot ceket ve kimonolara, özellikle sırta büyük baskı.', 5);

INSERT INTO product_colors (product_id, name, hex, sort_order) VALUES
 (1,'Beyaz','#F7F7F5',1),(1,'Siyah','#1D1D1F',2),(1,'Lacivert','#1F2A44',3),(1,'Gri Melanj','#B8BBBE',4),
 (1,'Kırmızı','#B3262E',5),(1,'Bej','#D9C7A7',6),(1,'Haki','#5E6B4A',7),(1,'Pudra','#E8C5C1',8),
 (2,'Beyaz','#F7F7F5',1),(2,'Siyah','#1D1D1F',2),(2,'Gri Melanj','#B8BBBE',3),(2,'Lacivert','#1F2A44',4),
 (2,'Bordo','#6B1E2C',5),(2,'Ekru','#EFE8D8',6),
 (3,'Siyah','#1D1D1F',1),(3,'Antrasit','#3A3D42',2),(3,'Gri Melanj','#B8BBBE',3),(3,'Lacivert','#1F2A44',4),
 (3,'Haki','#5E6B4A',5),(3,'Ekru','#EFE8D8',6),
 (4,'Siyah','#1B1A1C',1),(4,'Kahve','#4A3426',2),(4,'Lacivert','#1E2740',3),(4,'Bordo','#5E1A27',4),
 (4,'Zümrüt','#1F5E4B',5),(4,'Vizon','#8C7A6B',6),(4,'Pudra','#E3C3BD',7),
 (5,'Açık Mavi','#8FA9C8',1),(5,'Orta Mavi','#4F6E95',2),(5,'Koyu İndigo','#23344F',3),(5,'Siyah Kot','#2B2B2E',4),
 (5,'Beyaz Kot','#ECECE6',5);

INSERT INTO techniques (id, name, effect, short_description, description, best_for, sort_order) VALUES
 (1, 'Flok', 'flok',
  'Kadife dokulu, hafif kabarık baskı.',
  'Flok baskıda desen, kumaşın üzerine kadifemsi lifler halinde aktarılır. Dokunulduğunda yumuşak ve hafif kabarık hissedilir; tek renkli yazı ve desenlerde çok şık durur.',
  'Yazılar, logolar, tek renkli desenler', 1),
 (2, 'Varak', 'varak',
  'Altın, gümüş veya bakır metalik folyo.',
  'Varak baskıda desen, metalik bir folyo ile kumaşa sabitlenir. Işıkta parlayan altın, gümüş, bakır ve rose tonları özellikle abiye, tesettür ve kot ürünlerde zarif bir vurgu sağlar.',
  'Abiye, kot, dantel ve bordür desenleri', 2),
 (3, 'Su Bazlı', 'su_bazli',
  'Kumaşa işleyen, yumuşak tuşeli mat baskı.',
  'Su bazlı boya kumaşın üzerinde katman oluşturmaz, liflerin içine işler. Tuşesi yumuşaktır, kumaş nefes almaya devam eder. Açık renkli kumaşlarda en canlı sonucu verir.',
  'Açık renk tişörtler, geniş yüzeyli desenler', 3),
 (4, 'DTF / Serigrafi', 'dtf',
  'Canlı, net ve dayanıklı renkler.',
  'DTF baskıda çok renkli tasarım önce özel bir filme basılır, sonra ısı ile kumaşa aktarılır. Serigrafide ise her renk elekle basılır. İkisi de canlı renk verir ve yıkamaya dayanıklıdır; koyu zeminlerde de parlak görünür.',
  'Çok renkli logolar, slogan tişörtleri, koyu zeminler', 4),
 (5, 'Dijital Baskı', 'dijital',
  'Fotoğraf ve resimler tüm renk geçişleriyle.',
  'Dijital baskıda fotoğraf veya resim, tüm renk geçişleri korunarak doğrudan kumaşa basılır. "Tişörte resim bastırma" ve kişiye özel hediyeler için en uygun yöntemdir.',
  'Fotoğraflar, resimler, kişiye özel hediyeler', 5);

INSERT INTO patterns (title, category, image_path, remove_white, sort_order) VALUES
 ('Şal Deseni Buket',        'Dantel & Etnik', '/seed/patterns/desen-01.jpg', 1, 1),
 ('La Vie Boulevards',       'Yazı & Slogan',  '/seed/patterns/desen-02.jpg', 1, 2),
 ('Simple is Chic',          'Yazı & Slogan',  '/seed/patterns/desen-03.jpg', 1, 3),
 ('Barok Bordür',            'Dantel & Etnik', '/seed/patterns/desen-04.jpg', 1, 4),
 ('Gravür Şakayık',          'Çiçek',          '/seed/patterns/desen-05.jpg', 1, 5),
 ('Stay Wild & Free',        'Yazı & Slogan',  '/seed/patterns/desen-06.jpg', 1, 6),
 ('Dantel Kalp Yaka',        'Dantel & Etnik', '/seed/patterns/desen-07.jpg', 1, 7),
 ('Chic Girl',               'Yazı & Slogan',  '/seed/patterns/desen-08.jpg', 1, 8),
 ('Pastel Zambak',           'Çiçek',          '/seed/patterns/desen-09.jpg', 1, 9),
 ('Sarmaşık Gül',            'Çiçek',          '/seed/patterns/desen-10.jpg', 1, 10),
 ('Siyah Buket',             'Çiçek',          '/seed/patterns/desen-11.jpg', 1, 11),
 ('Paris Sokakları',         'Sanat',          '/seed/patterns/desen-12.jpg', 1, 12),
 ('Keep Your Fear',          'Yazı & Slogan',  '/seed/patterns/desen-13.jpg', 1, 13),
 ('Zen Bonsai',              'Sanat',          '/seed/patterns/desen-14.jpg', 1, 14),
 ('Kelebek Manifesto',       'Yazı & Slogan',  '/seed/patterns/desen-15.jpg', 1, 15),
 ('Orkide Dalı',             'Çiçek',          '/seed/patterns/desen-16.jpg', 1, 16),
 ('Sonsuz Düğüm Bordür',     'Dantel & Etnik', '/seed/patterns/desen-17.jpg', 1, 17),
 ('Tüy Demeti',              'Sanat',          '/seed/patterns/desen-18.jpg', 1, 18),
 ('Sea of Roses',            'Sanat',          '/seed/patterns/desen-19.jpg', 0, 19),
 ('Başak Dökümü',            'Dantel & Etnik', '/seed/patterns/desen-20.jpg', 1, 20);

INSERT INTO gallery_items (title, description, image_path, technique_id, product_shape, is_featured, sort_order) VALUES
 ('Kadife abiye, göğüs ve etek deseni', 'Siyah kadife abiyede göğüs ve etek boyunca uygulanan desen.', '/seed/gallery/is-01.jpg', 2, 'abiye', 1, 1),
 ('Kot kimono, altın varak', 'Kot kumaş kimonoda ön yüz boyunca altın varak motifler.', '/seed/gallery/is-02.jpg', 2, 'kot', 1, 2),
 ('Gömlek ceket, motif baskı', 'Vizon gömlek cekette tekrarlı çiçek motifi.', '/seed/gallery/is-03.jpg', 1, NULL, 1, 3),
 ('Elbise, figürlü sanat baskısı', 'Kahve elbisede tablodan uyarlanan figürlü baskı.', '/seed/gallery/is-04.jpg', 5, 'abiye', 1, 4);

INSERT INTO settings (setting_key, setting_value) VALUES
 ('theme', 'minimal'),
 ('site_title', 'Serpil Emprime'),
 ('tagline', 'Kumaşa baskıda atölye işçiliği'),
 ('hero_title', 'Tasarımını kumaşa basılmadan önce gör.'),
 ('hero_subtitle', 'Tişört, sweatshirt, kapüşonlu, abiye ya da kot ceket... Ürünü ve rengini seç, kendi görselini ya da desenlerimizden birini istediğin yere istediğin boyutta yerleştir; flok, varak, su bazlı, DTF ve dijital baskıda nasıl duracağını anında gör.'),
 ('about_title', 'Serpil Emprime Hakkında'),
 ('about_text', 'Serpil Emprime, tekstil ürünlerine baskı yapan bir emprime atölyesidir. Tişört ve sweatshirtten abiye, tesettür giyim ve kot ürünlere kadar farklı kumaşlara flok, varak, su bazlı, DTF/serigrafi ve dijital baskı uygular.\n\nBireysel müşteriler kendi tasarımlarını tek adetten itibaren bastırabilir; üreticiler ve butikler için desen hazırlama ve toplu baskı hizmeti verilir.\n\nBu sitedeki baskı önizleme ekranı sayesinde tasarımınızın kumaş üzerinde nasıl duracağını sipariş vermeden önce görebilir, farklı baskı tekniklerini yan yana karşılaştırabilirsiniz.'),
 ('phone', ''),
 ('whatsapp', ''),
 ('email', ''),
 ('address', ''),
 ('instagram', ''),
 ('working_hours', ''),
 ('maps_embed', '');
