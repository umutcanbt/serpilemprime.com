// Admin paneli sayfalarını yalnızca giriş yapmış yöneticiye açar.
function requireAdmin(req, res, next) {
  if (req.session && req.session.adminId) return next();
  req.session.returnTo = req.originalUrl;
  return res.redirect('/admin/giris');
}

module.exports = { requireAdmin };
