import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db';
import { runSeed } from './runSeed';

dotenv.config();

const seed = async () => {
  await connectDB();
  await runSeed({ clear: true });
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
