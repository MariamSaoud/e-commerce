import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import type { user } from 'generated/prisma/browser.js';
import { GetUser } from '../auth/decorators/getUser.decorator.js';
import { JwtGuard } from '../auth/jwtStrategy/jwt.guard.js';
import { UserService } from './user.service.js';
import { EditProfileDto } from './dto/editProfile.dto.js';
import { RolesGuard } from '../auth/checkRole/roles.guard.js';
import { ROLE } from '../auth/dto/signup.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { AuthGuard } from '@nestjs/passport';

@Controller('users')
export class UserController {
    constructor(private userService:UserService){}
    @Post('refresh/:user_id')
    refreshToken(@Param('user_id',ParseIntPipe) user_id:number,@Body() email:string){
        return this.userService.refreshToken(user_id,email)
    }
    @Get()
    @UseGuards(JwtGuard)
    getProfile(@GetUser() user:user){
        return user
    }
    @Patch(':user_id')
    @UseGuards(JwtGuard)
    editProfile(@GetUser('user_id') user_id:number,@Body() dto:EditProfileDto){
        return this.userService.editProfile(user_id,dto)
    }
    @Get('all')
    @Roles(ROLE.ADMIN)
    @UseGuards(JwtGuard,RolesGuard)
    getAllUsers(@Query('limit',ParseIntPipe) limit:number,@Query('page',ParseIntPipe) page:number){
        return this.userService.showAllUsers(limit,page)
    }
    //suspend/deactivate users --by admin
}