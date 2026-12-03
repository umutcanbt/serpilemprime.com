// Baskı teknikleri: listele ve güncelle (efekt anahtarı koda bağlı olduğu için ekleme/silme yok, pasife alınabilir)
const techniqueModel = require('../../models/techniqueModel');
const { collectErrors } = require('../../validators');

async function list(req, res, next) {
  try {
    const items = await techniqueModel.all();
    res.render('admin/techniques/list', { title: 'Baskı Teknikleri', items });
  } catch (err) { next(err); }
}

async function edit(req, res, next) {
  try {
    const item = await techniqueModel.findById(req.params.id);
    if (!item) return next();
    res.render('admin/techniques/form', { title: item.name, item, errors: null });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const item = await techniqueModel.findById(req.params.id);
    if (!item) return next();
    const errors = collectErrors(req);
    if (errors) {
      return res.status(422).render('admin/techniques/form', { title: item.name, item: { ...item, ...req.body }, errors });
    }
    await techniqueModel.update(item.id, req.body);
    req.flash('success', `"${req.body.name}" güncellendi.`);
    res.redirect('/admin/teknikler');
  } catch (err) { next(err); }
}

module.exports = { list, edit, update };
