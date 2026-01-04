import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class WishListService {
  constructor(private prismaService: PrismaService) {}
  async wishListEditing(user_id: number, product_id: number) {
    const mywishListItem = await this.prismaService.wish_list.findFirst({
      where: { user_id: user_id, product_id: product_id },
    });
    if (!mywishListItem) {
      return await this.prismaService.wish_list.create({
        data: { user_id: user_id, product_id: product_id },
        select: {
          wish_list_id: true,
          product: {
            select: {
              product_id: true,
              name: true,
              category: { select: { category_id: true, name: true } },
            },
          },
        },
      });
    } else {
      return await this.prismaService.wish_list.delete({
        where: { wish_list_id: mywishListItem.wish_list_id },
        select: {
          wish_list_id: true,
          product: {
            select: {
              product_id: true,
              name: true,
              category: { select: { category_id: true, name: true } },
            },
          },
        },
      });
    }
  }
  async wishList(user_id: number, limit: number, page: number) {
    const offset = (page - 1) * limit;
    const pagination = {
      page: page,
      limit: limit,
      numberOfPages: Math.ceil(
        (await this.prismaService.wish_list.count()) / limit,
      ),
    };
    return {
      data: await this.prismaService.wish_list.findMany({
        where: { user_id: user_id },
        select: {
          wish_list_id: true,
          product: {
            select: {
              product_id: true,
              name: true,
              category: { select: { category_id: true, name: true } },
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
