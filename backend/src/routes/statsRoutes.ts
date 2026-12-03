// Bach-code
import { Router } from 'express';
import { authorize, protect } from '../middleware/authMiddleware';
import { getStats } from '../controllers/statsController';

const router = Router();
router.get('/', protect, authorize('admin'), getStats);

export default router;
