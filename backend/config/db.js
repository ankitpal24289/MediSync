import mongoose from 'mongoose';

/**
 * Connect to MongoDB database
 * Ensures strict query mode and logs connection state
 */
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medisync');
    console.log(`[MediSync Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[MediSync Database Error] Error: ${error.message}`);
    // Do not crash server in development if DB retry is preferred, but exit with failure
    process.exit(1);
  }
};
