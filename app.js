// Express uygulamasının kurulumu: güvenlik, oturum, statik dosyalar ve rotalar.
require('dotenv').config({ path: require('path').join(__dirname, '.env'), quiet: true });

const path = require('path');
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const helmet = require('helmet');
const compression = require('compression');

const pool = require('./config/db');
const { UPLOAD_DIR } = require('./config/paths');
const { ensureCsrfToken, csrfProtect } = require('./middleware/csrf');
const { loadLocals } = require('./middleware/locals');
const siteRoutes = require('./routes/site');
const adminRoutes = require('./routes/admin');

const app = express();
const isProd = process.env.NODE_ENV === 'production';

// IIS ve Cloudflare arkasında çalıştığımız için gerçek protokol/IP başlıklarına güven
app.set('trust proxy', true);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

// Not: HTTP → HTTPS yönlendirmesi IIS'te (deploy/web.config) yapılır; IIS'in proxy modülü
// Node'dan gelen yönlendirme adreslerini yeniden yazdığı için burada yapılmaz.

// Güvenlik başlıkları (Content-Security-Policy dahil)
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'script-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
      'img-src': ["'self'", 'data:', 'blob:'],
      'frame-src': ["'self'", 'https://www.google.com', 'https://maps.google.com'],
      'connect-src': ["'self'"],
      'upgrade-insecure-requests': null
    }
  },
  crossOriginEmbedderPolicy: false
}));
app.use(compression());

// Statik dosyalar
app.use(express.static(path.join(__dirname, 'public'), { maxAge: isProd ? '7d' : 0 }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: isProd ? '7d' : 0 }));

// Form verileri (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: false, limit: '300kb' }));

// Oturumlar MySQL'deki "sessions" tablosunda tutulur
app.use(session({
  name: 'se.sid',
  secret: process.env.SESSION_SECRET || 'gelistirme-icin-gizli-anahtar',
  store: new MySQLStore({ createDatabaseTable: true, clearExpired: true, expiration: 7 * 24 * 3600 * 1000 }, pool),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: 'auto', maxAge: 7 * 24 * 3600 * 1000 }
}));

app.use(ensureCsrfToken);
app.use(loadLocals);
app.use(csrfProtect);

app.get('/saglik', (req, res) => res.type('text').send('ok'));
app.use('/', siteRoutes);
app.use('/admin', adminRoutes);

// Hata sayfası, ayarlar yüklenemeden (ör. veritabanı kapalıyken) de çizilebilsin
function ensureBasicLocals(res) {
  res.locals.settings = res.locals.settings || { site_title: 'Serpil Emprime', tagline: 'Kumaşa baskıda atölye işçiliği' };
  res.locals.theme = res.locals.theme || 'butik';
  res.locals.isAdmin = Boolean(res.locals.isAdmin);
  res.locals.currentPath = res.locals.currentPath || '';
  res.locals.siteUrl = res.locals.siteUrl || '';
}

// 404
app.use((req, res) => {
  ensureBasicLocals(res);
  res.status(404).render('site/error', { title: 'Sayfa bulunamadı', code: 404, message: 'Aradığınız sayfa bulunamadı ya da taşınmış olabilir.' });
});

// Hata yakalayıcı
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[hata]', req.method, req.originalUrl, err);
  if (res.headersSent) return;
  ensureBasicLocals(res);
  const code = err.status === 413 ? 413 : (err.status || 500);
  if (code === 413) {
    return res.status(413).json({ ok: false, message: 'Gönderilen tasarım çok büyük. Daha küçük bir görselle tekrar deneyin.' });
  }
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(code).json({ ok: false, message: 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.' });
  }
  res.status(code).render('site/error', { title: 'Bir hata oluştu', code, message: 'Beklenmeyen bir hata oluştu. Lütfen biraz sonra tekrar deneyin.' });
});

module.exports = app;
