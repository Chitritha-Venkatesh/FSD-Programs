const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online_quiz_app';

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    console.error(
      'Please verify MONGO_URI in server/.env and ensure MongoDB is running.'
    );
    process.exit(1);
  }
};

module.exports = connectDB;
