// Teklif talepleri: listele, detay/güncelle, sil
const requestModel = require('../../models/requestModel');
const { REQUEST_STATUSES } = require('../../config/constants');
const { collectErrors } = require('../../validators');
const { removeUpload } = require('../../utils/files');

async function list(req, res, next) {
  try {
    const status = REQUEST_STATUSES.some(s => s.key === req.query.durum) ? req.query.durum : null;
    const q = String(req.query.q || '').trim().slice(0, 80) || null;
    const items = await requestModel.all({ status, q });
    res.render('admin/requests/list', { title: 'Teklif Talepleri', items, statuses: REQUEST_STATUSES, status, q });
  } catch (err) { next(err); }
}

async function edit(req, res, next) {
  try {
    const item = await requestModel.findById(req.params.id);
    if (!item) return next();
    res.render('admin/requests/edit', { title: `Talep ${res.locals.requestNo(item.id)}`, item, statuses: REQUEST_STATUSES, errors: null });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const item = await requestModel.findById(req.params.id);
    if (!item) return next();
    const errors = collectErrors(req);
    if (errors) {
      return res.status(422).render('admin/requests/edit', {
        title: `Talep ${res.locals.requestNo(item.id)}`, item: { ...item, ...req.body }, statuses: REQUEST_STATUSES, errors
      });
    }
    await requestModel.update(item.id, req.body);
    req.flash('success', 'Talep güncellendi.');
    res.redirect(`/admin/talepler/${item.id}`);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const item = await requestModel.findById(req.params.id);
    if (!item) return next();
    await requestModel.remove(item.id);
    await removeUpload(item.preview_front);
    await removeUpload(item.preview_back);
    req.flash('success', `${res.locals.requestNo(item.id)} numaralı talep silindi.`);
    res.redirect('/admin/talepler');
  } catch (err) { next(err); }
}

module.exports = { list, edit, update, remove };
