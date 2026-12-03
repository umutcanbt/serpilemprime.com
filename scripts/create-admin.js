// Yeni yönetici oluşturur ya da var olanın şifresini değiştirir.
// Kullanım: npm run create-admin -- kullaniciadi YeniSifre123
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });
const adminModel = require('../models/adminModel');
const pool = require('../config/db');

(async () => {
  const [username, password] = process.argv.slice(2);
  if (!username || !password || password.length < 8) {
    console.log('Kullanım: npm run create-admin -- kullaniciadi sifre (şifre en az 8 karakter)');
    process.exit(1);
  }
  const existing = await adminModel.findByUsername(username);
  if (existing) {
    await adminModel.updatePassword(existing.id, password);
    console.log(`"${username}" kullanıcısının şifresi güncellendi.`);
  } else {
    await adminModel.create(username, password);
    console.log(`"${username}" yöneticisi oluşturuldu.`);
  }
  await pool.end();
})().catch((err) => {
  console.error('Hata:', err.message);
  process.exit(1);
});
