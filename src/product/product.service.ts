import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { addProductDto } from './dto/addProduct.dto.js';
import { QuantityDto } from 'src/cart/dto/QuantityDto.js';
import { updateProductDto } from './dto/updateProduct.dto.js';
import { RedisService } from '../redis/redis.service.js';

@Injectable()
export class ProductService {
  constructor(
    private prismaService: PrismaService,
    private redisClient: RedisService,
  ) {}
  async addProduct(dto: addProductDto, category_id: number, user_id: number) {
    const product = await this.prismaService.product.create({
      data: { category_id: category_id, vendor_id: user_id, ...dto },
    });
    await this.redisClient.removeFromRedis('statistics');
    return product;
  }
  async updateProductDetails(
    dto: updateProductDto,
    product_id: number,
    user_id: number,
    role: string,
  ) {
    if (role == 'VENDOR') {
      const myPermissions = await this.product_permissions(product_id, user_id);
      if (myPermissions) {
        const myProduct = await this.prismaService.product.update({
          where: { product_id: product_id },
          data: {
            name: dto.name,
            barcode: dto.barcode,
            description: dto.description,
            notes: dto.notes,
            price: dto.price,
            category_id: dto.category_id,
          },
        });
        if (dto.quantity) {
          if (myProduct.availability) {
            const myProduct2 = await this.prismaService.product.update({
              where: { product_id: product_id },
              data: {
                quantity: myProduct.quantity + dto.quantity,
              },
            });
            await this.redisClient.removeFromRedis(`product:${product_id}`);
            await this.redisClient.deletePattern(`products*`);
            await this.redisClient.deletePattern(`vendor:products*`);
            return myProduct2;
          } else {
            const myProduct2 = await this.prismaService.product.update({
              where: { product_id: product_id },
              data: {
                availability: true,
                quantity: myProduct.quantity + dto.quantity,
              },
            });
            await this.redisClient.removeFromRedis(`product:${product_id}`);
            await this.redisClient.deletePattern(`products*`);
            await this.redisClient.deletePattern(`vendor:products*`);
            return myProduct2;
          }
        } else {
          await this.redisClient.removeFromRedis(`product:${product_id}`);
          await this.redisClient.deletePattern(`products*`);
          await this.redisClient.deletePattern(`vendor:products*`);
          return myProduct;
        }
      } else {
        throw new ForbiddenException('You Are Not The Product Owner!');
      }
    } else {
      const myProduct = await this.prismaService.product.update({
        where: { product_id: product_id },
        data: {
          name: dto.name,
          barcode: dto.barcode,
          description: dto.description,
          notes: dto.notes,
          price: dto.price,
          category_id: dto.category_id,
        },
      });
      if (dto.quantity) {
        if (myProduct.availability) {
          const myProduct2 = await this.prismaService.product.update({
            where: { product_id: product_id },
            data: {
              quantity: myProduct.quantity + dto.quantity,
            },
          });
          await this.redisClient.removeFromRedis(`product:${product_id}`);
          await this.redisClient.deletePattern(`products*`);
          await this.redisClient.deletePattern(`vendor:products*`);
          return myProduct2;
        } else {
          const myProduct2 = await this.prismaService.product.update({
            where: { product_id: product_id },
            data: {
              availability: true,
              quantity: myProduct.quantity + dto.quantity,
            },
          });
          await this.redisClient.removeFromRedis(`product:${product_id}`);
          await this.redisClient.deletePattern(`products*`);
          await this.redisClient.deletePattern(`vendor:products*`);
          return myProduct2;
        }
      } else {
        await this.redisClient.removeFromRedis(`product:${product_id}`);
        await this.redisClient.deletePattern(`products*`);
        await this.redisClient.deletePattern(`vendor:products*`);
        return myProduct;
      }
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
        await this.redisClient.removeFromRedis('statistics');
        await this.redisClient.removeFromRedis(`product:${product_id}`);
        await this.redisClient.deletePattern(`products*`);
        await this.redisClient.deletePattern(`vendor:products*`);
      } else {
        throw new ForbiddenException('You Are Not The Product Owner!');
      }
    } else {
      await this.redisClient.removeFromRedis('statistics');
      await this.redisClient.removeFromRedis(`product:${product_id}`);
      await this.redisClient.deletePattern(`products*`);
      await this.redisClient.deletePattern(`vendor:products*`);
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
  async changeQuantity(
    product_id: number,
    user_id: number,
    quantity: QuantityDto,
  ) {
    const myPermissions = await this.product_permissions(product_id, user_id);
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    if (myPermissions && !myProduct.availability) {
      const myProduct2 = await this.prismaService.product.update({
        where: { product_id: product_id },
        data: {
          quantity: quantity.quantity + myProduct.quantity,
          availability: !myProduct.availability,
        },
      });
      await this.redisClient.removeFromRedis(`product:${product_id}`);
      await this.redisClient.deletePattern(`products*`);
      await this.redisClient.deletePattern(`vendor:products*`);
      return myProduct2;
    } else if (myPermissions && myProduct.availability) {
      const myProduct2 = await this.prismaService.product.update({
        where: { product_id: product_id },
        data: { quantity: quantity.quantity + myProduct.quantity },
      });
      await this.redisClient.removeFromRedis(`product:${product_id}`);
      await this.redisClient.deletePattern(`products*`);
      await this.redisClient.deletePattern(`vendor:products*`);
      return myProduct2;
    } else {
      throw new ForbiddenException('You Are Not The Product Owner!');
    }
  }
  async readMyProducts(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const total = Math.ceil((await this.prismaService.product.count()) / limit);
    const pagination = { page: page, limit: limit, numberOfPages: total };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    let myProduct = await this.redisClient.getFromRedis(
      `products:p:${page}:l:${limit}`,
    );
    if (!myProduct) {
      const mydata = await this.prismaService.product.findMany({
        take: limit,
        skip: offset,
      });
      myProduct = await this.redisClient.addToRedis(
        `products:p:${page}:l:${limit}`,
        mydata,
      );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      myProduct = await this.redisClient.getFromRedis(
        `products:p:${page}:l:${limit}`,
      );
    }
    return {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: myProduct,
      pagination: pagination,
    };
  }
  async activateProduct(product_id: number) {
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    const myProduct2 = await this.prismaService.product.update({
      where: { product_id: product_id },
      data: { is_deactivated: !myProduct.is_deactivated },
    });
    await this.redisClient.removeFromRedis(`product:${product_id}`);
    await this.redisClient.deletePattern(`products*`);
    await this.redisClient.deletePattern(`vendor:products*`);
    return myProduct2;
  }
  async suspendProduct(product_id: number) {
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    const myProduct2 = await this.prismaService.product.update({
      where: { product_id: product_id },
      data: { is_suspend: !myProduct.is_suspend },
    });
    await this.redisClient.removeFromRedis(`product:${product_id}`);
    await this.redisClient.deletePattern(`products*`);
    await this.redisClient.deletePattern(`vendor:products*`);
    return myProduct2;
  }
  async getProduct(product_id: number) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    let myProduct = await this.redisClient.getFromRedis(
      `product:${product_id}`,
    );
    if (!myProduct) {
      const dbProduct = await this.prismaService.product.findUnique({
        where: { product_id: product_id },
      });
      if (dbProduct) {
        myProduct = await this.redisClient.addToRedis(
          `product:${product_id}`,
          dbProduct,
        );
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        myProduct = await this.redisClient.getFromRedis(
          `product:${product_id}`,
        );
      } else {
        throw new NotFoundException('the product is not in db!');
      }
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return myProduct;
  }
  async getVendorProducts(page: number, limit: number) {
    //the pagination depends on products not vendors!
    const offset = (page - 1) * limit;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    let vendorProducts = await this.redisClient.getFromRedis(
      `vendor:products:p:${page}:l:${limit}`,
    );
    if (!vendorProducts) {
      const dbVendorProducts = await this.prismaService.user.findMany({
        where: { role: 'VENDOR' },
        select: {
          user_id: true,
          first_name: true,
          middle_name: true,
          last_name: true,
          product: true,
        },
        take: limit,
        skip: offset,
      });
      await this.redisClient.addToRedis(
        `vendor:products:p:${page}:l:${limit}`,
        dbVendorProducts,
      );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      vendorProducts = await this.redisClient.getFromRedis(
        `vendor:products:p:${page}:l:${limit}`,
      );
    }

    const pagination = {
      page: page,
      limit: limit,
      total: Math.ceil(
        (await this.prismaService.user.count({ where: { role: 'VENDOR' } })) /
          limit,
      ),
    };
    return {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: vendorProducts,
      pagination: pagination,
    };
  }
  async search(
    category_id: number | undefined,
    search: string | undefined,
    page: number,
    limit: number,
  ) {
    const offset = (page - 1) * limit;
    let query = {};
    let name = 'products:search';
    if (category_id !== undefined) {
      query = { ...query, category_id: category_id };
      name = name.concat(` c:${category_id}`);
    }
    if (search !== undefined) {
      //use search instead of contain to be compatible with the full text search so be carefull!!!
      query = { ...query, name: { search: search } };
      name = name.concat(` s:${search}`);
    }
    const total = Math.ceil(
      (await this.prismaService.product.count({ where: query })) / limit,
    );
    const pagination = { page: page, limit: limit, numberOfPages: total };
    name = name.concat(` p:${page}l:${limit}`);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    let redisSearch = await this.redisClient.getFromRedis(name);
    if (!redisSearch) {
      const dbSearch = await this.prismaService.product.findMany({
        where: query,
        take: limit,
        skip: offset,
      });
      redisSearch = await this.redisClient.addToRedis(name, dbSearch);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      redisSearch = await this.redisClient.getFromRedis(name);
    }
    return {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: redisSearch,
      pagination: pagination,
    };
  }
}
