// Tasarım / teklif talepleri: müşteri önizleme ekranından oluşturur, admin yönetir.
const pool = require('../config/db');

async function create(data) {
  const [result] = await pool.query(
    `INSERT INTO design_requests
      (customer_name, phone, email, product_id, product_name, color_name, color_hex, technique_id, technique_name,
       technique_option, quantity, sizes, note, preview_front, preview_back, design_json, kvkk_approved, ip)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    [data.customer_name, data.phone, data.email || null, data.product_id, data.product_name, data.color_name, data.color_hex,
      data.technique_id, data.technique_name, data.technique_option || null, data.quantity, data.sizes || null, data.note || null,
      data.preview_front, data.preview_back || null, data.design_json || null, data.ip || null]
  );
  return result.insertId;
}

async function all({ status = null, q = null } = {}) {
  const where = [];
  const params = [];
  if (status) { where.push('status = ?'); params.push(status); }
  if (q) {
    where.push('(customer_name LIKE ? OR phone LIKE ? OR email LIKE ? OR id = ?)');
    const like = `%${q}%`;
    params.push(like, like, like, Number(String(q).replace(/\D/g, '')) || 0);
  }
  const [rows] = await pool.query(
    `SELECT * FROM design_requests ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC, id DESC`,
    params
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM design_requests WHERE id = ?', [id]);
  return rows[0] || null;
}

async function update(id, data) {
  await pool.query(
    `UPDATE design_requests SET customer_name = ?, phone = ?, email = ?, quantity = ?, sizes = ?, note = ?,
       status = ?, admin_note = ? WHERE id = ?`,
    [data.customer_name, data.phone, data.email || null, data.quantity, data.sizes || null, data.note || null,
      data.status, data.admin_note || null, id]
  );
}

async function remove(id) {
  await pool.query('DELETE FROM design_requests WHERE id = ?', [id]);
}

async function stats() {
  const [rows] = await pool.query('SELECT status, COUNT(*) AS total FROM design_requests GROUP BY status');
  const result = { total: 0 };
  for (const row of rows) { result[row.status] = row.total; result.total += row.total; }
  return result;
}

async function latest(limit = 5) {
  const [rows] = await pool.query('SELECT * FROM design_requests ORDER BY created_at DESC, id DESC LIMIT ?', [limit]);
  return rows;
}

module.exports = { create, all, findById, update, remove, stats, latest };
