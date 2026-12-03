// Her istekte şablonların (EJS) kullanacağı ortak değişkenleri hazırlar:
// site ayarları, aktif tema, flash mesajları, yardımcı fonksiyonlar.
const settingModel = require('../models/settingModel');
const { THEMES } = require('../config/constants');

const THEME_KEYS = THEMES.map(t => t.key);

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('tr-TR', {
    timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

function requestNo(id) {
  return 'SE' + String(id).padStart(5, '0');
}

async function loadLocals(req, res, next) {
  try {
    const settings = await settingModel.getAll();
    res.locals.settings = settings;

    // Varsayılan tema admin panelinden seçilir (settings.theme).
    // Adrese ?tema=butik|sokak|minimal eklenirse o tema bu oturum boyunca kullanılır (demo/sunum için),
    // ?tema=varsayilan ile admin'in seçtiği temaya dönülür. Sitede tema seçme menüsü yoktur.
    if (req.session && THEME_KEYS.includes(req.query.tema)) req.session.themeOverride = req.query.tema;
    else if (req.session && req.query.tema === 'varsayilan') delete req.session.themeOverride;
    let theme = THEME_KEYS.includes(settings.theme) ? settings.theme : 'butik';
    if (req.session && THEME_KEYS.includes(req.session.themeOverride)) theme = req.session.themeOverride;
    res.locals.theme = theme;
    res.locals.themeOverridden = Boolean(req.session && req.session.themeOverride);
    const isAdmin = Boolean(req.session && req.session.adminId);

    res.locals.isAdmin = isAdmin;
    res.locals.adminName = req.session && req.session.adminName;
    res.locals.currentPath = req.path;
    res.locals.siteUrl = (process.env.SITE_URL || '').replace(/\/$/, '');
    res.locals.formatDate = formatDate;
    res.locals.requestNo = requestNo;

    // Flash mesajı: bir sonraki sayfada bir kez gösterilir
    res.locals.flash = req.session && req.session.flash ? req.session.flash : null;
    if (req.session && req.session.flash) delete req.session.flash;
    req.flash = (type, text) => { req.session.flash = { type, text }; };

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { loadLocals, formatDate, requestNo };
