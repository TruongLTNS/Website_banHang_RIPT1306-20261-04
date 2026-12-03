import { Router } from 'express';
import { protect } from '../middleware/authMiddleware';
import { requireShop } from '../middleware/shopMiddleware';
import { sellerCreate, sellerDelete, sellerList, sellerUpdate } from '../controllers/productController';
import { sellerOrders, sellerUpdateStatus } from '../controllers/orderController';
import { getSellerStats } from '../controllers/statsController';

const router = Router();
router.use(protect);
const seller = requireShop(['approved']);
const sellerWithOrders = requireShop(['approved', 'suspended']);

router.get('/products', seller, sellerList);
router.post('/products', seller, sellerCreate);
router.put('/products/:id', seller, sellerUpdate);
router.delete('/products/:id', seller, sellerDelete);
router.get('/orders', sellerWithOrders, sellerOrders);
router.patch('/orders/:id/status', sellerWithOrders, sellerUpdateStatus);
router.get('/stats', sellerWithOrders, getSellerStats);

export default router;
