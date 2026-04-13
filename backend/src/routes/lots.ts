import { Router } from 'express';
import { lotController } from '../controllers/lotController';
import { authMiddleware } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/', lotController.getLots);
router.get('/user/my-lots', authMiddleware, lotController.getUserLots);

router.get('/:id', lotController.getLot);

router.use(authMiddleware);

router.post('/', upload.single('image'), lotController.createLot);
router.post('/:lotId/bid', lotController.placeBid);

export default router;
