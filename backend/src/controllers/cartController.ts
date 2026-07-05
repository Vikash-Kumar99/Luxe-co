import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Cart from '../models/Cart';
import Product from '../models/Product';
import Coupon from '../models/Coupon';
import { asyncHandler } from '../utils/errorHandler';
import { AppError, sendResponse } from '../utils/apiResponse';

const getOrCreateCart = async (userId: string) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name slug images price stock brand',
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    await cart.populate({
      path: 'items.product',
      select: 'name slug images price stock brand',
    });
  }
  return cart;
};

export const getCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cart = await getOrCreateCart(req.user!._id.toString());
  sendResponse(res, 200, { success: true, data: cart });
});

export const addToCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new AppError('Product not found', 404);
  if (product.stock < quantity) throw new AppError('Insufficient stock', 400);

  const cart = await getOrCreateCart(req.user!._id.toString());
  const existing = cart.items.find((item) => {
    const pid =
      typeof item.product === 'object' && item.product !== null && '_id' in item.product
        ? (item.product as { _id: { toString(): string } })._id.toString()
        : String(item.product);
    return pid === productId;
  });

  if (existing) {
    existing.quantity += quantity;
    existing.price = product.price;
  } else {
    cart.items.push({ product: product._id, quantity, price: product.price });
  }

  await cart.save();
  await cart.populate({
    path: 'items.product',
    select: 'name slug images price stock brand',
  });

  sendResponse(res, 200, { success: true, message: 'Added to cart', data: cart });
});

export const updateCartItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user!._id.toString());
  const item = cart.items.find((i) => i._id?.toString() === req.params.itemId);
  if (!item) throw new AppError('Cart item not found', 404);

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i._id?.toString() !== req.params.itemId);
  } else {
    const product = await Product.findById(item.product);
    if (product && product.stock < quantity) throw new AppError('Insufficient stock', 400);
    item.quantity = quantity;
  }

  await cart.save();
  await cart.populate({
    path: 'items.product',
    select: 'name slug images price stock brand',
  });

  sendResponse(res, 200, { success: true, message: 'Cart updated', data: cart });
});

export const removeFromCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cart = await getOrCreateCart(req.user!._id.toString());
  cart.items = cart.items.filter((i) => i._id?.toString() !== req.params.itemId);
  await cart.save();
  await cart.populate({
    path: 'items.product',
    select: 'name slug images price stock brand',
  });
  sendResponse(res, 200, { success: true, message: 'Item removed', data: cart });
});

export const clearCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cart = await getOrCreateCart(req.user!._id.toString());
  cart.items = [];
  cart.coupon = undefined;
  await cart.save();
  sendResponse(res, 200, { success: true, message: 'Cart cleared', data: cart });
});

export const applyCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { code } = req.body;
  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
    expiresAt: { $gt: new Date() },
  });

  if (!coupon) throw new AppError('Invalid or expired coupon', 400);
  if (coupon.usedCount >= coupon.usageLimit) throw new AppError('Coupon usage limit reached', 400);

  const cart = await getOrCreateCart(req.user!._id.toString());
  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (subtotal < coupon.minOrderAmount) {
    throw new AppError(`Minimum order of $${coupon.minOrderAmount} required`, 400);
  }

  cart.coupon = coupon._id;
  await cart.save();
  await cart.populate('coupon');

  sendResponse(res, 200, { success: true, message: 'Coupon applied', data: cart });
});

export const removeCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cart = await getOrCreateCart(req.user!._id.toString());
  cart.coupon = undefined;
  await cart.save();
  sendResponse(res, 200, { success: true, message: 'Coupon removed', data: cart });
});
