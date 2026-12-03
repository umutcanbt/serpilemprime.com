// Admin ana sayfası: özet sayılar ve son talepler
const requestModel = require('../../models/requestModel');
const productModel = require('../../models/productModel');
const patternModel = require('../../models/patternModel');
const galleryModel = require('../../models/galleryModel');
const { REQUEST_STATUSES } = require('../../config/constants');

async function index(req, res, next) {
  try {
    const [stats, latest, products, patterns, gallery] = await Promise.all([
      requestModel.stats(),
      requestModel.latest(6),
      productModel.all(),
      patternModel.all(),
      galleryModel.all()
    ]);
    res.render('admin/dashboard', {
      title: 'Pano',
      stats, latest, statuses: REQUEST_STATUSES,
      counts: { products: products.length, patterns: patterns.length, gallery: gallery.length }
    });
  } catch (err) { next(err); }
}

module.exports = { index };
