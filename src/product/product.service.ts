import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { addProductDto } from './dto/addProduct.dto.js';

@Injectable()
export class ProductService {
  constructor(private prismaService: PrismaService) {}
  async addProduct(dto: addProductDto, category_id: number, user_id: number) {
    return await this.prismaService.product.create({
      data: { category_id: category_id, vendor_id: user_id, ...dto },
    });
  }
  async updateProductDetails(
    dto: addProductDto,
    product_id: number,
    user_id: number,
    role: string,
  ) {
    if (role == 'VENDOR') {
      const myPermissions = await this.product_permissions(product_id, user_id);
      if (myPermissions) {
        return await this.prismaService.product.update({
          where: { product_id: product_id },
          data: { ...dto },
        });
      } else {
        throw new ForbiddenException('You Are Not The Product Owner!');
      }
    } else {
      return await this.prismaService.product.update({
        where: { product_id: product_id },
        data: { ...dto },
      });
    }
  }
  async deleteProductDetails(
    product_id: number,
    user_id: number,
    role: string,
  ) {
    const myPermissions = await this.product_permissions(product_id, user_id);
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    if (role == 'VENDOR') {
      if (myPermissions) {
        return await this.prismaService.product.delete({
          where: { product_id: product_id },
        });
      } else {
        throw new ForbiddenException('You Are Not The Product Owner!');
      }
    } else {
      return await this.prismaService.product.delete({
        where: { product_id: product_id },
      });
    }
  }
  private async product_permissions(product_id: number, user_id: number) {
    const product = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    const productOwner = product?.vendor_id;
    if (productOwner !== user_id) {
      return false;
    }
    return true;
  }
  async changeQuantity(product_id: number, user_id: number) {
    const myPermissions = await this.product_permissions(product_id, user_id);
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    if (myPermissions && !myProduct.availability) {
      return await this.prismaService.product.update({
        where: { product_id: product_id },
        data: {
          quantity: ++myProduct.quantity,
          availability: !myProduct.availability,
        },
      });
    } else if (myPermissions && myProduct.availability) {
      return await this.prismaService.product.update({
        where: { product_id: product_id },
        data: { quantity: ++myProduct.quantity },
      });
    } else {
      throw new ForbiddenException('You Are Not The Product Owner!');
    }
  }
  async readMyProducts(
    user_id: number,
    role: string,
    page: number,
    limit: number,
  ) {
    const offset = (page - 1) * limit;
    if (role == 'VENDOR') {
      const total = Math.ceil(
        (await this.prismaService.product.count({
          where: { user: { user_id: user_id } },
        })) / limit,
      );
      const pagination = { page: page, limit: limit, numberOfPages: total };
      return {
        data: await this.prismaService.product.findMany({
          where: { user: { user_id: user_id } },
          skip: offset,
          take: limit,
        }),
        pagination: pagination,
      };
    } else {
      const total = Math.ceil(
        (await this.prismaService.product.count()) / limit,
      );
      const pagination = { page: page, limit: limit, numberOfPages: total };
      return {
        data: await this.prismaService.product.findMany({
          skip: offset,
          take: limit,
        }),
        pagination: pagination,
      };
    }
  }
  async activateProduct(product_id: number) {
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    return await this.prismaService.product.update({
      where: { product_id: product_id },
      data: { is_deactivated: !myProduct.is_deactivated },
    });
  }
  async suspendProduct(product_id: number) {
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    return await this.prismaService.product.update({
      where: { product_id: product_id },
      data: { is_suspend: !myProduct.is_suspend },
    });
  }
  async getProduct(product_id: number) {
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    return myProduct;
  }
  async getVendorProducts(page: number, limit: number) {
    //the pagination depends on products not vendors!
    const offset = (page - 1) * limit;
    return await this.prismaService.user.findMany({
      where: { role: 'VENDOR' },
      select: {
        user_id: true,
        first_name: true,
        middle_name: true,
        last_name: true,
        product: { take: limit, skip: offset },
      },
    });
  }
  async search(
    category_id: number | undefined,
    search: string | undefined,
    page: number,
    limit: number,
  ) {
    const offset = (page - 1) * limit;
    let query = {};
    if (category_id !== undefined) {
      query = { ...query, category_id: category_id };
    }
    if (search !== undefined) {
      query = { ...query, name: { contains: search } };
    }
    const total = Math.ceil(
      (await this.prismaService.product.count({ where: query })) / limit,
    );
    const pagination = { page: page, limit: limit, numberOfPages: total };
    return {
      data: await this.prismaService.product.findMany({
        where: query,
        take: limit,
        skip: offset,
      }),
      pagination: pagination,
    };
  }
}
