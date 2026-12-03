// Herkese açık rotalar
const express = require('express');
const site = require('../controllers/siteController');
const design = require('../controllers/designController');
const ready = require('../controllers/readyController');
const { requestRules } = require('../validators');
const { rateLimit } = require('../middleware/rateLimit');

const router = express.Router();

router.get('/', site.home);
router.get('/tasarla', design.editor);
router.get('/hazir-urunler', ready.list);
router.get('/referanslar', site.references);
router.get('/hakkimizda', site.about);
router.get('/kvkk', site.kvkk);
router.get('/robots.txt', site.robots);
router.get('/sitemap.xml', site.sitemap);

// Teklif talebi: önizleme görselleri base64 PNG olarak geldiği için JSON limiti geniş tutulur
router.post(
  '/api/teklif',
  rateLimit({ windowMs: 60 * 60 * 1000, max: 15, message: 'Çok fazla talep gönderdiniz. Lütfen bir süre sonra tekrar deneyin.' }),
  express.json({ limit: '10mb' }),
  requestRules,
  design.createRequest
);

module.exports = router;
