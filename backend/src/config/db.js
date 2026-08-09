const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/legalmitra';
  try {
    console.log('Connecting to MongoDB at:', mongoURI);
    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    console.log('Please ensure your local MongoDB service is running (e.g. run "net start MongoDB" on Windows).');
    process.exit(1);
  }
};

module.exports = connectDB;
