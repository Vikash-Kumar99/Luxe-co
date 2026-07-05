import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthRequest } from '../middleware/auth';
import Review from '../models/Review';
import Product from '../models/Product';
import User from '../models/User';
import Order from '../models/Order';
import { asyncHandler } from '../utils/errorHandler';
import { AppError, sendResponse } from '../utils/apiResponse';

const updateProductRating = async (productId: string) => {
  const objectId = new mongoose.Types.ObjectId(productId);
  const stats = await Review.aggregate([
    { $match: { product: objectId } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(productId, {
    rating: stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0,
    reviewCount: stats[0]?.count || 0,
  });
};

export const getProductReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const total = await Review.countDocuments({ product: req.params.productId });
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  sendResponse(res, 200, {
    success: true,
    data: reviews,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { productId, rating, title, comment } = req.body;

  const existing = await Review.findOne({ product: productId, user: req.user!._id });
  if (existing) throw new AppError('You have already reviewed this product', 400);

  const hasPurchased = await Order.findOne({
    user: req.user!._id,
    'items.product': productId,
    status: { $in: ['delivered', 'shipped'] },
  });

  const review = await Review.create({
    product: productId,
    user: req.user!._id,
    rating,
    title,
    comment,
    isVerified: !!hasPurchased,
  });

  await updateProductRating(productId);
  await review.populate('user', 'name avatar');

  sendResponse(res, 201, { success: true, message: 'Review submitted', data: review });
});

export const deleteReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found', 404);

  if (
    review.user.toString() !== req.user!._id.toString() &&
    req.user!.role !== 'admin'
  ) {
    throw new AppError('Not authorized', 403);
  }

  const productId = review.product.toString();
  await review.deleteOne();
  await updateProductRating(productId);

  sendResponse(res, 200, { success: true, message: 'Review deleted' });
});

export const getWishlist = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!._id).populate({
    path: 'wishlist',
    match: { isActive: true },
  });
  sendResponse(res, 200, { success: true, data: user?.wishlist || [] });
});

export const toggleWishlist = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { productId } = req.body;
  const user = await User.findById(req.user!._id);
  if (!user) throw new AppError('User not found', 404);

  const index = user.wishlist.findIndex((id) => id.toString() === productId);
  let message: string;

  if (index > -1) {
    user.wishlist.splice(index, 1);
    message = 'Removed from wishlist';
  } else {
    user.wishlist.push(productId);
    message = 'Added to wishlist';
  }

  await user.save();
  await user.populate({ path: 'wishlist', match: { isActive: true } });

  sendResponse(res, 200, { success: true, message, data: user.wishlist });
});
