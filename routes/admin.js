// Yönetim paneli rotaları (/admin/...). Giriş sayfası dışındaki her şey requireAdmin ile korunur.
// HTML formları yalnızca GET/POST desteklediği için güncelleme ve silme işlemleri POST ile yapılır.
const express = require('express');
const auth = require('../controllers/admin/authController');
const dashboard = require('../controllers/admin/dashboardController');
const requests = require('../controllers/admin/requestController');
const products = require('../controllers/admin/productController');
const patterns = require('../controllers/admin/patternController');
const gallery = require('../controllers/admin/galleryController');
const techniques = require('../controllers/admin/techniqueController');
const settings = require('../controllers/admin/settingController');
const ready = require('../controllers/admin/readyProductController');
const v = require('../validators');
const { requireAdmin } = require('../middleware/auth');
const { verifyCsrf } = require('../middleware/csrf');
const { imageUpload } = require('../middleware/upload');
const { rateLimit } = require('../middleware/rateLimit');

const router = express.Router();

// Admin sayfaları arama motorlarında görünmesin
router.use((req, res, next) => { res.set('X-Robots-Tag', 'noindex, nofollow'); next(); });

router.get('/giris', auth.showLogin);
router.post('/giris', rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Çok fazla hatalı giriş denemesi. 15 dakika sonra tekrar deneyin.' }), auth.login);

router.use(requireAdmin);
router.post('/cikis', auth.logout);
router.get('/sifre', auth.showPassword);
router.post('/sifre', v.passwordRules, auth.changePassword);

router.get('/', dashboard.index);

// Teklif talepleri
router.get('/talepler', requests.list);
router.get('/talepler/:id(\\d+)', requests.edit);
router.post('/talepler/:id(\\d+)', v.requestUpdateRules, requests.update);
router.post('/talepler/:id(\\d+)/sil', requests.remove);

// Ürünler + renkler
router.get('/urunler', products.list);
router.get('/urunler/yeni', products.newForm);
router.post('/urunler', v.productRules, products.create);
router.get('/urunler/:id(\\d+)', products.edit);
router.post('/urunler/:id(\\d+)', v.productRules, products.update);
router.post('/urunler/:id(\\d+)/sil', products.remove);
router.post('/urunler/:id(\\d+)/renkler', v.colorRules, products.addColor);
router.post('/renkler/:colorId(\\d+)', v.colorRules, products.updateColor);
router.post('/renkler/:colorId(\\d+)/sil', products.removeColor);

// Desenler (görsel yüklemeli formlar: önce multer, sonra CSRF kontrolü)
router.get('/desenler', patterns.list);
router.get('/desenler/yeni', patterns.newForm);
router.post('/desenler', imageUpload('patterns'), verifyCsrf, v.patternRules, patterns.create);
router.get('/desenler/:id(\\d+)', patterns.edit);
router.post('/desenler/:id(\\d+)', imageUpload('patterns'), verifyCsrf, v.patternRules, patterns.update);
router.post('/desenler/:id(\\d+)/sil', patterns.remove);

// Referanslar
router.get('/referanslar', gallery.list);
router.get('/referanslar/yeni', gallery.newForm);
router.post('/referanslar', imageUpload('gallery'), verifyCsrf, v.galleryRules, gallery.create);
router.get('/referanslar/:id(\\d+)', gallery.edit);
router.post('/referanslar/:id(\\d+)', imageUpload('gallery'), verifyCsrf, v.galleryRules, gallery.update);
router.post('/referanslar/:id(\\d+)/sil', gallery.remove);

// Hazır ürünler
router.get('/hazir-urunler', ready.list);
router.get('/hazir-urunler/yeni', ready.newForm);
router.post('/hazir-urunler', v.readyProductRules, ready.create);
router.get('/hazir-urunler/:id(\\d+)', ready.edit);
router.post('/hazir-urunler/:id(\\d+)', v.readyProductRules, ready.update);
router.post('/hazir-urunler/:id(\\d+)/sil', ready.remove);

// Baskı teknikleri
router.get('/teknikler', techniques.list);
router.get('/teknikler/:id(\\d+)', techniques.edit);
router.post('/teknikler/:id(\\d+)', v.techniqueRules, techniques.update);

// Site ayarları (tema burada seçilir)
router.get('/ayarlar', settings.show);
router.post('/ayarlar', v.settingsRules, settings.update);

module.exports = router;
