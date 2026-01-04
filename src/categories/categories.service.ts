import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/createCategory.dto.js';
import { updateCategoryDto } from './dto/updateCategory.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CategoriesService {
  constructor(private prismaService: PrismaService) {}
  async addCategory(dto: CreateCategoryDto) {
    return await this.prismaService.category.create({ data: { ...dto } });
  }
  async updateCategory(category_id: number, dto: updateCategoryDto) {
    return await this.prismaService.category.update({
      where: { category_id: category_id },
      data: { ...dto },
    });
  }
  async deleteCategory(category_id: number) {
    const myCategory = await this.prismaService.category.findUnique({
      where: { category_id: category_id },
    });
    if (!myCategory) {
      throw new NotFoundException('the category deleted previously!');
    }
    return await this.prismaService.category.delete({
      where: { category_id: category_id },
    });
  }
  async getAllCategories(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const pagination = {
      page: page,
      limit: limit,
      numberOfPages: Math.ceil(
        (await this.prismaService.category.count()) / limit,
      ),
    };
    return {
      data: await this.prismaService.category.findMany({
        take: limit,
        skip: offset,
      }),
      pagination: pagination,
    };
  }
}
