import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";

Injectable()
export class CanManage implements CanActivate{
    canActivate(context: ExecutionContext): boolean {
        const Request=context.switchToHttp().getRequest();
        if(!Request){
            return false
        }
        const user=Request.user
            if(!user){
                throw new UnauthorizedException('No User In Request')
            }
        if((user.is_blocked==true)||(user.is_suspend==true)){
            return false
        }
        return true
    }
}