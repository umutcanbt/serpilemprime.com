// Basit CSRF koruması: her oturuma rastgele bir anahtar verilir,
// POST isteklerinde bu anahtar formdan (_csrf) veya başlıktan (X-CSRF-Token) gelmek zorundadır.
const crypto = require('crypto');

function ensureCsrfToken(req, res, next) {
  if (req.session && !req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(24).toString('hex');
  }
  res.locals.csrfToken = req.session ? req.session.csrfToken : '';
  next();
}

function tokenMatches(req) {
  const sent = req.get('x-csrf-token') || (req.body && req.body._csrf) || '';
  const real = (req.session && req.session.csrfToken) || '';
  if (!sent || !real || sent.length !== real.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(real));
}

function rejectCsrf(req, res) {
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(403).json({ ok: false, message: 'Oturum süreniz dolmuş. Sayfayı yenileyip tekrar deneyin.' });
  }
  return res.status(403).render('site/error', { title: 'Geçersiz istek', code: 403, message: 'Oturum süreniz dolmuş olabilir. Sayfayı yenileyip tekrar deneyin.' });
}

// Tüm POST isteklerine uygulanır. Dosya yüklenen (multipart) formlarda gövde henüz okunmadığı için
// kontrol, ilgili rotada multer'dan sonra verifyCsrf ile yapılır.
function csrfProtect(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if ((req.get('content-type') || '').startsWith('multipart/form-data') && !req.get('x-csrf-token')) return next();
  if (!tokenMatches(req)) return rejectCsrf(req, res);
  next();
}

function verifyCsrf(req, res, next) {
  if (!tokenMatches(req)) return rejectCsrf(req, res);
  next();
}

module.exports = { ensureCsrfToken, csrfProtect, verifyCsrf };
