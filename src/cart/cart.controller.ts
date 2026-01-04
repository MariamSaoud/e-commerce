import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service.js';
import { ROLE } from '../auth/dto/signup.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtGuard } from '../auth/jwtStrategy/jwt.guard.js';
import { RolesGuard } from '../auth/checkRole/roles.guard.js';
import { GetUser } from '../auth/decorators/getUser.decorator.js';
import { QuantityDto, updateKeyQuantity } from './dto/QuantityDto.js';

@Controller('carts')
export class CartController {
  constructor(private cartService: CartService) {}
  @Post(':product_id')
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  addToCart(
    @GetUser('user_id', ParseIntPipe) user_id: number,
    @Body() quantity: QuantityDto,
    @Param('product_id', ParseIntPipe) product_id: number,
  ) {
    return this.cartService.addToCart(user_id, product_id, quantity);
  }
  @Delete(':cart_id')
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  removeFromCart(
    @Param('cart_id', ParseIntPipe) cart_id: number,
    @Query('product_id', ParseIntPipe) product_id: number,
  ) {
    return this.cartService.removeFromCart(cart_id, product_id);
  }
  @Patch(':cart_products_id')
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  updateQuantity(
    @Param('cart_products_id', ParseIntPipe) cart_products_id: number,
    @Query('key') key: updateKeyQuantity,
    @Body() quantity: QuantityDto,
  ) {
    return this.cartService.updateQuantity(cart_products_id, key, quantity);
  }
  @Post('order/:cart_id')
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  orderCart(@Param('cart_id', ParseIntPipe) cart_id: number) {
    return this.cartService.orderCart(cart_id);
  }
  @Get()
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  showMyCarts(
    @GetUser('user_id', ParseIntPipe) user_id: number,
    @Query('limit', ParseIntPipe) limit: number,
    @Query('page', ParseIntPipe) page: number,
  ) {
    return this.cartService.showMyCarts(user_id, page, limit);
  }
  @Get('not-ordered') //check for spelling!
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  unOrderedCarts(
    @GetUser('user_id', ParseIntPipe) user_id: number,
    @Query('limit', ParseIntPipe) limit: number,
    @Query('page', ParseIntPipe) page: number,
  ) {
    return this.cartService.unOrderedCarts(user_id, page, limit);
  }
  @Get('admin')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  AllCarts(
    @Query('limit', ParseIntPipe) limit: number,
    @Query('page', ParseIntPipe) page: number,
  ) {
    return this.cartService.AllCarts(page, limit);
  }
}
