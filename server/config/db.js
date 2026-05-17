import mongoose from 'mongoose';
import Student from '../models/Student.js';

const dropLegacyIndexes = async () => {
  try {
    const collection = Student.collection;
    const indexes = await collection.indexes();
    const hasRollIndex = indexes.some((idx) => idx.key?.rollNumber !== undefined);
    if (hasRollIndex) {
      await collection.dropIndex('rollNumber_1');
      console.log('Removed legacy rollNumber index from students collection');
    }
  } catch (err) {
    if (err.code !== 27 && err.codeName !== 'IndexNotFound') {
      console.warn('Index cleanup:', err.message);
    }
  }
};

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in .env');
  }
  const conn = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
  await dropLegacyIndexes();
  return conn;
};

export default connectDB;
