// Veritabanı tablolarını oluşturur (schema.sql) ve tablolar boşsa başlangıç verilerini yükler (seed.sql).
// Kullanım: npm run db:init
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const host = process.env.DB_HOST || '127.0.0.1';
  const conn = await mysql.createConnection({
    host,
    allowPublicKeyRetrieval: ['127.0.0.1', 'localhost', '::1'].includes(host),
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'serpilemprime',
    charset: 'utf8mb4',
    multipleStatements: true
  });

  const schema = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
  await conn.query(schema);
  console.log('Tablolar hazır.');

  const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM products');
  if (total === 0) {
    const seed = fs.readFileSync(path.join(__dirname, '..', 'database', 'seed.sql'), 'utf8');
    await conn.query(seed);
    console.log('Başlangıç verileri yüklendi.');
  } else {
    console.log('Ürün tablosu dolu, başlangıç verileri atlandı.');
  }

  const [[{ readyTotal }]] = await conn.query('SELECT COUNT(*) AS readyTotal FROM ready_products');
  if (readyTotal === 0) {
    const seedReady = fs.readFileSync(path.join(__dirname, '..', 'database', 'seed-ready.sql'), 'utf8');
    await conn.query(seedReady);
    console.log('Hazır ürün örnekleri yüklendi.');
  }

  // Sonradan eklenen veritabanı değişiklikleri (database/migrations/*.sql), her biri yalnızca bir kez uygulanır
  const migDir = path.join(__dirname, '..', 'database', 'migrations');
  const files = fs.existsSync(migDir) ? fs.readdirSync(migDir).filter(f => f.endsWith('.sql')).sort() : [];
  const [applied] = await conn.query('SELECT name FROM schema_migrations');
  const done = new Set(applied.map(r => r.name));
  for (const file of files) {
    if (done.has(file)) continue;
    await conn.query(fs.readFileSync(path.join(migDir, file), 'utf8'));
    await conn.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
    console.log('Uygulandı:', file);
  }

  await conn.end();
})().catch((err) => {
  console.error('Veritabanı kurulamadı:', err.message);
  process.exit(1);
});
