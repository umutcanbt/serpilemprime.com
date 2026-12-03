// Uygulama genelinde sabit listeler.

// Admin panelinden seçilebilen 3 site teması
const THEMES = [
  { key: 'butik', name: 'Butik', desc: 'Krem, siyah ve altın. Zarif serif başlıklar; varak ve abiye işlerine yakışan atölye havası.' },
  { key: 'sokak', name: 'Sokak', desc: 'Koyu zemin, neon vurgu, kalın yazılar. Kendi tişörtünü tasarlayan genç müşteriye hitap eder.' },
  { key: 'minimal', name: 'Minimal', desc: 'Beyaz zemin, ince çizgiler, bol boşluk. Desenler ve ürünler öne çıkar.' }
];

// Önizleme ekranında çizilebilen ürün kalıpları (public/js/garments.js ile eşleşir)
const SHAPES = [
  { key: 'tshirt_foto', name: 'Tişört — gerçek fotoğraf' },
  { key: 'sweat_foto', name: 'Sweatshirt — gerçek fotoğraf' },
  { key: 'hoodie_foto', name: 'Kapüşonlu — gerçekçi görsel' },
  { key: 'abiye_foto', name: 'Abiye — gerçekçi görsel' },
  { key: 'kot_foto', name: 'Kot ceket (sırt) — gerçekçi görsel' },
  { key: 'tshirt', name: 'Tişört — çizim' },
  { key: 'sweatshirt', name: 'Sweatshirt — çizim' },
  { key: 'hoodie', name: 'Kapüşonlu — çizim' },
  { key: 'abiye', name: 'Abiye / Elbise — çizim' },
  { key: 'kot', name: 'Kot ceket — çizim' }
];

// Referanslar (galeri) için sade ürün türleri
const PRODUCT_TYPES = [
  { key: 'tshirt', name: 'Tişört' },
  { key: 'sweatshirt', name: 'Sweatshirt' },
  { key: 'hoodie', name: 'Kapüşonlu' },
  { key: 'abiye', name: 'Abiye / Elbise' },
  { key: 'kot', name: 'Kot' }
];

// Teklif talebi durumları
const REQUEST_STATUSES = [
  { key: 'yeni', name: 'Yeni' },
  { key: 'inceleniyor', name: 'İnceleniyor' },
  { key: 'teklif_verildi', name: 'Teklif verildi' },
  { key: 'uretimde', name: 'Üretimde' },
  { key: 'tamamlandi', name: 'Tamamlandı' },
  { key: 'iptal', name: 'İptal' }
];

const PATTERN_CATEGORIES = ['Dantel & Etnik', 'Çiçek', 'Yazı & Slogan', 'Sanat'];

module.exports = { THEMES, SHAPES, PRODUCT_TYPES, REQUEST_STATUSES, PATTERN_CATEGORIES };
