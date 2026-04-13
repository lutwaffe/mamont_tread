import { Router } from 'express';
import { itemController } from '../controllers/itemController';
import { authMiddleware } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/', itemController.getItems);
router.get('/user/my-items', authMiddleware, itemController.getUserItems);

router.get('/:id', itemController.getItem);

router.use(authMiddleware);

router.post('/', upload.single('image'), itemController.createItem);
router.delete('/:id', itemController.deleteItem);

export default router;
