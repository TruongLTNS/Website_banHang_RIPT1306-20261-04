// Bach-code
import { Router } from 'express';
import { protect } from '../middleware/authMiddleware';
import { getProduct, listProducts } from '../controllers/productController';
import { createReview, listReviews } from '../controllers/reviewController';

const router = Router();
router.get('/', listProducts);
router.get('/:id', getProduct);
router.get('/:productId/reviews', listReviews);
router.post('/:productId/reviews', protect, createReview);

export default router;
