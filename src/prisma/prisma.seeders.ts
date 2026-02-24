import { ConfigService } from '@nestjs/config';
import { PrismaService } from './prisma.service.js';
import { faker } from '@faker-js/faker';
import * as argon from 'argon2';
import * as dotenv from 'dotenv';
import { randomBytes } from 'node:crypto';

dotenv.config();

async function bootstrap() {
  console.log('🚀 Starting Nest Seed (Emergency Bypass Mode)...');

  const configService = new ConfigService();

  const prisma = new PrismaService(configService);

  try {
    console.log('Cleaning database...');
    await prisma.$executeRawUnsafe(`SET FOREIGN_KEY_CHECKS = 0;`);
    const tables = [
      'payment',
      'wish_list',
      'comment',
      'cart_products',
      'order',
      'cart',
      'product_images',
      'product',
      'category',
      'user',
    ];
    for (const table of tables) {
      await prisma.$executeRawUnsafe(`DELETE FROM \`${table}\`;`);
      await prisma.$executeRawUnsafe(
        `ALTER TABLE \`${table}\` AUTO_INCREMENT = 1;`,
      );
    }
    await prisma.$executeRawUnsafe(`SET FOREIGN_KEY_CHECKS = 1;`);

    // --- منطق البيانات ---
    console.log('Seeding categories...');
    const categories = await Promise.all(
      ['HEALTHY_FOOD', 'SWEETS', 'CHIPS', 'CAKES', 'CHOCOLATES'].map((name) =>
        prisma.category.create({ data: { name } }),
      ),
    );

    console.log('Seeding 1000 users...');
    let users: any[] = [];
    const hashedPassword = await argon.hash('password123');
    for (let i = 0; i < 10; i++) {
      for (let j = 0; j < 100; j++) {
        const user = {
          first_name: faker.person.firstName(),

          middle_name: faker.person.middleName(),

          last_name: faker.person.lastName(),

          full_address: faker.location.streetAddress(),

          email: `ma${randomBytes(6).toString('hex')}_${faker.internet.email().toLowerCase()}`,
          password: hashedPassword,
          role: j % 5 === 0 ? 'VENDOR' : 'USER',

          mobile_number: faker.phone.number(),
        };
        users.push(user);
      }
      await prisma.user.createMany({
        data: users,
      });
      users = [];
    }

    const vendors = await prisma.user.findMany({
      where: { role: 'VENDOR' },
      select: { user_id: true },
    });
    console.log('Seeding 2000 products...');
    for (let i = 0; i < 20; i++) {
      let products: any[] = [];
      for (let j = 0; j < 100; j++) {
        const product = {
          name: faker.commerce.productName(),

          description: faker.commerce.productDescription(),

          barcode: faker.string.alphanumeric(10),

          price: parseFloat(faker.commerce.price({ min: 10, max: 1000 })),
          notes: 'Seed data',

          quantity: faker.number.int({ min: 1, max: 100 }),

          vendor_id:
            vendors[Math.floor(Math.random() * vendors.length)].user_id,
          category_id:
            categories[Math.floor(Math.random() * categories.length)]
              .category_id,
        };
        products.push(product);
      }
      await prisma.product.createMany({
        data: products,
      });
      products = [];
    }

    console.log('✅ SEED COMPLETED SUCCESSFULLY!');
  } catch (error) {
    console.error('❌ SEED FAILED:', error);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

bootstrap();
