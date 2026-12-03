// Quyen-code, Mạnh-code, Bach-code
import { Router } from 'express';
import { protect } from '../middleware/authMiddleware';
import { requireShop } from '../middleware/shopMiddleware';
import { sellerCreate, sellerDelete, sellerList, sellerUpdate } from '../controllers/productController'; // Quyen-code
import { sellerOrders, sellerUpdateStatus } from '../controllers/orderController'; // Mạnh-code
import { getSellerStats } from '../controllers/statsController'; // Bach-code

const router = Router();
router.use(protect);
const seller = requireShop(['approved']);
const sellerWithOrders = requireShop(['approved', 'suspended']);

// Quyen-code: bắt đầu
router.get('/products', seller, sellerList);
router.post('/products', seller, sellerCreate);
router.put('/products/:id', seller, sellerUpdate);
router.delete('/products/:id', seller, sellerDelete);
// Quyen-code: kết thúc
// Mạnh-code: bắt đầu
router.get('/orders', sellerWithOrders, sellerOrders);
router.patch('/orders/:id/status', sellerWithOrders, sellerUpdateStatus);
// Mạnh-code: kết thúc
router.get('/stats', sellerWithOrders, getSellerStats); // Bach-code

export default router;
