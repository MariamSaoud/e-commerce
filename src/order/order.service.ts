import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class OrderService {
  constructor(private prismaService: PrismaService) {}
  async cancelOrder(order_id: number, user_id: number) {
    if (await this.order_permissions(order_id, user_id)) {
      return await this.prismaService.order.update({
        where: { order_id: order_id },
        data: { status: 'CANCELED' },
      });
    } else {
      throw new ForbiddenException("Can't Do It ,This is not your order");
    }
  }
  async confirmOrder(order_id: number) {
    const myOrder = await this.prismaService.order.update({
      where: { order_id: order_id },
      data: { status: 'CONFIRMED' },
    });
    const myProducts = await this.prismaService.cart_products.findMany({
      where: { cart_id: myOrder.cart_id },
    });
    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    myProducts.forEach(async (e) => {
      const existedProduct = await this.prismaService.product.findUnique({
        where: { product_id: e.product_id },
      });
      await this.prismaService.product.update({
        where: { product_id: e.product_id },
        data: { quantity: existedProduct!.quantity - e.quantity },
      });
    });
    return myOrder;
  }
  async showMyOrder(user_id: number, page: number, limit: number) {
    const offset = (page - 1) * limit;
    const pagination = {
      page: page,
      limit: limit,
      numberOfPages: Math.ceil(
        (await this.prismaService.order.count({
          where: { cart: { user: { user_id: user_id } } },
        })) / limit,
      ),
    };
    return {
      data: await this.prismaService.order.findMany({
        where: { cart: { user: { user_id: user_id } } },
        take: limit,
        skip: offset,
        include: {
          cart: {
            include: {
              cart_products: {
                select: {
                  price: true,
                  quantity: true,
                  product: { select: { product_id: true, name: true } },
                },
              },
            },
          },
        },
      }),
      pagination: pagination,
    };
  }
  async orders(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const pagination = {
      page: page,
      limit: limit,
      numberOfPages: Math.ceil(
        (await this.prismaService.order.count()) / limit,
      ),
    };
    return {
      data: await this.prismaService.order.findMany({
        take: limit,
        skip: offset,
        include: {
          cart: {
            include: {
              cart_products: {
                select: {
                  price: true,
                  quantity: true,
                  product: { select: { product_id: true, name: true } },
                },
              },
            },
          },
        },
      }),
      pagination: pagination,
    };
  }
  private async order_permissions(
    order_id: number,
    user_id: number,
  ): Promise<boolean> {
    const myOrder = await this.prismaService.cart.findFirstOrThrow({
      where: { order: { every: { order_id: order_id } } },
    });
    if (myOrder.user_id == user_id) {
      return true;
    }
    return false;
  }
}
