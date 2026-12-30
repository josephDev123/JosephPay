import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupSwagger } from './docs/swagger.js';
import { ConsoleLogger } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  // const cookieSecret = process.env.COOKIE_SECRET!;
  // if (!cookieSecret) {
  //   throw new Error('COOKIE_SECRET must be configured before starting the app');
  // }
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
    logger: new ConsoleLogger({
      // json: true,
    }),

    // cookies: {
    //   secret: cookieSecret,
    // },
  });
  app.enableCors();
  app.use(cookieParser());

  setupSwagger(app);

  const configService = app.get(ConfigService);

  const port = configService.get('PORT');

  // Start HTTP server
  await app.listen(port ?? 5000);
}
bootstrap();
