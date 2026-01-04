import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class FileService {
  constructor(private prismaService: PrismaService) {}
  async uploadFile(file: Express.Multer.File, product_id: number) {
    if (!file) {
      throw new NotFoundException('File Not Found!');
    }
    await this.prismaService.product_images.create({
      data: { img_url: file.path, product_id: product_id },
    });
    console.log('file uploaded successfully');
    return { message: 'File Uploaded Successfully' };
  }
}
