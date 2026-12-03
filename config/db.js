// MySQL bağlantı havuzu (pool).
// Her istekte yeni bağlantı açmak yerine hazır bağlantılar tekrar kullanılır.
const mysql = require('mysql2/promise');

const host = process.env.DB_HOST || '127.0.0.1';
// MySQL 8'in varsayılan şifreleme yöntemi (caching_sha2_password) TLS'siz bağlantıda sunucunun
// açık anahtarını ister. Veritabanı aynı makinede (127.0.0.1) olduğu için bu yalnızca yerelde açılır.
const isLocal = ['127.0.0.1', 'localhost', '::1'].includes(host);

const pool = mysql.createPool({
  host,
  allowPublicKeyRetrieval: isLocal,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'serpilemprime',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;
