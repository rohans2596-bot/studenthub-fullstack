const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = require('./app');
const { checkDatabaseHealth } = require('./config/database');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await checkDatabaseHealth();
    console.log('[Database] Connected to MySQL successfully.');
  } catch (error) {
    console.warn(
      `[Database] Initial MySQL connection check failed (${error.code || error.message}). ` +
      'The server will still start, and /api/health will report database status.'
    );
  }

  app.listen(PORT, () => {
    console.log(`[Server] StudentHub API running on http://localhost:${PORT}`);
  });
}

startServer();
