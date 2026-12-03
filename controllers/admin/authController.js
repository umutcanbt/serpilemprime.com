// Admin girişi / çıkışı ve şifre değiştirme
const adminModel = require('../../models/adminModel');
const { collectErrors } = require('../../validators');

function showLogin(req, res) {
  if (req.session.adminId) return res.redirect('/admin');
  res.render('admin/login', { title: 'Yönetici Girişi', error: null, username: '' });
}

async function login(req, res, next) {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    const admin = username && password ? await adminModel.verify(username, password) : null;
    if (!admin) {
      return res.status(401).render('admin/login', { title: 'Yönetici Girişi', error: 'Kullanıcı adı veya şifre hatalı.', username });
    }
    const returnTo = req.session.returnTo && req.session.returnTo.startsWith('/admin') ? req.session.returnTo : '/admin';
    // Oturum sabitleme saldırısına karşı oturumu yenile
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.adminId = admin.id;
      req.session.adminName = admin.username;
      req.session.save(() => res.redirect(returnTo));
    });
  } catch (err) { next(err); }
}

function logout(req, res) {
  req.session.destroy(() => {
    res.clearCookie('se.sid');
    res.redirect('/admin/giris');
  });
}

function showPassword(req, res) {
  res.render('admin/password', { title: 'Şifre Değiştir', errors: null });
}

async function changePassword(req, res, next) {
  try {
    const errors = collectErrors(req) || {};
    const admin = await adminModel.verify(req.session.adminName, req.body.current_password || '');
    if (!admin) errors.current_password = 'Mevcut şifre hatalı.';
    if (Object.keys(errors).length) return res.status(422).render('admin/password', { title: 'Şifre Değiştir', errors });
    await adminModel.updatePassword(admin.id, req.body.new_password);
    req.flash('success', 'Şifreniz güncellendi.');
    res.redirect('/admin');
  } catch (err) { next(err); }
}

module.exports = { showLogin, login, logout, showPassword, changePassword };
