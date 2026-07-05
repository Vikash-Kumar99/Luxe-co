import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer: MongoMemoryServer | null = null;

const connectDB = async (): Promise<void> => {
  let uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/luxe-co';

  if (uri === 'memory') {
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
      throw new Error(
        'MONGODB_URI=memory is not supported on Vercel. Set a real MongoDB connection string.'
      );
    }
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('Using in-memory MongoDB (no local install required)');
  }

  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected');
    return;
  } catch (error) {
    if (process.env.NODE_ENV === 'production' || uri.includes('mongodb.net')) {
      throw error;
    }
    console.warn('Local MongoDB unavailable — starting in-memory database...');
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
    console.log('In-memory MongoDB connected');
  }
};

export default connectDB;
