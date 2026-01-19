import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ROLE, SignupDto } from './dto/signup.dto.js';
import { SignInDto } from './dto/signin.dto.js';
import { refreshTokenDto } from './dto/refresh.dto.js';
@Controller('auth')
export class AuthController {
  constructor(private authServices: AuthService) {}
  @Post('admin-signup')
  adminSignUp(@Body() dto: SignupDto) {
    return this.authServices.signUp<ROLE.ADMIN>(dto, ROLE.ADMIN);
  }
  @Post('vendor-signup')
  vendorSignUp(@Body() dto: SignupDto) {
    return this.authServices.signUp<ROLE.VENDOR>(dto, ROLE.VENDOR);
  }
  @Post('user-signup')
  userSignUp(@Body() dto: SignupDto) {
    return this.authServices.signUp<ROLE.USER>(dto, ROLE.USER);
  }
  @Post('admin-signin')
  adminSignIn(@Body() dto: SignInDto) {
    return this.authServices.signIn<ROLE.ADMIN>(dto, ROLE.ADMIN);
  }
  @Post('vendor-signin')
  vendorSignIn(@Body() dto: SignInDto) {
    return this.authServices.signIn<ROLE.VENDOR>(dto, ROLE.VENDOR);
  }
  @Post('user-signin')
  userSignIn(@Body() dto: SignInDto) {
    return this.authServices.signIn<ROLE.USER>(dto, ROLE.USER);
  }
  @Post('refresh')
  refreshToken(@Body() refreshToken: refreshTokenDto) {
    return this.authServices.signUserRefreshToken(refreshToken);
  }
}
