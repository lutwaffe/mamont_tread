import { Router } from 'express';
import { adminController } from '../controllers/adminController';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware, adminMiddleware);
router.post('/games', adminController.addGame);
router.put('/games/:id', adminController.updateGame);
router.delete('/games/:id', adminController.deleteGame);
router.get('/games', adminController.getGames);
router.get('/users', adminController.getUsers);
router.post('/users/:userId/block', adminController.blockUser);
router.post('/users/:userId/unblock', adminController.unblockUser);
router.delete('/lots/:id', adminController.deleteLot);
router.delete('/items/:id', adminController.deleteItem);

export default router;