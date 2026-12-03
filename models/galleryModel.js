// Referans işler (galeri).
const pool = require('../config/db');

async function all({ techniqueId = null, shape = null, featuredOnly = false, limit = null } = {}) {
  const where = [];
  const params = [];
  if (techniqueId) { where.push('g.technique_id = ?'); params.push(techniqueId); }
  if (shape) { where.push('g.product_shape = ?'); params.push(shape); }
  if (featuredOnly) where.push('g.is_featured = 1');
  let sql = `SELECT g.*, t.name AS technique_name, t.effect AS technique_effect
             FROM gallery_items g LEFT JOIN techniques t ON t.id = g.technique_id
             ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
             ORDER BY g.sort_order, g.id DESC`;
  if (limit) { sql += ' LIMIT ?'; params.push(limit); }
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM gallery_items WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create(data) {
  const [result] = await pool.query(
    'INSERT INTO gallery_items (title, description, image_path, technique_id, product_shape, is_featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.title, data.description || null, data.image_path, data.technique_id || null, data.product_shape || null, data.is_featured ? 1 : 0, data.sort_order || 0]
  );
  return result.insertId;
}

async function update(id, data) {
  await pool.query(
    'UPDATE gallery_items SET title = ?, description = ?, image_path = ?, technique_id = ?, product_shape = ?, is_featured = ?, sort_order = ? WHERE id = ?',
    [data.title, data.description || null, data.image_path, data.technique_id || null, data.product_shape || null, data.is_featured ? 1 : 0, data.sort_order || 0, id]
  );
}

async function remove(id) {
  await pool.query('DELETE FROM gallery_items WHERE id = ?', [id]);
}

module.exports = { all, findById, create, update, remove };
