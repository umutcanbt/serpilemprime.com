-- serpilemprime.com veritabanı şeması (MySQL 8)
-- Çalıştırma: npm run db:init   (veya)   mysql -u KULLANICI -p serpilemprime < database/schema.sql

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS admins (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Önizleme ekranındaki boş ürünler
CREATE TABLE IF NOT EXISTS products (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(80)  NOT NULL,
  slug        VARCHAR(80)  NOT NULL UNIQUE,
  shape       VARCHAR(30)  NOT NULL,  -- public/js/garments.js içindeki kalıp anahtarı
  description VARCHAR(500) NULL,
  is_active   TINYINT(1)   NOT NULL DEFAULT 1,
  sort_order  INT          NOT NULL DEFAULT 0,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

CREATE TABLE IF NOT EXISTS product_colors (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id INT UNSIGNED NOT NULL,
  name       VARCHAR(40)  NOT NULL,
  hex        CHAR(7)      NOT NULL,
  sort_order INT          NOT NULL DEFAULT 0,
  CONSTRAINT fk_color_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Baskı teknikleri. effect = önizlemedeki görsel efektin anahtarı
CREATE TABLE IF NOT EXISTS techniques (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name              VARCHAR(60)  NOT NULL,
  effect            ENUM('flok','varak','su_bazli','dtf','dijital') NOT NULL UNIQUE,
  short_description VARCHAR(200) NOT NULL,
  description       TEXT NULL,
  best_for          VARCHAR(200) NULL,
  is_active         TINYINT(1)   NOT NULL DEFAULT 1,
  sort_order        INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Hazır desen kütüphanesi
CREATE TABLE IF NOT EXISTS patterns (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(100) NOT NULL,
  category     VARCHAR(40)  NOT NULL,
  image_path   VARCHAR(255) NOT NULL,
  remove_white TINYINT(1)   NOT NULL DEFAULT 1,
  is_active    TINYINT(1)   NOT NULL DEFAULT 1,
  sort_order   INT          NOT NULL DEFAULT 0,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Referans işler (galeri)
CREATE TABLE IF NOT EXISTS gallery_items (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(120) NOT NULL,
  description   VARCHAR(500) NULL,
  image_path    VARCHAR(255) NOT NULL,
  technique_id  INT UNSIGNED NULL,
  product_shape VARCHAR(20)  NULL,
  is_featured   TINYINT(1)   NOT NULL DEFAULT 0,
  sort_order    INT          NOT NULL DEFAULT 0,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_gallery_technique FOREIGN KEY (technique_id) REFERENCES techniques(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Teklif talepleri (müşteri önizleme ekranından gönderir)
CREATE TABLE IF NOT EXISTS design_requests (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_name    VARCHAR(80)  NOT NULL,
  phone            VARCHAR(20)  NOT NULL,
  email            VARCHAR(120) NULL,
  product_id       INT UNSIGNED NULL,
  product_name     VARCHAR(80)  NOT NULL,
  color_name       VARCHAR(40)  NOT NULL,
  color_hex        CHAR(7)      NOT NULL,
  technique_id     INT UNSIGNED NULL,
  technique_name   VARCHAR(60)  NOT NULL,
  technique_option VARCHAR(40)  NULL,
  quantity         INT UNSIGNED NOT NULL,
  sizes            VARCHAR(200) NULL,
  note             TEXT NULL,
  preview_front    VARCHAR(255) NULL,
  preview_back     VARCHAR(255) NULL,
  design_json      MEDIUMTEXT NULL,
  status           ENUM('yeni','inceleniyor','teklif_verildi','uretimde','tamamlandi','iptal') NOT NULL DEFAULT 'yeni',
  admin_note       TEXT NULL,
  kvkk_approved    TINYINT(1)   NOT NULL DEFAULT 0,
  ip               VARCHAR(45)  NULL,
  created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME     NULL ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  CONSTRAINT fk_request_product   FOREIGN KEY (product_id)   REFERENCES products(id)   ON DELETE SET NULL,
  CONSTRAINT fk_request_technique FOREIGN KEY (technique_id) REFERENCES techniques(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Hazır ürünler: atölyenin önceden hazırladığı ürün + desen + teknik kombinasyonları.
-- Varyasyonlar: renk (temel ürünün renkleri), beden (sizes), adet. Sipariş WhatsApp'tan verilir.
CREATE TABLE IF NOT EXISTS ready_products (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title            VARCHAR(120) NOT NULL,
  description      VARCHAR(500) NULL,
  product_id       INT UNSIGNED NOT NULL,
  pattern_id       INT UNSIGNED NULL,
  technique_id     INT UNSIGNED NOT NULL,
  technique_option VARCHAR(40)  NULL,
  default_color_id INT UNSIGNED NULL,
  sizes            VARCHAR(120) NOT NULL DEFAULT 'S,M,L,XL',
  price            DECIMAL(10,2) NULL,
  design_scale     DECIMAL(4,2) NOT NULL DEFAULT 0.80,
  is_active        TINYINT(1)   NOT NULL DEFAULT 1,
  sort_order       INT          NOT NULL DEFAULT 0,
  created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ready_product   FOREIGN KEY (product_id)       REFERENCES products(id)       ON DELETE CASCADE,
  CONSTRAINT fk_ready_pattern   FOREIGN KEY (pattern_id)       REFERENCES patterns(id)       ON DELETE SET NULL,
  CONSTRAINT fk_ready_technique FOREIGN KEY (technique_id)     REFERENCES techniques(id),
  CONSTRAINT fk_ready_color     FOREIGN KEY (default_color_id) REFERENCES product_colors(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Site ayarları (tema, iletişim, metinler)
CREATE TABLE IF NOT EXISTS settings (
  setting_key   VARCHAR(60) PRIMARY KEY,
  setting_value TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Uygulanan veritabanı değişiklikleri (database/migrations/*.sql)
CREATE TABLE IF NOT EXISTS schema_migrations (
  name       VARCHAR(120) PRIMARY KEY,
  applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Oturumlar (express-mysql-session)
CREATE TABLE IF NOT EXISTS sessions (
  session_id VARCHAR(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL PRIMARY KEY,
  expires    INT UNSIGNED NOT NULL,
  data       MEDIUMTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin
) ENGINE=InnoDB;
