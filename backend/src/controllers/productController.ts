import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Product from '../models/Product';
import Category from '../models/Category';
import Review from '../models/Review';
import { asyncHandler } from '../utils/errorHandler';
import { AppError, sendResponse } from '../utils/apiResponse';
import { isValidObjectId } from '../utils/helpers';

const slugify = (text: string) =>
  text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-').replace(/^-+|-+$/g, '');

export const getProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 12;
  const {
    search,
    category,
    minPrice,
    maxPrice,
    brand,
    sort,
    featured,
    tags,
  } = req.query;

  const filter: Record<string, unknown> = { isActive: true };

  if (search) filter.$text = { $search: search as string };
  if (category) {
    if (!isValidObjectId(category as string)) {
      throw new AppError('Invalid category filter', 400);
    }
    filter.category = category;
  }
  if (brand) filter.brand = { $regex: brand, $options: 'i' };
  if (featured === 'true') filter.isFeatured = true;
  if (tags) filter.tags = { $in: (tags as string).split(',') };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) (filter.price as Record<string, number>).$gte = parseFloat(minPrice as string);
    if (maxPrice) (filter.price as Record<string, number>).$lte = parseFloat(maxPrice as string);
  }

  let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
  switch (sort) {
    case 'price-asc': sortOption = { price: 1 }; break;
    case 'price-desc': sortOption = { price: -1 }; break;
    case 'rating': sortOption = { rating: -1 }; break;
    case 'name': sortOption = { name: 1 }; break;
    case 'newest': sortOption = { createdAt: -1 }; break;
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort(sortOption)
    .skip((page - 1) * limit)
    .limit(limit);

  sendResponse(res, 200, {
    success: true,
    data: products,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const slug = String(req.params.slug);
  const query: Record<string, unknown> = { isActive: true };

  if (isValidObjectId(slug)) {
    query.$or = [{ slug }, { _id: slug }];
  } else {
    query.slug = slug;
  }

  const product = await Product.findOne(query).populate('category', 'name slug');

  if (!product) throw new AppError('Product not found', 404);

  const reviews = await Review.find({ product: product._id })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(10);

  sendResponse(res, 200, { success: true, data: { product, reviews } });
});

export const createProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = { ...req.body };
  if (!data.slug) data.slug = slugify(data.name);

  const product = await Product.create(data);
  sendResponse(res, 201, { success: true, message: 'Product created', data: product });
});

export const updateProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = String(req.params.id);
  if (!isValidObjectId(id)) throw new AppError('Invalid product ID', 400);

  const product = await Product.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) throw new AppError('Product not found', 404);
  sendResponse(res, 200, { success: true, message: 'Product updated', data: product });
});

export const deleteProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = String(req.params.id);
  if (!isValidObjectId(id)) throw new AppError('Invalid product ID', 400);

  const product = await Product.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );
  if (!product) throw new AppError('Product not found', 404);
  sendResponse(res, 200, { success: true, message: 'Product deactivated' });
});

export const uploadProductImage = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.file) throw new AppError('No image file provided', 400);
  const { uploadToCloudinary } = await import('../middleware/upload');
  const url = await uploadToCloudinary(req.file);
  sendResponse(res, 200, { success: true, data: { url } });
});

export const getCategories = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  sendResponse(res, 200, { success: true, data: categories });
});

export const createCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = { ...req.body };
  if (!data.slug) data.slug = slugify(data.name);
  const category = await Category.create(data);
  sendResponse(res, 201, { success: true, message: 'Category created', data: category });
});

export const updateCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = String(req.params.id);
  if (!isValidObjectId(id)) throw new AppError('Invalid category ID', 400);

  const category = await Category.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new AppError('Category not found', 404);
  sendResponse(res, 200, { success: true, message: 'Category updated', data: category });
});

export const getBrands = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const brands = await Product.distinct('brand', { isActive: true });
  sendResponse(res, 200, { success: true, data: brands.sort() });
});

export const getAdminProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const total = await Product.countDocuments();
  const products = await Product.find()
    .populate('category', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  sendResponse(res, 200, {
    success: true,
    data: products,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});
