import { BadRequestException, Injectable } from '@nestjs/common';
import { EditProfileDto } from './dto/editProfile.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UserService {
  constructor(private prismaService: PrismaService) {}
  async editProfile(user_id: number, dto: EditProfileDto) {
    return await this.prismaService.user.update({
      where: { user_id: user_id },
      data: { ...dto },
      omit: { password: true },
    });
  }
  async showAllUsers(limit: number, page: number) {
    const offset: number = (page - 1) * limit;
    return await this.prismaService.user.findMany({
      omit: { password: true },
      skip: offset,
      take: limit,
    });
  }
  async blockUser(user_id: number) {
    const myuser = await this.prismaService.user.findUniqueOrThrow({
      where: { user_id: user_id },
    });
    return await this.prismaService.user.update({
      where: { user_id: user_id },
      data: { is_blocked: !myuser.is_blocked },
    });
  }
  async suspendUser(user_id: number) {
    const myuser = await this.prismaService.user.findUniqueOrThrow({
      where: { user_id: user_id },
    });
    return await this.prismaService.user.update({
      where: { user_id: user_id },
      data: { is_suspend: !myuser.is_suspend },
    });
  }
  async approveVendor(user_id: number) {
    return await this.prismaService.user.update({
      where: { user_id: user_id, role: 'VENDOR' },
      data: { is_suspend: false },
    });
  }
  async vendorProfile(user_id: number) {
    const data = await this.prismaService.user.findUnique({
      where: { user_id: user_id },
      include: { product: true },
      omit: { password: true },
    });
    if (data?.role !== 'VENDOR') {
      throw new BadRequestException('This Id Is Not For Vendor!');
    }
    const orders = await this.prismaService.order.findMany({
      where: { OR: [{ status: 'CONFIRMED' }, { status: 'RECEIVED' }] },
    });
    const sellings = await this.prismaService.cart_products.aggregate({
      where: {
        cart_id: {
          in: orders.map((e) => e.cart_id),
        },
        product: { vendor_id: user_id },
      },
      _sum: { price: true },
    });
    return { data: data, sellings: sellings._sum };
  }
  async usersInApp() {
    return await this.prismaService.user.findMany({
      where: { role: 'USER' },
      select: {
        user_id: true,
        first_name: true,
        middle_name: true,
        last_name: true,
        comment: true,
        cart: { select: { order: true } },
      },
    });
  }
}
