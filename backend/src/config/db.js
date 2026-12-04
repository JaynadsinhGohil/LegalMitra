const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/legalmitra';
  try {
    const sanitizedURI = mongoURI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
    console.log('Connecting to MongoDB at:', sanitizedURI);
    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    if (process.env.NODE_ENV !== 'production') {
      console.log('Please ensure your local MongoDB service is running (e.g. run "net start MongoDB" on Windows).');
    }
    process.exit(1);
  }
};

module.exports = connectDB;
