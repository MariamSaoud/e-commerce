import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type RedisClientType } from 'redis';

@Injectable()
export class RedisService {
  private client: RedisClientType;
  constructor(private config: ConfigService) {
    const redisUrl: string = config.get('REDIS_URL')!;
    this.client = createClient({ url: redisUrl });
    this.client.on('error', (err) => {
      console.error(err);
    });
    this.client
      .connect()
      .then(() => {
        console.log('Successfully connected to Redis container 🚀');
      })
      .catch((err) => {
        console.error('Could not connect to Redis:', err);
      });
  }
  getClient(): RedisClientType {
    return this.client;
  }
}
