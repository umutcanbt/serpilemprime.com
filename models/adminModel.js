// Yönetici hesapları. Şifreler bcrypt ile özetlenip (hash) saklanır, düz metin tutulmaz.
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function findByUsername(username) {
  const [rows] = await pool.query('SELECT * FROM admins WHERE username = ? LIMIT 1', [username]);
  return rows[0] || null;
}

async function create(username, password) {
  const hash = await bcrypt.hash(password, 12);
  const [result] = await pool.query('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [username, hash]);
  return result.insertId;
}

async function updatePassword(id, password) {
  const hash = await bcrypt.hash(password, 12);
  await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [hash, id]);
}

async function verify(username, password) {
  const admin = await findByUsername(username);
  if (!admin) {
    await bcrypt.compare(password, '$2a$12$abcdefghijklmnopqrstuuJ4rR1u9b8m3kq7m0QZr2Zq2a8k1c4yS'); // zamanlama farkını gizle
    return null;
  }
  return (await bcrypt.compare(password, admin.password_hash)) ? admin : null;
}

// Hiç yönetici yoksa .env'deki bilgilerle ilk yöneticiyi oluşturur
async function ensureAdmin(username, password) {
  if (!username || !password) return;
  const [rows] = await pool.query('SELECT COUNT(*) AS total FROM admins');
  if (rows[0].total > 0) return;
  await create(username, password);
  console.log(`[serpilemprime] İlk yönetici oluşturuldu: ${username}`);
}

module.exports = { findByUsername, create, updatePassword, verify, ensureAdmin };
