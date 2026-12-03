// Mạnh-code
import { Router } from 'express';
import { authorize, protect } from '../middleware/authMiddleware';
import { cancelOrder, createOrder, getOrder, listOrders, myOrders } from '../controllers/orderController';

const router = Router();
router.use(protect);
router.post('/', createOrder);
router.get('/mine', myOrders);
router.get('/', authorize('admin'), listOrders);
router.get('/:id', getOrder);
router.patch('/:id/cancel', cancelOrder);

export default router;
