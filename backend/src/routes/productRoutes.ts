import { Router } from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  getCategories,
  createCategory,
  updateCategory,
  getBrands,
  getAdminProducts,
} from '../controllers/productController';
import { protect, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/', getProducts);
router.get('/brands', getBrands);
router.get('/categories/all', getCategories);
router.post('/categories', protect, authorize('admin'), createCategory);
router.put('/categories/:id', protect, authorize('admin'), updateCategory);
router.get('/admin/all', protect, authorize('admin'), getAdminProducts);
router.post('/upload', protect, authorize('admin'), upload.single('image'), uploadProductImage);
router.get('/:slug', getProduct);
router.post('/', protect, authorize('admin'), createProduct);
router.put('/:id', protect, authorize('admin'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;
