import { Injectable } from '@nestjs/common';
import '@prisma/adapter-mariadb';
import { PrismaClient } from '../../generated/prisma/client.js';
import { ConfigService } from '@nestjs/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
//to use config you should add ConfigModule.forRoot({isGlobal:true}) in app module to make sure that you can use it anywhere you want!
@Injectable()
export class PrismaService extends PrismaClient {
  constructor(config: ConfigService) {
    const adapter = new PrismaMariaDb(config.get('DATABASE_URL')!);
    super({
      adapter: adapter,
      log: [{ emit: 'event', level: 'query' }],
    });
  }
}
