import { SetMetadata } from '@nestjs/common';
import { ROLE } from '../dto/signup.dto.js';
export const ROLES_KEY = 'roles';
//here we create a @Roles decorator to use it
export const Roles = (...roles: ROLE[]) => SetMetadata(ROLES_KEY, roles);
