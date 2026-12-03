// Sunucu tarafı form doğrulama kuralları (express-validator).
const { body, validationResult } = require('express-validator');
const { SHAPES, PRODUCT_TYPES } = require('../config/constants');
const SHAPE_KEYS = SHAPES.map(s => s.key);

// Türkiye telefon numarası: 05xx..., 5xx..., +90 5xx..., sabit hat 0212... da kabul edilir
const PHONE_RE = /^(?:\+?90|0)?[2-5]\d{9}$/;
const cleanPhone = (v) => String(v || '').replace(/[\s()\-.]/g, '');
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

// Hataları { alan: 'mesaj' } nesnesine çevirir
function collectErrors(req) {
  const result = validationResult(req);
  if (result.isEmpty()) return null;
  const errors = {};
  for (const err of result.array()) if (!errors[err.path]) errors[err.path] = err.msg;
  return errors;
}

const checkbox = (field) => body(field).customSanitizer(v => v === 'on' || v === '1' || v === 1 || v === true || v === 'true');

// Müşterinin önizleme ekranından gönderdiği teklif talebi (JSON)
const requestRules = [
  body('customer_name').trim().isLength({ min: 2, max: 80 }).withMessage('Ad soyad 2-80 karakter olmalı.'),
  body('phone').customSanitizer(cleanPhone).matches(PHONE_RE).withMessage('Geçerli bir telefon numarası girin (ör. 0532 123 45 67).'),
  body('email').optional({ values: 'falsy' }).trim().isEmail().withMessage('Geçerli bir e-posta adresi girin.').normalizeEmail({ gmail_remove_dots: false }),
  body('quantity').isInt({ min: 1, max: 100000 }).withMessage('Adet 1 ile 100.000 arasında olmalı.').toInt(),
  body('sizes').optional().trim().isLength({ max: 200 }).withMessage('Beden bilgisi en fazla 200 karakter olabilir.'),
  body('note').optional().trim().isLength({ max: 1000 }).withMessage('Not en fazla 1000 karakter olabilir.'),
  body('product_id').isInt({ min: 1 }).withMessage('Ürün seçilmedi.').toInt(),
  body('color_name').trim().isLength({ min: 1, max: 40 }).withMessage('Renk seçilmedi.'),
  body('color_hex').matches(HEX_RE).withMessage('Renk kodu geçersiz.'),
  body('technique_id').isInt({ min: 1 }).withMessage('Baskı tekniği seçilmedi.').toInt(),
  body('technique_option').optional().trim().isLength({ max: 40 }),
  body('preview_front').isString().isLength({ min: 100, max: 4_000_000 }).withMessage('Önizleme görseli oluşturulamadı.'),
  body('preview_back').optional({ values: 'falsy' }).isString().isLength({ max: 4_000_000 }),
  body('design_json').optional().isString().isLength({ max: 300_000 }).withMessage('Tasarım verisi çok büyük.'),
  body('kvkk').custom(v => v === true || v === 'true' || v === 'on').withMessage('Devam etmek için KVKK aydınlatma metnini onaylamalısınız.')
];

const requestUpdateRules = [
  body('customer_name').trim().isLength({ min: 2, max: 80 }).withMessage('Ad soyad 2-80 karakter olmalı.'),
  body('phone').customSanitizer(cleanPhone).matches(PHONE_RE).withMessage('Geçerli bir telefon numarası girin.'),
  body('email').optional({ values: 'falsy' }).trim().isEmail().withMessage('Geçerli bir e-posta adresi girin.'),
  body('quantity').isInt({ min: 1, max: 100000 }).withMessage('Adet 1 ile 100.000 arasında olmalı.').toInt(),
  body('sizes').optional().trim().isLength({ max: 200 }),
  body('note').optional().trim().isLength({ max: 1000 }),
  body('status').isIn(['yeni', 'inceleniyor', 'teklif_verildi', 'uretimde', 'tamamlandi', 'iptal']).withMessage('Geçersiz durum.'),
  body('admin_note').optional().trim().isLength({ max: 2000 }).withMessage('Admin notu en fazla 2000 karakter olabilir.')
];

const productRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Ürün adı 2-80 karakter olmalı.'),
  body('slug').trim().toLowerCase().matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).withMessage('Adres adı yalnızca küçük harf, rakam ve tire içerebilir (ör. polo-yaka).').isLength({ max: 80 }),
  body('shape').isIn(SHAPE_KEYS).withMessage('Geçerli bir kalıp seçin.'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Açıklama en fazla 500 karakter olabilir.'),
  body('sort_order').optional({ values: 'falsy' }).isInt({ min: 0, max: 9999 }).withMessage('Sıra 0-9999 arası bir sayı olmalı.').toInt(),
  checkbox('is_active')
];

const colorRules = [
  body('name').trim().isLength({ min: 1, max: 40 }).withMessage('Renk adı 1-40 karakter olmalı.'),
  body('hex').trim().matches(HEX_RE).withMessage('Renk kodu #RRGGBB biçiminde olmalı.'),
  body('sort_order').optional({ values: 'falsy' }).isInt({ min: 0, max: 9999 }).toInt()
];

