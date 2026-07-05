import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Coupon from '../models/Coupon';
import { asyncHandler } from '../utils/errorHandler';
import { AppError, sendResponse } from '../utils/apiResponse';

export const getCoupons = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  sendResponse(res, 200, { success: true, data: coupons });
});

export const createCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const coupon = await Coupon.create(req.body);
  sendResponse(res, 201, { success: true, message: 'Coupon created', data: coupon });
});

export const updateCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) throw new AppError('Coupon not found', 404);
  sendResponse(res, 200, { success: true, message: 'Coupon updated', data: coupon });
});

export const deleteCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new AppError('Coupon not found', 404);
  sendResponse(res, 200, { success: true, message: 'Coupon deleted' });
});

export const validateCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { code, subtotal } = req.body;
  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
    expiresAt: { $gt: new Date() },
  });

  if (!coupon) throw new AppError('Invalid or expired coupon', 400);
  if (coupon.usedCount >= coupon.usageLimit) throw new AppError('Coupon usage limit reached', 400);
  if (subtotal < coupon.minOrderAmount) {
    throw new AppError(`Minimum order of $${coupon.minOrderAmount} required`, 400);
  }

  let discount = 0;
  if (coupon.type === 'percentage') {
    discount = (subtotal * coupon.value) / 100;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  } else {
    discount = coupon.value;
  }

  sendResponse(res, 200, {
    success: true,
    data: { coupon, discount: Math.round(discount * 100) / 100 },
  });
});
