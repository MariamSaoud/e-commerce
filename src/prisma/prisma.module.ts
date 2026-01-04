import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
//here we don't have controllers we only have providers and exports pay attention!!!!!
//we use global to allow all models to export the prisma service
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