const patternRules = [
  body('title').trim().isLength({ min: 2, max: 100 }).withMessage('Desen adı 2-100 karakter olmalı.'),
  body('category').trim().isLength({ min: 2, max: 40 }).withMessage('Kategori seçin.'),
  body('sort_order').optional({ values: 'falsy' }).isInt({ min: 0, max: 9999 }).withMessage('Sıra 0-9999 arası bir sayı olmalı.').toInt(),
  checkbox('remove_white'),
  checkbox('is_active')
];

const galleryRules = [
  body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Başlık 2-120 karakter olmalı.'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Açıklama en fazla 500 karakter olabilir.'),
  body('technique_id').optional({ values: 'falsy' }).isInt({ min: 1 }).toInt(),
  body('product_shape').optional({ values: 'falsy' }).isIn(PRODUCT_TYPES.map(t => t.key)).withMessage('Geçersiz ürün türü.'),
  body('sort_order').optional({ values: 'falsy' }).isInt({ min: 0, max: 9999 }).withMessage('Sıra 0-9999 arası bir sayı olmalı.').toInt(),
  checkbox('is_featured')
];

const readyProductRules = [
  body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Başlık 2-120 karakter olmalı.'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Açıklama en fazla 500 karakter olabilir.'),
  body('product_id').isInt({ min: 1 }).withMessage('Temel ürünü seçin.').toInt(),
  body('pattern_id').optional({ values: 'falsy' }).isInt({ min: 1 }).toInt(),
  body('technique_id').isInt({ min: 1 }).withMessage('Baskı tekniğini seçin.').toInt(),
  body('technique_option').optional({ values: 'falsy' }).trim().matches(/^(altin|gumus|bakir|rose|#[0-9a-fA-F]{6})$/).withMessage('Seçenek altin, gumus, bakir, rose ya da #RRGGBB renk kodu olmalı.'),
  body('default_color_id').optional({ values: 'falsy' }).isInt({ min: 1 }).toInt(),
  body('sizes').trim().matches(/^[A-Za-z0-9ÇĞİÖŞÜçğıöşü\s/-]+(,[A-Za-z0-9ÇĞİÖŞÜçğıöşü\s/-]+)*$/).withMessage('Bedenleri virgülle ayırın (ör. S,M,L,XL).').isLength({ max: 120 }),
  body('price').optional({ values: 'falsy' }).isFloat({ min: 0, max: 1000000 }).withMessage('Fiyat geçerli bir sayı olmalı.'),
  body('design_scale').isFloat({ min: 0.2, max: 1 }).withMessage('Desen boyutu 0,2 ile 1 arasında olmalı.').toFloat(),
  body('sort_order').optional({ values: 'falsy' }).isInt({ min: 0, max: 9999 }).toInt(),
  checkbox('is_active')
];

const techniqueRules = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Teknik adı 2-60 karakter olmalı.'),
  body('short_description').trim().isLength({ min: 5, max: 200 }).withMessage('Kısa açıklama 5-200 karakter olmalı.'),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('best_for').optional().trim().isLength({ max: 200 }),
  body('sort_order').optional({ values: 'falsy' }).isInt({ min: 0, max: 9999 }).toInt(),
  checkbox('is_active')
];

const settingsRules = [
  body('theme').isIn(['butik', 'sokak', 'minimal']).withMessage('Geçerli bir tema seçin.'),
  body('site_title').trim().isLength({ min: 2, max: 80 }).withMessage('Site adı 2-80 karakter olmalı.'),
  body('tagline').optional().trim().isLength({ max: 120 }),
  body('hero_title').trim().isLength({ min: 5, max: 120 }).withMessage('Ana başlık 5-120 karakter olmalı.'),
  body('hero_subtitle').optional().trim().isLength({ max: 500 }),
  body('about_title').trim().isLength({ min: 2, max: 120 }).withMessage('Hakkımızda başlığı 2-120 karakter olmalı.'),
  body('about_text').optional().trim().isLength({ max: 5000 }),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ max: 30 }),
  body('whatsapp').optional({ values: 'falsy' }).customSanitizer(v => String(v).replace(/\D/g, '')).matches(/^90\d{10}$/).withMessage('WhatsApp numarası 90 ile başlayan 12 hane olmalı (ör. 905321234567).'),
  body('email').optional({ values: 'falsy' }).trim().isEmail().withMessage('Geçerli bir e-posta girin.'),
  body('address').optional().trim().isLength({ max: 300 }),
  body('instagram').optional({ values: 'falsy' }).trim().customSanitizer(v => String(v).replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '')).matches(/^[A-Za-z0-9._]{1,30}$/).withMessage('Instagram kullanıcı adı geçersiz.'),
  body('working_hours').optional().trim().isLength({ max: 120 }),
  body('maps_embed').optional({ values: 'falsy' }).trim().matches(/^https:\/\/(www\.)?google\.com\/maps\/embed\?/).withMessage('Harita bağlantısı Google Maps "Haritayı yerleştir" (embed) adresi olmalı.')
];

const passwordRules = [
  body('current_password').notEmpty().withMessage('Mevcut şifreyi girin.'),
  body('new_password').isLength({ min: 8, max: 72 }).withMessage('Yeni şifre en az 8 karakter olmalı.'),
  body('new_password_repeat').custom((v, { req }) => v === req.body.new_password).withMessage('Yeni şifreler eşleşmiyor.')
];

module.exports = {
  collectErrors, requestRules, requestUpdateRules, productRules, colorRules, patternRules,
  galleryRules, techniqueRules, settingsRules, passwordRules, readyProductRules
};
