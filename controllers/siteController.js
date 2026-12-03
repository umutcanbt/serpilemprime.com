// Herkese açık sayfalar: ana sayfa, referanslar, hakkımızda, KVKK, sitemap.
const techniqueModel = require('../models/techniqueModel');
const patternModel = require('../models/patternModel');
const galleryModel = require('../models/galleryModel');
const productModel = require('../models/productModel');
const readyProductModel = require('../models/readyProductModel');
const { PRODUCT_TYPES: SHAPES } = require('../config/constants');

async function home(req, res, next) {
  try {
    const [techniques, patterns, gallery, products, ready] = await Promise.all([
      techniqueModel.all({ activeOnly: true }),
      patternModel.all({ activeOnly: true, limit: 8 }),
      galleryModel.all({ featuredOnly: true, limit: 4 }),
      productModel.all({ activeOnly: true }),
      readyProductModel.all({ activeOnly: true })
    ]);
    res.render('site/home', {
      title: null,
      description: 'Serpil Emprime: tişört, sweatshirt, abiye ve kot ürünlere flok, varak, su bazlı, DTF ve dijital baskı. Tasarımını kumaşta önceden gör.',
      techniques, patterns, gallery, products: products.filter(p => /_foto$/.test(p.shape)).length ? products.filter(p => /_foto$/.test(p.shape)) : products,
      ready: ready.slice(0, 3)
    });
  } catch (err) { next(err); }
}

async function references(req, res, next) {
  try {
    const techniques = await techniqueModel.all({ activeOnly: true });
    const selectedTechnique = techniques.find(t => t.effect === req.query.teknik) || null;
    const selectedShape = SHAPES.find(s => s.key === req.query.urun) || null;
    const items = await galleryModel.all({
      techniqueId: selectedTechnique ? selectedTechnique.id : null,
      shape: selectedShape ? selectedShape.key : null
    });
    res.render('site/references', {
      title: 'Referanslar',
      description: 'Serpil Emprime tarafından baskısı yapılan abiye, kot, tişört ve diğer ürünlerden örnekler.',
      techniques, shapes: SHAPES, items, selectedTechnique, selectedShape
    });
  } catch (err) { next(err); }
}

function about(req, res) {
  res.render('site/about', {
    title: 'Hakkımızda',
    description: 'Serpil Emprime hakkında bilgi ve iletişim.'
  });
}

function kvkk(req, res) {
  res.render('site/kvkk', { title: 'KVKK Aydınlatma Metni', description: 'Kişisel verilerin işlenmesine ilişkin aydınlatma metni.' });
}

function robots(req, res) {
  const base = res.locals.siteUrl || `${req.protocol}://${req.get('host')}`;
  res.type('text').send(`User-agent: *\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
}

function sitemap(req, res) {
  const base = res.locals.siteUrl || `${req.protocol}://${req.get('host')}`;
  const urls = ['/', '/tasarla', '/hazir-urunler', '/referanslar', '/hakkimizda', '/kvkk'];
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(u => `  <url><loc>${base}${u}</loc></url>`).join('\n') +
    `\n</urlset>\n`
  );
}

module.exports = { home, references, about, kvkk, robots, sitemap };
