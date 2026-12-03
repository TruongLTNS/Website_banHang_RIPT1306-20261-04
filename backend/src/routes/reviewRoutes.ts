// Bach-code
import { Router } from 'express';
import { protect } from '../middleware/authMiddleware';
import { deleteReview } from '../controllers/reviewController';

const router = Router();
router.delete('/:id', protect, deleteReview);

export default router;
