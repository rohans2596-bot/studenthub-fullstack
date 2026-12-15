const express = require('express');
const cors = require('cors');
const { checkDatabaseHealth } = require('./config/database');
const studentRoutes = require('./routes/studentRoutes');
const notFound = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., Postman, curl, server-to-server)
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', async (req, res) => {
  try {
    await checkDatabaseHealth();
    return res.status(200).json({
      success: true,
      message: 'StudentHub API and MySQL database are healthy',
      data: {
        api: 'online',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[Health Check] Database connection failed:', error.code || error.message);
    return res.status(503).json({
      success: false,
      message: 'API is running, but MySQL database connection failed. Verify MySQL service and backend .env settings.',
      data: {
        api: 'online',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

app.use('/api/students', studentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
