// Hazır desen kütüphanesi (atölyenin kendi desenleri).
const pool = require('../config/db');

async function all({ activeOnly = false, category = null, limit = null } = {}) {
  const where = [];
  const params = [];
  if (activeOnly) where.push('is_active = 1');
  if (category) { where.push('category = ?'); params.push(category); }
  let sql = `SELECT * FROM patterns ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY sort_order, id`;
  if (limit) { sql += ' LIMIT ?'; params.push(limit); }
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM patterns WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create(data) {
  const [result] = await pool.query(
    'INSERT INTO patterns (title, category, image_path, remove_white, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
    [data.title, data.category, data.image_path, data.remove_white ? 1 : 0, data.is_active ? 1 : 0, data.sort_order || 0]
  );
  return result.insertId;
}

async function update(id, data) {
  await pool.query(
    'UPDATE patterns SET title = ?, category = ?, image_path = ?, remove_white = ?, is_active = ?, sort_order = ? WHERE id = ?',
    [data.title, data.category, data.image_path, data.remove_white ? 1 : 0, data.is_active ? 1 : 0, data.sort_order || 0, id]
  );
}

async function remove(id) {
  await pool.query('DELETE FROM patterns WHERE id = ?', [id]);
}

module.exports = { all, findById, create, update, remove };
