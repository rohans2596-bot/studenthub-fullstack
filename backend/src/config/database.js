const mysql = require('mysql2/promise');

const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'studenthub_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  ...(useSsl
    ? {
        ssl: {
          rejectUnauthorized:
            String(process.env.DB_SSL_REJECT_UNAUTHORIZED || 'false').toLowerCase() === 'true',
        },
      }
    : {}),
});

/**
 * Verifies MySQL connectivity by acquiring a pooled connection and running a lightweight ping query.
 */
async function checkDatabaseHealth() {
  const connection = await pool.getConnection();
  try {
    await connection.query('SELECT 1 AS ok');
    return { connected: true };
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  checkDatabaseHealth,
};
