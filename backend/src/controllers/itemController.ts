import { Request, Response } from 'express';
import prisma from '../config/database';
import { fileService } from '../services/fileService';
import { ItemFilters } from '../types';

export const itemController = {
  async createItem(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'Изображение не загружено' });
        return;
      }

      const { gameId, name, description, price } = req.body;
      const imagePath = fileService.getFileUrl(req.file.filename);

      const item = await prisma.item.create({
        data: {
          gameId,
          name,
          description,
          price: parseFloat(price),
          image: imagePath,
          sellerId: req.user?.id!,
        },
        include: { game: true },
      });

      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка создания товара' });
    }
  },

  async getItems(req: Request, res: Response): Promise<void> {
    try {
      const filters: ItemFilters = {
        gameId: req.query.gameId as string,
        minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      };

      const where: any = {};

      if (filters.gameId) where.gameId = filters.gameId;
      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { description: { contains: filters.search, mode: 'insensitive' } },
        ];
      }
      if (filters.minPrice) where.price = { gte: filters.minPrice };
      if (filters.maxPrice) where.price = { ...where.price, lte: filters.maxPrice };

      const items = await prisma.item.findMany({
        where,
        include: {
          game: true,
          seller: { select: { id: true, username: true, avatar: true } },
        },
        skip: ((filters.page || 1) - 1) * (filters.limit || 20),
        take: filters.limit || 20,
        orderBy: { createdAt: 'desc' },
      });

      const total = await prisma.item.count({ where });

      res.json({
        items,
        total,
        page: filters.page,
        pages: Math.ceil(total / (filters.limit || 20)),
      });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения товаров' });
    }
  },

  async getItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const item = await prisma.item.findUnique({
        where: { id },
        include: {
          game: true,
          seller: { select: { id: true, username: true, avatar: true } },
        },
      });

      if (!item) {
        res.status(404).json({ error: 'Товар не найден' });
        return;
      }

      res.json(item);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения товара' });
    }
  },

  async getUserItems(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const items = await prisma.item.findMany({
        where: { sellerId: userId },
        include: { game: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      });

      const total = await prisma.item.count({ where: { sellerId: userId } });

      res.json({
        items,
        total,
        page,
        pages: Math.ceil(total / limit),
      });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения товаров' });
    }
  },

  async deleteItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      const item = await prisma.item.findUnique({ where: { id } });

      if (!item) {
        res.status(404).json({ error: 'Товар не найден' });
        return;
      }

      if (item.sellerId !== userId) {
        res.status(403).json({ error: 'Вы не можете удалить этот товар' });
        return;
      }

      if (item.image) {
        fileService.deleteFile(item.image.split('/').pop()!);
      }

      await prisma.item.delete({ where: { id } });

      res.json({ message: 'Товар удален' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка удаления товара' });
    }
  },
};