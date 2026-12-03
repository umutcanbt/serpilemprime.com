// Ürünler ve renkleri: ekle, listele, güncelle, sil
const productModel = require('../../models/productModel');
const { SHAPES } = require('../../config/constants');
const { collectErrors } = require('../../validators');

async function list(req, res, next) {
  try {
    const items = await productModel.all();
    res.render('admin/products/list', { title: 'Ürünler', items, shapes: SHAPES });
  } catch (err) { next(err); }
}

function newForm(req, res) {
  res.render('admin/products/form', { title: 'Yeni Ürün', item: { is_active: 1, sort_order: 0 }, colors: [], shapes: SHAPES, errors: null });
}

async function create(req, res, next) {
  try {
    const errors = collectErrors(req) || {};
    if (!errors.slug && await productModel.slugExists(req.body.slug)) errors.slug = 'Bu adres adı başka bir üründe kullanılıyor.';
    if (Object.keys(errors).length) {
      return res.status(422).render('admin/products/form', { title: 'Yeni Ürün', item: req.body, colors: [], shapes: SHAPES, errors });
    }
    const id = await productModel.create(req.body);
    req.flash('success', 'Ürün eklendi. Şimdi renklerini ekleyin; renksiz ürün önizleme ekranında görünmez.');
    res.redirect(`/admin/urunler/${id}`);
  } catch (err) { next(err); }
}

async function edit(req, res, next) {
  try {
    const item = await productModel.findById(req.params.id);
    if (!item) return next();
    const colors = await productModel.colors(item.id);
    res.render('admin/products/form', { title: item.name, item, colors, shapes: SHAPES, errors: null });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const item = await productModel.findById(req.params.id);
    if (!item) return next();
    const errors = collectErrors(req) || {};
    if (!errors.slug && await productModel.slugExists(req.body.slug, item.id)) errors.slug = 'Bu adres adı başka bir üründe kullanılıyor.';
    if (Object.keys(errors).length) {
      const colors = await productModel.colors(item.id);
      return res.status(422).render('admin/products/form', { title: item.name, item: { ...req.body, id: item.id }, colors, shapes: SHAPES, errors });
    }
    await productModel.update(item.id, req.body);
    req.flash('success', 'Ürün güncellendi.');
    res.redirect(`/admin/urunler/${item.id}`);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const item = await productModel.findById(req.params.id);
    if (!item) return next();
    await productModel.remove(item.id);
    req.flash('success', `"${item.name}" silindi.`);
    res.redirect('/admin/urunler');
  } catch (err) { next(err); }
}

// ---- Renkler ----
async function addColor(req, res, next) {
  try {
    const item = await productModel.findById(req.params.id);
    if (!item) return next();
    const errors = collectErrors(req);
    if (errors) {
      req.flash('error', Object.values(errors).join(' '));
    } else {
      await productModel.addColor(item.id, req.body);
      req.flash('success', `"${req.body.name}" rengi eklendi.`);
    }
    res.redirect(`/admin/urunler/${item.id}#renkler`);
  } catch (err) { next(err); }
}

async function updateColor(req, res, next) {
  try {
    const color = await productModel.findColor(req.params.colorId);
    if (!color) return next();
    const errors = collectErrors(req);
    if (errors) {
      req.flash('error', Object.values(errors).join(' '));
    } else {
      await productModel.updateColor(color.id, req.body);
      req.flash('success', 'Renk güncellendi.');
    }
    res.redirect(`/admin/urunler/${color.product_id}#renkler`);
  } catch (err) { next(err); }
}

async function removeColor(req, res, next) {
  try {
    const color = await productModel.findColor(req.params.colorId);
    if (!color) return next();
    await productModel.removeColor(color.id);
    req.flash('success', `"${color.name}" rengi silindi.`);
    res.redirect(`/admin/urunler/${color.product_id}#renkler`);
  } catch (err) { next(err); }
}

module.exports = { list, newForm, create, edit, update, remove, addColor, updateColor, removeColor };
