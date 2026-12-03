// Uygulamayı başlatan dosya: app.js'teki Express uygulamasını belirtilen portta dinletir.
const app = require('./app');
const { ensureAdmin } = require('./models/adminModel');

const PORT = Number(process.env.PORT || 3023);
const HOST = process.env.HOST || '127.0.0.1';

app.listen(PORT, HOST, async () => {
  console.log(`[serpilemprime] http://${HOST}:${PORT} adresinde çalışıyor (${process.env.NODE_ENV || 'development'})`);
  try {
    // .env'de ADMIN_USERNAME/ADMIN_PASSWORD varsa ve hiç admin yoksa ilk admini oluşturur
    await ensureAdmin(process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD);
  } catch (err) {
    console.error('[serpilemprime] Admin kontrolü yapılamadı:', err.message);
  }
});
