import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth/auth.service.js';
import { EditProfileDto } from './dto/editProfile.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UserService {
    constructor(private prismaService:PrismaService){}
    async editProfile(user_id:number,dto:EditProfileDto){
        return await this.prismaService.user.update({where:{user_id:user_id},data:{... dto},omit:{password:true}})
    }
    async showAllUsers(limit:number,page:number){
        let offset:number=(page-1)*limit
        return await this.prismaService.user.findMany({omit:{password:true},skip:offset,take:limit})
    }
    async blockUser(user_id:number){
        let myuser=await this.prismaService.user.findUniqueOrThrow({where:{user_id:user_id}})
        return await this.prismaService.user.update({where:{user_id:user_id},data:{is_blocked:!myuser.is_blocked}})
    }
    async suspendUser(user_id:number){
        let myuser=await this.prismaService.user.findUniqueOrThrow({where:{user_id:user_id}})
        return await this.prismaService.user.update({where:{user_id:user_id},data:{is_suspend:!myuser.is_suspend}})
    }
}