import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CommentsService {
  constructor(private prismaService: PrismaService) {}
  async addComment(user_id: number, comment: string, product_id: number) {
    return await this.prismaService.comment.create({
      data: { user_id: user_id, comment: comment, product_id: product_id },
      include: { product: true },
    });
  }
  async editComment(user_id: number, comment_id: number, comment: string) {
    const canDoIt = await this.isMyComment(user_id, comment_id);
    if (canDoIt) {
      return await this.prismaService.comment.update({
        where: { comment_id: comment_id },
        data: { comment: comment },
        include: { product: true },
      });
    } else {
      throw new ForbiddenException("Can't Do It ,This is not your comment");
    }
  }
  async deleteComment(user_id: number, comment_id: number) {
    const canDoIt = await this.isMyComment(user_id, comment_id);
    if (canDoIt) {
      return await this.prismaService.comment.delete({
        where: { comment_id: comment_id },
        include: { product: true },
      });
    } else {
      throw new ForbiddenException("Can't Do It ,This is not your comment");
    }
  }
  private async isMyComment(user_id: number, comment_id: number) {
    const myComment = await this.prismaService.comment.findUnique({
      where: { comment_id: comment_id },
    });
    if (!myComment) {
      throw new NotFoundException("isn't here");
    }
    if (myComment.user_id !== user_id) {
      return false;
    }
    return true;
  }
  async showCommentsForSpecificProduct(
    product_id: number,
    page: number,
    limit: number,
  ) {
    const offset = (page - 1) * limit;
    const total = Math.ceil(
      (await this.prismaService.comment.count({
        where: { product_id: product_id },
      })) / limit,
    );
    const pagination = { page: page, limit: limit, numberOfPages: total };
    return {
      data: await this.prismaService.comment.findMany({
        where: { product_id: product_id },
        select: {
          comment_id: true,
          comment: true,
          user: {
            select: {
              user_id: true,
              first_name: true,
              middle_name: true,
              last_name: true,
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
