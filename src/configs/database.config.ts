import { registerAs } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import type { DataSourceOptions } from 'typeorm';
import { User } from '../modules/users/entities/user.entity';
import { UserSession } from '../modules/identity/auth/entities/user-ssession.entity';
import { SpeciesProfile } from '../modules/catalog/species/entities/species-profile.entity';
import { Equipment } from '../modules/catalog/equipment/entities/equipment.entity';

export default registerAs(
  'database',
  (): DataSourceOptions & TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: false,
    entities: [User, UserSession, SpeciesProfile, Equipment],
    migrations: [__dirname + '/../databases/migrations/*{.ts,.js}'],
    logging: false,
    poolSize: 10,
  }),
);
