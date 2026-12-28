import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { validateEnv } from './configs/env.validation';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { envFiles } from './configs/env-files';
import databaseConfig from './configs/database.config';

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
  ],
})
export class AppModule {}
