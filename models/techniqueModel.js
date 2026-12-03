// Baskı teknikleri (flok, varak, su bazlı, DTF/serigrafi, dijital).
// "effect" alanı önizleme ekranındaki görsel efektle eşleşir ve değiştirilemez.
const pool = require('../config/db');

async function all({ activeOnly = false } = {}) {
  const [rows] = await pool.query(`SELECT * FROM techniques ${activeOnly ? 'WHERE is_active = 1' : ''} ORDER BY sort_order, id`);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM techniques WHERE id = ?', [id]);
  return rows[0] || null;
}

async function update(id, data) {
  await pool.query(
    'UPDATE techniques SET name = ?, short_description = ?, description = ?, best_for = ?, is_active = ?, sort_order = ? WHERE id = ?',
    [data.name, data.short_description, data.description || null, data.best_for || null, data.is_active ? 1 : 0, data.sort_order || 0, id]
  );
}

module.exports = { all, findById, update };
