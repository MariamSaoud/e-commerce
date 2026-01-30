import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { lens } from '@lensjs/nestjs';
import { createPrismaHandler } from '@lensjs/watchers';
import { PrismaService } from './prisma/prisma.service.js';
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  //static file configurations
  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    //current directory , folder name
    prefix: '/uploads/',
    //the prefix we put it before the file name
  });
  //swagger documentation
  const config = new DocumentBuilder()
    .setTitle('E-Commerce Swagger Documentation')
    .setDescription('This Is MyFirst Swagger Docs In NestJs')
    .setVersion('1.0')
    .addTag('e-commerce')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT Token',
        in: 'header',
      },
      'access-token',
    )
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory, {
    //http://localhost:5555/api#/
    jsonDocumentUrl: 'swagger/json',
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  //lens configurations
  const prismaInstance = app.get(PrismaService);
  await prismaInstance.$connect();
  await lens({
    app,
    path: 'lens',
    appName: 'E-commerce',
    queryWatcher: {
      enabled: true, // Enable query watching
      handler: createPrismaHandler({
        provider: 'mysql',
        prisma: prismaInstance,
      }),
    },
  });
  await app.init();
  await app.listen(process.env.PORT ?? 5555);
}
bootstrap();
