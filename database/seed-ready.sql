-- Hazır ürün örnekleri (seed.sql'den sonra çalışır; desen ve ürün id'leri seed.sql ile eşleşir).
-- Fiyatlar boş bırakıldı: müşteri WhatsApp'tan fiyat sorar. Admin panelinden fiyat girilebilir.
SET NAMES utf8mb4;

INSERT INTO ready_products (title, description, product_id, pattern_id, technique_id, technique_option, default_color_id, sizes, design_scale, sort_order) VALUES
 ('Altın Varak Şal Deseni Tişört', 'Siyah tişörtte göğüs boyunca altın varak şal (paisley) deseni.', 1, 1, 2, 'altin',
   (SELECT id FROM product_colors WHERE product_id = 1 AND name = 'Siyah' LIMIT 1), 'S,M,L,XL,XXL', 0.70, 1),
 ('Stay Wild Flok Sweatshirt', 'Kadife dokulu krem flok yazı, yumuşak şardonlu sweatshirt.', 2, 6, 1, '#F4EBDD',
   (SELECT id FROM product_colors WHERE product_id = 2 AND name = 'Lacivert' LIMIT 1), 'S,M,L,XL,XXL', 0.55, 2),
 ('Dantel Kalp Varak Abiye', 'Abiyenin göğüs ve yaka bölümüne altın varak dantel motifi.', 4, 7, 2, 'altin',
   (SELECT id FROM product_colors WHERE product_id = 4 AND name = 'Siyah' LIMIT 1), '36,38,40,42,44,46', 0.55, 3),
 ('Sea of Roses DTF Kapüşonlu', 'Canlı renkli sanat baskısı, koyu kapüşonlu üzerinde DTF.', 3, 19, 4, NULL,
   (SELECT id FROM product_colors WHERE product_id = 3 AND name = 'Siyah' LIMIT 1), 'S,M,L,XL,XXL', 0.75, 4),
 ('Sonsuz Düğüm Gümüş Varak Kot Ceket', 'Kot ceketin sırtına gümüş varak bordür.', 5, 17, 2, 'gumus',
   (SELECT id FROM product_colors WHERE product_id = 5 AND name = 'Koyu İndigo' LIMIT 1), 'S,M,L,XL', 0.90, 5),
 ('Zen Bonsai Dijital Tişört', 'Fotoğraf kalitesinde dijital baskı, ekru tişört.', 1, 14, 5, NULL,
   (SELECT id FROM product_colors WHERE product_id = 1 AND name = 'Bej' LIMIT 1), 'S,M,L,XL,XXL', 0.80, 6),
 ('Chic Girl Siyah Flok Tişört', 'Pudra tişörtte siyah flok yazı.', 1, 8, 1, '#1A1A1A',
   (SELECT id FROM product_colors WHERE product_id = 1 AND name = 'Pudra' LIMIT 1), 'XS,S,M,L,XL', 0.75, 7),
 ('Gravür Şakayık Su Bazlı Sweatshirt', 'Ekru sweatshirtte kumaşa işleyen su bazlı çiçek baskısı.', 2, 5, 3, NULL,
   (SELECT id FROM product_colors WHERE product_id = 2 AND name = 'Ekru' LIMIT 1), 'S,M,L,XL,XXL', 0.75, 8);
