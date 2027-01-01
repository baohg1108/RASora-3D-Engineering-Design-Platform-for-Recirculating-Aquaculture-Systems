import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './configs/env.validation';
import { TypeOrmModule } from '@nestjs/typeorm';
import { envFiles } from './configs/env-files';
import databaseConfig from './configs/database.config';
import { AccessTokenGuard } from './common/guards/access-token.guard';
import { RolesGuard } from './common/guards/role.guard';
import { AuthModule } from './modules/identity/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { SpeciesModule } from './modules/catalog/species/species.module';
import { EquipmentModule } from './modules/catalog/equipment/equipment.module';
import { ProjectModule } from './modules/projects/project.module';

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

    // load catalog module
    SpeciesModule,
    EquipmentModule,

    //load projects module
    ProjectModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AccessTokenGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
