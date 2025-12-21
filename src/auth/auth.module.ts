import { Global, Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtModule } from '@nestjs/jwt';
import { jwtStrategy } from './jwtStrategy/jwt.strategy.js';
@Module({
  imports:[JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService,jwtStrategy],
  exports:[AuthService]     //to import it in userService
})
export class AuthModule {}
