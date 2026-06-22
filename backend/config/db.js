import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    // Disable command buffering so queries fail fast instead of hanging when disconnected
    mongoose.set('bufferCommands', false);
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ikip', {
      serverSelectionTimeoutMS: 2000 // Timeout fast if MongoDB server is down
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('Continuing server execution via local file-based database fallback.');
  }
};

export default connectDB;
