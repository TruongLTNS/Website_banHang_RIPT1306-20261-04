import { Router } from 'express';
import { authorize, protect } from '../middleware/authMiddleware';
import { applyShop, getShop, listShops, myShop, setShopStatus, updateMyShop } from '../controllers/shopController';
import { getShopStats } from '../controllers/statsController';

const router = Router();
router.post('/', protect, applyShop);
router.get('/mine', protect, myShop);
router.put('/mine', protect, updateMyShop);
router.get('/', protect, authorize('admin'), listShops);
router.get('/:id', getShop);
router.get('/:id/stats', protect, authorize('admin'), getShopStats);
router.patch('/:id/status', protect, authorize('admin'), setShopStatus);

export default router;
