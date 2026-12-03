// Site ayarları (anahtar/değer). Tema, iletişim bilgileri ve sayfa metinleri burada tutulur.
const pool = require('../config/db');

let cache = null;
let cacheTime = 0;
const CACHE_MS = 30 * 1000;

async function getAll() {
  if (cache && Date.now() - cacheTime < CACHE_MS) return cache;
  const [rows] = await pool.query('SELECT setting_key, setting_value FROM settings');
  const settings = {};
  for (const row of rows) settings[row.setting_key] = row.setting_value || '';
  cache = settings;
  cacheTime = Date.now();
  return settings;
}

async function updateMany(values) {
  const entries = Object.entries(values);
  if (!entries.length) return;
  const placeholders = entries.map(() => '(?, ?)').join(', ');
  const params = entries.flatMap(([key, value]) => [key, value]);
  await pool.query(
    `INSERT INTO settings (setting_key, setting_value) VALUES ${placeholders}
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
    params
  );
  cache = null; // bir sonraki istekte yeniden okunsun
}

module.exports = { getAll, updateMany };
