-- 002: Gerçek fotoğraflı ürün kalıpları
-- products.shape ENUM'dan VARCHAR'a çevrilir (yeni kalıplar için), fotoğraflı ürünler ve renkleri eklenir,
-- hazır ürünler daha gerçekçi görünen fotoğraflı ürünlere taşınır. Tekrar çalıştırılması zararsızdır.
SET NAMES utf8mb4;

ALTER TABLE products MODIFY shape VARCHAR(30) NOT NULL;

INSERT INTO products (name, slug, shape, description, sort_order)
SELECT * FROM (
  SELECT 'Tişört (Fotoğraf)' AS name, 'tisort-foto' AS slug, 'tshirt_foto' AS shape, 'Gerçek ürün fotoğrafı üzerinde önizleme. Ön yüz.' AS description, 0 AS sort_order UNION ALL
  SELECT 'Sweatshirt (Fotoğraf)', 'sweatshirt-foto', 'sweat_foto', 'Gerçek ürün fotoğrafı üzerinde önizleme. Ön yüz.', 0 UNION ALL
  SELECT 'Kapüşonlu (Fotoğraf)', 'kapusonlu-foto', 'hoodie_foto', 'Gerçekçi ürün görseli üzerinde önizleme. Ön yüz.', 0 UNION ALL
  SELECT 'Abiye (Fotoğraf)', 'abiye-foto', 'abiye_foto', 'Gerçekçi abiye görseli üzerinde önizleme. Ön yüz.', 0 UNION ALL
  SELECT 'Kot Ceket (Fotoğraf)', 'kot-ceket-foto', 'kot_foto', 'Gerçekçi kot ceket görseli üzerinde sırt baskısı önizlemesi.', 0
) AS yeni
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = yeni.slug);

-- Fotoğraflı ürünler listede önce gelsin: fotoğraflılar 1-5, çizimler 11-15
UPDATE products SET sort_order = CASE slug
  WHEN 'tisort-foto' THEN 1 WHEN 'sweatshirt-foto' THEN 2 WHEN 'kapusonlu-foto' THEN 3 WHEN 'abiye-foto' THEN 4 WHEN 'kot-ceket-foto' THEN 5
  WHEN 'tisort' THEN 11 WHEN 'sweatshirt' THEN 12 WHEN 'kapusonlu' THEN 13 WHEN 'abiye' THEN 14 WHEN 'kot-ceket' THEN 15
  ELSE sort_order END;
UPDATE products SET name = CONCAT(name, ' (Çizim)') WHERE slug IN ('tisort', 'sweatshirt', 'kapusonlu', 'abiye', 'kot-ceket') AND name NOT LIKE '%(Çizim)';

-- Renkleri çizim karşılığından kopyala (henüz rengi olmayan fotoğraflı ürünlere)
INSERT INTO product_colors (product_id, name, hex, sort_order)
SELECT f.id, c.name, c.hex, c.sort_order
FROM products f
JOIN products s ON s.slug = REPLACE(f.slug, '-foto', '')
JOIN product_colors c ON c.product_id = s.id
WHERE f.slug LIKE '%-foto'
  AND NOT EXISTS (SELECT 1 FROM product_colors x WHERE x.product_id = f.id);

-- Hazır ürünleri fotoğraflı karşılıklarına taşı (renk adına göre eşleştirerek)
UPDATE ready_products r
JOIN products s ON s.id = r.product_id AND s.slug NOT LIKE '%-foto'
JOIN products f ON f.slug = CONCAT(s.slug, '-foto')
LEFT JOIN product_colors sc ON sc.id = r.default_color_id
LEFT JOIN product_colors fc ON fc.product_id = f.id AND fc.name = sc.name
SET r.product_id = f.id, r.default_color_id = fc.id;
