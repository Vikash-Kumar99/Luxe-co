import mongoose from 'mongoose';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Order from '../models/Order';
import Cart from '../models/Cart';
import Product from '../models/Product';
import Coupon from '../models/Coupon';
import { asyncHandler } from '../utils/errorHandler';
import { AppError, sendResponse } from '../utils/apiResponse';
import { isValidObjectId } from '../utils/helpers';

const generateOrderNumber = () =>
  `LX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

const SHIPPING_RATES: Record<string, number> = {
  standard: 5.99,
  express: 14.99,
  overnight: 29.99,
};

export const createOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { shippingAddress, paymentMethod, shippingMethod, notes } = req.body;

  const cart = await Cart.findOne({ user: req.user!._id }).populate('coupon');
  if (!cart || cart.items.length === 0) throw new AppError('Cart is empty', 400);

  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      throw new AppError(`Product unavailable: ${item.product}`, 400);
    }
    if (product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name}`, 400);
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0] || '',
      price: product.price,
      quantity: item.quantity,
    });
    subtotal += product.price * item.quantity;

    product.stock -= item.quantity;
    await product.save();
  }

  let discount = 0;
  let couponCode: string | undefined;

  if (cart.coupon) {
    const couponId = typeof cart.coupon === 'object' && cart.coupon !== null && '_id' in cart.coupon
      ? (cart.coupon as { _id: mongoose.Types.ObjectId })._id
      : cart.coupon;
    const coupon = await Coupon.findById(couponId);
    if (coupon && coupon.isActive && coupon.expiresAt > new Date()) {
      couponCode = coupon.code;
      if (coupon.type === 'percentage') {
        discount = (subtotal * coupon.value) / 100;
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
      } else {
        discount = coupon.value;
      }
      coupon.usedCount += 1;
      await coupon.save();
    }
  }

  const shippingCost = SHIPPING_RATES[shippingMethod] || SHIPPING_RATES.standard;
  const taxableAmount = subtotal - discount;
  const tax = Math.round(taxableAmount * 0.08 * 100) / 100;
  const total = Math.round((taxableAmount + shippingCost + tax) * 100) / 100;

  // Demo payment processing
  const paymentId = `pay_demo_${Date.now()}`;
  const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'paid';

  const order = await Order.create({
    user: req.user!._id,
    orderNumber: generateOrderNumber(),
    items: orderItems,
    shippingAddress,
    paymentMethod,
    paymentStatus,
    paymentId,
    shippingMethod,
    shippingCost,
    subtotal,
    discount,
    tax,
    total,
    couponCode,
    status: paymentStatus === 'paid' ? 'confirmed' : 'pending',
    notes,
    trackingNumber: `TRK${Date.now().toString().slice(-8)}`,
  });

  cart.items = [];
  cart.coupon = undefined;
  await cart.save();

  sendResponse(res, 201, {
    success: true,
    message: 'Order placed successfully',
    data: order,
  });
});

export const getMyOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const total = await Order.countDocuments({ user: req.user!._id });
  const orders = await Order.find({ user: req.user!._id })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  sendResponse(res, 200, {
    success: true,
    data: orders,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = String(req.params.id);
  const query: Record<string, unknown> = { user: req.user!._id };

  if (isValidObjectId(id)) {
    query.$or = [{ _id: id }, { orderNumber: id }];
  } else {
    query.orderNumber = id;
  }

  const order = await Order.findOne(query);
  if (!order) throw new AppError('Order not found', 404);
  sendResponse(res, 200, { success: true, data: order });
});

export const getAllOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  sendResponse(res, 200, {
    success: true,
    data: orders,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const updateOrderStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = String(req.params.id);
  if (!isValidObjectId(id)) throw new AppError('Invalid order ID', 400);

  const { status, trackingNumber } = req.body;
  const order = await Order.findByIdAndUpdate(
    id,
    { status, trackingNumber },
    { new: true }
  );
  if (!order) throw new AppError('Order not found', 404);
  sendResponse(res, 200, { success: true, message: 'Order updated', data: order });
});

export const getOrderStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const [totalOrders, revenue, pendingOrders, recentOrders] = await Promise.all([
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.countDocuments({ status: 'pending' }),
    Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
  ]);

  sendResponse(res, 200, {
    success: true,
    data: {
      totalOrders,
      revenue: revenue[0]?.total || 0,
      pendingOrders,
      recentOrders,
    },
  });
});

export const getShippingRates = asyncHandler(async (_req: AuthRequest, res: Response) => {
  sendResponse(res, 200, {
    success: true,
    data: [
      { id: 'standard', name: 'Standard Shipping', days: '5-7 business days', price: 5.99 },
      { id: 'express', name: 'Express Shipping', days: '2-3 business days', price: 14.99 },
      { id: 'overnight', name: 'Overnight Shipping', days: 'Next business day', price: 29.99 },
    ],
  });
});
