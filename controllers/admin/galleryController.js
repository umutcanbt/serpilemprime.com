// Referans işler (galeri): ekle, listele, güncelle, sil
const galleryModel = require('../../models/galleryModel');
const techniqueModel = require('../../models/techniqueModel');
const { PRODUCT_TYPES: SHAPES } = require('../../config/constants');
const { collectErrors } = require('../../validators');
const { publicPath } = require('../../middleware/upload');
const { removeUpload } = require('../../utils/files');

async function view(res, status, data) {
  const techniques = await techniqueModel.all();
  res.status(status).render('admin/gallery/form', { techniques, shapes: SHAPES, ...data });
}

async function list(req, res, next) {
  try {
    const items = await galleryModel.all();
    res.render('admin/gallery/list', { title: 'Referanslar', items, shapes: SHAPES });
  } catch (err) { next(err); }
}

async function newForm(req, res, next) {
  try { await view(res, 200, { title: 'Yeni Referans', item: { is_featured: 1, sort_order: 0 }, errors: null }); } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const errors = collectErrors(req) || {};
    if (req.uploadError) errors.image = req.uploadError;
    else if (!req.file) errors.image = 'Fotoğraf seçin.';
    if (Object.keys(errors).length) {
      if (req.file) await removeUpload(publicPath('gallery', req.file));
      return view(res, 422, { title: 'Yeni Referans', item: req.body, errors });
    }
    await galleryModel.create({ ...req.body, image_path: publicPath('gallery', req.file) });
    req.flash('success', 'Referans eklendi.');
    res.redirect('/admin/referanslar');
  } catch (err) { next(err); }
}

async function edit(req, res, next) {
  try {
    const item = await galleryModel.findById(req.params.id);
    if (!item) return next();
    await view(res, 200, { title: item.title, item, errors: null });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const item = await galleryModel.findById(req.params.id);
    if (!item) return next();
    const errors = collectErrors(req) || {};
    if (req.uploadError) errors.image = req.uploadError;
    if (Object.keys(errors).length) {
      if (req.file) await removeUpload(publicPath('gallery', req.file));
      return view(res, 422, { title: item.title, item: { ...req.body, id: item.id, image_path: item.image_path }, errors });
    }
    const imagePath = req.file ? publicPath('gallery', req.file) : item.image_path;
    await galleryModel.update(item.id, { ...req.body, image_path: imagePath });
    if (req.file) await removeUpload(item.image_path);
    req.flash('success', 'Referans güncellendi.');
    res.redirect('/admin/referanslar');
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const item = await galleryModel.findById(req.params.id);
    if (!item) return next();
    await galleryModel.remove(item.id);
    await removeUpload(item.image_path);
    req.flash('success', `"${item.title}" silindi.`);
    res.redirect('/admin/referanslar');
  } catch (err) { next(err); }
}

module.exports = { list, newForm, create, edit, update, remove };
