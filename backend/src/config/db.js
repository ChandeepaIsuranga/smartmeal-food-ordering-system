const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartmeal_db';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.warn(`[MongoDB Warning] Could not connect to MongoDB server at ${uri}: ${error.message}`);
    console.warn(`[MongoDB Notice] For local testing without a running mongod service, seed data and file-backed store can be active.`);
    return null;
  }
};

module.exports = connectDB;
