// Quyen-code
import { Router } from 'express';
import { authorize, protect } from '../middleware/authMiddleware';
import { adminList, adminSetHidden } from '../controllers/productController';

const router = Router();
router.use(protect, authorize('admin'));
router.get('/products', adminList);
router.patch('/products/:id/hidden', adminSetHidden);

export default router;
