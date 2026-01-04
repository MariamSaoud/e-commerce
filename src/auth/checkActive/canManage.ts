import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

Injectable();
export class CanManage implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const Request = context.switchToHttp().getRequest();
    if (!Request) {
      return false;
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const user = Request.user;
    if (!user) {
      throw new UnauthorizedException('No User In Request');
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (user.is_blocked == true || user.is_suspend == true) {
      return false;
    }
    return true;
  }
}
