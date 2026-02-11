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
    const client = this.redisClient.getClient();
    const product = await this.prismaService.product.create({
      data: { category_id: category_id, vendor_id: user_id, ...dto },
    });
    await client.json.set(`products:${product.product_id}`, '$', {
      ...product,
      price: Number(product.price),
    });
    return product;
  }
  async updateProductDetails(
    dto: updateProductDto,
    product_id: number,
    user_id: number,
    role: string,
  ) {
    const client = this.redisClient.getClient();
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
            await client.json.set(`products:${myProduct2.product_id}`, '$', {
              ...myProduct2,
              price: Number(myProduct2.price),
            });
            return myProduct2;
          } else {
            const myProduct2 = await this.prismaService.product.update({
              where: { product_id: product_id },
              data: {
                availability: true,
                quantity: myProduct.quantity + dto.quantity,
              },
            });
            await client.json.set(`products:${myProduct2.product_id}`, '$', {
              ...myProduct2,
              price: Number(myProduct2.price),
            });
            return myProduct2;
          }
        } else {
          await client.json.set(`products:${myProduct.product_id}`, '$', {
            ...myProduct,
            price: Number(myProduct.price),
          });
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
          await client.json.set(`products:${myProduct2.product_id}`, '$', {
            ...myProduct2,
            price: Number(myProduct2.price),
          });
          return myProduct2;
        } else {
          const myProduct2 = await this.prismaService.product.update({
            where: { product_id: product_id },
            data: {
              availability: true,
              quantity: myProduct.quantity + dto.quantity,
            },
          });
          await client.json.set(`products:${myProduct2.product_id}`, '$', {
            ...myProduct2,
            price: Number(myProduct2.price),
          });
          return myProduct2;
        }
      } else {
        await client.json.set(`products:${myProduct.product_id}`, '$', {
          ...myProduct,
          price: Number(myProduct.price),
        });
        return myProduct;
      }
    }
  }
  async deleteProductDetails(
    product_id: number,
    user_id: number,
    role: string,
  ) {
    const client = this.redisClient.getClient();
    const myPermissions = await this.product_permissions(product_id, user_id);
    const myProduct = await this.prismaService.product.findUnique({
      where: { product_id: product_id },
    });
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    if (role == 'VENDOR') {
      if (myPermissions) {
        await client.del(`products:${myProduct.product_id}`);
      } else {
        throw new ForbiddenException('You Are Not The Product Owner!');
      }
    } else {
      await client.del(`products:${myProduct.product_id}`);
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
    const client = this.redisClient.getClient();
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
      await client.json.set(`products:${myProduct2.product_id}`, '$', {
        ...myProduct2,
        price: Number(myProduct2.price),
      });
      return myProduct2;
    } else if (myPermissions && myProduct.availability) {
      const myProduct2 = await this.prismaService.product.update({
        where: { product_id: product_id },
        data: { quantity: quantity.quantity + myProduct.quantity },
      });
      await client.json.set(`products:${myProduct2.product_id}`, '$', {
        ...myProduct2,
        price: Number(myProduct2.price),
      });
      return myProduct2;
    } else {
      throw new ForbiddenException('You Are Not The Product Owner!');
    }
  }
  async readMyProducts(page: number, limit: number) {
    const client = this.redisClient.getClient();
    const offset = (page - 1) * limit;
    const total = Math.ceil((await this.prismaService.product.count()) / limit);
    const pagination = { page: page, limit: limit, numberOfPages: total };

    const mydata = await client.ft.search('product_idx', '*', {
      LIMIT: { from: Number(offset), size: Number(limit) },
    });
    return {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      data: mydata.documents,
      pagination: pagination,
    };
  }
  async activateProduct(product_id: number) {
    const client = this.redisClient.getClient();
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
    await client.json.set(`products:${myProduct2.product_id}`, '$', {
      ...myProduct2,
      price: Number(myProduct2.price),
    });
    return myProduct2;
  }
  async suspendProduct(product_id: number) {
    const client = this.redisClient.getClient();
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
    await client.json.set(`products:${myProduct2.product_id}`, '$', {
      ...myProduct2,
      price: Number(myProduct2.price),
    });
    return myProduct2;
  }
  async getProduct(product_id: number) {
    const client = this.redisClient.getClient();
    const myProduct = await client.json.get(`products:${product_id}`);
    if (!myProduct) {
      throw new NotFoundException('the product deleted previously!');
    }
    return myProduct;
  }
  async getVendorProducts(page: number, limit: number) {
    //the pagination depends on products not vendors!
    const offset = (page - 1) * limit;
    const pagination = {
      page: page,
      limit: limit,
      total:
        (await this.prismaService.user.count({ where: { role: 'VENDOR' } })) /
        limit,
    };
    return {
      data: await this.prismaService.user.findMany({
        where: { role: 'VENDOR' },
        select: {
          user_id: true,
          first_name: true,
          middle_name: true,
          last_name: true,
          product: { take: limit, skip: offset },
        },
      }),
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
