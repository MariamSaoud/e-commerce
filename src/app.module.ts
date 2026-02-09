import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module.js';
import { ProductModule } from './product/product.module.js';
import { CommentsModule } from './comments/comments.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { WishListModule } from './wish-list/wish-list.module.js';
import { CartModule } from './cart/cart.module.js';
import { OrderModule } from './order/order.module.js';
import { FileModule } from './file/file.module.js';
import { PaymentModule } from './payment/payment.module.js';
import { StatisticsModule } from './statistics/statistics.module.js';
import { RedisModule } from './redis/redis.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    PrismaModule,
    UserModule,
    ProductModule,
    CommentsModule,
    CategoriesModule,
    WishListModule,
    CartModule,
    OrderModule,
    FileModule,
    PaymentModule,
    StatisticsModule,
    RedisModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
