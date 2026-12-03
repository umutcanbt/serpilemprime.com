// Hazır ürünler yönetimi: ekle, listele, güncelle, sil
const readyProductModel = require('../../models/readyProductModel');
const productModel = require('../../models/productModel');
const patternModel = require('../../models/patternModel');
const techniqueModel = require('../../models/techniqueModel');
const { collectErrors } = require('../../validators');

async function view(res, status, data) {
  const [products, patterns, techniques] = await Promise.all([productModel.all(), patternModel.all(), techniqueModel.all()]);
  const colors = {};
  for (const p of products) colors[p.id] = await productModel.colors(p.id);
  res.status(status).render('admin/ready/form', { products, patterns, techniques, colors, ...data });
}

async function list(req, res, next) {
  try {
    const items = await readyProductModel.all();
    res.render('admin/ready/list', { title: 'Hazır Ürünler', items });
  } catch (err) { next(err); }
}

async function newForm(req, res, next) {
  try {
    await view(res, 200, { title: 'Yeni Hazır Ürün', item: { is_active: 1, sort_order: 0, sizes: 'S,M,L,XL', design_scale: 0.8 }, errors: null });
  } catch (err) { next(err); }
}

// Seçilen rengin gerçekten seçilen ürüne ait olduğunu kontrol eder
async function extraChecks(body, errors) {
  if (!errors.product_id && !(await productModel.findById(body.product_id))) errors.product_id = 'Ürün bulunamadı.';
  if (body.default_color_id) {
    const color = await productModel.findColor(body.default_color_id);
    if (!color || color.product_id !== Number(body.product_id)) errors.default_color_id = 'Seçilen renk bu ürüne ait değil.';
  }
  return errors;
}

async function create(req, res, next) {
  try {
    const errors = await extraChecks(req.body, collectErrors(req) || {});
    if (Object.keys(errors).length) return view(res, 422, { title: 'Yeni Hazır Ürün', item: req.body, errors });
    await readyProductModel.create(req.body);
    req.flash('success', 'Hazır ürün eklendi.');
    res.redirect('/admin/hazir-urunler');
  } catch (err) { next(err); }
}

async function edit(req, res, next) {
  try {
    const item = await readyProductModel.findById(req.params.id);
    if (!item) return next();
    await view(res, 200, { title: item.title, item, errors: null });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const item = await readyProductModel.findById(req.params.id);
    if (!item) return next();
    const errors = await extraChecks(req.body, collectErrors(req) || {});
    if (Object.keys(errors).length) return view(res, 422, { title: item.title, item: { ...req.body, id: item.id }, errors });
    await readyProductModel.update(item.id, req.body);
    req.flash('success', 'Hazır ürün güncellendi.');
    res.redirect('/admin/hazir-urunler');
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const item = await readyProductModel.findById(req.params.id);
    if (!item) return next();
    await readyProductModel.remove(item.id);
    req.flash('success', `"${item.title}" silindi.`);
    res.redirect('/admin/hazir-urunler');
  } catch (err) { next(err); }
}

module.exports = { list, newForm, create, edit, update, remove };
