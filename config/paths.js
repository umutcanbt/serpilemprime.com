// Yüklenen dosyaların kaydedileceği klasörler.
const path = require('path');
const fs = require('fs');

const ROOT = path.join(__dirname, '..');
const UPLOAD_DIR = path.resolve(ROOT, process.env.UPLOAD_DIR || 'uploads');

// Alt klasörler yoksa oluştur
for (const sub of ['patterns', 'gallery', 'requests']) {
  fs.mkdirSync(path.join(UPLOAD_DIR, sub), { recursive: true });
}

module.exports = { ROOT, UPLOAD_DIR };
