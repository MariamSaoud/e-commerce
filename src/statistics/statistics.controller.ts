import { Controller, Get, UseGuards } from '@nestjs/common';
import { StatisticsService } from './statistics.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { ROLE } from '../auth/dto/signup.dto.js';
import { JwtGuard } from '../auth/jwtStrategy/jwt.guard.js';
import { RolesGuard } from '../auth/checkRole/roles.guard.js';

@Controller('statistics')
export class StatisticsController {
  constructor(private statisticsService: StatisticsService) {}
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  @Get()
  statistics() {
    return this.statisticsService.statistics();
  }
}
