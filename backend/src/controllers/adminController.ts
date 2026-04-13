import { Request, Response } from 'express';
import prisma from '../config/database';
import { fileService } from '../services/fileService';

export const adminController = {
  async addGame(req: Request, res: Response): Promise<void> {
    try {
      const { name, description } = req.body;

      const game = await prisma.game.create({
        data: { name, description: description || null },
      });

      res.status(201).json(game);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка добавления игры' });
    }
  },

  async updateGame(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, description } = req.body;

      const game = await prisma.game.update({
        where: { id },
        data: { name, description },
      });

      res.json(game);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка обновления игры' });
    }
  },

  async deleteGame(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await prisma.game.delete({ where: { id } });

      res.json({ message: 'Игра удалена' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка удаления игры' });
    }
  },

  async getGames(req: Request, res: Response): Promise<void> {
    try {
      const games = await prisma.game.findMany();
      res.json(games);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения игр' });
    }
  },

  async blockUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { reason } = req.body;

      const user = await prisma.user.update({
        where: { id: userId },
        data: { isBlocked: true, blockReason: reason || null },
      });

      res.json({ message: 'Пользователь заблокирован', user });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка блокировки пользователя' });
    }
  },

  async unblockUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      const user = await prisma.user.update({
        where: { id: userId },
        data: { isBlocked: false, blockReason: null },
      });

      res.json({ message: 'Пользователь разблокирован', user });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка разблокировки пользователя' });
    }
  },

  async getUsers(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const users = await prisma.user.findMany({
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          email: true,
          username: true,
          isBlocked: true,
          createdAt: true,
        },
      });

      const total = await prisma.user.count();

      res.json({ users, total, page, pages: Math.ceil(total / limit) });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения пользователей' });
    }
  },

  async deleteLot(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const lot = await prisma.lot.findUnique({ where: { id } });
      if (lot?.image) {
        fileService.deleteFile(lot.image.split('/').pop()!);
      }

      await prisma.lot.delete({ where: { id } });

      res.json({ message: 'Лот удален' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка удаления лота' });
    }
  },

  async deleteItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const item = await prisma.item.findUnique({ where: { id } });
      if (item?.image) {
        fileService.deleteFile(item.image.split('/').pop()!);
      }

      await prisma.item.delete({ where: { id } });

      res.json({ message: 'Товар удален' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка удаления товара' });
    }
  },
};