import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RedisService } from '../redis/redis.service.js';

@Injectable()
export class StatisticsService {
  constructor(
    private prismaService: PrismaService,
    private redisService: RedisService,
  ) {}
  async statistics() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const redisStatistics = await this.redisService.getFromRedis('statistics');
    if (!redisStatistics) {
      const numberOfProducts = await this.prismaService.product.count();
      const numberOfUsers = await this.prismaService.user.count({
        where: { role: 'USER' },
      });
      const pendingOrders = await this.prismaService.order.count({
        where: { status: 'PENDING' },
      });
      const confirmedOrders = await this.prismaService.order.count({
        where: { status: 'CONFIRMED' },
      });
      const receivedOrders = await this.prismaService.order.count({
        where: { status: 'RECEIVED' },
      });
      const statistics = {
        numberOfProducts,
        numberOfUsers,
        pendingOrders,
        confirmedOrders,
        receivedOrders,
      };
      await this.redisService.addToRedis('statistics', statistics);
      return statistics;
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return redisStatistics;
    }
  }
}
