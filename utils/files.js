// Dosya yardımcıları: yüklenen görseli silme, base64 PNG kaydetme.
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { UPLOAD_DIR } = require('../config/paths');

// Yalnızca /uploads altındaki dosyaları siler (seed görsellerine dokunmaz)
async function removeUpload(publicUrl) {
  if (!publicUrl || !publicUrl.startsWith('/uploads/')) return;
  const full = path.resolve(UPLOAD_DIR, publicUrl.replace(/^\/uploads\//, ''));
  if (!full.startsWith(UPLOAD_DIR)) return;
  try { await fs.unlink(full); } catch { /* dosya zaten yoksa sorun değil */ }
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// "data:image/png;base64,..." biçimindeki önizlemeyi uploads/requests altına kaydeder
async function savePngDataUrl(dataUrl, prefix) {
  const match = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
  if (!match) return null;
  const buffer = Buffer.from(match[1], 'base64');
  if (buffer.length < 100 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) return null;
  const name = `${prefix}-${crypto.randomBytes(10).toString('hex')}.png`;
  await fs.writeFile(path.join(UPLOAD_DIR, 'requests', name), buffer);
  return `/uploads/requests/${name}`;
}

module.exports = { removeUpload, savePngDataUrl };
