import { Request, Response } from 'express';
import prisma from '../config/database';
import { fileService } from '../services/fileService';
import { LotFilters } from '../types';
import { getIO } from '../config/socket';
import { broadcastBid } from '../websocket/bidSocket';

export const lotController = {
  async createLot(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'Изображение не загружено' });
        return;
      }

      const { gameId, name, description, startPrice, bidStep, endTime } = req.body;
      const imagePath = fileService.getFileUrl(req.file.filename);

      const lot = await prisma.lot.create({
        data: {
          gameId,
          name,
          description,
          startPrice: parseFloat(startPrice),
          bidStep: parseFloat(bidStep),
          endTime: new Date(endTime),
          image: imagePath,
          creatorId: req.user?.id!,
        },
        include: { game: true },
      });

      res.status(201).json(lot);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка создания лота' });
    }
  },

  async getLots(req: Request, res: Response): Promise<void> {
    try {
      const filters: LotFilters = {
        gameId: req.query.gameId as string,
        status: req.query.status as any,
        minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      };

      const where: any = { status: 'ACTIVE' };

      if (filters.gameId) where.gameId = filters.gameId;
      if (filters.status) where.status = filters.status;
      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { description: { contains: filters.search, mode: 'insensitive' } },
        ];
      }
      if (filters.minPrice) where.startPrice = { gte: filters.minPrice };
      if (filters.maxPrice) where.startPrice = { ...where.startPrice, lte: filters.maxPrice };

      const lots = await prisma.lot.findMany({
        where,
        include: { game: true, bids: { orderBy: { amount: 'desc' }, take: 1 } },
        skip: ((filters.page || 1) - 1) * (filters.limit || 20),
        take: filters.limit || 20,
        orderBy: { createdAt: 'desc' },
      });

      const total = await prisma.lot.count({ where });

      res.json({
        lots,
        total,
        page: filters.page,
        pages: Math.ceil(total / (filters.limit || 20)),
      });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения лотов' });
    }
  },

  async getLot(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const lot = await prisma.lot.findUnique({
        where: { id },
        include: {
          game: true,
          creator: { select: { id: true, username: true, avatar: true } },
          bids: { orderBy: { amount: 'desc' }, include: { user: { select: { username: true } } } },
          winner: { select: { id: true, username: true } },
        },
      });

      if (!lot) {
        res.status(404).json({ error: 'Лот не найден' });
        return;
      }

      res.json(lot);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения лота' });
    }
  },

  async placeBid(req: Request, res: Response): Promise<void> {
    try {
      const { lotId } = req.params;
      const { amount } = req.body;
      const userId = req.user?.id!;

      const lot = await prisma.lot.findUnique({
        where: { id: lotId },
        include: { bids: { orderBy: { amount: 'desc' }, take: 1 } },
      });

      if (!lot) {
        res.status(404).json({ error: 'Лот не найден' });
        return;
      }

      if (lot.status !== 'ACTIVE') {
        res.status(400).json({ error: 'Лот не активен' });
        return;
      }

      if (lot.endTime < new Date()) {
        res.status(400).json({ error: 'Аукцион закончился' });
        return;
      }

      const minBid = lot.bids[0]?.amount || lot.startPrice;
      if (amount <= minBid) {
        res.status(400).json({
          error: `Ставка должна быть больше ${minBid}`,
          minBid: minBid + lot.bidStep,
        });
        return;
      }

      const bid = await prisma.bid.create({
        data: { lotId, userId, amount },
        include: { user: { select: { username: true } } },
      });

      broadcastBid(getIO(), lotId, amount, bid.user.username || 'Аноним');

      res.status(201).json(bid);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка размещения ставки' });
    }
  },

  async getUserLots(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const lots = await prisma.lot.findMany({
        where: { creatorId: userId },
        include: { game: true, bids: { orderBy: { amount: 'desc' }, take: 1 } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      });

      const total = await prisma.lot.count({ where: { creatorId: userId } });

      res.json({
        lots,
        total,
        page,
        pages: Math.ceil(total / limit),
      });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения лотов' });
    }
  },
};