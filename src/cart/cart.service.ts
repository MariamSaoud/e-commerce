import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { QuantityDto, updateKeyQuantity } from './dto/QuantityDto.js';

@Injectable()
export class CartService {
  constructor(private prismaService: PrismaService) {}
  async addToCart(user_id: number, product_id: number, quantity: QuantityDto) {
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    const myCart = await this.prismaService.cart.findFirst({
      where: { user_id: user_id, is_ordered: false },
    });
    if (!myCart) {
      return await this.prismaService.cart.create({
        data: {
          user_id: user_id,
          cart_products: {
            create: {
              product_id: product_id,
              price: myProduct.price,
              quantity: quantity.quantity,
            },
          },
        },
      });
    } else {
      const myItem = await this.prismaService.cart_products.findFirst({
        where: { cart_id: myCart.cart_id, product_id: product_id },
      });
      if (myItem) {
        return this.prismaService.cart_products.update({
          where: { cart_products_id: myItem.cart_products_id },
          data: { quantity: myItem.quantity + quantity.quantity },
        });
      } else {
        return await this.prismaService.cart_products.create({
          data: {
            cart_id: myCart.cart_id,
            product_id: product_id,
            price: myProduct.price,
            quantity: quantity.quantity,
          },
        });
      }
    }
  }
  async removeFromCart(cart_id: number, product_id: number) {
    const myItem = await this.prismaService.cart_products.findFirst({
      where: { cart_id: cart_id, product_id: product_id },
    });
    if (myItem) {
      return await this.prismaService.cart_products.delete({
        where: { cart_products_id: myItem.cart_products_id },
      });
    } else {
      throw new NotFoundException("The Product doesn't Exists!");
    }
  }
  async updateQuantity(
    cart_products_id: number,
    key: updateKeyQuantity,
    quantity: QuantityDto,
  ) {
    const myItem = await this.prismaService.cart_products.findFirst({
      where: { cart_products_id: cart_products_id },
    });
    if (!myItem) {
      throw new NotFoundException("The Product doesn't Exists!");
    }
    const keyComparing = key as unknown as string;
    if (keyComparing == updateKeyQuantity[0]) {
      const myProduct = await this.prismaService.product.findFirst({
        where: { product_id: myItem.product_id },
      });
      if (myProduct!.quantity >= myItem.quantity + quantity.quantity) {
        return await this.prismaService.cart_products.update({
          where: { cart_products_id: cart_products_id },
          data: { quantity: myItem.quantity + quantity.quantity },
        });
      } else {
        throw new BadRequestException(`there is only ${myItem.quantity}`);
      }
    } else {
      if (myItem.quantity == 0) {
        await this.prismaService.cart_products.delete({
          where: { cart_products_id: cart_products_id },
        });
        throw new BadRequestException('there is no quantity!');
      }
      const decreased = await this.prismaService.cart_products.update({
        where: { cart_products_id: cart_products_id },
        data: { quantity: myItem.quantity - quantity.quantity },
      });
      if (decreased.quantity == 0) {
        await this.prismaService.cart_products.delete({
          where: { cart_products_id: cart_products_id },
        });
      }
      return decreased;
    }
  }
  async orderCart(cart_id: number) {
    const myproducts = await this.prismaService.cart_products.findMany({
      where: { cart_id: cart_id },
    });
    let total: number = 0.0;
    myproducts.forEach((e) => {
      total += e.quantity * (e.price as unknown as number);
    });
    await this.prismaService.cart.update({
      where: { cart_id: cart_id },
      data: { is_ordered: true },
    });
    return await this.prismaService.order.create({
      data: { total_price: total, cart_id: cart_id },
    });
  }
  async showMyCarts(user_id: number, page: number, limit: number) {
    const offset = (page - 1) * limit;
    const pagination = {
      page: page,
      limit: limit,
      numberOfPages: Math.ceil(
        (await this.prismaService.cart.count({ where: { user_id: user_id } })) /
          limit,
      ),
    };
    return {
      data: await this.prismaService.cart.findMany({
        where: { user_id: user_id },
        include: {
          cart_products: {
            select: {
              product: {
                select: { product_id: true, name: true, category: true },
              },
            },
          },
        },
        take: limit,
        skip: offset,
      }),
      pagination: pagination,
    };
  }
  async unOrderedCarts(user_id: number, page: number, limit: number) {
    const offset = (page - 1) * limit;
    const pagination = {
      page: page,
      limit: limit,
      numberOfPages: Math.ceil(
        (await this.prismaService.cart.count({
          where: { user_id: user_id, is_ordered: false },
        })) / limit,
      ),
    };
    return {
      data: await this.prismaService.cart.findMany({
        where: { user_id: user_id, is_ordered: false },
        include: {
          cart_products: {
            select: {
              product: {
                select: { product_id: true, name: true, category: true },
              },
            },
          },
        },
        take: limit,
        skip: offset,
      }),
      pagination: pagination,
    };
  }
  async AllCarts(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const pagination = {
      page: page,
      limit: limit,
      numberOfPages: Math.ceil((await this.prismaService.cart.count()) / limit),
    };
    return {
      data: await this.prismaService.cart.findMany({
        include: {
          cart_products: {
            select: {
              product: {
                select: { product_id: true, name: true, category: true },
              },
            },
          },
        },
        take: limit,
        skip: offset,
      }),
      pagination: pagination,
    };
  }
}
