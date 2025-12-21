import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLE } from "../dto/signup.dto.js";
import { ROLES_KEY } from "../decorators/roles.decorator.js";

Injectable()
export class RolesGuard implements CanActivate{
    constructor(@Inject(Reflector) private reflector:Reflector){}  //Helper class providing Nest reflection capabilities.
    canActivate(context: ExecutionContext): boolean {
        //get required roles from the route handler or class metadata
        const requiredRoles=this.reflector.getAllAndOverride<ROLE[]>(ROLES_KEY,[
            context.getHandler(),
            context.getClass()
        ]);
        if(!requiredRoles){
            return true
        }
        const Request=context.switchToHttp().getRequest();
        if(!Request){
            return false
        }
        const user=Request.user
        if(!user){
            throw new UnauthorizedException('No User In Request')
        }
        if(!user.role){
            return false;
        }
        for(let i=0;i<requiredRoles.length;i++){
            if(ROLE[requiredRoles[i]]==user.role){
                return true
            }
        }
        return false
    }
}