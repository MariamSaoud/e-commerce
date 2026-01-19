import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { user } from 'generated/prisma/browser.js';
import { GetUser } from '../auth/decorators/getUser.decorator.js';
import { JwtGuard } from '../auth/jwtStrategy/jwt.guard.js';
import { UserService } from './user.service.js';
import { EditProfileDto } from './dto/editProfile.dto.js';
import { RolesGuard } from '../auth/checkRole/roles.guard.js';
import { ROLE } from '../auth/dto/signup.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CanManage } from '../auth/checkActive/canManage.js';

@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}
  @Get()
  @UseGuards(JwtGuard, CanManage)
  getProfile(@GetUser() user: user) {
    if (user.role == 'VENDOR') {
      return this.userService.vendorProfile(user.user_id);
    }
    return user;
  }
  @Patch()
  @UseGuards(JwtGuard, CanManage)
  editProfile(
    @GetUser('user_id') user_id: number,
    @Body() dto: EditProfileDto,
  ) {
    return this.userService.editProfile(user_id, dto);
  }
  @Get('all')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard, CanManage)
  getAllUsers(
    @Query('limit', ParseIntPipe) limit: number,
    @Query('page', ParseIntPipe) page: number,
  ) {
    return this.userService.showAllUsers(limit, page);
  }
  @Get('admin/:user_id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard, CanManage) //check for user role
  vendorProfile(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.userService.vendorProfile(user_id);
  }
  @Patch('block/:user_id') //toggle
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard, CanManage)
  blockUser(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.userService.blockUser(user_id);
  }
  @Patch('suspend/:user_id') //toggle
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard, CanManage)
  suspendUser(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.userService.suspendUser(user_id);
  }
  @Patch('approve/:user_id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard, CanManage)
  approveVendor(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.userService.approveVendor(user_id);
  }
  @Get('statistics')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  usersInApp() {
    return this.userService.usersInApp();
  }
}
