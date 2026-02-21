import { ConfigService } from '@nestjs/config';
import { PrismaService } from './prisma.service.js';
import { faker } from '@faker-js/faker';
import * as argon from 'argon2';
import * as dotenv from 'dotenv';

// 1. تحميل ملف الـ .env يدوياً لضمان وجوده في Process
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

    console.log('Seeding 50 users...');
    const users: any[] = [];
    const hashedPassword = await argon.hash('password123');
    for (let i = 0; i < 50; i++) {
      const user = await prisma.user.create({
        data: {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          first_name: faker.person.firstName(),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          middle_name: faker.person.middleName(),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          last_name: faker.person.lastName(),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          full_address: faker.location.streetAddress(),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          email: faker.internet.email().toLowerCase(),
          password: hashedPassword,
          role: i % 5 === 0 ? 'VENDOR' : 'USER',
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          mobile_number: faker.phone.number(),
        },
      });
      users.push(user);
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const vendors = users.filter((u) => u.role === 'VENDOR');
    console.log('Seeding 200 products...');
    for (let i = 0; i < 200; i++) {
      await prisma.product.create({
        data: {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          name: faker.commerce.productName(),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          description: faker.commerce.productDescription(),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          barcode: faker.string.alphanumeric(10),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          price: parseFloat(faker.commerce.price({ min: 10, max: 1000 })),
          notes: 'Seed data',
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          quantity: faker.number.int({ min: 1, max: 100 }),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          vendor_id:
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            vendors[Math.floor(Math.random() * vendors.length)].user_id,
          category_id:
            categories[Math.floor(Math.random() * categories.length)]
              .category_id,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          product_images: { create: [{ img_url: faker.image.url() }] },
        },
      });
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
