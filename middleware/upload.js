// Görsel yükleme (multer). Yalnızca PNG / JPG / WEBP kabul edilir, en fazla 6 MB.
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { UPLOAD_DIR } = require('../config/paths');

const ALLOWED = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' };

function imageUpload(folder) {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(UPLOAD_DIR, folder)),
    filename: (req, file, cb) => cb(null, crypto.randomBytes(12).toString('hex') + ALLOWED[file.mimetype])
  });

  const upload = multer({
    storage,
    limits: { fileSize: 6 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
      if (ALLOWED[file.mimetype]) return cb(null, true);
      const err = new Error('Yalnızca PNG, JPG veya WEBP görsel yükleyebilirsiniz.');
      err.code = 'INVALID_TYPE';
      cb(err);
    }
  }).single('image');

  // multer hatalarını formda gösterilecek şekilde req.uploadError'a çevirir
  return (req, res, next) => {
    upload(req, res, (err) => {
      if (err) {
        req.uploadError = err.code === 'LIMIT_FILE_SIZE' ? 'Dosya en fazla 6 MB olabilir.' : (err.code === 'INVALID_TYPE' ? err.message : 'Dosya yüklenemedi.');
      }
      next();
    });
  };
}

// Kaydedilen dosyanın herkese açık yolu (ör. /uploads/patterns/abc.png)
function publicPath(folder, file) {
  return file ? `/uploads/${folder}/${file.filename}` : null;
}

module.exports = { imageUpload, publicPath };
