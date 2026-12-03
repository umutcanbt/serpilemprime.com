// Hazır ürünler: ürün + desen + baskı tekniği kombinasyonları ve varyasyonları (renk, beden).
const pool = require('../config/db');

const SELECT = `
  SELECT r.*, p.name AS product_name, p.slug AS product_slug, p.shape AS product_shape,
         pt.title AS pattern_title, pt.image_path AS pattern_image, pt.remove_white AS pattern_remove_white,
         t.name AS technique_name, t.effect AS technique_effect,
         c.name AS default_color_name, c.hex AS default_color_hex
  FROM ready_products r
  JOIN products p ON p.id = r.product_id
  JOIN techniques t ON t.id = r.technique_id
  LEFT JOIN patterns pt ON pt.id = r.pattern_id
  LEFT JOIN product_colors c ON c.id = r.default_color_id`;

async function all({ activeOnly = false } = {}) {
  const [rows] = await pool.query(`${SELECT} ${activeOnly ? 'WHERE r.is_active = 1 AND p.is_active = 1' : ''} ORDER BY r.sort_order, r.id`);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query(`${SELECT} WHERE r.id = ?`, [id]);
  return rows[0] || null;
}

function values(d) {
  return [d.title, d.description || null, d.product_id, d.pattern_id || null, d.technique_id, d.technique_option || null,
    d.default_color_id || null, d.sizes, d.price === '' || d.price == null ? null : d.price, d.design_scale || 0.8,
    d.is_active ? 1 : 0, d.sort_order || 0];
}

async function create(d) {
  const [result] = await pool.query(
    `INSERT INTO ready_products (title, description, product_id, pattern_id, technique_id, technique_option,
      default_color_id, sizes, price, design_scale, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    values(d)
  );
  return result.insertId;
}

async function update(id, d) {
  await pool.query(
    `UPDATE ready_products SET title = ?, description = ?, product_id = ?, pattern_id = ?, technique_id = ?, technique_option = ?,
      default_color_id = ?, sizes = ?, price = ?, design_scale = ?, is_active = ?, sort_order = ? WHERE id = ?`,
    [...values(d), id]
  );
}

async function remove(id) {
  await pool.query('DELETE FROM ready_products WHERE id = ?', [id]);
}

module.exports = { all, findById, create, update, remove };
