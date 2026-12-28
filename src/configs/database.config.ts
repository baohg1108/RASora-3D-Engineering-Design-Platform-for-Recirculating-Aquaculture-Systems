import { registerAs } from '@nestjs/config';
import { User } from '../modules/users/entities/user.entity';

export default registerAs('database', () => ({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: false,
  entities: [User],
  migrations: [__dirname + '/../databases/migrations/*{.ts,.js}'],
  logging: false,
  subscribers: [],
  poolsize: 10,
  connectorPackage: 'pg',
}));
