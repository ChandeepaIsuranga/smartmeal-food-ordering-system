const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const connectDB = require('./config/db');
const DataStore = require('./utils/dataStore');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/images', express.static(path.join(__dirname, '../public/images')));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'LankaBite SmartMeal Online Ordering Portal API',
    institution: 'SLIIT SE2030 Software Engineering Final Assignment',
    student: 'Sendanayaka D.C.I (IT21112164)',
    database: DataStore.isMongo() ? 'MongoDB (Connected)' : 'Dual-Mode Persistence Layer (Active)',
    timestamp: new Date().toISOString(),
  });
});

// API Routes mounting
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);

// 404 handler
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: `API route not found: ${req.originalUrl}` });
});

// Centralized error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Initialize server and database
const startServer = async () => {
  try {
    await connectDB();
    await DataStore.seedDatabase();

    const server = app.listen(PORT, () => {
      console.log(`================================================================`);
      console.log(` LankaBite SmartMeal Food Ordering Portal Server running on port ${PORT}`);
      console.log(` Module: SE2030 Software Engineering | SLIIT 2026`);
      console.log(` Health check: http://localhost:${PORT}/api/health`);
      console.log(`================================================================`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n[Server Warning] Port ${PORT} is already in use by another active process.`);
        console.error(`[Server Action] Attempting fallback port ${Number(PORT) + 1}...`);
        const fallbackServer = app.listen(Number(PORT) + 1, () => {
          console.log(`================================================================`);
          console.log(` LankaBite Server running on fallback port ${Number(PORT) + 1}`);
          console.log(` Health check: http://localhost:${Number(PORT) + 1}/api/health`);
          console.log(`================================================================\n`);
        });
        fallbackServer.on('error', (fallbackErr) => {
          console.error(`[Server Fatal] Fallback port ${Number(PORT) + 1} also in use:`, fallbackErr.message);
          console.error(`Please terminate existing node processes using: Stop-Process -Name node -Force`);
          process.exit(1);
        });
      } else {
        console.error('[Server Error]:', err);
        process.exit(1);
      }
    });
  } catch (err) {
    console.error('Failed to start server:', err);
  }
};

startServer();

module.exports = app;
