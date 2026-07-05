import { Router } from 'express';
import {
  getProductReviews,
  createReview,
  deleteReview,
  getWishlist,
  toggleWishlist,
} from '../controllers/reviewController';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/product/:productId', getProductReviews);
router.post('/', protect, createReview);
router.delete('/:id', protect, deleteReview);
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist', protect, toggleWishlist);

export default router;
