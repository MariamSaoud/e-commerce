import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class StatisticsService {
  constructor(private prismaService: PrismaService) {}
  async statistics() {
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
    return {
      numberOfProducts,
      numberOfUsers,
      pendingOrders,
      confirmedOrders,
      receivedOrders,
    };
  }
}
