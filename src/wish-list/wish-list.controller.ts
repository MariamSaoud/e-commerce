import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RolesGuard } from '../auth/checkRole/roles.guard.js';
import { GetUser } from '../auth/decorators/getUser.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { ROLE } from '../auth/dto/signup.dto.js';
import { JwtGuard } from '../auth/jwtStrategy/jwt.guard.js';
import { WishListService } from './wish-list.service.js';
import { CanManage } from '../auth/checkActive/canManage.js';

@Controller('wish-list')
export class WishListController {
  constructor(private wishListService: WishListService) {}
  @Post(':product_id')
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard, CanManage)
  wishListEditing(
    @GetUser('user_id') user_id: number,
    @Param('product_id', ParseIntPipe) product_id: number,
  ) {
    return this.wishListService.wishListEditing(user_id, product_id);
  }
  @Get()
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard, CanManage)
  wishList(
    @GetUser('user_id') user_id: number,
    @Query('limit', ParseIntPipe) limit: number,
    @Query('page', ParseIntPipe) page: number,
  ) {
    return this.wishListService.wishList(user_id, limit, page);
  }
}
