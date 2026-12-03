// Ürünler (tişört, sweatshirt, ...) ve ürünlere bağlı renkler.
const pool = require('../config/db');

async function all({ activeOnly = false } = {}) {
  const [rows] = await pool.query(
    `SELECT p.*, (SELECT COUNT(*) FROM product_colors c WHERE c.product_id = p.id) AS color_count
     FROM products p ${activeOnly ? 'WHERE p.is_active = 1' : ''}
     ORDER BY p.sort_order, p.id`
  );
  return rows;
}

// Önizleme ekranı için: aktif ürünler + renkleri tek seferde
async function allWithColors() {
  const products = await all({ activeOnly: true });
  if (!products.length) return [];
  const [colors] = await pool.query(
    'SELECT * FROM product_colors WHERE product_id IN (?) ORDER BY sort_order, id',
    [products.map(p => p.id)]
  );
  return products
    .map(p => ({ ...p, colors: colors.filter(c => c.product_id === p.id) }))
    .filter(p => p.colors.length > 0);
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create(data) {
  const [result] = await pool.query(
    'INSERT INTO products (name, slug, shape, description, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
    [data.name, data.slug, data.shape, data.description || null, data.is_active ? 1 : 0, data.sort_order || 0]
  );
  return result.insertId;
}

async function update(id, data) {
  await pool.query(
    'UPDATE products SET name = ?, slug = ?, shape = ?, description = ?, is_active = ?, sort_order = ? WHERE id = ?',
    [data.name, data.slug, data.shape, data.description || null, data.is_active ? 1 : 0, data.sort_order || 0, id]
  );
}

async function remove(id) {
  await pool.query('DELETE FROM products WHERE id = ?', [id]); // renkler ON DELETE CASCADE ile silinir
}

async function slugExists(slug, exceptId = 0) {
  const [rows] = await pool.query('SELECT id FROM products WHERE slug = ? AND id <> ?', [slug, exceptId]);
  return rows.length > 0;
}

// ---- Renkler ----
async function colors(productId) {
  const [rows] = await pool.query('SELECT * FROM product_colors WHERE product_id = ? ORDER BY sort_order, id', [productId]);
  return rows;
}

async function findColor(id) {
  const [rows] = await pool.query('SELECT * FROM product_colors WHERE id = ?', [id]);
  return rows[0] || null;
}

async function addColor(productId, { name, hex, sort_order }) {
  await pool.query('INSERT INTO product_colors (product_id, name, hex, sort_order) VALUES (?, ?, ?, ?)', [productId, name, hex, sort_order || 0]);
}

async function updateColor(id, { name, hex, sort_order }) {
  await pool.query('UPDATE product_colors SET name = ?, hex = ?, sort_order = ? WHERE id = ?', [name, hex, sort_order || 0, id]);
}

async function removeColor(id) {
  await pool.query('DELETE FROM product_colors WHERE id = ?', [id]);
}

module.exports = { all, allWithColors, findById, create, update, remove, slugExists, colors, findColor, addColor, updateColor, removeColor };
