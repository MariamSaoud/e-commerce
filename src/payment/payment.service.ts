import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AmountDto } from './dto/amount.dto.js';
import { RedisService } from '../redis/redis.service.js';

@Injectable()
export class PaymentService {
  constructor(
    private prismaService: PrismaService,
    private redisClient: RedisService,
  ) {}
  async payForPrder(
    order_id: number,
    amount: AmountDto,
    method: string = 'CASH',
  ) {
    const myOrderPayment = await this.prismaService.payment.findFirst({
      where: { order_id: order_id },
    });
    if (myOrderPayment) {
      throw new BadRequestException('The Order Paid Previously!');
    }
    if (method !== 'CASH') {
      throw new BadRequestException('Not Supported Method!');
    }
    const myOrder = await this.prismaService.order.findUniqueOrThrow({
      where: { order_id: order_id },
      select: {
        order_id: true,
        total_price: true,
        cart: { select: { user_id: true } },
      },
    });
    const haveToPay = myOrder.total_price;
    if (
      (haveToPay as unknown as number) > (amount.amount as unknown as number)
    ) {
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      throw new BadRequestException(`You Cannot Pay Less Than ${haveToPay}`);
    } else if (
      (haveToPay as unknown as number) < (amount.amount as unknown as number)
    ) {
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      throw new BadRequestException(`You Cannot Pay More Than ${haveToPay}`);
    } else {
      await this.redisClient.removeFromRedis('statistics');
      return {
        data: await this.prismaService
          .$transaction(async (tx) => {
            await tx.order.update({
              where: { order_id: order_id },
              data: { status: 'RECEIVED' },
            });
            return await tx.payment.create({
              data: {
                order_id: order_id,
                user_id: myOrder.cart.user_id,
                paid_amount: parseFloat(amount.amount),
              },
            });
          })
          .then(() => {
            return 'paid successfully!';
          })
          .catch((e) => {
            throw new Error(e);
          }),
      };
    }
  }
}
