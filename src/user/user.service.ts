import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth/auth.service.js';
import { EditProfileDto } from './dto/editProfile.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UserService {
    constructor(private authServices:AuthService,private prismaService:PrismaService){}
    async refreshToken(user_id:number,email:string){
        return this.authServices.signToken(user_id,email)
    }
    async editProfile(user_id:number,dto:EditProfileDto){
        return await this.prismaService.user.update({where:{user_id:user_id},data:{... dto},omit:{password:true}})
    }
    async showAllUsers(limit:number,page:number){
        let offset:number=(page-1)*limit
        return await this.prismaService.user.findMany({omit:{password:true},skip:offset,take:limit})
    }
}