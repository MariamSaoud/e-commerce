import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrderService } from './order.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { ROLE } from '../auth/dto/signup.dto.js';
import { JwtGuard } from '../auth/jwtStrategy/jwt.guard.js';
import { RolesGuard } from '../auth/checkRole/roles.guard.js';
import { GetUser } from '../auth/decorators/getUser.decorator.js';

@Controller('orders')
export class OrderController {
  constructor(private orderService: OrderService) {}
  @Patch('cancel/:order_id')
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  cancelOrder(
    @Param('order_id', ParseIntPipe) order_id: number,
    @GetUser('user_id') user_id: number,
  ) {
    return this.orderService.cancelOrder(order_id, user_id);
  }
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  @Patch('confirm/:order_id')
  confirmOrder(@Param('order_id', ParseIntPipe) order_id: number) {
    return this.orderService.confirmOrder(order_id);
  }
  @Get()
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  showMyOrder(
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
    @GetUser('user_id') user_id: number,
  ) {
    return this.orderService.showMyOrder(user_id, page, limit);
  }
  @Get('admin')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  orders(
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
  ) {
    //admin
    return this.orderService.orders(page, limit);
  }
  @Patch(':order_id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  receiveOrder(@Param('order_id', ParseIntPipe) order_id: number) {
    return this.orderService.receiveOrder(order_id);
  }
  @Get()
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  orderStatistics() {
    return this.orderService.orderStatistics();
  }
}
