import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { runMigrations } from './db/migrate';

async function bootstrap(): Promise<void> {
  if (process.env.RUN_MIGRATIONS !== 'false') {
    await runMigrations();
  }

  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(process.env.PORT ?? 5050);
  await app.listen(port, '0.0.0.0');
}

void bootstrap();
