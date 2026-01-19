import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AmountDto } from './dto/amount.dto.js';

@Injectable()
export class PaymentService {
  constructor(private prismaService: PrismaService) {}
  async payForPrder(
    order_id: number,
    user_id: number,
    amount: AmountDto,
    method: string = 'CASH',
  ) {
    const myOrderPayment = await this.prismaService.payment.findFirst({
      where: { order_id: order_id, user_id: user_id },
    });
    if (myOrderPayment) {
      throw new BadRequestException('The Order Paid Previously!');
    }
    if (method !== 'CASH') {
      throw new BadRequestException('Not Supported Method!');
    }
    const myOrder = await this.prismaService.order.findUniqueOrThrow({
      where: { order_id: order_id },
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
      return await this.prismaService.payment.create({
        data: {
          order_id: order_id,
          user_id: user_id,
          paid_amount: parseFloat(amount.amount),
        },
      });
    }
  }
}
