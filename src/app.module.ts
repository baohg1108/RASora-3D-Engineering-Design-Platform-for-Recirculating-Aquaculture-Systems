import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './configs/env.validation';
import { TypeOrmModule } from '@nestjs/typeorm';
import { envFiles } from './configs/env-files';
import databaseConfig from './configs/database.config';
import { AuthModule } from './modules/identity/auth/auth.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    // load env
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: envFiles,
      load: [databaseConfig],
      validate: validateEnv,
    }),

    // load database config
    TypeOrmModule.forRootAsync(databaseConfig.asProvider()),

    // load authentication module
    AuthModule,

    // load users module
    UsersModule,
  ],
})
export class AppModule {}
