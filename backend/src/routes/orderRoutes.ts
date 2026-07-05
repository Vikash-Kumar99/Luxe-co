import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
  getShippingRates,
} from '../controllers/orderController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.get('/shipping-rates', getShippingRates);
router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/stats', protect, authorize('admin'), getOrderStats);
router.get('/admin/all', protect, authorize('admin'), getAllOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('admin'), updateOrderStatus);

export default router;
