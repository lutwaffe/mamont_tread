import prisma from '../config/database';
import { LotStatus } from '../types';

export const auctionService = {
  async checkExpiredLots(): Promise<void> {
    const now = new Date();

    const expiredLots = await prisma.lot.findMany({
      where: {
        status: LotStatus.ACTIVE,
        endTime: { lte: now },
      },
      include: {
        bids: {
          orderBy: { amount: 'desc' },
          take: 1,
        },
      },
    });

    for (const lot of expiredLots) {
      const highestBid = lot.bids[0];

      await prisma.lot.update({
        where: { id: lot.id },
        data: {
          status: LotStatus.ENDED,
          winnerId: highestBid?.userId || null,
        },
      });
    }
  },

  async getActiveLotCount(): Promise<number> {
    return prisma.lot.count({
      where: { status: LotStatus.ACTIVE },
    });
  },
};