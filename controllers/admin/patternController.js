// Hazır desenler: ekle (görsel yükleyerek), listele, güncelle, sil
const patternModel = require('../../models/patternModel');
const { PATTERN_CATEGORIES } = require('../../config/constants');
const { collectErrors } = require('../../validators');
const { publicPath } = require('../../middleware/upload');
const { removeUpload } = require('../../utils/files');

const view = (res, status, data) => res.status(status).render('admin/patterns/form', { categories: PATTERN_CATEGORIES, ...data });

async function list(req, res, next) {
  try {
    const items = await patternModel.all();
    res.render('admin/patterns/list', { title: 'Desenler', items });
  } catch (err) { next(err); }
}

function newForm(req, res) {
  view(res, 200, { title: 'Yeni Desen', item: { is_active: 1, remove_white: 1, sort_order: 0 }, errors: null });
}

async function create(req, res, next) {
  try {
    const errors = collectErrors(req) || {};
    if (req.uploadError) errors.image = req.uploadError;
    else if (!req.file) errors.image = 'Desen görseli seçin.';
    if (Object.keys(errors).length) {
      if (req.file) await removeUpload(publicPath('patterns', req.file));
      return view(res, 422, { title: 'Yeni Desen', item: req.body, errors });
    }
    await patternModel.create({ ...req.body, image_path: publicPath('patterns', req.file) });
    req.flash('success', 'Desen eklendi; önizleme ekranındaki kütüphanede görünecek.');
    res.redirect('/admin/desenler');
  } catch (err) { next(err); }
}

async function edit(req, res, next) {
  try {
    const item = await patternModel.findById(req.params.id);
    if (!item) return next();
    view(res, 200, { title: item.title, item, errors: null });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const item = await patternModel.findById(req.params.id);
    if (!item) return next();
    const errors = collectErrors(req) || {};
    if (req.uploadError) errors.image = req.uploadError;
    if (Object.keys(errors).length) {
      if (req.file) await removeUpload(publicPath('patterns', req.file));
      return view(res, 422, { title: item.title, item: { ...req.body, id: item.id, image_path: item.image_path }, errors });
    }
    const imagePath = req.file ? publicPath('patterns', req.file) : item.image_path;
    await patternModel.update(item.id, { ...req.body, image_path: imagePath });
    if (req.file) await removeUpload(item.image_path); // eski görseli sil
    req.flash('success', 'Desen güncellendi.');
    res.redirect('/admin/desenler');
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const item = await patternModel.findById(req.params.id);
    if (!item) return next();
    await patternModel.remove(item.id);
    await removeUpload(item.image_path);
    req.flash('success', `"${item.title}" silindi.`);
    res.redirect('/admin/desenler');
  } catch (err) { next(err); }
}

module.exports = { list, newForm, create, edit, update, remove };
