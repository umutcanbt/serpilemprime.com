// Site ayarları: tema seçimi, iletişim bilgileri, sayfa metinleri
const settingModel = require('../../models/settingModel');
const { THEMES } = require('../../config/constants');
const { collectErrors } = require('../../validators');

const KEYS = ['theme', 'site_title', 'tagline', 'hero_title', 'hero_subtitle', 'about_title', 'about_text',
  'phone', 'whatsapp', 'email', 'address', 'instagram', 'working_hours', 'maps_embed'];

function show(req, res) {
  res.render('admin/settings', { title: 'Site Ayarları', values: res.locals.settings, themes: THEMES, errors: null });
}

async function update(req, res, next) {
  try {
    const errors = collectErrors(req);
    if (errors) {
      return res.status(422).render('admin/settings', { title: 'Site Ayarları', values: { ...res.locals.settings, ...req.body }, themes: THEMES, errors });
    }
    const values = {};
    for (const key of KEYS) values[key] = req.body[key] != null ? String(req.body[key]) : '';
    await settingModel.updateMany(values);
    req.flash('success', 'Ayarlar kaydedildi.');
    res.redirect('/admin/ayarlar');
  } catch (err) { next(err); }
}

module.exports = { show, update };
