import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PaymentService } from './payment.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { ROLE } from '../auth/dto/signup.dto.js';
import { JwtGuard } from '../auth/jwtStrategy/jwt.guard.js';
import { RolesGuard } from '../auth/checkRole/roles.guard.js';
import { GetUser } from '../auth/decorators/getUser.decorator.js';
import { AmountDto } from './dto/amount.dto.js';

@Controller('payment')
export class PaymentController {
  constructor(private paymentService: PaymentService) {}
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  @Post(':order_id')
  payForPrder(
    @GetUser('user_id') user_id: number,
    @Body() amount: AmountDto,
    @Param('order_id', ParseIntPipe) order_id: number,
  ) {
    return this.paymentService.payForPrder(order_id, user_id, amount);
  }
}
