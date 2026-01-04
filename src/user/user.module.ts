import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule], // here we add models not services!
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
