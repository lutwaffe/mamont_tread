import { Router } from 'express';
import prisma from '../config/database';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const games = await prisma.game.findMany({ orderBy: { name: 'asc' } });
    res.json(games);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения игр' });
  }
});

export default router;