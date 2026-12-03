// Quyen-code
import { Router } from 'express';
import { authorize, protect } from '../middleware/authMiddleware';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../controllers/categoryController';

const router = Router();
router.get('/', listCategories);
router.post('/', protect, authorize('admin'), createCategory);
router.put('/:id', protect, authorize('admin'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

export default router;
