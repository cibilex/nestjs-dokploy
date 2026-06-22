import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { DrizzleModule } from './db/drizzle.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DrizzleModule, UsersModule],
  controllers: [AppController],
})
export class AppModule {}
