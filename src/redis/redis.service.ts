import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit {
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
  async onModuleInit() {
    try {
      // @typescript-eslint/no-unsafe-member-access
      await this.client.ft.dropIndex('product_idx').catch(() => {});
      // @typescript-eslint/no-unsafe-member-access
      await this.client.ft.create(
        'product_idx',
        {
          '$.name': {
            type: 'TEXT',
            AS: 'name',
          },
          '$.description': {
            type: 'TEXT',
            AS: 'description',
          },
          '$.price': {
            type: 'NUMERIC',
            AS: 'price',
          },
          '$.product_id': {
            type: 'NUMERIC',
            AS: 'product_id',
          },
          '$.category_id': {
            type: 'NUMERIC',
            AS: 'category',
          },
          '$.availability': {
            type: 'TAG',
            AS: 'availability',
          },
          '$.is_suspend': {
            type: 'TAG',
            AS: 'is_suspend',
          },
          '$.is_deactivated': {
            type: 'TAG',
            AS: 'is_deactivated',
          },
        },
        {
          ON: 'JSON',
          PREFIX: 'products:',
        },
      );
      console.log('Index created successfully!');
    } catch (e) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (e.message === 'Index already exists') {
        console.log('Index already exists, skipping...');
      } else {
        console.error('Error creating i ndex:', e);
      }
    }
  }
}
