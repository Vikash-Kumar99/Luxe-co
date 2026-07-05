import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import dotenv from 'dotenv';
import connectDB from './config/db';
import { errorHandler, notFound } from './utils/errorHandler';
import { runSeed } from './seed/runSeed';
import Product from './models/Product';

import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import cartRoutes from './routes/cartRoutes';
import orderRoutes from './routes/orderRoutes';
import reviewRoutes from './routes/reviewRoutes';
import couponRoutes from './routes/couponRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

const mountApiRoutes = (base: string) => {
  app.get(`${base}/health`, (_req, res) => {
    res.json({ success: true, message: 'Luxe & Co API is running' });
  });
  app.use(`${base}/auth`, authRoutes);
  app.use(`${base}/products`, productRoutes);
  app.use(`${base}/cart`, cartRoutes);
  app.use(`${base}/orders`, orderRoutes);
  app.use(`${base}/reviews`, reviewRoutes);
  app.use(`${base}/coupons`, couponRoutes);
};

// Local dev: http://localhost:5000/api/*
mountApiRoutes('/api');
// Vercel rewrite: /api/backend/* → backend service
mountApiRoutes('/api/backend');

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  try {
    await connectDB();

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log('Database empty — seeding categories and products...');
      await runSeed();
    }

    if (!process.env.VERCEL) {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    }
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();

export default app;
