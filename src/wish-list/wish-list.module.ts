import { Module } from '@nestjs/common';
import { WishListController } from './wish-list.controller.js';
import { WishListService } from './wish-list.service.js';

@Module({
  controllers: [WishListController],
  providers: [WishListService],
})
export class WishListModule {}
