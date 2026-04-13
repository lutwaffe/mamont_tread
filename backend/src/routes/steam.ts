import { Router } from 'express';
import { steamController } from '../controllers/steamController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/steam', steamController.redirect);
router.get('/steam/return', steamController.callback);
router.get('/steam/link', authMiddleware, steamController.linkAccount);
router.get('/steam/link-return', steamController.linkCallback);
router.delete('/steam/unlink', authMiddleware, steamController.unlinkAccount);

export default router;
